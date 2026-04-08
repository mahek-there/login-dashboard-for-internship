---
description: Push SAP FinTech AI Chatbot to GitHub
---

## How to Push to GitHub

### Prerequisites
Install Git for Windows: https://git-scm.com/download/win

### Steps (run in a terminal inside the project folder)

1. Open Command Prompt or Git Bash in:
   `C:\Users\mnp10\.gemini\antigravity\scratch\sap-fintech-chatbot`

2. Initialize git repo:
```
git init
git add .
git commit -m "Initial commit: SAP FinTech AI PII-Safe Document Processor"
```

3. Create a new repo on GitHub at: https://github.com/new
   - Name: `sap-fintech-ai-chatbot`
   - Keep it Public or Private
   - Do NOT initialize with README (we already have one)

4. Push:
```
git remote add origin https://github.com/YOUR_USERNAME/sap-fintech-ai-chatbot.git
git branch -M main
git push -u origin main
```

That's it! Your repo will have:
- `backend/` — Flask + PII pipeline
- `frontend-react/` — React + Vite + Tailwind (6 pages)
- `README.md`, `.gitignore`
