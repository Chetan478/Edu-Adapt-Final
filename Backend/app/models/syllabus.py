from sqlalchemy import Integer, String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

class Syllabus(Base):
    __tablename__ = "syllabi"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)

    title: Mapped[str] = mapped_column(String(200))

    semester_id: Mapped[int] = mapped_column(
        ForeignKey("semesters.id")
    )

    semester = relationship("Semester", back_populates="syllabi")
    subjects = relationship("Subject", back_populates="syllabus")