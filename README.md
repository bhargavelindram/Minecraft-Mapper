# Minecraft Mapper

Minecraft Mapper is a browser-based Minecraft Java world map viewer. The browser importer continues to process the uploaded world locally and renders the map; the rendered map image and heightmap are then stored in shared cloud storage.

## Shared map workflow

1. Sign in or create an account using the header button.
2. Choose Create Map and import a supported Java world ZIP or region files.
3. Choose whether the map is public or private when prompted.
4. A 10-digit code identifies the map across devices and accounts.
5. Public maps can be viewed by anyone with the code. Private maps require a signed-in invited member.
6. Admins can invite an existing Minecraft Mapper account by email from the map toolbar.

## Backend

- Neon Managed Better Auth for email/password accounts.
- Neon Postgres stores world metadata, map codes, memberships, and annotations.
- Private Neon Object Storage bucket stores rendered map PNGs and binary heightmaps.
- Neon Function `worldapi` issues short-lived signed file URLs and enforces map access.
- Public/private map access is controlled independently per world.

## Existing browser-only maps

Maps created before cloud sync remain in the original browser's IndexedDB. They are not automatically migrated. Open the original world and import it again while signed in to upload it to cloud storage. The previous local map remains available in that browser.

## Supported import scope

- Java Edition region files (.mca) with supported modern block-state palettes.
- Java world ZIP files containing `region/*.mca`.
- gzip, zlib, and uncompressed chunk data.
- Surface rendering from actual block data and block-derived terrain height.

Not supported yet:
- Bedrock .mcworld / LevelDB worlds.
- Legacy pre-1.13 block formats.
- External .mcc chunk streams and newer unsupported compression codecs.
- Full 3D rendering and streamed multi-level map tiles.
- Google OAuth production sign-in (email/password is enabled; shared Google credentials are development-only).

## Privacy

The original world ZIP is processed in the browser and is not uploaded as a full world archive. Only the rendered map image, heightmap, and map metadata are uploaded to cloud storage. Private map files are stored in a private bucket and accessed through short-lived signed URLs.

## Development

Serve the static website with an HTTP server. The cloud backend is deployed separately and its secrets remain server-side.
