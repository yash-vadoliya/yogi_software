# Yogi Orthopaedic Appliances — Flutter Developer Handoff Guide

This document prepares the `yogi/` frontend project for building the **Flutter** application (Android / iOS / Windows Desktop) connected to the same NestJS + MySQL backend.

---

## 1. Brand & Design System Tokens

See [Design.md](./Design.md) for the design overview and [src/css/index.css](./src/css/index.css) for exact CSS tokens.

### Color Palette (`ThemeData` / `ColorScheme`)
| Token | Hex | Usage |
|---|---|---|
| `sidebar` | `#0F2A2E` | Deep surgical teal-slate navigation rail, dark headers, modal headers, splash background |
| `sidebarHover` | `#173C42` | Sidebar card surface / hover highlight |
| `sidebarBorder` | `#1E4B52` | Dividers inside sidebar |
| `primary` | `#0F766E` | Clinical Orthopaedic Teal — primary buttons, active nav item, billing highlights |
| `primaryActive` | `#115E59` | Pressed / hover primary button |
| `primarySoft` | `#F0FDFA` | Soft teal tint for chips, avatar backgrounds, info callouts |
| `canvas` | `#F4F7F8` | App scaffold background |
| `surface` | `#FFFFFF` | Cards, dialogs, table rows, inputs |
| `surfaceSoft` | `#F8FAFC` | Table headers, secondary card strips |
| `surfaceStrong` | `#EEF2F6` | Subtle badges & chalan `#` tags |
| `ink` | `#0F172A` | Headings, patient names, primary values |
| `body` | `#334155` | Running text, addresses, remarks |
| `muted` | `#64748B` | Subtitles, metadata, labels |
| `hairline` | `#E2E8F0` | 1px card & list dividers |
| `error` | `#DC2626` | Overdue status, validation errors, delete actions |
| `warning` | `#D97706` | Due-today follow-up badges |
| `success` | `#059669` | Upcoming follow-ups, active staff, server live indicator |
| `accent` | `#9A4224` | Structured invoice top accent bar, due balance & advance status highlights |

### Typography, Radii & Formatting
- **Font Family**: `Inter` (fallback system sans-serif).
- **Radii**: Buttons/Inputs `8px`, Cards `12px`, Modals `20px`, Avatars/Status Pills `9999px`.
- **Currency**: Indian Rupee `₹` with Indian digit grouping (`en-IN`, e.g., `₹2,500`).
- **Date Format**: API uses `YYYY-MM-DD`; display formatted cleanly (`en-IN`).
- **Brand Assets**:
  - Logo PNG: [src/assets/image.png](./src/assets/image.png)
  - App Icons: [src/assets/yogi.ico](./src/assets/yogi.ico), [src/assets/Yogi256.ico](./src/assets/Yogi256.ico)

---

## 2. Application Screens & Behavior

1. **Splash Screen** (`src/pages/splashscreen.html`)
   - Dark teal `#0F2A2E` background, circular `image.png` emblem inside an animated teal ring, title `"Yogi Orthopaedic Appliances"`.
2. **Staff Login** (`src/pages/login.html`)
   - Username + Password (with Show/Hide eye toggle), Remember username, Server URL settings toggle (`BASE_URL`), no DB footer text under the form.
   - Saves `user` object & `token` to local secure storage (`SharedPreferences` / `flutter_secure_storage`).
3. **App Shell** (`src/components/header.js`, `src/components/footer.js`, `src/components/auto-sync.js`)
   - Desktop/Tablet: Persistent left navigation rail (`260px`) + main content pane + compact bottom status bar (`Server Live`, `Terms & Conditions`, `Privacy Policy`, `Settings & Backup`, and `Developed by Silverlines` on the right corner).
   - **Auto-Refresh Sync**: Pages silently poll active records every 10s (paused when backgrounded) and refresh immediately on app resume/focus so changes on any device appear everywhere automatically without interrupting forms or modals.
   - Mobile (Flutter): Bottom navigation bar or drawer with quick `+ New Patient Chalan` FAB + periodic 10s `Timer.periodic` & `WidgetsBindingObserver` resume refresh.
   - Navigation items:
     - **Dashboard**
     - **Patients & Chalans**
     - **Follow-up Reminders**
     - **WhatsApp Desk**
     - **Settings & Backup** (`CSV` badge)
4. **Dashboard** (`src/pages/Dashboard.html`)
   - Live metrics computed from `GET /customers`:
     - Active Chalans count
     - Total Chalan Billing (`₹`) + average per chalan
     - Follow-ups Due Today + Upcoming count
     - Overdue Follow-ups count
   - Live **Follow-up & Fitting Schedule** sorted ascending by `set_remind_date`, with status badge (`Overdue`, `Due Today`, `In Xd`) and 1-tap WhatsApp action.
   - **Recent Patient Chalans** (latest 5 by `chalan_id DESC`).
   - **Top Requirements & Referring Doctors** dynamic breakdown.
5. **Patients & Chalans** (`src/pages/Customer.html`)
   - Search by `chalan_id`, `name`, `mobile`, `city`, `problem_type`, `doc_name`, `remark`.
   - Quick orthopaedic filter chips (`All`, `Knee / Ligament`, `Back / Lumbar`, `Wrist / Arm`, `Ankle / Foot`, `Hip / Prosthetic`), Gender filter (`male`, `female`, `others`), Sort (`Newest`, `Highest Billing`, `Nearest Follow-up`, `Name A–Z`).
   - **Patient Chalan Details & Print**: Full summary slip, attached clinical photos rendered from `${BASE_URL}${image_path}`, Print/PDF export, Edit, and WhatsApp shortcut.
   - **Add / Edit Chalan Form**:
     - Patient & Contact: `name` (required), `mobile`, `age`, `gender`, `city`, `address`.
     - Orthopaedic Assessment: `problem_type` (with quick suggestions like `Knee Ligament Brace`, `Lumbar Support Belt`, `Wrist Splint`, `Ankle Binder / Walker`, `Cervical Collar`, `Custom Prosthetic Limb`, etc.), `doc_name`, `remark`.
     - Schedule: `date` (defaults to today on add), `set_remind_date`.
     - **4. Billing, GST & Advance Payment**:
       - `product_amount` (₹), `gst_percent` (`0%`, `5%`, `12%`, `18%`, `28%`, or custom), `gst_amount` (auto-calculated or editable ₹), `service_charge` (₹), `total_amount` (`product_amount + gst_amount + service_charge`, also synced to `costing`), `advance_amount` (₹), and `remaining_amount` (`max(0, total_amount - advance_amount)`).
     - **Bill / Invoice Generation**:
       - Dedicated Bill modal (`Save & Create Bill` or per-row `Bill` action) supporting **Print Bill**, **Save / Share PDF**, and **Send via WhatsApp** (`template=bill`).
     - Photos: Gallery picker + Camera capture -> uploaded via `POST /customers/:id/images` (`multipart/form-data`, field `images`); existing photos removable via `DELETE /customers/:id/images/:imageId`.
   - **Role Rule**: Only `superadmin` can delete patient records (`DELETE /customers/:id?delete_uid=<user_id>`).
6. **Follow-up Reminders** (`src/pages/Reminder.html`)
   - Filters patients where `set_remind_date != null` sorted by date ascending.
   - Clickable KPIs (`Scheduled`, `Due Today`, `Upcoming`, `Overdue`), Quick Reschedule (`PATCH /customers/:id` with `{ set_remind_date }`), Mark Done (`PATCH /customers/:id` with `{ set_remind_date: null }`), and WhatsApp reminder launch.
7. **WhatsApp Desk** (`src/pages/whatsapp.html`)
   - Patient dropdown selector, editable WhatsApp mobile override, and fully editable message composer with 6 templates:
     - `Welcome & Chalan Confirmation` (`welcome`)
     - `Bill PDF + Caption` (`bill`) — renders structured A4 Bill PDF preview, lets staff export/share the PDF, and sends the PDF + summary caption to the patient's WhatsApp (`91` + 10-digit mobile).
     - `Orthopaedic Appliance Ready` (`ready`)
     - `Fitting Appointment Reminder` (`appointment`, with Date & Time pickers)
     - `Post-Fitting Follow-up Check-in` (`followup`)
     - `Custom Blank Message` (`custom`)
   - Text-only messages can launch `https://api.whatsapp.com/send?phone=<91 + mobile>&text=<encoded>` via `url_launcher`; **Bill PDF + Caption** sends an actual `.pdf` file (see **Section 4** below and [one.txt](./one.txt) for complete Android `FileProvider` + `Intent.ACTION_SEND` + `share_plus` code).
8. **Settings & Data Backup** (`src/pages/Settings.html`)
   - **Complete Shop Data Backup (`.CSV`)**: Prominent **`BACKUP DATA`** button -> calls `GET /backup/csv` and saves/shares the `.csv` file; displays Software Info (`Yogi Orthopaedic Desk`, `Developed by Silverlines`), Active Patients & Staff counts, and links to Terms & Privacy Policy (internal database names/tables are kept hidden).
   - **Shop Staff Accounts**: Lists active staff (`GET /users`); `superadmin` and `admin` can create new staff (`POST /users`); `superadmin` can reveal/copy other staff passwords (`GET /users/:id/password` with Bearer JWT), set/reset passwords (`PATCH /users/:id`), and deactivate staff (`DELETE /users/:id`).
9. **Legal Pages** (`src/pages/terms.html`, `src/pages/privacy.html`)
   - Terms & Conditions and Privacy Policy covering both the Desktop Software and Flutter Mobile App, developed by **Silverlines**.

---

## 3. Backend REST API Reference

Default base URL in `src/api.config.js`: `http://45.88.189.93:10004` (public server; configurable in app).

### Auth & Users (`/users`)
- `GET /` -> `"Yogi Orthopadic api is live.."` (200 text/plain)
- `POST /users/login`
  - Body: `{ "username": "string", "password": "string" }`
  - Response `201`: `{ "message": "Login successfully", "token": "<jwt>", "user": { "user_id": 1, "username": "admin", "role": "superadmin", "record_status": true } }`
- `POST /users/logout`
  - Header: `Authorization: Bearer <token>`
- `GET /users` -> `User[]` (`user_id`, `username`, `role`, `record_status`, `created_at`, `updated_at`; includes `has_readable_password` when called with verified `superadmin` Bearer token)
- `GET /users/:id/password` -> REQUIRES header `Authorization: Bearer <superadmin_jwt>`. Returns `{ user_id, username, role, available, password, message }` for superadmin viewing; returns `403 Forbidden` for non-superadmin.
- `POST /users` -> `{ "username": "string", "password": "string (min 6)", "role": "superadmin" | "admin" | "manager" }`
- `PATCH /users/:id` -> partial `{ username?, password?, role? }`
- `DELETE /users/:id` -> soft-deactivates user (`record_status = false`)

### Patients / Chalans (`/customers`)
- `GET /customers` -> `Customer[]` (active records, newest first)
- `GET /customers/:id` -> `Customer`
- `POST /customers`
  - Body:
    ```json
    {
      "name": "Rahul Patel",
      "mobile": "7016849688",
      "address": "12 Patel Society",
      "city": "Rajkot",
      "age": 42,
      "gender": "male",
      "problem_type": "Knee Ligament Brace",
      "doc_name": "Dr. Mehta",
      "remark": "Follow-up after two weeks",
      "date": "2026-12-08",
      "set_remind_date": "2026-12-22",
      "costing": 2440,
      "product_amount": 2000,
      "gst_percent": 12,
      "gst_amount": 240,
      "service_charge": 200,
      "total_amount": 2440,
      "advance_amount": 1000,
      "remaining_amount": 1440,
      "add_uid": 1
    }
    ```
- `PATCH /customers/:id` -> partial fields (pass `null` to clear nullable fields such as `set_remind_date`)
- `DELETE /customers/:id?delete_uid=1` -> soft-deletes record (`record_status = false`)
- `POST /customers/:id/images` -> `multipart/form-data` with field `images` (1–10 image files, max 5MB each)
- `DELETE /customers/:id/images/:imageId` -> deletes photo record and stored file

#### `Customer` Response Shape
```json
{
  "chalan_id": "1",
  "name": "Rahul Patel",
  "mobile": "7016849688",
  "address": "12 Patel Society",
  "city": "Rajkot",
  "age": 42,
  "gender": "male",
  "problem_type": "Knee Pain",
  "doc_name": "Dr. Mehta",
  "remark": "Patient requires knee support",
  "date": "2026-09-01",
  "set_remind_date": "2026-10-01",
  "costing": 2440,
  "product_amount": 2000,
  "gst_percent": 12,
  "gst_amount": 240,
  "service_charge": 200,
  "total_amount": 2440,
  "advance_amount": 1000,
  "remaining_amount": 1440,
  "images": null,
  "add_uid": 3,
  "delete_uid": null,
  "record_status": true,
  "created_at": "2026-09-15T04:47:30.196Z",
  "updated_at": "2026-09-15T04:47:30.196Z",
  "customer_images": [
    {
      "image_id": 1,
      "customer_id": "1",
      "image_path": "/cust_image/1796700000-123.jpg",
      "original_name": "xray.jpg",
      "created_at": "2026-09-15T04:47:44.553Z"
    }
  ],
  "add_user": {
    "user_id": 3,
    "username": "manager",
    "role": "manager"
  }
}
```
> Note: `chalan_id` and `mobile` may serialize as strings due to SQL `bigint` mapping in TypeORM; parse defensively (`toString()`) in Dart `fromJson`.

### Backup (`/backup`)
- `GET /backup/summary` -> `{ database, engineVersion, exportedAt, totalTables, totalRows, tables: [{ table, rowCount, columns }] }` *(Backend-only metadata; do **not** display raw DB names, engine versions, or SQL table/column lists in the UI — show Software Overview + Active Patients & Staff counts instead, matching `Settings.html`.)*
- `GET /backup/csv` -> UTF-8 BOM `.csv` stream with `Content-Disposition: attachment; filename="yogi-orthopaedic-backup-....csv"`
- `GET /backup/json` -> JSON object containing all tables and rows (excluding `users.password`, `users.password_encrypted`, and `users.token`)

---

## 4. Structured Bill PDF & Sending PDF to WhatsApp in Flutter

Reference layout in [src/components/bill-template.js](./src/components/bill-template.js) and full copy-ready Flutter/Kotlin snippets in [one.txt](./one.txt):
- Build the identical A4 invoice layout in Dart using `pdf` + `printing`:
  - Top banner in `#0F2A2E` (`Invoice` left, circular `image.png` + `YOGI ORTHOPAEDIC Appliances & Care Shop` right) + `#9A4224` terracotta stripe.
  - `Bill to` (patient name, address/city, mobile, age/gender, referring doctor) & invoice metadata (`Invoice# BILL-<chalan_id>`, `Chalan# #<id>`, `Date`, `Follow-up`).
  - Itemized table (`01` Orthopaedic Appliance at `product_amount`, `02` Service & Custom Fitting Charge at `service_charge` if > 0).
  - Totals breakdown: `Subtotal`, `GST (<gst_percent>%)`, **`Total Amount`**, `Less: Advance`, **`Remaining Due`**, plus Payment Info status (`FULLY PAID` / `ADVANCE PAID · BALANCE DUE` / `PAYMENT PENDING`), Terms & Authorised Sign, and bottom banner.
- **Sending Bill PDF via WhatsApp**:
  - Plain `wa.me` / `whatsapp://send` links only support text, **not** PDF file attachments.
  - On **Android**, save the generated `.pdf` file to temp storage via `path_provider` and launch a `MethodChannel` `Intent(Intent.ACTION_SEND)` with `FileProvider` URI, `type = "application/pdf"`, `setPackage("com.whatsapp")` (or `"com.whatsapp.w4b"`), `EXTRA_STREAM`, `EXTRA_TEXT` (caption), and `putExtra("jid", "91<10digits>@s.whatsapp.net")` to open that exact customer's WhatsApp chat with the PDF attached (see [one.txt](./one.txt) Section 3 for full `AndroidManifest.xml`, `file_paths.xml`, and Kotlin code).
  - On **iOS / Fallback**, use `share_plus` (`Share.shareXFiles([XFile(pdfPath, mimeType: 'application/pdf')], text: caption)`).

---

## 5. Multi-Device Auto-Refresh Sync (Desktop ↔ Mobile App)

Reference implementation in [src/components/auto-sync.js](./src/components/auto-sync.js):
- Use `Timer.periodic(const Duration(seconds: 10), ...)` when the screen is active/visible, **pause** polling when backgrounded, and trigger an immediate refresh on app resume via `WidgetsBindingObserver.didChangeAppLifecycleState(AppLifecycleState.resumed)`.
- Compare a lightweight response signature/hash before calling `setState()` so open forms, search inputs, modals, and revealed passwords are never reset unless remote records changed.

---

## 6. Superadmin Readable Staff Passwords (In-App Feature)

- Passwords entered when creating (`POST /users`) or updating (`PATCH /users/:id`) users are stored as a `bcrypt` login hash **plus** an AES-256-GCM recoverable copy (`password_encrypted`), and legacy accounts backfill automatically on next `POST /users/login`.
- Only show **Show Password / Copy / Set Password / Deactivate** actions on staff rows when logged-in `user.role == "superadmin"`.
- Fetch password on demand via `GET /users/:id/password` with header `Authorization: Bearer <jwt_token>`; if `available == false` (legacy user hasn't signed in since upgrade), prompt to assign a fresh password with `PATCH /users/:id`.

---

## 7. Brand Credit ("Silverlines") & Legal Pages

- **Footer Credit**: Show **`Developed by SILVERLINES`** in the bottom-right corner across screens (matching [src/components/footer.js](./src/components/footer.js) and [src/pages/login.html](./src/pages/login.html)), alongside **Terms & Conditions** and **Privacy Policy** links.
- **Settings Screen**: Hide database names (`yogi_orthopadic`, SQL engine/tables); display **Software Platform**, **Developed By: Silverlines**, **Active Shop Records (`X Patients · Y Staff`)**, **Auto-Sync Status**, **Software Overview cards**, and **`BACKUP DATA (.CSV)`** action.
- **Legal Pages**: Implement in-app **Terms & Conditions** and **Privacy Policy** screens matching the text in [src/pages/terms.html](./src/pages/terms.html) and [src/pages/privacy.html](./src/pages/privacy.html) (accessible from Login, Footer, and Settings).

---

## 8. Exact Checklist of Files to Share with Your Flutter Developer

Share the **`yogi/`** frontend folder (excluding `node_modules/` and `dist/`) — or send these key reference files from `yogi/`:
1. **`FLUTTER_HANDOFF.md`** *(Primary build guide — screens, API contracts, payloads, roles, billing formulas, auto-sync, and legal specs)*
2. **`Design.md`** *(Color tokens `#0F2A2E` / `#0F766E` / `#9A4224`, typography, and module overview)*
3. **`one.txt`** *(Copy-ready Flutter/Android Kotlin `FileProvider` + `Intent` & `share_plus` PDF WhatsApp integration guide)*
4. **`src/api.config.js`** *(Live backend API URL: `http://45.88.189.93:10004`)*
5. **`src/assets/`** (`image.png`, `yogi.ico`, `Yogi256.ico` — *App launcher icon & invoice/splash logo*)
6. **`src/components/bill-template.js`** *(Exact structured A4 GST Invoice layout & calculation math)*
7. **`src/components/auto-sync.js`** *(Cross-device 10s background refresh pattern)*
8. **`src/pages/*.html`** *(Visual UI reference for all screens: `login.html`, `splashscreen.html`, `Dashboard.html`, `Customer.html`, `Reminder.html`, `whatsapp.html`, `Settings.html`, `terms.html`, `privacy.html`)*
