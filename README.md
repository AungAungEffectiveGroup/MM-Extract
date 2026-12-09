# MM Extract

**English** — MM Extract is an Expo mobile app for turning public documentation websites into formal Myanmar-language learning material. It extracts a starting page, crawls discoverable same-origin HTML pages within the permitted path scope, preserves each page as Markdown, translates full content, and exports a ZIP archive.

**မြန်မာ** — MM Extract သည် public documentation website များကို formal မြန်မာဘာသာ သင်ယူရေးအထောက်အကူပြု material အဖြစ် ပြောင်းလဲပေးသော Expo mobile app ဖြစ်သည်။ စတင်သည့် page ကို extract လုပ်ပြီး ခွင့်ပြုထားသော path scope အတွင်း same-origin HTML page များကို crawl လုပ်ကာ page တစ်ခုချင်းစီကို Markdown အဖြစ် ထိန်းသိမ်းပြီး content အပြည့်အစုံကို ဘာသာပြန်ကာ ZIP archive အဖြစ် export ပြုလုပ်သည်။

> **🎨 Diagram Style** — All diagrams in this README use a **Dark & Golden** theme: `#0d0d0d` background, `#d4af37` gold borders, `#f5d77a` text, and `#ffd700` titles.  
> **Note:** GitHub's native Mermaid renderer may not fully apply the dark canvas in light mode. For pixel-perfect rendering, export as SVG using `mermaid-cli` (see [Diagram rendering](#diagram-rendering)).

---

## Features / အင်္ဂါရပ်များ

The app keeps two workflows separate: **Full Archive** preserves the complete crawl, including pages that are not suitable for a presentation; **Deck Builder** helps select a smaller set of useful pages for a PowerPoint-ready outline without deleting anything from the archive.

App သည် workflow နှစ်ခုကို သီးခြားထားရှိသည်။ **Full Archive** သည် presentation အတွက် မသင့်လျော်သော page များအပါအဝင် crawl တစ်ခုလုံးကို ထိန်းသိမ်းထားသည်။ **Deck Builder** သည် archive မှ မည်သည့်အရာကိုမျှ မဖျက်ဘဲ PowerPoint-ready outline အတွက် အသုံးဝင်သော page အနည်းငယ်ကို ရွေးချယ်ရန် ကူညီပေးသည်။

### Full Archive vs Deck Builder

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#0d0d0d",
    "primaryColor": "#1a1a1a",
    "primaryTextColor": "#f5d77a",
    "primaryBorderColor": "#d4af37",
    "lineColor": "#d4af37",
    "secondaryColor": "#141414",
    "tertiaryColor": "#0d0d0d",
    "fontFamily": "Inter, Segoe UI, sans-serif",
    "fontSize": "14px",
    "clusterBkg": "#111111",
    "clusterBorder": "#d4af37",
    "edgeLabelBackground": "#0d0d0d",
    "nodeBorder": "#d4af37",
    "nodeTextColor": "#f5d77a",
    "titleColor": "#ffd700",
    "mainBkg": "#1a1a1a"
  },
  "flowchart": {
    "curve": "basis",
    "padding": 18,
    "nodeSpacing": 45,
    "rankSpacing": 55,
    "htmlLabels": true
  }
}}%%
flowchart LR
    subgraph ARCHIVE["📦 Full Archive"]
        A1["🌐 Crawled Pages<br/><small>All discovered pages</small>"]:::dark
        A2["📝 Markdown Files<br/><small>Numbered + manifest</small>"]:::dark
        A3["🇲🇲 Full Translation<br/><small>Complete content</small>"]:::dark
        A4["✅ MM-Extract-all.zip"]:::success
        A1 --> A2 --> A3 --> A4
    end

    subgraph DECK["🎯 Deck Builder"]
        D1["🔍 Recommended Pages<br/><small>Based on length & structure</small>"]:::gold
        D2["🚫 Excluded Pages<br/><small>Index · short · error · duplicate</small>"]:::warn
        D3["☑️ Select Pages<br/><small>Checkbox selection</small>"]:::dark
        D4["🇲🇲 Translate Selected<br/><small>Only selected pages</small>"]:::dark
        D5["✅ MM-Extract-deck-outline.zip"]:::success
        D1 --> D3
        D2 --> D3
        D3 --> D4 --> D5
    end

    A1 -.->|"Selection layer"| D1
    A2 -.->|"Does not modify"| D3

    classDef gold fill:#1a1a1a,stroke:#d4af37,stroke-width:2px,color:#ffd700
    classDef dark fill:#141414,stroke:#8a6d1f,stroke-width:1.5px,color:#f5d77a
    classDef warn fill:#2a1a0a,stroke:#e0a020,stroke-width:2px,color:#ffcf6b
    classDef success fill:#142a14,stroke:#d4af37,stroke-width:2.5px,color:#b9f6ca
```

### Documentation extraction / Documentation extract လုပ်ခြင်း

- Accepts public `http://` and `https://` documentation URLs.
  သည် public `http://` နှင့် `https://` documentation URL များကို လက်ခံသည်။
- Detects HTML, JSON, and plain-text responses before parsing.
  parse မလုပ်မီ HTML၊ JSON နှင့် plain-text response များကို ခွဲခြားစစ်ဆေးသည်။
- Explains common HTML-as-JSON failures such as `JSON Parse error: Unexpected character: <`.
  `JSON Parse error: Unexpected character: <` ကဲ့သို့သော HTML-as-JSON အမှားများကို ရှင်းပြပေးသည်။
- Shows crawl progress, discovered page count, queue size, and failed-page count.
  crawl တိုးတက်မှု၊ ရှာတွေ့သော page အရေအတွက်၊ queue အရွယ်အစားနှင့် မအောင်မြင်သော page အရေအတွက်ကို ပြသသည်။
- Reuses the initial HTML response instead of fetching the starting page twice.
  စတင် page ကို နှစ်ကြိမ်ဆွဲယူခြင်းမပြုဘဲ ကနဦး HTML response ကို ပြန်လည်အသုံးပြုသည်။
- Crawls same-origin pages within the starting path scope and skips assets, login routes, action URLs, and downloadable binaries.
  စတင် path scope အတွင်း same-origin page များကို crawl လုပ်ပြီး asset၊ login route၊ action URL နှင့် ဒေါင်းလုဒ်လုပ်နိုင်သော binary များကို ကျော်သွားသည်။
- Records inaccessible or failed pages instead of silently dropping them.
  ဝင်ရောက်၍မရသော သို့မဟုတ် မအောင်မြင်သော page များကို တိတ်ဆိတ်စွာ ပစ်မချဘဲ မှတ်တမ်းတင်ထားသည်။

### Full Myanmar translation / မြန်မာဘာသာ အပြည့်အစုံ ဘာသာပြန်ခြင်း

**English** — Translation preserves the complete source structure rather than producing a short summary. Headings, subheadings, lists, examples, warnings, qualifiers, formulas, links, code blocks, technical terms, UI labels, commands, URLs, filenames, and error messages remain available in the original order. Technical terms are protected during translation when they should remain exact, including product names, programming terms, commands, URLs, and Markdown code spans.

**မြန်မာ** — ဘာသာပြန်မှုသည် အတိုချုပ် summary မဟုတ်ဘဲ source structure အပြည့်အစုံကို ထိန်းသိမ်းထားသည်။ heading၊ subheading၊ list၊ example၊ warning၊ qualifier၊ formula၊ link၊ code block၊ technical term၊ UI label၊ command၊ URL၊ filename နှင့် error message များကို မူရင်းအစီအစဉ်အတိုင်း ရရှိနိုင်ဆဲဖြစ်သည်။ Product name၊ programming term၊ command၊ URL နှင့် Markdown code span များအပါအဝင် တိကျစွာ ထားရှိသင့်သော technical term များကို ဘာသာပြန်စဉ် ကာကွယ်ထားသည်။

### Full Archive export / Full Archive export လုပ်ခြင်း

The Full Archive export creates `MM-Extract-all.zip` with:

Full Archive export သည် အောက်ပါတို့ပါဝင်သော `MM-Extract-all.zip` ကို ဖန်တီးသည် —

- `000-manifest.md` containing crawl details and generated file names.
  crawl အသေးစိတ်နှင့် ဖန်တီးထားသော file name များ ပါဝင်သော `000-manifest.md`။
- One stable numbered Markdown file per crawled page.
  crawl လုပ်ထားသော page တစ်ခုချင်းစီအတွက် တည်ငြိမ်သော အမှတ်စဉ်တပ်ထားသည့် Markdown ဖိုင်တစ်ခု။
- Translated content followed by the original English Markdown when translation is available.
  ဘာသာပြန်မှု ရရှိနိုင်ပါက ဘာသာပြန်ထားသော content နောက်တွင် မူရင်း English Markdown။
- Failed-page records in the manifest.
  manifest ထဲတွင် မအောင်မြင်သော page မှတ်တမ်းများ။

The app does not silently fall back to sharing a single Markdown file when ZIP creation fails.

ZIP ဖန်တီးမှု မအောင်မြင်ပါက app သည် Markdown ဖိုင်တစ်ခုတည်းကို share လုပ်ခြင်းသို့ တိတ်ဆိတ်စွာ ပြောင်းမသွားပါ။

### Deck Builder

Deck Builder is a selection layer over the Full Archive. It does not remove or modify crawled Markdown files.

Deck Builder သည် Full Archive အပေါ်ရှိ ရွေးချယ်မှု layer တစ်ခု ဖြစ်သည်။ crawl လုပ်ထားသော Markdown ဖိုင်များကို မဖျက်သလို မပြင်ဆင်ပါ။

It provides:

၎င်းသည် အောက်ပါတို့ကို ပေးသည် —

- Recommended pages based on page length and content structure.
  page အရှည်နှင့် content structure အပေါ် အခြေခံသော အကြံပြု page များ။
- Automatic exclusion hints for index pages, short pages, error pages, and duplicate content fingerprints.
  index page၊ တိုတောင်းသော page၊ error page နှင့် ထပ်တူ content fingerprint များအတွက် အလိုအလျောက် ဖယ်ထုတ်ရန် အကြံပြုချက်များ။
- Category grouping based on the URL hierarchy, such as `tutorial`, `how-to`, `explanation`, `reference`, and `topics`.
  `tutorial`၊ `how-to`၊ `explanation`၊ `reference` နှင့် `topics` ကဲ့သို့သော URL hierarchy အပေါ် အခြေခံသော category အုပ်စုဖွဲ့မှု။
- Search by page title or URL.
  page title သို့မဟုတ် URL ဖြင့် ရှာဖွေခြင်း။
- Checkbox selection for individual pages.
  page တစ်ခုချင်းစီအတွက် checkbox ရွေးချယ်မှု။
- An Excluded pages section so automatic filtering can be reviewed.
  အလိုအလျောက် filter လုပ်ခြင်းကို ပြန်လည်စစ်ဆေးနိုင်ရန် Excluded pages အပိုင်း။
- Translation of selected pages only, avoiding unnecessary translation work for the rest of the archive.
  ရွေးချယ်ထားသော page များကိုသာ ဘာသာပြန်ခြင်းဖြင့် ကျန် archive အတွက် မလိုအပ်သော ဘာသာပြန်အလုပ်ကို ရှောင်ရှားခြင်း။
- `MM-Extract-deck-outline.zip`, containing `000-deck-outline.md` and the selected Markdown pages.
  `000-deck-outline.md` နှင့် ရွေးချယ်ထားသော Markdown page များ ပါဝင်သော `MM-Extract-deck-outline.zip`။

The duplicate detector is a deterministic heuristic based on page title and an initial content fingerprint. Review the Excluded pages section before exporting an important deck.

ထပ်တူစစ်ဆေးသည့် detector သည် page title နှင့် ကနဦး content fingerprint အပေါ် အခြေခံသော တိကျသည့် heuristic ဖြစ်သည်။ အရေးကြီးသော deck ကို export မလုပ်မီ Excluded pages အပိုင်းကို ပြန်လည်စစ်ဆေးပါ။

---

## Error handling / အမှားကိုင်တွယ်ခြင်း

Extractor သည် response ကို JSON အဖြစ် ချက်ချင်း parse မလုပ်ပါ။ အရင်ဆုံး HTTP status, `Content-Type` နှင့် response body ကို စစ်ဆေးပါသည်။

HTML response ဖြစ်ပါက page title, headings နှင့် readable text ကို ခွဲထုတ်ပါသည်။ JSON response ဖြစ်ပါက structured content အဖြစ် ပြသပါသည်။ HTML page ကို JSON အဖြစ် ပြန်ပေးထားသည့် server error တွေ့ပါက Burmese error message၊ technical detail နှင့် retry action ကို ပြသပါသည်။ Request သည် 12 seconds အတွင်း မပြီးပါက timeout message ပြပါသည်။ Network သို့မဟုတ် access ပြဿနာရှိသည့်အခါ sample content ဖြင့် Review screen ကို စမ်းကြည့်နိုင်ပါသည်။

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#0d0d0d",
    "primaryColor": "#1a1a1a",
    "primaryTextColor": "#f5d77a",
    "primaryBorderColor": "#d4af37",
    "lineColor": "#d4af37",
    "secondaryColor": "#141414",
    "tertiaryColor": "#0d0d0d",
    "fontFamily": "Inter, Segoe UI, sans-serif",
    "fontSize": "14px",
    "nodeBorder": "#d4af37",
    "nodeTextColor": "#f5d77a",
    "mainBkg": "#1a1a1a"
  }
}}%%
flowchart TD
    R["📥 HTTP Request"]:::dark
    S["🔍 Check HTTP Status<br/><small>Content-Type + Body</small>"]:::gold
    H["📄 HTML Response<br/><small>Parse title, headings, text</small>"]:::dark
    J["🧩 JSON Response<br/><small>Structured content</small>"]:::dark
    E["⚠️ HTML-as-JSON Error<br/><small>Burmese message + retry</small>"]:::warn
    T["⏱️ Timeout (12s)<br/><small>Timeout message</small>"]:::warn
    N["🌐 Network/Access Issue<br/><small>Sample content fallback</small>"]:::warn
    OK["✅ Review Screen"]:::success

    R --> S
    S -->|HTML| H --> OK
    S -->|JSON| J --> OK
    S -->|HTML error| E --> OK
    S -->|"12s exceeded"| T --> OK
    S -->|"Network fail"| N --> OK

    classDef gold fill:#1a1a1a,stroke:#d4af37,stroke-width:2px,color:#ffd700
    classDef dark fill:#141414,stroke:#8a6d1f,stroke-width:1.5px,color:#f5d77a
    classDef warn fill:#2a1a0a,stroke:#e0a020,stroke-width:2px,color:#ffcf6b
    classDef success fill:#142a14,stroke:#d4af37,stroke-width:2.5px,color:#b9f6ca
```

---

## Typical workflow / ပုံမှန် workflow

1. Enter a public documentation URL in the Source screen.
   Source screen တွင် public documentation URL ထည့်ပါ။
2. Start extraction and wait for the crawl to finish. Pages appear progressively in Review while crawling continues.
   Extraction စတင်ပြီး crawl ပြီးဆုံးသည်အထိ စောင့်ပါ။ Crawl ဆက်လုပ်နေစဉ် page များသည် Review တွင် အဆင့်ဆင့် ပေါ်လာသည်။
3. Use **Full Archive** to inspect all discovered pages, search titles or URLs, translate the complete archive, and export every page.
   ရှာတွေ့သော page အားလုံးကို စစ်ဆေးရန်၊ title သို့မဟုတ် URL ရှာရန်၊ archive တစ်ခုလုံးကို ဘာသာပြန်ရန်နှင့် page တိုင်းကို export လုပ်ရန် **Full Archive** ကို အသုံးပြုပါ။
4. Use **Deck Builder** to inspect recommended and excluded pages.
   အကြံပြုထားသော page နှင့် ဖယ်ထုတ်ထားသော page များကို စစ်ဆေးရန် **Deck Builder** ကို အသုံးပြုပါ။
5. Select the pages needed for the presentation.
   presentation အတွက် လိုအပ်သော page များကို ရွေးပါ။
6. Translate only the selected pages.
   ရွေးချယ်ထားသော page များကိုသာ ဘာသာပြန်ပါ။
7. Export the selected pages as a Deck Outline ZIP.
   ရွေးချယ်ထားသော page များကို Deck Outline ZIP အဖြစ် export လုပ်ပါ။

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#0d0d0d",
    "primaryColor": "#1a1a1a",
    "primaryTextColor": "#f5d77a",
    "primaryBorderColor": "#d4af37",
    "lineColor": "#d4af37",
    "secondaryColor": "#141414",
    "tertiaryColor": "#0d0d0d",
    "fontFamily": "Inter, Segoe UI, sans-serif",
    "fontSize": "14px",
    "clusterBkg": "#111111",
    "clusterBorder": "#d4af37",
    "edgeLabelBackground": "#0d0d0d",
    "nodeBorder": "#d4af37",
    "nodeTextColor": "#f5d77a",
    "titleColor": "#ffd700",
    "mainBkg": "#1a1a1a"
  },
  "flowchart": {
    "curve": "basis",
    "padding": 18,
    "nodeSpacing": 45,
    "rankSpacing": 55,
    "htmlLabels": true
  }
}}%%
flowchart TD
    A["🌐 Source URL<br/><small>http:// or https://</small>"]:::gold
    B["🔍 Extract & Validate<br/><small>HTTP status · Content-Type</small>"]:::dark
    C{"Response<br/>type?"}:::gold
    D["📄 HTML Page<br/><small>Parse title, headings, text</small>"]:::dark
    E["🧩 JSON Response<br/><small>Structured content</small>"]:::dark
    F["⚠️ HTML-in-JSON Error<br/><small>Burmese message + retry</small>"]:::warn
    G["📝 Review Screen<br/><small>Full Archive · Deck Builder</small>"]:::dark
    H["🔄 Full Crawl<br/><small>Same-origin queue · visited set</small>"]:::dark
    I["🇲🇲 Formal Myanmar Translation<br/><small>Preserve structure & terms</small>"]:::dark
    J["📦 Full Archive ZIP<br/><small>manifest + numbered .md files</small>"]:::gold
    K["🎯 Deck Builder<br/><small>Select · exclude · translate</small>"]:::dark
    L["✅ MM-Extract-all.zip"]:::success
    M["✅ MM-Extract-deck-outline.zip"]:::success

    A --> B --> C
    C -->|HTML| D --> G
    C -->|JSON| E --> G
    C -->|Server error| F --> G
    G --> H --> I
    I --> J --> L
    I --> K --> M

    classDef gold fill:#1a1a1a,stroke:#d4af37,stroke-width:2px,color:#ffd700
    classDef dark fill:#141414,stroke:#8a6d1f,stroke-width:1.5px,color:#f5d77a
    classDef warn fill:#2a1a0a,stroke:#e0a020,stroke-width:2px,color:#ffcf6b
    classDef success fill:#142a14,stroke:#d4af37,stroke-width:2.5px,color:#b9f6ca
```

---

## Project details / Project အသေးစိတ်

| Property / အချက် | Value / တန်ဖိုး |
| --- | --- |
| App name / App အမည် | MM Extract |
| Expo slug | `mmextract` |
| Version / Version | `1.0.1` |
| Android package | `space.manus.mmextract.t110346254726430` |
| Expo SDK | 58 |
| Framework | Expo Router + React Native |
| Language / ဘာသာစကား | TypeScript |
| Metro port | `8081` |
| API port | `3000` |

### Project stack

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#0d0d0d",
    "primaryColor": "#1a1a1a",
    "primaryTextColor": "#f5d77a",
    "primaryBorderColor": "#d4af37",
    "lineColor": "#d4af37",
    "secondaryColor": "#141414",
    "tertiaryColor": "#0d0d0d",
    "fontFamily": "Inter, Segoe UI, sans-serif",
    "fontSize": "14px",
    "nodeBorder": "#d4af37",
    "nodeTextColor": "#f5d77a",
    "mainBkg": "#1a1a1a"
  }
}}%%
flowchart TB
    subgraph MOBILE["📱 Mobile Runtime"]
        M1["Expo SDK 58"]:::gold
        M2["Expo Router"]:::dark
        M3["React Native"]:::dark
        M4["TypeScript"]:::dark
        M5["NativeWind"]:::dark
        M1 --> M2 --> M3 --> M4
        M5 -.-> M3
    end

    subgraph SERVER["🖥️ API Server"]
        S1["Express/tRPC"]:::gold
        S2["Drizzle DB"]:::dark
        S3["Port 3000"]:::dark
        S1 --> S2
        S1 --> S3
    end

    subgraph METRO["⚡ Metro"]
        MT1["Port 8081"]:::gold
        MT2["Bundle Server"]:::dark
        MT1 --> MT2
    end

    MOBILE <-->|"API calls"| SERVER
    MOBILE <-->|"Bundle"| METRO

    classDef gold fill:#1a1a1a,stroke:#d4af37,stroke-width:2px,color:#ffd700
    classDef dark fill:#141414,stroke:#8a6d1f,stroke-width:1.5px,color:#f5d77a
```

---

## Project structure / Project ဖွဲ့စည်းပုံ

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

---

## Local development / Local ဖွံ့ဖြိုးတိုးတက်မှု

Install dependencies / Dependency များ install လုပ်ပါ:

```bash
pnpm install
```

Run the checks / စစ်ဆေးမှုများ run လုပ်ပါ:

```bash
pnpm check
pnpm lint
```

Start the API server and Expo Metro web/mobile process / API server နှင့် Expo Metro web/mobile process ကို စတင်ပါ:

```bash
pnpm dev:server
pnpm dev:metro
```

Or start both processes together / သို့မဟုတ် process နှစ်ခုလုံးကို အတူတကွ စတင်ပါ:

```bash
pnpm dev
```

The managed project expects the API on port `3000` and Metro/Expo on port `8081`. Do not hardcode private environment values or tokens in source files, shell commands, screenshots, or commits.

စီမံခန့်ခွဲထားသော project သည် API ကို port `3000` တွင်လည်းကောင်း၊ Metro/Expo ကို port `8081` တွင်လည်းကောင်း မျှော်လင့်သည်။ သီးသန့် environment တန်ဖိုးများ သို့မဟုတ် token များကို source file၊ shell command၊ screenshot သို့မဟုတ် commit များတွင် hardcode မလုပ်ပါနှင့်။

---

## Expo Go preview

Expo Go preview runs the current development bundle on a physical Android or iOS device without creating an APK.

Expo Go preview သည် APK မဖန်တီးဘဲ လက်ရှိ development bundle ကို Android သို့မဟုတ် iOS device တွင် run စေသည်။

1. Install Expo Go from Google Play or the App Store.
   Google Play သို့မဟုတ် App Store မှ Expo Go ကို install လုပ်ပါ။
2. Open the MM Extract project in the Manus Dashboard.
   Manus Dashboard တွင် MM Extract project ကို ဖွင့်ပါ။
3. Open the mobile preview panel and choose the Expo connection option.
   mobile preview panel ကို ဖွင့်ပြီး Expo connection option ကို ရွေးပါ။
4. Wait until the runtime environment is prepared.
   runtime environment အသင့်ဖြစ်သည်အထိ စောင့်ပါ။
5. Scan the current QR code with Expo Go.
   လက်ရှိ QR code ကို Expo Go ဖြင့် scan လုပ်ပါ။
6. Wait for Metro to bundle the app.
   Metro က app ကို bundle လုပ်သည်အထိ စောင့်ပါ။

Use the newest QR code after restarting Metro or changing the project runtime. The phone and the preview session must use the connected Expo account.

Metro ကို ပြန်စတင်ပြီးနောက် သို့မဟုတ် project runtime ကို ပြောင်းပြီးနောက် QR code အသစ်ဆုံးကို အသုံးပြုပါ။ Phone နှင့် preview session သည် ချိတ်ဆက်ထားသော Expo account ကို အသုံးပြုရမည်။

The project runtime must load saved private environment values before Expo Go starts. A token such as `EXPO_TOKEN` must remain in the private runtime environment and must never be copied into this README, source code, logs, screenshots, or commits.

Expo Go မစတင်မီ project runtime သည် သိမ်းဆည်းထားသော သီးသန့် environment တန်ဖိုးများကို load လုပ်ရမည်။ `EXPO_TOKEN` ကဲ့သို့သော token သည် သီးသန့် runtime environment တွင် ရှိနေရမည်ဖြစ်ပြီး ဤ README၊ source code၊ log၊ screenshot သို့မဟုတ် commit များထဲသို့ ဘယ်တော့မှ ကူးယူ၍ မရပါ။

If Expo Go cannot connect, confirm that both declared processes are running:

Expo Go မချိတ်ဆက်နိုင်ပါက ကြေညာထားသော process နှစ်ခုလုံး run နေကြောင်း အတည်ပြုပါ:

```text
Metro / Expo: 8081
API server:  3000
```

Restart only the declared `metro` process when Metro needs a refresh. Keep the API process running unless the API itself is unavailable.

Metro ကို refresh လုပ်ရန် လိုအပ်ပါက ကြေညာထားသော `metro` process ကိုသာ ပြန်စတင်ပါ။ API ကိုယ်တိုင် မရရှိနိုင်ခြင်းမရှိပါက API process ကို ဆက်လက် run ထားပါ။

---

## Android APK builds / Android APK build များ

### Manus Dashboard build

1. Open the MM Extract project in the Manus Dashboard.
   Manus Dashboard တွင် MM Extract project ကို ဖွင့်ပါ။
2. Open Version history.
   Version history ကို ဖွင့်ပါ။
3. Select the desired checkpoint.
   လိုချင်သော checkpoint ကို ရွေးပါ။
4. Choose **Build → Android APK (Personal Use)**.
   **Build → Android APK (Personal Use)** ကို ရွေးပါ။
5. Download the completed APK from the build result.
   build ရလဒ်မှ ပြီးစီးသော APK ကို ဒေါင်းလုဒ်လုပ်ပါ။

### EAS preview APK

The `preview` profile in `eas.json` creates an installable Android APK:

`eas.json` ထဲရှိ `preview` profile သည် install လုပ်နိုင်သော Android APK ကို ဖန်တီးသည်:

```bash
pnpm dlx eas-cli@latest build --platform android --profile preview
```

The build requires an authenticated Expo environment. Keep the Expo token outside the repository.

build အတွက် authenticated Expo environment လ
