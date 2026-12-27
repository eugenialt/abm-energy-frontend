# ABM4Energy Transition — Social Network

An interactive web prototype that transforms energy transition datasets into social network structures (nodes and edges), processes graph data on the backend, and visualizes stakeholder relationships in the browser.

**Live Demo:** [abm-energy-frontend.vercel.app](https://abm-energy-frontend.vercel.app)

---

## Overview

The energy transition involves complex interactions across politics, companies, research institutions, citizens, and technical systems. Raw datasets rarely make these relationships easy to interpret.

**ABM4Energy Transition — Social Network** addresses this by implementing an end-to-end pipeline:
1. **Data ingestion & cleaning** — preparing structured/semi-structured datasets for graph modeling.
2. **Network modeling & backend processing** — converting actors and interactions into a graph representation (nodes, edges, and attributes) and exposing them via an API / JSON format.
3. **Interactive web visualization** — rendering the social network graph so users can explore connections, select elements, and inspect relationship details.

### Research Questions
- **RQ1:** How can energy transition data be prepared to model relationships between key actors as a network of nodes and edges?
- **RQ2:** What technical architecture best supports automated data processing, graph generation, and web-based delivery?
- **RQ3:** Which interactive visualization approaches help users explore networks and understand stakeholder relationships effectively?

---

## Tech Stack

- **Frontend:** React, Vite, JavaScript, HTML5, CSS3, Interactive Graph Visualization (D3.js / Cytoscape.js)
- **Backend & Data Processing:** Python, Pandas, NetworkX, FastAPI / Flask, JSON
- **Tooling & Deployment:** Git, ESLint, Vercel

---

## Repository Structure

```text
abm-energy-frontend/
├── src/                  # React frontend source code & graph visualization components
├── public/               # Static assets and frontend datasets
├── back_end/             # Python data cleaning, analysis scripts, datasets, and backend logic
│   ├── analysis/         # Data & network analysis scripts
│   ├── back-end/         # Backend / processing modules
│   ├── data/             # Input and processed datasets
│   └── clean.py          # Data cleaning script
├── index.html            # Application entry point
├── package.json          # Frontend dependencies and scripts
└── vite.config.js        # Vite configuration
```

---

## Getting Started
Prerequisites
Node.js (v18+ recommended) & npm

Python 3.10+

#### 1. Run the Frontend
Bash
```
npm install
npm run dev
```

The app will be available locally at https://abm-energy-frontend.vercel.app.

#### 2. Backend & Data Processing (Python)
Navigate to the back_end directory to run data cleaning, analysis, or backend scripts:

Bash
```
cd back_end
python clean.py
```

#### Project Context
Developed as a 12-ECTS interdisciplinary study project (Studienprojekt, SS 2026) in the Digitalisierung–Innovation–Gesellschaft (DiG) program at the University of Salzburg (PLUS), supervised by Georg Weinberger.