"""Assemble the Konteringsadministration API."""

from fastapi import FastAPI

from routes import (
    change_ean_status,
    confirm_creditor_decision,
    create_ean,
    create_posting_rule,
    delete_posting_rule,
    get_current_user,
    get_pending_creditors,
    get_posting_rules,
    health,
    list_ean_owners,
    list_eans,
    list_posting_rule_details,
)

app = FastAPI(title="Kreditorafklaring")

app.include_router(health.router)
app.include_router(get_pending_creditors.router)
app.include_router(get_posting_rules.router)
app.include_router(confirm_creditor_decision.router)
app.include_router(list_eans.router)
app.include_router(change_ean_status.router)
app.include_router(create_ean.router)
app.include_router(list_ean_owners.router)
app.include_router(create_posting_rule.router)
app.include_router(list_posting_rule_details.router)
app.include_router(delete_posting_rule.router)
app.include_router(get_current_user.router)