from pydantic import BaseModel
from typing import List, Optional


class OutreachRequest(BaseModel):
    company:        str
    icp:            str
    email:          str
    sender_name:    str = "Alex"
    sender_company: str = "FireReach"


class Signal(BaseModel):
    type: str
    signal: str


class CompanySuggestion(BaseModel):
    name:        str
    domain:      str
    description: str
    signals:     List[Signal] = []


class LeadSuggestion(BaseModel):
    name:  str
    role:  str
    email: str


class DiscoveryCompaniesRequest(BaseModel):
    icp: str


class DiscoveryLeadsRequest(BaseModel):
    company_name: str
    domain:       str


class SendOutreachRequest(BaseModel):
    to_email: str
    subject:  str
    body:     str


class DraftOutreachResponse(BaseModel):
    signals:          List[Signal]
    research_summary: str
    generated_email:  str
    email_subject:    str


class OutreachResponse(BaseModel):
    signals:          List[Signal]
    research_summary: str
    generated_email:  str
    email_subject:    Optional[str] = None
    email_status:     str
    email_message:    Optional[str] = None
