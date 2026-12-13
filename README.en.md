[Türkçe](README.md) | **English**

# 🎒 Okul Araçları (School Tools)

A collection of **browser-based** school tools for principals, teachers and students. No installation, account or server is required. Data stays on your device (in the browser's `localStorage`) and is not transmitted anywhere.

## Introduction videos

- 🧑‍🏫 [For teachers (57 sec)](https://akm-8byte.github.io/okul-araclari/tanitim/okul-araclari-ogretmen.mp4): Enter a class list once and prepare attendance records, seating arrangements and grade sheets.
- 🏫 [For principals (59 sec)](https://akm-8byte.github.io/okul-araclari/tanitim/okul-araclari-mudur.mp4): Timetables, duty schedules, common exam planning and documents.

The videos are silent, with narration presented as subtitles. Source materials and reproduction instructions: `tanitim/video/SPEC.md`.

## Features

- 🔒 **Privacy:** Student lists and other data never leave the device.
- 📚 **Shared class lists:** Enter students once on the My Classes (Sınıflarım) page and reuse them across all tools.
- 💾 **Backup / restore:** Export all data to one JSON file and transfer it to another device.
- 🖨️ **Printing and Excel export:** Most schedules and documents are ready to print.
- 🌗 Light/dark themes and 📱 a mobile-friendly interface.
- 🔎 Search and filter by role (student, teacher or principal) on the homepage.

## Tools

| Tool | Description |
|---|---|
| 📚 My Classes | Manage class and student lists (including gender information) |
| 🪑 Classroom Seating Plan | Automatically assign students to desks according to rules (separate seating, front row, gender arrangement) |
| 🧮 Grade / Average Calculator | Course, semester, year-end and weighted averages |
| 📊 Class Grade Sheet | Grades, averages, statistics and Excel export |
| 🎯 LGS / YKS Score Calculator | Net scores and estimated Turkish LGS, TYT and AYT exam scores |
| 📋 Attendance Sheet | Track absences and receive threshold warnings |
| 🗂️ Annual Plan Generator | Distribute units and learning objectives across weeks |
| 📅 Special Days and Weeks | Assigned teacher schedules and posters |
| 🗓️ School Timetable | School-wide schedules without teacher conflicts |
| 🛡️ Duty Schedule | Distribute duties fairly |
| 🏛️ Common Exam Seating Plan | Room allocation, door lists and signature sheets |
| 🎲 Random Student Picker | Animated, fair selection |
| 👥 Group Generator | Balanced groups and leader selection |
| ⏳ Classroom Timer | Projectable countdown timer and stopwatch |
| 📢 Announcement Poster | Printable poster templates |
| 📝 Meeting Minutes | Agenda, decisions and signature table |
| ✉️ Official Letters and Petitions | Templates for leave, excuses, trip permission and more |
| 🏅 Documents and Certificates | Appreciation, achievement and participation certificates; batch output |
| ✅ Event Attendance List | Signed participation lists with parental permission |

## Usage

There are three ways to use the tools; all work offline.

**1. Portable (Windows, no installation)**
1. Click the green **Code** button at the top of the repository, then **Download ZIP**.
2. Extract the downloaded ZIP using **Extract All** (do not run it directly from the archive). You can move the folder anywhere, including a USB drive.
3. Double-click `Baslat.bat` in the folder. The launcher opens the application from this folder on your own computer (127.0.0.1) without connecting to the internet. If Windows displays a security warning, verify that the download and script are trustworthy before running it.

The application opens in an Edge or Chrome window. Data is stored in the folder's `veri/` directory and moves with the folder. Closing the window also shuts down the local server.

> ⚠️ The `veri/` directory contains unencrypted student lists and grades. Remove it before sharing or archiving the folder. If using a USB drive, keep it secure and encrypt it where possible (e.g. with BitLocker).

**2. Install as an app (PWA)**
On the [live site](https://akm-8byte.github.io/okul-araclari/), click **📲 Install app** (Uygulama olarak kur) at the bottom of the homepage or your browser's Install icon. On a phone, select Add to Home Screen. After the first visit, the app also works offline.

**3. Development / local server**

```bash
python -m http.server 8000
```

Open `http://localhost:8000`. Double-clicking `index.html` also works, but offline caching is only enabled over HTTP/HTTPS.

> In portable mode, data is stored in `veri/` rather than the browser profile. Regular backups are still recommended.

## Project structure

```
index.html             Homepage (tool list, search, role filter)
araclar/               Independent HTML page for each tool
assets/
  common.js            Shared helpers (storage, class lists, backup, themes, SW registration)
  style.css            Shared styles
  belirli-gunler.js    Special days and weeks data
  fonts/, fonts.css    Nunito font (local copy)
  vendor/              xlsx and qrcode libraries (local copies)
  icons/               Application icons
manifest.webmanifest   PWA manifest
sw.js                  Service worker (offline cache)
Baslat.bat, sunucu.ps1 Portable Windows launcher
ornek-okul-yedek.json  Sample backup for testing
```

## Try with sample data

Import `ornek-okul-yedek.json` using the **💾 Backup / restore** (Yedekle / Geri yükle) link on the homepage to try the tools with sample classes and students.

## Technologies

Vanilla HTML, CSS and JavaScript; no build tool. [SheetJS](https://sheetjs.com) (Excel export, Apache-2.0), [qrcodejs](https://github.com/davidshimjs/qrcodejs) (MIT) and the Nunito font (SIL OFL 1.1) are bundled locally. A few decorative fonts for posters and certificates are loaded from Google Fonts on first use and then cached.

When adding a new tool, include it in the `PRECACHE` list in `sw.js` and increment `VERSION`.

## License

Copyright © 2026 Ahmet Kayra Maden.

The project's original source code is licensed under the [GNU Affero General Public License, version 3 (AGPL-3.0-only)](LICENSE). Use, modification and distribution, including commercial use, are permitted under the license terms. Corresponding source obligations apply to distributed modified versions and modified versions that interact with users over a network.

[Source code](https://github.com/AKM-8byte/okul-araclari)

Third-party libraries, fonts and other materials remain subject to their respective licenses.
