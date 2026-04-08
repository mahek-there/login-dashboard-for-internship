// ── Mock data ──────────────────────────────────────────────────────────────
export const STATS = [
  { label: 'Documents Processed', value: '2,847', icon: '📄', delta: '+12 today' },
  { label: 'PII Tokens Masked',   value: '48,391', icon: '🔒', delta: '+847 today' },
  { label: 'API Calls Saved',     value: '1,203',  icon: '☁️', delta: 'via local PII strip' },
  { label: 'Avg Processing Time', value: '2.4s',   icon: '⚡', delta: '-0.3s this week' },
]

export const ACTIVITY = [
  { id: 'DOC-2847', type: 'TDS Invoice', status: 'Complete', time: '2 min ago',  pii: 7 },
  { id: 'DOC-2846', type: 'PO Document',  status: 'Complete', time: '18 min ago', pii: 5 },
  { id: 'DOC-2845', type: 'TCS Statement',status: 'Complete', time: '1 hr ago',   pii: 9 },
  { id: 'DOC-2844', type: 'Form 26AS',    status: 'Complete', time: '3 hrs ago',  pii: 12 },
]

export const SAMPLE_DOCUMENT = `INVOICE / TAX DEDUCTION STATEMENT
======================================
Vendor       : BuildCo Infrastructure Pvt. Ltd.
Vendor PAN   : AABCB1234E
Contact      : Rajesh Kumar Sharma  (+91-98765-43210)
Address      : 45-B, Nehru Place, New Delhi – 110019

Invoice No   : INV-2024-07891
Invoice Date : 15-Nov-2024
PO Number    : PO-SAP-00234
Due Date     : 15-Dec-2024

SERVICES RENDERED:
  Construction services (194C)  ₹ 8,00,000.00
  Professional fees (194J)      ₹ 1,50,000.00
  Subtotal                      ₹ 9,50,000.00

TDS DEDUCTIONS:
  Section 194C  @ 2%            ₹   16,000.00
  Section 194J  @ 10%           ₹   15,000.00
  Total TDS                     ₹   31,000.00

Net Payable                     ₹ 9,19,000.00

Deductor TAN : DELB12345G
Bank A/C No  : 0123456789 (HDFC Bank – Connaught Place)
GSTIN        : 07AABCB1234E1Z5`

export const TDS_ROWS = [
  { field: 'Vendor Name',     original: 'BuildCo Infrastructure Pvt. Ltd.', token: '[VENDOR_001]',  type: 'ORG',     conf: 98 },
  { field: 'PAN Number',      original: 'AABCB1234E',                        token: '[PAN_001]',    type: 'PAN',     conf: 100 },
  { field: 'Contact Name',    original: 'Rajesh Kumar Sharma',               token: '[NAME_001]',   type: 'PERSON',  conf: 95 },
  { field: 'Phone Number',    original: '+91-98765-43210',                   token: '[PHONE_001]',  type: 'PHONE',   conf: 99 },
  { field: 'Address',         original: '45-B, Nehru Place, New Delhi',      token: '[ADDR_001]',   type: 'ADDRESS', conf: 92 },
  { field: 'Invoice Number',  original: 'INV-2024-07891',                    token: '[INVOICE_001]',type: 'INVOICE', conf: 100 },
  { field: 'Invoice Date',    original: '15-Nov-2024',                       token: '[DATE_001]',   type: 'DATE',    conf: 97 },
  { field: 'Bank Account',    original: '0123456789',                        token: '[BANK_001]',   type: 'BANK',    conf: 99 },
  { field: 'TAN Number',      original: 'DELB12345G',                        token: '[TAN_001]',    type: 'TAN',     conf: 100 },
  { field: 'GSTIN',           original: '07AABCB1234E1Z5',                   token: '[GSTIN_001]',  type: 'GSTIN',   conf: 100 },
]

export const TCS_ROWS = TDS_ROWS.map(r => ({
  tokenId: r.token,
  type:    r.type,
  masked:  r.token,
  status:  r.conf >= 99 ? 'Verified' : r.conf >= 95 ? 'Masked' : 'Restored',
}))

export const ORIGINAL_JSON = {
  "_abap_integration": {
    "target_function_module": "Z_FINTECH_IMPORT_DOCUMENT",
    "rfc_destination": "SAPDEV_RFC",
    "abap_tables": ["ZTDS_HEADER", "ZTDS_ITEM", "ZTCS_HEADER", "ZTCS_ITEM"],
    "integration_points": [
      "// ABAP INTEGRATION POINT 1: Populate ZTDS_HEADER from tds_data.header[]",
      "// ABAP INTEGRATION POINT 2: Populate ZTDS_ITEM from tds_data.items[]",
      "// ABAP INTEGRATION POINT 3: Call BAPI_ACC_DOCUMENT_POST after validation",
      "// ABAP INTEGRATION POINT 4: Raise Z_TDS_PROCESSED event on success"
    ]
  },
  "document_id": "DOC-2847",
  "vendor_name": "BuildCo Infrastructure Pvt. Ltd.",
  "vendor_pan": "AABCB1234E",
  "contact_name": "Rajesh Kumar Sharma",
  "contact_phone": "+91-98765-43210",
  "invoice_number": "INV-2024-07891",
  "invoice_date": "2024-11-15",
  "po_number": "PO-SAP-00234",
  "bank_account": "0123456789",
  "tan": "DELB12345G",
  "gstin": "07AABCB1234E1Z5",
  "tds_data": {
    "_abap_table": "ZTDS_HEADER",
    "header": [{ "tan": "DELB12345G", "total_tds_amount": "31000.00", "table_name": "ZTDS_HEADER" }],
    "items": [
      { "_abap_table": "ZTDS_ITEM", "section": "194C", "amount_paid": "800000.00", "tax_deducted": "16000.00" },
      { "_abap_table": "ZTDS_ITEM", "section": "194J", "amount_paid": "150000.00", "tax_deducted": "15000.00" }
    ]
  },
  "task_type": "TDS_PROCESSING",
  "financial_year": "2024-25",
  "processing_status": "READY_FOR_ABAP"
}

export const MASKED_JSON = {
  "_abap_integration": {
    "target_function_module": "Z_FINTECH_IMPORT_DOCUMENT",
    "rfc_destination": "SAPDEV_RFC",
    "abap_tables": ["ZTDS_HEADER", "ZTDS_ITEM", "ZTCS_HEADER", "ZTCS_ITEM"],
    "integration_points": [
      "// ABAP INTEGRATION POINT 1: Populate ZTDS_HEADER from tds_data.header[]",
      "// ABAP INTEGRATION POINT 2: Populate ZTDS_ITEM from tds_data.items[]",
      "// ABAP INTEGRATION POINT 3: Call BAPI_ACC_DOCUMENT_POST after validation",
      "// ABAP INTEGRATION POINT 4: Raise Z_TDS_PROCESSED event on success"
    ]
  },
  "document_id": "DOC-2847",
  "vendor_name": "[VENDOR_001]",
  "vendor_pan": "[PAN_001]",
  "contact_name": "[NAME_001]",
  "contact_phone": "[PHONE_001]",
  "invoice_number": "[INVOICE_001]",
  "invoice_date": "[DATE_001]",
  "po_number": "PO-SAP-00234",
  "bank_account": "[BANK_001]",
  "tan": "[TAN_001]",
  "gstin": "[GSTIN_001]",
  "tds_data": {
    "_abap_table": "ZTDS_HEADER",
    "header": [{ "tan": "[TAN_001]", "total_tds_amount": "31000.00", "table_name": "ZTDS_HEADER" }],
    "items": [
      { "_abap_table": "ZTDS_ITEM", "section": "194C", "amount_paid": "800000.00", "tax_deducted": "16000.00" },
      { "_abap_table": "ZTDS_ITEM", "section": "194J", "amount_paid": "150000.00", "tax_deducted": "15000.00" }
    ]
  },
  "task_type": "TDS_PROCESSING",
  "financial_year": "2024-25",
  "processing_status": "READY_FOR_ABAP"
}

export const PROMPT_STAGES = [
  { id: 1, name: 'Document Classification', text: `You are processing a financial document for SAP integration.\nClassify the input as one of: INVOICE, PO, TDS_STATEMENT, TCS_STATEMENT, FORM_26AS, MIXED.\nBase classification on structural markers: section headers, keyword density, numeric patterns.\nOutput: { "doc_type": "...", "confidence": 0.0-1.0, "sub_types": [] }\nDo not include any PII in your classification output.` },
  { id: 2, name: 'Language & Locale Detection', text: `Detect the language and locale of the document.\nSupported locales: en-IN, en-GB, hi-IN.\nIdentify currency symbols (₹, Rs., INR) and date formats (DD-MM-YYYY, DD-Mon-YYYY).\nIdentify Indian-specific identifiers: PAN, TAN, GSTIN patterns.\nOutput: { "language": "en-IN", "currency": "INR", "date_format": "DD-Mon-YYYY" }` },
  { id: 3, name: 'Entity Boundary Detection', text: `Identify entity spans in the masked document.\nEntities are pre-masked — do NOT attempt to recover original values.\nRecognise token patterns: [VENDOR_NNN], [PAN_NNN], [TAN_NNN], [DATE_NNN], [AMOUNT_NNN].\nValidate that all PII tokens follow the expected format.\nReport any unmasked PII detected as a validation error.` },
  { id: 4, name: 'PII Masking Instructions', text: `All personal identifiable information has been replaced with typed tokens.\nToken format: [TYPE_NNN] where TYPE ∈ { VENDOR, PAN, TAN, NAME, PHONE, ADDR, BANK, GSTIN, INVOICE, DATE }.\nDo not attempt to infer, reconstruct, or reference original values.\nTreat all tokens as opaque identifiers for structural purposes only.\nConfirm token count in your response header.` },
  { id: 5, name: 'Schema Mapping Rules', text: `Map document fields to SAP internal table schema:\n  ZTDS_HEADER: { TAN, TOTAL_TDS_AMOUNT, FINANCIAL_YEAR }\n  ZTDS_ITEM:   { SR_NO, SECTION, TRANSACTION_DATE, AMOUNT_PAID, TAX_DEDUCTED }\n  ZTCS_HEADER: { TAN, TOTAL_TCS_AMOUNT, FINANCIAL_YEAR }\n  ZTCS_ITEM:   { SR_NO, SECTION, TRANSACTION_DATE, AMOUNT_COLLECTED }\nAll token values pass through unchanged to ABAP tables.` },
  { id: 6, name: 'SAP Field Alignment', text: `Align extracted values to SAP field lengths and types:\n  KUNNR (Customer): 10 chars, left-padded with zeros\n  BUKRS (Company Code): 4 chars\n  LIFNR (Vendor): 10 chars, left-padded\n  WAERS (Currency): 5 chars, ISO code\n  WRBTR (Amount): DECIMAL(13,2), no thousands separator\nFlag any value exceeding field length constraints.` },
  { id: 7, name: 'ABAP Syntax Constraints', text: `Output must be valid input for ABAP program Z_FINTECH_IMPORT_DOCUMENT.\nUse RFC-compatible JSON: no nested objects beyond depth 3.\nDate format: YYYYMMDD (SAP internal format).\nAmount format: decimal string, no currency symbol.\nBoolean: use '1'/'0' not true/false.\nCharacter encoding: UTF-8, no BOM.` },
  { id: 8, name: 'Token Preservation Rules', text: `All PII tokens MUST be preserved verbatim in the output JSON.\nDo not normalise, truncate, or transform token strings.\nToken-to-ABAP-field mapping must be maintained post-restoration.\nThe PII restoration module will replace tokens server-side after AI processing.\nVerify round-trip integrity: token count in == token count out.` },
  { id: 9, name: 'Output Validation', text: `Before returning JSON, validate:\n  1. All required ABAP fields populated (or set to SAP initial values)\n  2. TAN appears in both ZTDS_HEADER and all related ZTDS_ITEM rows\n  3. Total TDS = SUM(tax_deducted) across items (allow ₹1 rounding\n  4. No raw PII present — only typed tokens\n  5. processing_status = "READY_FOR_ABAP"\nReturn validation_score (0-100) alongside the JSON.` },
]

export const DISPATCH_LOGS = [
  { ts: '2026-04-04 21:42', docId: 'DOC-2847', status: 'Success', records: 12, dur: '1.2s' },
  { ts: '2026-04-04 20:18', docId: 'DOC-2846', status: 'Success', records: 8,  dur: '0.9s' },
  { ts: '2026-04-04 18:55', docId: 'DOC-2845', status: 'Pending', records: 15, dur: '—'    },
  { ts: '2026-04-04 17:30', docId: 'DOC-2844', status: 'Failed',  records: 0,  dur: '3.1s' },
  { ts: '2026-04-04 15:12', docId: 'DOC-2843', status: 'Success', records: 9,  dur: '1.0s' },
]

export const ABAP_CODE = `*--------------------------------------------------------------*
* Program   : Z_FINTECH_IMPORT_DOCUMENT
* Description: Import PII-Safe JSON from FinTech chatbot pipeline
* Author    : SAP FinTech AI System
* ABAP Integration Points are marked with "<<AP>>"
*--------------------------------------------------------------*
REPORT z_fintech_import_document.

TYPES: BEGIN OF ty_tds_header,
         tan              TYPE c LENGTH 10,    "<<AP1>> Map from tds_data.header[].tan
         total_tds_amount TYPE p DECIMALS 2,   "<<AP1>> Map from tds_data.header[].total_tds_amount
         financial_year   TYPE c LENGTH 7,     "<<AP1>> Map from financial_year
       END OF ty_tds_header.

TYPES: BEGIN OF ty_tds_item,
         sr_no            TYPE numc2,          "<<AP2>> Map from tds_data.items[].sr_no
         section          TYPE c LENGTH 10,    "<<AP2>> Map from tds_data.items[].section
         transaction_date TYPE d,              "<<AP2>> Map from tds_data.items[].transaction_date
         amount_paid      TYPE p DECIMALS 2,   "<<AP2>> Map from tds_data.items[].amount_paid
         tax_deducted     TYPE p DECIMALS 2,   "<<AP2>> Map from tds_data.items[].tax_deducted
       END OF ty_tds_item.

DATA: lt_tds_header TYPE TABLE OF ty_tds_header,
      lt_tds_item   TYPE TABLE OF ty_tds_item.

* <<AP3>> Call RFC function to receive JSON payload
CALL FUNCTION 'Z_FINTECH_RECEIVE_JSON'
  EXPORTING  iv_doc_id    = lv_doc_id
  IMPORTING  ev_json      = lv_json_string
  EXCEPTIONS not_found    = 1
             OTHERS       = 2.

IF sy-subrc <> 0.
  MESSAGE 'Document not found in dispatch queue.' TYPE 'E'.
ENDIF.

* <<AP3>> Post to FI using BAPI after table population
CALL FUNCTION 'BAPI_ACC_DOCUMENT_POST'
  EXPORTING  documentheader = ls_doc_header
  TABLES     accountgl      = lt_accountgl
             currencyamount = lt_currency.

CALL FUNCTION 'BAPI_TRANSACTION_COMMIT'
  EXPORTING wait = 'X'.  " <<AP4>> Commit and raise event

* <<AP4>> Raise business event on success
RAISE EVENT z_tds_document_processed
  EXPORTING iv_doc_id = lv_doc_id.`
