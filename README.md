# Minecraft Mapper

Minecraft Mapper is a world-to-map toolchain for Java and Bedrock Minecraft worlds. This repository contains the initial foundation: a versioned `.mcmap` package format, a Python package/validation CLI, and a browser-based interactive map prototype.

## Website

The GitHub Pages entry point is `/index.html`. The current viewer is an illustrative prototype with drag-to-pan, zoom, cursor coordinate readout, and example POI markers. It does not yet parse real Minecraft world files.

## Current status

Implemented:
- `.mcmap` v1 ZIP archive format with `manifest.json`.
- Package creation, inspection, and validation CLI.
- World-coordinate/pixel-coordinate conversion helpers.
- Browser map prototype.
- Price rounding helper for direct FX conversion rounded upward to the next multiple of 10.
- Architecture and format documentation.

Not implemented yet:
- Real Java Anvil region-file and NBT parsing.
- Bedrock LevelDB parsing.
- Real chunk rendering and multi-zoom tile generation.
- Server synchronization agent and cloud service.
- Google OAuth, persistent permissions/POIs/territories, payments, and production hosting.

## Local development

Requirements: Python 3.10+ and a modern browser.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -e .
mcmap create-demo examples/demo.mcmap --name "Mapper Demo" --edition java
mcmap validate examples/demo.mcmap
python -m unittest discover -s tests -v
```

Open `index.html` in a browser to try the web prototype.

## Product decisions
- Java and Bedrock are intended targets.
- Published maps use unique 10-digit lookup codes; codes are identifiers, not admin credentials.
- Code-based map access.
- Admin tools: places, spawn, rectangle and polygon territories.
- Players can create private waypoints.
- Automatic synchronization can be paused/resumed without affecting the Minecraft server.
- Central hosting.
- Base subscription: US$50 per server/month. Local currency uses direct FX conversion rounded up to the next multiple of 10; taxes and payment fees are disclosed separately.

## Repository layout
- `index.html`, `styles.css`, `app.js`: GitHub Pages website prototype.
- `apps/web/`: original web prototype.
- `packages/mcmap_core/`: package format, validation and coordinate helpers.
- `docs/`: architecture and .mcmap format documentation.
- `tests/`: automated tests.
