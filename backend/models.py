from typing import Literal

from pydantic import BaseModel


class IncrementResponse(BaseModel):
    guest_id: str
    ad_views: int
    status: Literal["locked", "unlocked"]


class ToolStatusResponse(BaseModel):
    guest_id: str
    ad_views: int
    status: Literal["locked", "unlocked"]


class QuizMakerRequest(BaseModel):
    topic_text: str
    question_count: int = 5


class QuizQuestion(BaseModel):
    question: str
    options: list[str]
    answer: str


class QuizMakerResponse(BaseModel):
    questions: list[QuizQuestion]


class SeoAuditRequest(BaseModel):
    url: str


class SeoAuditResponse(BaseModel):
    url: str
    title_present: bool
    title_length: int
    meta_description_present: bool
    meta_description_length: int
    h1_count: int
    image_count: int
    images_missing_alt: int
    canonical_present: bool
    robots_present: bool
    has_open_graph: bool
    recommendations: list[str]
class SeoCompareRequest(BaseModel):
    url1: str
    url2: str


class SeoCompareResponse(BaseModel):
    audit1: SeoAuditResponse
    audit2: SeoAuditResponse
    delta_score: int # Difference in a computed quality score
