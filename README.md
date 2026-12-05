# Minecraft Mapper

Minecraft Mapper is a browser-based Minecraft world map viewer. The website is hosted on GitHub Pages and processes supported Java world files locally in the visitor's browser.

## Current browser workflow

1. Open the website and choose **Create Map**.
2. Choose Java Edition and enter a server/world name.
3. Upload a Java world `.zip`, or select one or more `.mca` files from the world's `region/` folder.
4. The browser reads chunk data and renders a top-down surface map.
5. The map opens in the viewer and is saved in that browser's IndexedDB with a generated 10-digit lookup code.

Search codes and saved-world names are stored in the same browser. Browser-local maps do not automatically sync to other devices or users.

## Supported import scope (initial)

- Java Edition region files (`.mca`) with modern block-state palettes.
- Java world ZIP files containing `region/*.mca`.
- Chunk compression types gzip, zlib and uncompressed.
- Surface rendering from actual block data, including structures built from blocks.
- Terrain height is retained for map-click Y coordinates.

Not supported yet:
- Bedrock `.mcworld` / LevelDB worlds.
- Legacy pre-1.13 block formats.
- External `.mcc` chunk streams and newer/unsupported compression codecs.
- Full multi-level zoom tiles, detailed 3D geometry, and huge-world streaming.
- Server-side accounts, shared hosting, or cross-device sync.

## Run locally

Serve the static site with any local HTTP server (IndexedDB and browser file APIs work best on `http://localhost`):

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Privacy and storage

The uploaded world is read by JavaScript in the browser. The importer does not upload world files to GitHub or a Minecraft server. Rendered map images and height data are stored locally in browser IndexedDB. Clearing site data or using another browser/device means those locally saved maps will not be available there.

## Project status

The browser importer is an early implementation and still needs testing against real-world saves from multiple Java versions. Always keep a backup of your world. It never edits the source world.