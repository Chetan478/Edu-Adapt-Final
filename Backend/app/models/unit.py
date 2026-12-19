from sqlalchemy import Integer, String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

class Unit(Base):
    __tablename__ = "units"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)

    name: Mapped[str] = mapped_column(String(120))

    subject_id: Mapped[int] = mapped_column(
        ForeignKey("subjects.id")
    )

    subject = relationship("Subject", back_populates="units")
    topics = relationship("Topic", back_populates="unit")