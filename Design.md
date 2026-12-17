# Yogi Orthopaedic Appliances & Medical Shop — Design System

> Developed by **Silverlines**

## Overview
Yogi Orthopaedic is a clinical and retail operations application (Desktop + Flutter Mobile App companion) designed specifically for an **Orthopaedic Medical Shop** managing patient chalans, appliance prescriptions, surgical braces, custom prosthetics, GST & advance billing, structured A4 PDF invoices, follow-up reminders, WhatsApp patient care, multi-device auto-sync, and CSV backups.

Instead of a consumer marketplace layout, the interface follows a **Clinical Precision + Warm Care** workspace architecture:
- Persistent deep surgical teal-slate navigation sidebar (`#0f2a2e`) paired with a calm, low-glare porcelain canvas (`#f4f7f8`) and crisp white record cards (`#ffffff`).
- High-contrast slate ink typography (`#0f172a`) for patient names, chalan numbers (`#`), billing amounts (`₹`), and doctor referrals.
- Clinical Orthopaedic Teal (`#0f766e`) as the primary action color, supported by Orthopaedic Terracotta (`#9a4224`) for invoice accent stripes and balance due highlights, warm amber (`#d97706`) for due-today follow-ups, emerald (`#059669`) for scheduled/active care, and crimson (`#dc2626`) for overdue reminders and destructive actions.
- Branded A4 Print Preview & PDF invoices (`bill-template.js` / `print-preview.html`) ready for physical printing or WhatsApp Document sharing.
- Bottom footer displays server status, **Terms & Conditions**, **Privacy Policy**, **Settings & Backup**, and **`Developed by Silverlines`** in the right corner.

## Color Tokens
- **Canvas:** `#f4f7f8`
- **Surface (Cards / Modals):** `#ffffff`
- **Surface Soft:** `#f8fafc`
- **Surface Strong:** `#eef2f6`
- **Sidebar:** `#0f2a2e` (`#173c42` hover, `#1e4b52` border)
- **Primary (Clinical Teal):** `#0f766e` (`#115e59` active, `#f0fdfa` soft tint)
- **Accent (Orthopaedic Terracotta):** `#9a4224` (invoice divider & due highlights)
- **Ink:** `#0f172a`
- **Body:** `#334155`
- **Muted:** `#64748b`
- **Hairline:** `#e2e8f0`
- **Error:** `#dc2626`

## Modules
1. **Login (`login.html`)**: Staff authentication with username/password, show/hide toggle, remember username, hidden API server URL settings (`http://45.88.189.93:10004` default), Terms & Privacy links, and **Silverlines** footer branding.
2. **Dashboard (`Dashboard.html`)**: Live KPIs, Today's & Upcoming Follow-ups, Recent Patient Chalans, Top Orthopaedic Requirements / Referring Doctors, and silent 10-second multi-device auto-refresh (`auto-sync.js`).
3. **Patients & Chalans (`Customer.html`)**: Searchable directory, orthopaedic appliance category chips, 4-section Chalan form (Patient Profile, Orthopaedic Assessment, Follow-up Schedule, **Billing + GST% + Service Charge + Advance + Remaining Balance**), clinical image upload & camera capture, structured A4 **Bill / Invoice** viewer (`print-preview.html`), PDF export, and WhatsApp Bill PDF dispatch.
4. **Follow-up Reminders (`Reminder.html`)**: Due-today, upcoming, and overdue follow-up tracker with one-click reschedule, mark done, WhatsApp reminder launch, and 10-second multi-device auto-refresh.
5. **WhatsApp Desk (`whatsapp.html`)**: Persistent single WhatsApp Web session (`persist:whatsapp`), live preview thumbnail for **Bill PDF + Caption**, editable templates (Welcome, Bill PDF, Appliance Ready, Appointment Reminder, Follow-up, Custom), and automated Document attachment.
6. **Settings & Backup (`Settings.html`)**: User-friendly **Software Overview** (hiding internal SQL database/table details), **BACKUP DATA** `.csv` full export button, legal policy links, and **Shop Staff Accounts** where **`superadmin`** can reveal/copy staff passwords (`GET /users/:id/password`), set/reset passwords (`PATCH /users/:id`), add staff, or deactivate staff.
7. **Legal Pages (`terms.html`, `privacy.html`)**: Dedicated Terms & Conditions and Privacy Policy pages covering both Desktop Software and Flutter Mobile App developed by **Silverlines**.
