from sqlalchemy import Integer, String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

class Topic(Base):
    __tablename__ = "topics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)

    name: Mapped[str] = mapped_column(String(200))

    order_index: Mapped[int] = mapped_column(Integer)

    unit_id: Mapped[int] = mapped_column(
        ForeignKey("units.id")
    )

    unit = relationship("Unit", back_populates="topics")