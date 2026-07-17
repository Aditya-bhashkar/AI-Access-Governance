"""
Utility: compute the status of an API access record based on its expiry date.


"""

from datetime import date
from typing import Literal

StatusLiteral = Literal["Active", "Expiring Soon", "Expired"]

# Must match EXPIRING_SOON_DAYS in the frontend's src/constants/index.js
EXPIRING_SOON_DAYS = 30


def compute_status(expiry_date: date) -> StatusLiteral:

    diff = (expiry_date - date.today()).days
    if diff < 0:
        return "Expired"
    if diff <= EXPIRING_SOON_DAYS:
        return "Expiring Soon"
    return "Active"