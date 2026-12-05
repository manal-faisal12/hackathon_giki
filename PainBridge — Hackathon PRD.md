# PainBridge — Hackathon PRD

Dec 5, 2026 · @Muneeb

**Theme:** Inclusion & Accessibility · **Tagline:** Communicate pain without words.

## Problem Statement

Patients with language barriers, motor impairments, learning difficulties, or communication limitations cannot effectively describe pain to healthcare providers using conventional tools — written forms, verbal scales, or text-based symptom checkers. This breakdown leads to misdiagnosis, undertreated pain, and loss of patient dignity.

Current symptom apps assume the user can read, type, and speak fluently. **PainBridge removes those assumptions entirely.**

## Solution Overview

**PainBridge** is an accessible, visual-first medical symptom helper designed for people who cannot rely on text or speech. Using a body diagram, pictorial pain scales, and head-gesture navigation (via Eviacam), patients can communicate where they hurt, how much it hurts, and what type of pain they feel — entirely without typing or speaking.

The app then uses a smart symptom decision tree to ask medically relevant follow-up questions (e.g. chest pain → left arm pain → shortness of breath), producing a structured summary a healthcare provider can act on immediately.

## Core Features

**1. Body Diagram — Pain Location** A front/back human silhouette. The user hovers or gestures over the area that hurts. No typing, no drop-down menus.

**2. Visual Pain Scale (1–10)** Pictorial scale with illustrations at each level — from a resting face (1: nothing) to a person hit by a car (10: worst possible). Based on validated emoji/pictorial research from Mass General Hospital.

**3. Pain Quality Selector** After the scale, the user picks the type of pain from illustrated icons: 🔥 Burning · ⚡ Stabbing · 💪 Aching · 🌊 Throbbing. Removes need for vocabulary.

**4. Smart Symptom Decision Tree** Pre-built follow-up questions triggered by pain location. Examples:

- Chest pain → Left arm pain? → Shortness of breath? → (possible cardiac)
- Severe headache → Sudden onset? → Worst of your life? → (possible meningitis/stroke)
- Abdominal pain → Location + after eating? → (appendix vs gallbladder) All questions are purely visual — no text input required.

**5. Session Pain Timeline** Within one sitting, the patient can re-check their pain level. The app shows a simple trend graph (e.g. 8 → 6 → 9) which the provider can review. No push notifications or background timers needed.

**6. Urgency Triage Output** After symptom collection, the app shows a 3-tier result card:

- 🟢 Can wait — see a GP
- 🟡 See a doctor today
- 🔴 Go to emergency now

**7. Accessibility-First UI** All interactive elements have large click/dwell targets (≥80px). Compatible with Eviacam head-tracking, switch access, touchscreen, and standard mouse. No drag interactions anywhere.

## Team Roles & Responsibilities

### 🧑‍💻 Manal — Backend

- Build the symptom decision tree logic (pre-built condition-to-question mappings)
- Handle session state: tracking pain entries across a session for the timeline
- Generate the structured triage output (green / yellow / red) based on symptom inputs
- Ensure the backend can serve the front-end with the right question sequence based on body location selected

### 🎨 Minahil — UI/UX

- Design and build the body silhouette diagram (front/back, hoverable zones)
- Design the visual pain scale (1–10 with illustrations)
- Design pain quality icon selector (🔥 ⚡ 💪 🌊)
- Ensure all tap/click targets are ≥80px for Eviacam/switch access compatibility
- Design the triage output card (colour-coded result screen)
- Own the overall visual language: simple, calm, language-free

### 🧪 Fatima — Testing & Demo

- Write and run test cases for each symptom decision tree branch
- Test the full flow with Eviacam enabled (head-gesture navigation)
- Prepare and rehearse the live hackathon demo script
- Own the demo narrative: who the user is, what the problem is, what the app does
- Prepare fallback screenshots/recording in case of live demo failure

## Technical Stack

| Layer | Choice | Reason |
| --- | --- | --- |
| Frontend | React (web app) | Fast to build, easy to demo in a browser |
| Styling | Tailwind CSS | Quick large-target UI, accessible defaults |
| Body Diagram | SVG with clickable zones | Lightweight, no library dependency |
| Gesture Support | Eviacam (OS-level mouse) | No integration needed — large targets are enough |
| Symptom Logic | JSON decision tree (hardcoded) | Reliable, demoable, no AI latency |
| Session Timeline | In-memory state (React) | No backend needed for MVP |
| Triage Output | Rule-based scoring | Deterministic, explainable to judges |
| Hosting | Vercel / GitHub Pages | Free, instant deploy for demo day |

## Demo Plan & Scope

### What We Will Demo (5 minutes)

1. **Open the app** — show it loads with zero text required
2. **Select pain location** on the body diagram using mouse (show Eviacam as bonus mode)
3. **Rate pain 1–10** on the visual scale
4. **Select pain quality** from the icon picker
5. **Walk through 2–3 smart follow-up questions** (use the chest pain → heart attack branch — most dramatic)
6. **Show the session timeline** with 2–3 check-in entries
7. **Show the triage output card** (🔴 Go to emergency now)

### What We Are NOT Building

- Push notifications / background timers (scope cut)
- Real doctor integration
- Multi-language voice output (stretch goal only)
- Account/login system

### Pitch Framing

PainBridge is a **communication aid**, not a diagnostic tool. It helps patients describe symptoms to a doctor — it does not replace one. This keeps us legally safe and directly answers the hackathon theme: *"Can your intended user use it independently and with dignity?"*

### Judging Criteria Alignment

| Criterion | How We Address It |
| --- | --- |
| Removes a meaningful barrier | Language + motor barriers in pain communication |
| Serves underserved communities | Non-English speakers, motor-impaired users |
| Accessible by design | No text input, Eviacam-compatible, large targets |
| Independent use | Full flow completable without any help |
| Dignity | Pictorial, non-infantilising, calm visual design |
