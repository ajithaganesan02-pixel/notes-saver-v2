from typing import Any, Dict

from pydantic import BaseModel


class SettingUpdate(BaseModel):
    settings: Dict[str, Any]


class SettingsOut(BaseModel):
    settings: Dict[str, Any]
