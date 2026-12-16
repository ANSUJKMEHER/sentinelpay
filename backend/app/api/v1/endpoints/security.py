from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.api.deps import get_current_actor
from app.security.pii_scrubber import PIIScrubber
from app.security.prompt_injection import InjectionCheckResult, PromptInjectionShield
from app.security.rbac import AuthenticatedActor

router = APIRouter()


class SecurityScanRequest(BaseModel):
    text: str
    is_untrusted_evidence: bool = False


class PIIScrubRequest(BaseModel):
    text: str


class PIIScrubResponse(BaseModel):
    original_length: int
    scrubbed_text: str


@router.post("/scan-injection", response_model=InjectionCheckResult)
async def scan_prompt_injection(
    req: SecurityScanRequest,
    actor: AuthenticatedActor = Depends(get_current_actor),
):
    """Runs the backend multi-stage PromptInjectionShield against input text."""
    return PromptInjectionShield.scan_and_sanitize(
        req.text,
        is_untrusted_evidence=req.is_untrusted_evidence,
    )


@router.post("/scrub-pii", response_model=PIIScrubResponse)
async def scrub_pii(
    req: PIIScrubRequest,
    actor: AuthenticatedActor = Depends(get_current_actor),
):
    """Runs the backend Luhn-verified PIIScrubber against input text."""
    return PIIScrubResponse(
        original_length=len(req.text),
        scrubbed_text=PIIScrubber.scrub_text(req.text),
    )
