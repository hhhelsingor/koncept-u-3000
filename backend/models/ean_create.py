from pydantic import BaseModel


class EanCreate(BaseModel):
    ean: str