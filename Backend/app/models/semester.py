from sqlalchemy import Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

class Semester(Base):
    __tablename__ = "semesters"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    number: Mapped[int] = mapped_column(Integer)

    course_id: Mapped[int] = mapped_column(
        ForeignKey("courses.id")
    )

    course = relationship("Course", back_populates="semesters")
    syllabi = relationship("Syllabus", back_populates="semester")