<<<<<<< HEAD
# yogi_software
this is a yogi orthopadic software
=======
# Yogi Orthopaedic Appliances — Desktop Frontend

Clinical patient chalan, orthopaedic fitting, GST billing, invoice PDF, follow-up reminder, WhatsApp Desk, and backup management desktop application built with **Electron** and **Tailwind CSS v4**.

> Developed by **Silverlines**

---

## Features

- **Role-Based Staff Authentication (`login.html`)**: Username/password login, password visibility toggle, remember username, and configurable API Server URL (`Server settings`).
- **Live Clinical Dashboard (`Dashboard.html`)**: Active patient chalan count, total billing (`₹`), scheduled/due-today/overdue follow-up counters, recent chalans, and top orthopaedic appliances & referring doctors breakdown.
- **Patients & Chalans (`Customer.html`)**:
  - Search by patient name, chalan ID, mobile, city, appliance requirement, doctor, or remarks, plus quick orthopaedic filter chips (`Knee`, `Lumbar`, `Wrist`, `Ankle`, `Prosthetic`), gender filter, and sorting.
  - 4-section Chalan workflow: Patient Details, Orthopaedic Assessment & Prescription, Follow-up Schedule, and **Billing, GST% & Advance Payment** (`product_amount`, `gst_percent`, `gst_amount`, `service_charge`, `total_amount`, `advance_amount`, `remaining_amount`).
  - Clinical image/X-ray upload and live webcam capture.
  - Role-restricted deletion (`superadmin` only).
- **Structured A4 Invoice & Print Preview (`bill-template.js`, `print-preview.html`)**: Branded invoice layout with clinic logo, itemized appliance + service lines, GST calculation, advance & balance due summary, print dialog, and PDF export.
- **Follow-up Reminders (`Reminder.html`)**: Tracks due-today, upcoming, and overdue appointments with one-click rescheduling, completion marking, and WhatsApp reminder launch.
- **WhatsApp Desk (`whatsapp.html`)**: Persistent single WhatsApp Web window (`persist:whatsapp`), 6 editable message templates (including **Bill PDF + Caption**), and automated A4 Bill PDF attachment (`Page.setInterceptFileChooserDialog` -> Document chooser).
- **Cross-Device Background Auto-Refresh (`auto-sync.js`)**: Automatically polls and updates screens every 10 seconds (and on window focus/visibility resume) without resetting active modals, filters, or forms.
- **Settings, Staff Management & CSV Backup (`Settings.html`)**:
  - One-click **`BACKUP DATA`** `.csv` export for offline backups.
  - Software overview cards and legal page links (internal database schema/table details kept hidden).
  - **Superadmin Controls**: Reveal/copy staff passwords (`GET /users/:id/password`), set/reset staff passwords (`PATCH /users/:id`), add new staff accounts, and deactivate accounts.
- **Legal Pages (`terms.html`, `privacy.html`)**: Dedicated **Terms & Conditions** and **Privacy Policy** pages covering both the Desktop Software and companion Flutter Mobile App.

---

## Tech Stack

- **Desktop Runtime:** Electron (`44.3.0`)
- **UI & Styling:** HTML5, Vanilla JavaScript, Tailwind CSS v4 (`@tailwindcss/cli`)
- **Packaging / Installer:** Electron Builder (`electron-builder`) & Electron Forge (`@electron-forge/cli`)

---

## Project Structure

```text
yogi/
├── package.json
├── forge.config.js
├── tailwind.config.js
├── Design.md                  # Color palette & design tokens
├── FLUTTER_HANDOFF.md         # Companion Flutter mobile app guide & API contract
├── one.txt                    # Electron & Flutter PDF WhatsApp sharing reference
└── src/
    ├── index.js               # Electron main process, windows, A4 PDF print/export & WhatsApp automation
    ├── preload.js
    ├── api.config.js          # Backend API base URL configuration
    ├── assets/
    │   ├── image.png          # Clinic & invoice logo
    │   ├── yogi.ico
    │   └── Yogi256.ico        # Windows app & installer icon
    ├── components/
    │   ├── header.js          # Persistent clinical sidebar & mobile drawer
    │   ├── footer.js          # Footer status, legal links & Silverlines credit
    │   ├── bill-template.js   # Branded A4 GST invoice HTML builder
    │   └── auto-sync.js       # 10s background multi-device sync helper
    ├── css/
    │   ├── index.css
    │   ├── app.css
    │   └── output.css         # Compiled Tailwind v4 stylesheet
    └── pages/
        ├── splashscreen.html
        ├── login.html
        ├── Dashboard.html
        ├── Customer.html
        ├── Reminder.html
        ├── whatsapp.html
        ├── Settings.html
        ├── print-preview.html
        ├── terms.html
        └── privacy.html
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Backend API URL
Open [src/api.config.js](src/api.config.js) and set `DEFAULT_BASE_URL` to your running NestJS backend URL (or update it directly from **Server settings** on the Sign-in screen):
```js
const DEFAULT_BASE_URL = 'http://45.88.189.93:10004';
```

### 3. Build Tailwind CSS (Required after CSS/HTML class edits)
```bash
npm run build:css
```

### 4. Run in Development
```bash
npm start
```

### 5. Build Windows Installer (`.exe`)
```bash
npm run dist
```
Output setup installer (`yogi Setup 1.0.1.exe`) and unpacked app are generated inside `dist/` (excluded from Git via `.gitignore`).

---

## Companion Docs
- **Design System:** [Design.md](./Design.md)
- **Flutter Mobile App Guide:** [FLUTTER_HANDOFF.md](./FLUTTER_HANDOFF.md)
- **WhatsApp PDF Integration Guide (Electron & Flutter):** [one.txt](./one.txt)
>>>>>>> fdae622 (add)
