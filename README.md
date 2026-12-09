# MM Extract

MM Extract is an Expo mobile app for turning public documentation websites into formal Myanmar-language learning material. It extracts a starting page, crawls discoverable same-origin HTML pages within the permitted path scope, preserves each page as Markdown, translates full content, and exports a ZIP archive.

The app keeps two workflows separate:

- **Full Archive** preserves the complete crawl, including pages that are not suitable for a presentation.
- **Deck Builder** helps select a smaller set of useful pages for a PowerPoint-ready outline without deleting anything from the archive.

## Features

### Documentation extraction

- Accepts public `http://` and `https://` documentation URLs.
- Detects HTML, JSON, and plain-text responses before parsing.
- Explains common HTML-as-JSON failures such as `JSON Parse error: Unexpected character: <`.
- Shows crawl progress, discovered page count, queue size, and failed-page count.
- Reuses the initial HTML response instead of fetching the starting page twice.
- Crawls same-origin pages within the starting path scope and skips assets, login routes, action URLs, and downloadable binaries.
- Records inaccessible or failed pages instead of silently dropping them.

### Full Myanmar translation

Translation preserves the complete source structure rather than producing a short summary. Headings, subheadings, lists, examples, warnings, qualifiers, formulas, links, code blocks, technical terms, UI labels, commands, URLs, filenames, and error messages remain available in the original order.

Technical terms are protected during translation when they should remain exact, including product names, programming terms, commands, URLs, and Markdown code spans.

### Full Archive export

The Full Archive export creates `MM-Extract-all.zip` with:

- `000-manifest.md` containing crawl details and generated file names.
- One stable numbered Markdown file per crawled page.
- Translated content followed by the original English Markdown when translation is available.
- Failed-page records in the manifest.

The app does not silently fall back to sharing a single Markdown file when ZIP creation fails.

### Deck Builder

Deck Builder is a selection layer over the Full Archive. It does not remove or modify crawled Markdown files.

It provides:

- Recommended pages based on page length and content structure.
- Automatic exclusion hints for index pages, short pages, error pages, and duplicate content fingerprints.
- Category grouping based on the URL hierarchy, such as `tutorial`, `how-to`, `explanation`, `reference`, and `topics`.
- Search by page title or URL.
- Checkbox selection for individual pages.
- An Excluded pages section so automatic filtering can be reviewed.
- Translation of selected pages only, avoiding unnecessary translation work for the rest of the archive.
- `MM-Extract-deck-outline.zip`, containing `000-deck-outline.md` and the selected Markdown pages.

The duplicate detector is a deterministic heuristic based on page title and an initial content fingerprint. Review the Excluded pages section before exporting an important deck.

## Typical workflow

1. Enter a public documentation URL in the Source screen.
2. Start extraction and wait for the crawl to finish. Pages appear progressively in Review while crawling continues.
3. Use **Full Archive** to inspect all discovered pages, search titles or URLs, translate the complete archive, and export every page.
4. Use **Deck Builder** to inspect recommended and excluded pages.
5. Select the pages needed for the presentation.
6. Translate only the selected pages.
7. Export the selected pages as a Deck Outline ZIP.

## Project details

| Property | Value |
| --- | --- |
| App name | MM Extract |
| Expo slug | `mmextract` |
| Version | `1.0.1` |
| Android package | `space.manus.mmextract.t110346254726430` |
| Expo SDK | 58 |
| Framework | Expo Router + React Native |
| Language | TypeScript |
| Metro port | `8081` |
| API port | `3000` |

## Project structure

```text
app/
  (tabs)/
    index.tsx       # Source, Review, Full Archive, Deck Builder, and Export UI
    _layout.tsx     # Tab shell
  _layout.tsx       # Root layout and providers
lib/
  mm-pipeline.ts    # HTML extraction, crawling, Markdown conversion, translation
  mm-files.ts       # ZIP creation and system share-sheet integration
server/              # Initialized server and API starter
assets/images/       # App icon, splash, Android, and web assets
app.config.ts        # Expo identity, version, package, and plugins
eas.json             # EAS APK profiles
.github/workflows/   # GitHub Actions Android APK workflow
```

## Local development

Install dependencies:

```bash
pnpm install
```

Run the checks:

```bash
pnpm check
pnpm lint
```

Start the API server and Expo Metro web/mobile process:

```bash
pnpm dev:server
pnpm dev:metro
```

Or start both processes together:

```bash
pnpm dev
```

The managed project expects the API on port `3000` and Metro/Expo on port `8081`. Do not hardcode private environment values or tokens in source files, shell commands, screenshots, or commits.

## Expo Go preview

Expo Go preview runs the current development bundle on a physical Android or iOS device without creating an APK.

1. Install Expo Go from Google Play or the App Store.
2. Open the MM Extract project in the Manus Dashboard.
3. Open the mobile preview panel and choose the Expo connection option.
4. Wait until the runtime environment is prepared.
5. Scan the current QR code with Expo Go.
6. Wait for Metro to bundle the app.

Use the newest QR code after restarting Metro or changing the project runtime. The phone and the preview session must use the connected Expo account.

The project runtime must load saved private environment values before Expo Go starts. A token such as `EXPO_TOKEN` must remain in the private runtime environment and must never be copied into this README, source code, logs, screenshots, or commits.

If Expo Go cannot connect, confirm that both declared processes are running:

```text
Metro / Expo: 8081
API server:  3000
```

Restart only the declared `metro` process when Metro needs a refresh. Keep the API process running unless the API itself is unavailable.

## Android APK builds

### Manus Dashboard build

1. Open the MM Extract project in the Manus Dashboard.
2. Open Version history.
3. Select the desired checkpoint.
4. Choose **Build → Android APK (Personal Use)**.
5. Download the completed APK from the build result.

### EAS preview APK

The `preview` profile in `eas.json` creates an installable Android APK:

```bash
pnpm dlx eas-cli@latest build --platform android --profile preview
```

The build requires an authenticated Expo environment. Keep the Expo token outside the repository.

### GitHub Actions APK build

The repository includes `.github/workflows/build-android.yml`. The workflow:

- Runs on manual dispatch or when a `v*` tag is pushed.
- Installs dependencies with the project pnpm lockfile.
- Runs the EAS `preview` profile for Android.
- Waits for the build to finish.

Configure the repository secret `EXPO_TOKEN`, then use **Actions → Build Android APK → Run workflow**. Never place the token directly in the workflow file.

## Versioning

Update the Expo version in `app.config.ts` before creating a new release build:

```ts
version: "1.0.1",
```

Run the checks, commit the version change, push it to `main`, and build from the resulting checkpoint or commit.

## Security and privacy

MM Extract is intended for public documentation URLs. Do not enter private pages that require interactive login unless the runtime has an authorized access path. Do not commit passwords, OAuth codes, Expo tokens, GitHub tokens, API keys, or other credentials.

## License

Add the repository's chosen license before publishing the project for public reuse.
