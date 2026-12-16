import asyncio
import logging
import os
from typing import Optional, Union
import aiosqlite
from langgraph.checkpoint.base import BaseCheckpointSaver
from langgraph.checkpoint.sqlite.aio import AsyncSqliteSaver

from app.core.config import settings

logger = logging.getLogger("sentinelpay.agents.checkpoint")

_global_checkpoint_conn: Optional[aiosqlite.Connection] = None
_global_pg_pool: Optional[object] = None
_global_checkpointer: Optional[BaseCheckpointSaver] = None
_global_loop: Optional[asyncio.AbstractEventLoop] = None


def format_thread_id(merchant_id: str, dispute_id: str) -> str:
    """
    Constructs a tenant-scoped thread identifier for LangGraph checkpoint isolation.
    Ensures that checkpoints are strictly isolated between merchants and disputes.
    """
    clean_merchant = merchant_id.strip()
    clean_dispute = dispute_id.strip()
    return f"{clean_merchant}:{clean_dispute}"


async def create_sqlite_checkpointer(db_path: Optional[str] = None) -> AsyncSqliteSaver:
    """
    Creates and initializes an AsyncSqliteSaver for local development and integration tests.
    Executes table migrations / setup if tables do not exist.
    """
    target_path = db_path or settings.CHECKPOINT_DB_PATH
    # Ensure directory exists
    dir_name = os.path.dirname(target_path)
    if dir_name and not os.path.exists(dir_name):
        os.makedirs(dir_name, exist_ok=True)

    conn = await aiosqlite.connect(target_path, timeout=30.0)
    # Enable WAL mode for high concurrency
    await conn.execute("PRAGMA journal_mode=WAL;")
    await conn.execute("PRAGMA synchronous=NORMAL;")
    saver = AsyncSqliteSaver(conn)
    await saver.setup()
    logger.info(f"Initialized persistent AsyncSqliteSaver at {target_path}")
    return saver


async def _create_postgres_checkpointer(db_uri: str):
    """
    Creates an AsyncPostgresSaver backed by an AsyncConnectionPool.
    Returns (saver, pool).
    """
    from psycopg.rows import dict_row
    from psycopg_pool import AsyncConnectionPool
    from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver

    pg_conn_str = db_uri.replace("postgresql+asyncpg://", "postgresql://")
    pool = AsyncConnectionPool(
        conninfo=pg_conn_str,
        max_size=10,
        kwargs={"autocommit": True, "prepare_threshold": 0, "row_factory": dict_row},
        open=False,
    )
    await pool.open(wait=True, timeout=10.0)
    saver = AsyncPostgresSaver(pool)
    await saver.setup()
    logger.info("Initialized persistent AsyncPostgresSaver for PostgreSQL environment.")
    return saver, pool


async def get_checkpointer(db_uri: Optional[str] = None) -> BaseCheckpointSaver:
    """
    Factory function returning the appropriate official LangGraph checkpoint saver:
    - AsyncPostgresSaver for PostgreSQL staging/production environments.
    - AsyncSqliteSaver for local development and testing.
    """
    uri = db_uri or settings.DATABASE_URL
    if uri.startswith("postgresql") or uri.startswith("postgres"):
        try:
            saver, _ = await _create_postgres_checkpointer(uri)
            return saver
        except Exception as exc:
            logger.warning(
                f"AsyncPostgresSaver could not be initialized ({exc}). "
                "Falling back to persistent AsyncSqliteSaver."
            )
            return await create_sqlite_checkpointer()

    return await create_sqlite_checkpointer()


async def init_global_checkpointer(db_path: Optional[str] = None) -> BaseCheckpointSaver:
    """
    Initializes the application-wide singleton checkpointer during FastAPI lifespan startup.
    Uses AsyncPostgresSaver when DATABASE_URL targets PostgreSQL (unless db_path is explicitly requested),
    falling back to AsyncSqliteSaver if PostgreSQL checkpointer setup fails.
    """
    global _global_checkpoint_conn, _global_pg_pool, _global_checkpointer, _global_loop
    try:
        current_loop = asyncio.get_running_loop()
    except RuntimeError:
        current_loop = None

    if _global_checkpointer is not None and _global_loop is not current_loop:
        # Reset stale checkpointer bound to a previous/closed event loop (e.g. pytest function-scoped loops)
        _global_checkpointer = None
        _global_pg_pool = None
        _global_checkpoint_conn = None
        _global_loop = None

    if _global_checkpointer is None:
        _global_loop = current_loop
        if db_path is None and (
            settings.DATABASE_URL.startswith("postgresql")
            or settings.DATABASE_URL.startswith("postgres")
        ):
            try:
                saver, pool = await _create_postgres_checkpointer(settings.DATABASE_URL)
                _global_pg_pool = pool
                _global_checkpointer = saver
                return _global_checkpointer
            except Exception as exc:
                logger.warning(
                    f"AsyncPostgresSaver initialization failed ({exc}); falling back to AsyncSqliteSaver."
                )

        target_path = db_path or settings.CHECKPOINT_DB_PATH
        dir_name = os.path.dirname(target_path)
        if dir_name and not os.path.exists(dir_name):
            os.makedirs(dir_name, exist_ok=True)

        _global_checkpoint_conn = await aiosqlite.connect(target_path, timeout=30.0)
        await _global_checkpoint_conn.execute("PRAGMA journal_mode=WAL;")
        await _global_checkpoint_conn.execute("PRAGMA synchronous=NORMAL;")
        saver = AsyncSqliteSaver(_global_checkpoint_conn)
        await saver.setup()
        _global_checkpointer = saver
        logger.info(f"Global persistent LangGraph checkpointer initialized at {target_path}")
    return _global_checkpointer


async def close_global_checkpointer() -> None:
    """
    Gracefully closes the global checkpointer connection/pool during FastAPI lifespan shutdown.
    """
    global _global_checkpoint_conn, _global_pg_pool, _global_checkpointer, _global_loop
    if _global_pg_pool is not None:
        try:
            await _global_pg_pool.close()
            logger.info("Global PostgreSQL checkpointer pool closed safely.")
        except Exception as e:
            logger.error(f"Error closing PostgreSQL checkpointer pool: {e}")
        finally:
            _global_pg_pool = None
    if _global_checkpoint_conn is not None:
        try:
            await _global_checkpoint_conn.close()
            logger.info("Global persistent checkpointer connection closed safely.")
        except Exception as e:
            logger.error(f"Error closing persistent checkpointer connection: {e}")
        finally:
            _global_checkpoint_conn = None
    _global_checkpointer = None
    _global_loop = None
