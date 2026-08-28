from pydantic import BaseModel
from typing import List, Optional

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]
    systemInstruction: str

class AnalyzeRequest(BaseModel):
    documentContent: str
    privacyContext: str

class PrivacyRequest(BaseModel):
    text: str
