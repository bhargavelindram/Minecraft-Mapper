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

## Java world importer (first implementation)

A first working Java Edition import/export pipeline now lives in `tools/mcmap_import.py`. It uses only Python's standard library.

### Import a world

1. Make a backup of the Minecraft world.
2. Locate the extracted Java world folder containing `level.dat` and `region/` (do not point it at the ZIP file itself).
3. Run:

```bash
python3 tools/mcmap_import.py import-java "/path/to/your/world" "./exports/my-world.mcmap" --name "My Server"
```

4. Validate the package:

```bash
python3 tools/mcmap_import.py validate "./exports/my-world.mcmap"
```

The v1 package is a ZIP container containing `manifest.json`, a rendered `map.png` overview (one pixel per block), and `chunks/*.json` with section palettes and all 4096 block palette indices per section. That retained block data is the basis for detailed building display and future zoom tiles.

### Current importer scope

- Java Edition Anvil region files (`.mca`) and compressed NBT chunks.
- Modern block-state palettes (Java 1.13+ format).
- Top-down surface rendering that reads actual block states, including player-built structures.
- Versioned `.mcmap` v1 package and structural validation.
- Standard-library-only implementation.

Not supported in this first pass: Bedrock worlds, pre-1.13 numeric block chunks, external `.mcc` chunk streams, LZ4-compressed chunks, and very large overview images that require tiled output. The importer currently skips unreadable/unsupported chunks rather than modifying the source world. Work on compatibility, tiled rendering, and real-world fixture coverage is next.
