# TalaSahod – Payroll Estimator

A web app for estimating payroll: manage employees, calculate pay for one or many employees at once, save payslips, and view reports. Built with plain HTML, CSS and JavaScript, with Firebase (Authentication + Cloud Firestore) for accounts and cloud storage.

**Developer:** Princes Garcia, 1-BSIT-D

## Features
- **Accounts:** email/password and Google sign-in, "keep me signed in", forgot-password email, change password, delete account.
- **Dashboard:** totals, take-home chart by pay period, recent payslips, activity log, quick actions.
- **Calculate pay:** pick a pay period, then calculate one employee or several at the same time. Regular hours, overtime multipliers, allowances and editable deductions, with a full itemized breakdown. Save all payslips in one click.
- **Employees:** add, edit, search and filter; upload a photo or pick an avatar.
- **Payroll runs and Reports:** saved payslips, printable payslip, CSV export, yearly charts.
- **Pay tools:** Philippine contributions and tax estimate (SSS, PhilHealth, Pag-IBIG, TRAIN withholding tax), rate converter, 13th month pay estimate.
- **Rules:** edit overtime multipliers and default deductions.
- **Settings:** profile photo, company name (printed on payslips), language (English / Filipino and more), dark / light theme, backup and restore, sample data.
- **Offline mode:** the app opens without internet (service worker) and keeps your changes on the device until you reconnect. A status badge in the top bar shows Online / Offline / Saving.
- **Installable:** can be installed as an app from the browser (Install app button).
- **Design:** six preset color themes (Pink & Black, Purple & Pink, Purple & Black, Ocean Blue, Emerald Green, Sunset Orange) plus a Custom color picker with floating cards, a white sidebar with pill navigation, a top-bar search for employees and pages, and a dashboard side panel (profile, team, quick actions, activity). Light and dark modes.
- **Responsive and accessible:** works on phones, keyboard friendly, ARIA labels and live regions.

## Files
| File | Purpose |
|---|---|
| `index.html` | Page shell |
| `style.css` | All styles (dark and light themes) |
| `script.js` | The whole app and the Firebase backend layer (`FIREBASE_CONFIG` near the top of the backend section) |
| `languages.js` | Extra translations |
| `sw.js` | Service worker for offline use |
| `manifest.webmanifest`, `icon.svg` | Install-as-app support |
| `firestore.rules` | Security rules: each user can only read and write their own data |
| `FIREBASE_SETUP.md` | Step-by-step Firebase setup |

## Setup
1. Follow `FIREBASE_SETUP.md` (enable Email/Password and Google sign-in, create Firestore, publish `firestore.rules`, add your domain to Authorized domains).
2. Put your Firebase web config in `FIREBASE_CONFIG` in `script.js`.
3. Host the files on GitHub Pages or Vercel (static hosting, no build step).

## Notes
- Pay figures are estimates for planning, not official payroll or tax advice.
- Statutory estimates follow the 2025–2026 SSS, PhilHealth, Pag-IBIG and TRAIN schedules and should be verified with the agencies and BIR.
