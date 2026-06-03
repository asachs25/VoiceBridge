from pydantic import BaseModel
from typing import Optional, Any


# ── Tool request wrappers from Vapi ────────────────────────────────────────────

class VapiToolCall(BaseModel):
    call: dict[str, Any]
    tool_call_id: str
    function_name: str
    function_args: dict[str, Any]


# ── Tool-specific argument models ───────────────────────────────────────────────

class CheckAvailabilityArgs(BaseModel):
    date_preference: str
    service_type: str
    provider_preference: Optional[str] = None


class SlotModel(BaseModel):
    date: str
    time: str
    provider: Optional[str] = None


class BookAppointmentArgs(BaseModel):
    slot: SlotModel
    patient_name: str
    patient_phone: str
    service_type: str
    is_new_patient: bool


class CancelAppointmentArgs(BaseModel):
    confirmation_id: str
    patient_phone: str


class SendSMSArgs(BaseModel):
    to_phone: str
    message: str


class TransferCallArgs(BaseModel):
    call_id: str
    transfer_to: str
    reason: str


class SaveMessageArgs(BaseModel):
    caller_name: str
    caller_phone: str
    message_text: str
    priority: str  # "urgent" | "normal"
    callback_time_preference: Optional[str] = None


class GetContactArgs(BaseModel):
    phone_number: str


class SaveContactArgs(BaseModel):
    phone_number: str
    name: str
    additional_info: Optional[dict[str, Any]] = None


# ── Vapi webhook event payload ──────────────────────────────────────────────────

class VapiWebhookPayload(BaseModel):
    message: dict[str, Any]
