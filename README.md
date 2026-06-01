# Convergence: The Development Economics Game

A browser-based turn-based strategy simulation where you guide an emerging economy toward developed-world standards over 50 years.

## Play

Open `index.html` in any modern browser. No build step, no server required.

## Concept

You are the Chief Development Strategist of a nation at a critical inflection point. Your mandate: transform this country into a modern developed state within a generation. Not just richer — *developed*. Universal education, functioning courts, clean water, reliable power, a social safety net, an innovation economy, and institutions that outlast any single leader.

## Features

- **6 Country Archetypes** — Coastal Trading Hub, Resource-Rich State, Agricultural Heartland, Post-Conflict Rebuilder, Island Digital Leapfrog, Continental Giant
- **8 Development Pillars** — Income, Institutions, Education, Health, Infrastructure, Social Protection, Environment, Innovation
- **50+ Policies** — From infrastructure mega-projects to institutional reform
- **45+ Events** — Economic shocks, climate disasters, tech breakthroughs, political crises
- **50-Year Timeline** — Guide your nation from 2025 to 2075
- **Development Index** — Track progress against developed-world benchmarks
- **Interactive SVG Maps** — Click regions, switch between development/economy/population views
- **Radar Charts & Benchmark Bars** — Visualize your development profile
- **Save/Load** — Progress saved to localStorage

## Tech Stack

- Vanilla HTML, CSS, JavaScript
- Canvas charts + SVG maps
- Google Fonts (Inter, Outfit)
- Zero dependencies, zero build tools

## Architecture

```
index.html          — Single entry point
css/style.css       — Design system
js/scoring.js       — Development index computation
js/charts.js        — Radar chart, sparklines, benchmark bars
js/countries.js     — 6 country archetypes
js/regions.js       — Region system + SVG maps
js/engine.js        — Core economic simulation
js/policies.js      — Policy definitions
js/events.js        — Event pool + triggers
js/ui.js            — UI controllers
js/main.js          — Game loop + save/load
```
