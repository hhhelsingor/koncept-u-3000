from pydantic import BaseModel


class CreditorDecision(BaseModel):
    ean: str
    creditor_key: str
    rule_name: str | None