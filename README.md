# MM Extract

MM Extract သည် documentation link များကို စစ်ဆေးပြီး review လုပ်ရန်၊ same-domain related pages များကို အဆင့်ဆင့် crawl လုပ်ရန်နှင့် presentation-ready content အဖြစ် ပြင်ဆင်ရန် တည်ဆောက်ထားသော Expo mobile app ဖြစ်သည်။ Crawled page တစ်ခုချင်းစီကို မူရင်းအစီအစဉ်အတိုင်း formal Myanmar written style ဖြင့် အပြည့်အစုံ ဘာသာပြန်ပြီး Markdown ဖိုင်များနှင့် manifest ပါဝင်သော ZIP archive အဖြစ် export ပြုလုပ်နိုင်သည်။ App ၏ အဓိကပြဿနာဖြေရှင်းချက်မှာ server က JSON အစား HTML error page သို့မဟုတ် login page ပြန်ပေးသည့်အခါ ဖြစ်တတ်သော `JSON Parse error: Unexpected character: <` အမှားကို တိတိကျကျရှင်းပြပေးခြင်း ဖြစ်သည်။

## Main flow

App သည် workflow သုံးဆင့်ဖြင့် အလုပ်လုပ်သည်။

1. **Source** — Documentation URL ထည့်ပြီး extract လုပ်ပါ။ URL သည် `http://` သို့မဟုတ် `https://` ဖြင့် စရပါမည်။
2. **Review** — Extract လုပ်ထားသော title, content နှင့် headings များကို ပြန်စစ်ပါ။ Related pages, full Myanmar translation နှင့် PowerPoint-ready tabs များကို ကြည့်နိုင်ပါသည်။
3. **Export** — Crawled page များအားလုံး၏ Markdown ဖိုင်များ၊ manifest နှင့် crawl failure records များပါဝင်သော ZIP archive ကို share/export လုပ်နိုင်ပါသည်။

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
    G["📝 Review Screen<br/><small>Related pages · Full translation</small>"]:::dark
    H["🔄 Full Crawl<br/><small>Same-origin queue · visited set</small>"]:::dark
    I["🇲🇲 Formal Myanmar Translation<br/><small>Preserve structure & terms</small>"]:::dark
    J["📦 Export ZIP<br/><small>manifest + numbered .md files</small>"]:::gold
    K["✅ MM-Extract-all.zip"]:::success

    A --> B --> C
    C -->|HTML| D --> G
    C -->|JSON| E --> G
    C -->|Server error| F --> G
    G --> H --> I --> J --> K

    classDef gold fill:#1a1a1a,stroke:#d4af37,stroke-width:2px,color:#ffd700
    classDef dark fill:#141414,stroke:#8a6d1f,stroke-width:1.5px,color:#f5d77a
    classDef warn fill:#2a1a0a,stroke:#e0a020,stroke-width:2px,color:#ffcf6b
    classDef success fill:#142a14,stroke:#d4af37,stroke-width:2.5px,color:#b9f6ca
```

## Full crawl, translation, and ZIP export

Source page မှ discoverable ဖြစ်သော same-origin HTML links များကို visited set နှင့် queue အသုံးပြု၍ queue ပြီးဆုံးသည်အထိ crawl လုပ်ပါသည်။ Fragment, duplicate trailing slash, asset, tracking, login/action URL များကို normalize သို့မဟုတ် skip လုပ်ပြီး failed, blocked နှင့် inaccessible pages များကို review အတွက် မှတ်တမ်းတင်ပါသည်။

ဘာသာပြန်မှုသည် summary မဟုတ်ဘဲ source content အပြည့်အစုံကို heading, list, link, code block, warning နှင့် မူရင်းအစီအစဉ်များ မပျက်စေဘဲ ပြန်လည်ဖော်ပြပါသည်။ Product names, UI labels, technical terms, commands, URLs, file names နှင့် error messages များကို မူရင်းအတိုင်း ထိန်းသိမ်းထားပြီး ၎င်းတို့၏ အဓိပ္ပာယ်ကို formal Myanmar explanatory prose ဖြင့် ရှင်းပြပါသည်။

Export လုပ်သည့်အခါ manifest Markdown နှင့် page တစ်ခုချင်းစီအတွက် numbered Markdown ဖိုင်များကို `MM-Extract-all.zip` တစ်ခုထဲသို့ ထည့်ပေးပါသည်။ ZIP မဖန်တီးနိုင်ပါက single-file fallback မပြုလုပ်ဘဲ အမှားအခြေအနေကို ပြသပြီး retry လုပ်နိုင်စေပါသည်။

## Error handling

Extractor သည် response ကို JSON အဖြစ် ချက်ချင်း parse မလုပ်ပါ။ အရင်ဆုံး HTTP status, `Content-Type` နှင့် response body ကို စစ်ဆေးပါသည်။

HTML response ဖြစ်ပါက page title, headings နှင့် readable text ကို ခွဲထုတ်ပါသည်။ JSON response ဖြစ်ပါက structured content အဖြစ် ပြသပါသည်။ HTML page ကို JSON အဖြစ် ပြန်ပေးထားသည့် server error တွေ့ပါက Burmese error message၊ technical detail နှင့် retry action ကို ပြသပါသည်။ Request သည် 12 seconds အတွင်း မပြီးပါက timeout message ပြပါသည်။ Network သို့မဟုတ် access ပြဿနာရှိသည့်အခါ sample content ဖြင့် Review screen ကို စမ်းကြည့်နိုင်ပါသည်။

## Project stack

- Expo SDK 58
- Expo Router
- React Native
- TypeScript
- NativeWind-compatible Expo starter
- Express/tRPC server starter
- Drizzle database starter

App သည် portrait mobile screen အတွက် အဓိကရေးဆွဲထားပြီး managed Mobile runtime တွင် Metro port `8081` နှင့် API port `3000` ကို အသုံးပြုပါသည်။

## Project structure

```text
app/
  (tabs)/
    index.tsx       # MM Extract source, review, export screen
    _layout.tsx     # Single-screen tab shell
  _layout.tsx       # Providers, safe area, and runtime setup
assets/images/       # MM launcher, splash, Android, and favicon assets
app.config.ts        # Expo app identity and version configuration
plan.md              # Product and design plan
TODO.md              # Delivered outcome record
```

## Run the project locally

Install dependencies with:

```bash
pnpm install
```

Run the TypeScript check and lint check with:

```bash
pnpm check
pnpm lint
```

Start the managed development processes with:

```bash
pnpm dev:server
pnpm dev:metro
```

The mobile runtime uses the configured ports from the Webdev project. Do not hardcode a preview host or copy private environment values into source files.

## Expo Go preview

Expo Go preview lets you open the current development build on an Android or iOS phone without creating an APK. The phone and the Dashboard session must use the same Expo account.

### Connect a phone

1. Install **Expo Go** from Google Play or the App Store.
2. Open the MM Extract project in the Manus Dashboard.
3. Open the mobile preview panel and choose **Connect Expo**.
4. Wait for the environment preparation to finish.
5. Open Expo Go and scan the QR code shown by the Dashboard.
6. Wait for Metro to bundle the app. The MM Extract home screen should then open on the phone.

The QR code is tied to the current development session. Use a newly displayed QR code after the project runtime or Metro process has been restarted. Do not save an old QR code or hardcode the Expo host in the application source.

### Environment and process requirements

Before connecting Expo Go, the project runtime must load the saved environment. The Webdev runtime refreshes it through `GET env` and requires `runtime_sync=applied`. Private values such as `EXPO_TOKEN` are kept in the runtime environment. They must not be copied into `README.md`, source files, shell commands, screenshots, or commits.

Both declared processes must be running:

```text
Metro / Expo: 8081
API server:  3000
```

Metro serves the mobile bundle. The API server supports the initialized mobile project services. A running API server alone does not mean that Expo Go can connect; Metro must also report a listening state on port `8081`.

### Restart after an environment change

Use the Webdev runtime controls to restart only the `metro` entry after the saved Expo environment changes. Keep the `api` entry running. The restart uses the saved environment automatically and does not require placing a token in the command line.

The usual sequence is:

1. Refresh the saved environment from the project runtime.
2. Confirm that the result reports `runtime_sync=applied`.
3. Restart the declared `metro` process.
4. Wait until port `8081` reports `listening`.
5. Use the new QR code in Expo Go.

### Troubleshooting

If Expo Go shows a connection error, check that Metro is running and scan the latest Dashboard QR code. Restarting the phone app does not restart Metro.

If the QR code opens an old screen, close the project in Expo Go and scan the new QR code after restarting Metro. Do not use a QR code from a previous session.

If Expo Go reports an account or authorization problem, sign out and sign in with the Expo account connected to the Dashboard preview. The Dashboard connection and the phone must use the same account.

If the app loads but API-backed actions fail, confirm that the API process is running on port `3000`. If only Metro needs a refresh, restart Metro instead of restarting both processes.

If the phone cannot reach the preview, check the phone's internet connection and disable a VPN or network filter that blocks the Expo connection. Then reconnect from the Dashboard and scan the newly generated QR code.

Web Preview and Expo Go are separate surfaces. A working browser preview confirms that the web bundle renders, while Expo Go confirms the current phone connection. Test the source extraction flow on the phone after the app opens.

The project uses the following Expo preview configuration:

```text
Metro: 8081
API:   3000
App:   MM Extract
```

If the preview does not open, confirm that Metro is running and that the Expo Go app is using the current QR code. Restart only the Metro entry from the Webdev runtime controls when the saved environment has changed.

## Android APK build

The current app version is `1.0.1`. The Android package is configured in `app.config.ts`.

To create a personal-use APK:

1. Open the MM Extract project in the Manus Dashboard.
2. Open **Version history**.
3. Select the latest checkpoint.
4. Choose **Build → Android APK (Personal Use)**.
5. Wait for the build to finish and choose **Download APK**.

Android APK release builds are started from the Dashboard build action. The generated APK is downloaded from the completed build result.

### GitHub Actions APK build

The repository also includes `.github/workflows/build-android.yml`. Add an Expo access token as the repository secret `EXPO_TOKEN`, then open **Actions → Build Android APK → Run workflow**. The workflow installs the locked dependencies and runs the existing `preview` EAS profile with `--platform android --non-interactive --wait`. It also runs automatically when a version tag such as `v1.0.1` is pushed. The completed build link is available in the workflow log and EAS build result.

## Updating the app version

Update the `version` field in `app.config.ts` before a new Android build:

```ts
version: "1.0.1",
```

After changing the version, run `pnpm check`, commit the change, push it to `main`, and select that new checkpoint in the Dashboard before starting the APK build.

## Troubleshooting the link extractor

Use a public documentation URL that does not require an interactive login. If the app reports that HTML was returned instead of JSON, the endpoint is likely returning a login page, error page, redirect page, or documentation HTML. Check the URL in a browser, then retry with the public documentation page URL.

If the request times out, verify the URL and the server availability. If a request is blocked by the browser or network, use the sample content action to confirm the Review and Export flow while the source link is being fixed.

## Current checkpoint

The latest committed app version is `1.0.1`. The latest checkpoint is `9316526db1a26004a3925152b83739f6d2b368a3`.
