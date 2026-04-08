"""Stage 7 – JSON Validator: checks completeness & TAN linkage"""

from typing import Dict


class Validator:

    def validate(self, final_json: Dict) -> Dict:
        errors, warnings = [], []

        # Required top-level fields
        for field in ("task_type", "pan", "financial_year", "tds_data", "tcs_data"):
            if field not in final_json:
                errors.append(f"Missing required field: {field}")

        tds_headers = final_json.get("tds_data", {}).get("header", [])
        tds_items   = final_json.get("tds_data", {}).get("items",  [])
        tcs_headers = final_json.get("tcs_data", {}).get("header", [])
        tcs_items   = final_json.get("tcs_data", {}).get("items",  [])

        # TAN linkage – TDS
        if tds_headers and tds_items:
            valid_tans = {h.get("tan") for h in tds_headers}
            for it in tds_items:
                if it.get("tan_reference") not in valid_tans:
                    warnings.append(f"TDS item TAN '{it.get('tan_reference')}' not in headers")

        # TAN linkage – TCS
        if tcs_headers and tcs_items:
            valid_tans = {h.get("tan") for h in tcs_headers}
            for it in tcs_items:
                if it.get("tan_reference") not in valid_tans:
                    warnings.append(f"TCS item TAN '{it.get('tan_reference')}' not in headers")

        # Totals check – TDS
        for h in tds_headers:
            declared = self._amt(h.get("total_tds_amount", "0"))
            actual = sum(self._amt(i.get("tds_deposited", "0"))
                         for i in tds_items if i.get("tan_reference") == h.get("tan"))
            if declared > 0 and actual > 0 and abs(declared - actual) > 1.0:
                warnings.append(f"TDS total mismatch TAN {h.get('tan')}: "
                                 f"declared {declared}, computed {actual}")

        score = self._score(final_json)
        return {"valid": len(errors) == 0, "errors": errors,
                "warnings": warnings, "completeness_score": score}

    def _amt(self, val) -> float:
        try:
            return float(str(val).replace(",", "").replace("₹", "").replace("Rs.", "").strip())
        except Exception:
            return 0.0

    def _score(self, j: Dict) -> float:
        checks = [
            bool(j.get("pan")),
            bool(j.get("financial_year")),
            bool(j.get("task_type")),
            bool(j.get("tds_data", {}).get("header") or j.get("tcs_data", {}).get("header")),
            bool(j.get("tds_data", {}).get("items")  or j.get("tcs_data", {}).get("items")),
        ]
        return round(sum(checks) / len(checks) * 100, 1)
