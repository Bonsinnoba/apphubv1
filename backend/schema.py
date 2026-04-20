from datetime import datetime, timezone
from typing import Optional
from sqlmodel import Field, SQLModel, Relationship

class Guest(SQLModel, table=True):
    id: str = Field(primary_key=True, index=True)
    ad_views: int = Field(default=0)
    last_seen: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    # Relationship to shared resources (optional, for analytics)
    shares: list["SharedResource"] = Relationship(back_populates="owner")

class SharedResource(SQLModel, table=True):
    id: str = Field(primary_key=True, index=True) # The shared_id UUID
    guest_id: Optional[str] = Field(default=None, foreign_key="guest.id")
    original_filename: str
    local_path: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    expires_at: datetime

    owner: Optional[Guest] = Relationship(back_populates="shares")
