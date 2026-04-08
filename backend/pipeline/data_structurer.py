"""Stage 5 – Data Structurer: builds SAP-ready JSON"""

from typing import Dict


class DataStructurer:

    def structure(self, parsed: Dict, intent: str) -> Dict:
        tds_headers = parsed.get("tds", {}).get("headers", [])
        tds_items   = parsed.get("tds", {}).get("items",   [])
        tcs_headers = parsed.get("tcs", {}).get("headers", [])
        tcs_items   = parsed.get("tcs", {}).get("items",   [])

        return {
            "task_type":        intent,
            "pan":              parsed.get("header", {}).get("pan", ""),
            "financial_year":   parsed.get("header", {}).get("financial_year", ""),
            "tds_data": {
                "header": [
                    {"tan": h.get("tan", ""), "total_tds_amount": h.get("total_tds", "0"),
                     "table_name": "ZTDS_HEADER"}
                    for h in tds_headers
                ],
                "items": [
                    {
                        "sr_no":             it.get("sr_no", ""),
                        "section":           it.get("section", ""),
                        "transaction_date":  it.get("transaction_date", ""),
                        "status_of_booking": it.get("status_of_booking", ""),
                        "date_of_booking":   it.get("date_of_booking", ""),
                        "remarks":           it.get("remarks", ""),
                        "amount_paid":       it.get("amount_paid", "0"),
                        "tax_deducted":      it.get("tax_deducted", "0"),
                        "tds_deposited":     it.get("tds_deposited", "0"),
                        "tan_reference":     it.get("tan", ""),
                        "table_name":        "ZTDS_ITEM",
                    }
                    for it in tds_items
                ],
            },
            "tcs_data": {
                "header": [
                    {"tan": h.get("tan", ""), "total_tcs_amount": h.get("total_tcs", "0"),
                     "table_name": "ZTCS_HEADER"}
                    for h in tcs_headers
                ],
                "items": [
                    {
                        "sr_no":             it.get("sr_no", ""),
                        "section":           it.get("section", ""),
                        "transaction_date":  it.get("transaction_date", ""),
                        "status_of_booking": it.get("status_of_booking", ""),
                        "date_of_booking":   it.get("date_of_booking", ""),
                        "remarks":           it.get("remarks", ""),
                        "amount_paid":       it.get("amount_paid", "0"),
                        "tax_collected":     it.get("tax_deducted", "0"),
                        "tcs_deposited":     it.get("tds_deposited", "0"),
                        "tan_reference":     it.get("tan", ""),
                        "table_name":        "ZTCS_ITEM",
                    }
                    for it in tcs_items
                ],
            },
            "metadata": {
                "total_tds_items": len(tds_items),
                "total_tcs_items": len(tcs_items),
                "processing_status": "READY_FOR_ABAP",
            },
        }
