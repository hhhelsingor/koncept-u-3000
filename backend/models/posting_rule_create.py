from pydantic import BaseModel


class PostingRuleCreate(BaseModel):
    rule_name: str
    artskonto: str = ""
    psp_nummer: str = ""
    search_terms: list[str] | None = None