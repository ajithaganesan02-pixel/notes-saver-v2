from sqlalchemy import Column, String, Text

from app.db.base import Base


class UserSetting(Base):
    __tablename__ = "user_settings"

    key = Column(String(100), primary_key=True, index=True)
    value = Column(Text, nullable=False)
