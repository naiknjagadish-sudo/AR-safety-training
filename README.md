# AR-Based Vocational Training Simulator for Industrial Safety in Mining and Manufacturing

**AR Safety** is an interactive, browser-based vocational safety learning portal for mining and manufacturing training. It enables engineering students, mining workers, manufacturing operators, vocational trainees, and safety instructors to practice industrial hazard awareness, Personal Protective Equipment (PPE) selection, 3D/AR workplace inspection, emergency response steps, and safety knowledge verification in a low-risk environment.

> **Educational Training Disclaimer:**  
> This application is strictly an **educational training tool**. It must never be treated as a substitute for formal workplace risk assessments, approved site Standard Operating Procedures (SOPs), qualified supervision, or facility emergency response plans.

---

## Project Folder Structure

```text
saferAR Project/
├── index.html              # Single-page portal shell, dark navy sidebar, modals, import map
├── assets/
│   └── images/             # Attributed Wikimedia Commons industrial photos (served locally, zero CORS issues)
├── css/
│   ├── main.css            # Core industrial layout, dark navy sidebar, responsive rules
│   └── components.css      # Cards, scenario checklists, 3D simulator HUD, AI vision stage, tables
├── js/
│   ├── data.js             # Curriculum content, 8 PPE specs, 9 hazard drills, 5 emergency drills, 24-question bank, photo attributions
│   ├── i18n.js             # Multilingual UI & core curriculum dictionary (English, Kannada / ಕನ್ನಡ, Hindi / हिन्दी)
│   ├── storage.js          # LocalStorage persistence layer (structured for future Firebase/API migration)
│   ├── simulator.js        # Three.js 3D Mining & Manufacturing environments, WebXR session support & Camera Overlay fallback
│   ├── ai-ppe.js           # TensorFlow.js + COCO-SSD browser computer vision demo & custom PPE model hook
│   ├── views.js            # View renderers and interactive controllers for all 10 portal sections
│   └── app.js              # Hash router, topbar/sidebar state, attribution modal, resource cleanup
└── README.md               # Setup, VS Code run instructions, architecture, and limitations
```

---

## How to Run in Visual Studio Code

Because the Three.js simulator uses modern ES Module imports (`<script type="module">`) and browser Camera / WebXR APIs require a **secure context** (`http://localhost` or `https://`), run the project through a local HTTP server rather than opening `index.html` via `file://`.

### Method 1: VS Code Live Server Extension (Recommended)
1. Open **Visual Studio Code**.
2. Go to **File → Open Folder...** and select the `saferAR Project` directory.
3. Install the **Live Server** extension by Ritwick Dey (Extension ID: `ritwickdey.LiveServer`) from the VS Code Extensions Marketplace (`Ctrl+Shift+X`), if not already installed.
4. Open `index.html` in the editor and click **Go Live** in the bottom-right VS Code status bar (or right-click `index.html` → **Open with Live Server**).
5. Your browser will open `http://127.0.0.1:5500/index.html` (or `http://localhost:5500/`).

### Method 2: Built-in Terminal with Python (No Extensions Required)
1. Open the `saferAR Project` folder in Visual Studio Code.
2. Open the integrated terminal (`Ctrl+\``).
3. Run:
   ```bash
   python -m http.server 8000
   ```
4. Open your browser and navigate to:
   ```text
   http://localhost:8000
   ```

> **Important Note on Camera & WebXR Permissions:**  
> Browsers block `navigator.mediaDevices.getUserMedia` (camera preview / AI vision) and `navigator.xr` (WebXR AR) on `file://` URLs and plain `http://` LAN IP addresses. Always use **`http://localhost:...`**, **`http://127.0.0.1:...`**, or **`https://`** when testing camera or WebXR features.

---

## Implemented Features (9 Portal Views + Multilingual & Theme Controls)

1. **Dashboard (`#dashboard`)**
   - Learner welcome card, editable profile, truthful distinction between **Sample Demo Data** and a **Live Local Session** (`Start Clean 0%` option).
   - Dynamic KPIs: completed modules (`X / 6`), overall learning progress percentage, earned points, and best assessment score.
   - Recent activity feed, dynamically suggested upcoming activities, quick module launch cards, **Start Training** CTA, and **"Why Choose Our Training Platform?"** 7-point benefit overview.
2. **Training Modules (`#modules`)**
   - Filterable catalog of all 6 modules with open-licensed industrial photography, completion toggles, and objectives.
3. **Mining Safety (`#mining`)**
   - Covers all 8 core topics (underground awareness, rockfall/ground control, ventilation & gas, heavy equipment blind zones with NIOSH diagram, electrical safety, PPE, unsafe access, emergency communication) plus 4 interactive decision scenarios.
4. **Manufacturing Safety (`#manufacturing`)**
   - Covers all 8 core topics (machine guarding, rotating machinery & LOTO, electrical safety, hot-work fire prevention, chemical safety/SDS, material handling, spills/housekeeping, emergency procedures) plus 4 interactive shop-floor scenarios.
5. **AR & 3D Simulator (`#simulator`)**
   - Built with **Three.js (`v0.160.0`)** + `OrbitControls`.
   - Two full 3D environments (**Underground Mine Drift** and **Manufacturing Workshop Floor**), each with **5 clickable 3D hazard markers**, toggleable projected 3D labels, safety instructions, and checkpoint verification quizzes.
   - **WebXR `immersive-ar` check & session support** on capable devices (e.g., ARCore Android Chrome) with automatic desktop/unsupported 3D fallback.
   - **Optional Camera Preview Overlay Fallback** (requested only on click) clearly labeled as an **unanchored simulated overlay**, with error handling for denied/missing/busy cameras.
6. **PPE Training & AI Demonstration (`#ppe`)**
   - Complete guide for **8 PPE items** (Helmet, Goggles, Gloves, Footwear, High-Visibility Vest, Respirator, Hearing Protection, Safety Harness) with fit notes and Risk Assessment notices.
   - **5 task-based PPE selection challenges** (including safety checks against wearing gloves near exposed rotating spindles).
   - **TensorFlow.js + COCO-SSD AI Vision Demo**: runs real object detection on webcam frames or uploaded images, explicitly labels detected persons with **`PPE status unknown (no validated PPE model connected)`**, and includes a documented adapter (`registerCustomPpeModel`) for connecting a future trained PPE model.
7. **Hazard Identification Practice (`#hazards`)**
   - 9 interactive scenarios (4 Mining + 5 Manufacturing) with sector filtering, immediate corrective reasoning, retry buttons, and progress recording.
8. **Emergency Response Training (`#emergency`)**
   - 5 multi-step emergency response drills (Fire, Electrical Accident, Chemical Spill, Mining Emergency, Workplace Evacuation) emphasizing alarms, isolation, muster points, and trained responders.
9. **Final Safety Assessment (`#assessment`)**
   - **24 multiple-choice questions** across all 5 domains with balanced answer positions (A/B/C/D), question navigator, immediate feedback & explanations, **75% pass mark (`18 / 24`)**, topic breakdown, retake support, and saved attempt history.
10. **Multilingual & Theme Preferences (Topbar)**
    - **Language Switcher**: Switch interface navigation, dashboard, benefits, modules, and core curriculum labels between **English**, **Kannada (`ಕನ್ನಡ`)**, and **Hindi (`हिन्दी`)** (persisted in `localStorage`).
    - **Light / Dark Mode Toggle**: Switch cleanly between light-grey/white industrial daylight mode and high-contrast dark slate mode (persisted in `localStorage`).

---

## Technical Limitations & Honesty Disclosures

- **Browser-Local Persistence:** Progress is saved solely in the current browser's `localStorage` (`forgesafe_ar_state_v1`) and is not synced across devices or user accounts. `js/storage.js` isolates storage methods for straightforward future migration to Firebase Auth / Firestore or a backend REST API.
- **Simulated 3D/AR Scenes:** The Three.js simulator displays pre-authored virtual training scenes. It does **not** scan, inspect, or detect real-world workplace hazards.
- **WebXR Hardware Dependency:** `immersive-ar` only launches on devices/browsers with WebXR AR runtime support (e.g., Android Chrome with Google Play Services for AR). Desktop browsers automatically default to Interactive 3D Mode and optional Simulated Camera Overlay.
- **Image Tracking (MindAR):** Marker-based MindAR tracking is omitted because reliable tracking requires printed physical markers and pre-compiled `.mind` descriptor targets distributed alongside the software.
- **AI Vision Model Scope:** The included TensorFlow.js **COCO-SSD** model is a general 80-class detector (`person`, `chair`, `bottle`, etc.) and does **not** detect hard hats, reflective vests, goggles, or safety footwear. PPE compliance is therefore never inferred or faked; it reports `PPE status unknown` until a validated PPE-specific TensorFlow.js model is connected via `window.FORGESAFE_AI_DEMO.registerCustomPpeModel(...)`.
- **External Assets & Offline Use:** Three.js, TensorFlow.js, Google Fonts, and Wikimedia Commons photographs load from public CDNs/servers. If run offline, inline SVG schematic fallbacks display for photographs and the UI remains functional, while CDN libraries (Three.js / TensorFlow.js) require internet access unless bundled locally.
