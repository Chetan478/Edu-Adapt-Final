from sqlalchemy import Integer, String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

class Subject(Base):
    __tablename__ = "subjects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)

    name: Mapped[str] = mapped_column(String(150))

    syllabus_id: Mapped[int] = mapped_column(
        ForeignKey("syllabi.id")
    )

    syllabus = relationship("Syllabus", back_populates="subjects")
    units = relationship("Unit", back_populates="subject")