# MM Extract

MM Extract သည် documentation link များကို စစ်ဆေးပြီး review လုပ်ရန်နှင့် presentation-ready content အဖြစ် ပြင်ဆင်ရန် တည်ဆောက်ထားသော Expo mobile app ဖြစ်သည်။ App ၏ အဓိကပြဿနာဖြေရှင်းချက်မှာ server က JSON အစား HTML error page သို့မဟုတ် login page ပြန်ပေးသည့်အခါ ဖြစ်တတ်သော `JSON Parse error: Unexpected character: <` အမှားကို တိတိကျကျရှင်းပြပေးခြင်း ဖြစ်သည်။

## Main flow

App သည် workflow သုံးဆင့်ဖြင့် အလုပ်လုပ်သည်။

1. **Source** — Documentation URL ထည့်ပြီး extract လုပ်ပါ။ URL သည် `http://` သို့မဟုတ် `https://` ဖြင့် စရပါမည်။
2. **Review** — Extract လုပ်ထားသော title, content နှင့် headings များကို ပြန်စစ်ပါ။ Related pages, Myanmar translation နှင့် PowerPoint-ready tabs များကို ကြည့်နိုင်ပါသည်။
3. **Export** — Review ပြီးသော content ကို share/export လုပ်နိုင်ပါသည်။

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

Use the project Dashboard's **Connect Expo** action. The saved Expo environment is loaded by the project runtime, and the Dashboard provides the current QR code for Expo Go. Sign in to Expo Go with the same Expo account used by the preview connection.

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
