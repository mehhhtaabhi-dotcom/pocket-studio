# Space Studio — Agy Blocker Escalation Log

When `agy` hits a blocker requiring manual action after 2 self-heal attempts, append an entry under **Active Incidents (OPEN)** and fire `termux-notification`.

## Incident Template
- **Incident ID:** `INC-YYYYMMDD-NN`
- **Date/Time:** `YYYY-MM-DD HH:MM`
- **Episode:** `<EPxx / slug>`
- **Gate:** `<Gate 1-5>`
- **Blocker Summary:** `<1-line summary>`
- **Root Cause / Last Error:** `<exact stderr or failure>`
- **Action Needed From User / Gemini:** `<exact manual step>`
- **Status:** `OPEN`

---

## Active Incidents (OPEN)
*(None)*

---

## Resolved Archive
*(None)*
