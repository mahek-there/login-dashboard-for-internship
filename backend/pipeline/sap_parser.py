"""
Stage 3 – SAP Document Parser
===============================
Implements the exact ^ prefix parsing rules for TDS/TCS documents.

Document format:  fields separated by '^'
  Header  : ^<PAN>^<FY>
  PART-I  : TDS section
  PART-VI : TCS section
  PART-VII: stop marker
"""

import re
from typing import Dict, List, Optional
import sys
import os

# Add parent directory to path to allow importing from config
sys.path.append(os.path.join(os.path.dirname(__file__), ".."))
from config.patterns import registry

class SAPParser:

    def __init__(self):
        # Get patterns from registry
        self.pan_pattern = next((p.pattern for p in registry.get_all() if p.name == "PAN"), r"[A-Z]{5}[0-9]{4}[A-Z]")
        self.tan_pattern = next((p.pattern for p in registry.get_all() if p.name == "TAN"), r"[A-Z]{4}[0-9]{5}[A-Z]")

    def parse(self, text: str) -> Dict:
        lines = text.strip().split("\n")
        result = {
            "header": {"pan": "", "financial_year": ""},
            "tds": {"headers": [], "items": []},
            "tcs": {"headers": [], "items": []},
        }

        i = 0
        while i < len(lines):
            line = lines[i].strip()
            if not line or not line.startswith("^"):
                i += 1
                continue

            content = line[1:]  # strip leading ^
            upper = content.upper()

            # ── STOP ──────────────────────────────────────────────
            if upper.startswith("PART-VII"):
                break

            # ── HEADER: ^<PAN>  (from registry) ────
            if re.match(self.pan_pattern, content):
                parts = line.split("^")
                parts = [p.strip() for p in parts if p.strip()]
                for p in parts:
                    if re.fullmatch(self.pan_pattern, p):
                        result["header"]["pan"] = p
                    fy = re.search(r"\d{4}-\d{2,4}", p)
                    if fy:
                        result["header"]["financial_year"] = fy.group()
                i += 1
                continue

            # ── PART-I : TDS ──────────────────────────────────────
            if upper.startswith("PART-I") and not upper.startswith("PART-II"):
                i += 1
                current_header: Optional[Dict] = None
                while i < len(lines):
                    tl = lines[i].strip()
                    if not tl:
                        i += 1
                        continue
                    if tl.startswith("^PART-II") or tl.startswith("^PART-VI") or tl.startswith("^PART-VII"):
                        break
                    if tl.startswith("^"):
                        tc = tl[1:]
                        if tc.upper().startswith("SR"):
                            current_header = self._parse_section_header(tl, "total_tds")
                            result["tds"]["headers"].append(current_header)
                        elif tc and tc[0].isdigit():
                            item = self._parse_line_item(tl, current_header, "tds")
                            result["tds"]["items"].append(item)
                    i += 1
                continue  # i already advanced inside loop

            # ── PART-II: end TDS ──────────────────────────────────
            if upper.startswith("PART-II"):
                i += 1
                continue

            # ── PART-VI : TCS ────────────────────────────────────
            if upper.startswith("PART-VI") and not upper.startswith("PART-VII"):
                i += 1
                current_header = None
                while i < len(lines):
                    tl = lines[i].strip()
                    if not tl:
                        i += 1
                        continue
                    if tl.startswith("^PART-VII"):
                        break
                    if tl.startswith("^"):
                        tc = tl[1:]
                        if tc.upper().startswith("SR"):
                            current_header = self._parse_section_header(tl, "total_tcs")
                            result["tcs"]["headers"].append(current_header)
                        elif tc and tc[0].isdigit():
                            item = self._parse_line_item(tl, current_header, "tcs")
                            result["tcs"]["items"].append(item)
                    i += 1
                continue

            i += 1

        return result

    # ── helpers ───────────────────────────────────────────────────

    def _parse_section_header(self, line: str, total_key: str) -> Dict:
        parts = [p.strip() for p in line.split("^") if p.strip()]
        header: Dict = {"tan": "", total_key: "0", "raw": line}
        for p in parts:
            if re.fullmatch(self.tan_pattern, p):
                header["tan"] = p
            else:
                m = re.search(r"[\d,]+(?:\.\d+)?", p)
                if m:
                    try:
                        val = float(m.group().replace(",", ""))
                        if val > 100:
                            header[total_key] = m.group()
                    except ValueError:
                        pass
        return header

    def _parse_line_item(self, line: str, header: Optional[Dict], section: str) -> Dict:
        parts = [p.strip() for p in line.split("^") if p.strip()]
        total_key = "total_tds" if section == "tds" else "total_tcs"
        item = {
            "sr_no":             parts[0] if len(parts) > 0 else "",
            "section":           parts[1] if len(parts) > 1 else "",
            "transaction_date":  parts[2] if len(parts) > 2 else "",
            "status_of_booking": parts[3] if len(parts) > 3 else "",
            "date_of_booking":   parts[4] if len(parts) > 4 else "",
            "remarks":           parts[5] if len(parts) > 5 else "",
            "amount_paid":       parts[6] if len(parts) > 6 else "0",
            "tax_deducted":      parts[7] if len(parts) > 7 else "0",
            "tds_deposited":     parts[8] if len(parts) > 8 else "0",
            "tan":               header.get("tan", "") if header else "",
            "header_total":      header.get(total_key, "0") if header else "0",
        }
        return item

