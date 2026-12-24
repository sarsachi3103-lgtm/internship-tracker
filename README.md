# InternTrack — Internship Application CRM

A lightweight, browser-based dashboard built to track internship applications, filter by hiring stage, and monitor response rates in real time.

🔗 **Live Demo:** https://sarsachi3103-lgtm.github.io/internship-tracker/

![InternTrack Dashboard Preview](screenshot.png)

## Features
- **Application CRUD:** Add, update hiring stages inline, and delete entries without page reloads.
- **Live Analytics & Chart:** Automatically calculates total applications, interviews, offers, response rate, and renders an interactive Chart.js doughnut breakdown.
- **Instant Search & Filtering:** Filter applications in real time by company name, role, or status.
- **Zero-Setup Demo Mode:** One-click **Load Demo Data** button so reviewers can test the dashboard immediately.
- **Browser Persistence:** Saves all entries locally using the Web Storage API (`localStorage`) with XSS-safe HTML escaping.

## Tech Stack
- **Frontend:** HTML5, CSS3 (Grid & Flexbox), Vanilla JavaScript (ES6+)
- **Data Visualization:** Chart.js
- **Hosting:** GitHub Pages

## Run Locally
1. Clone the repository:
