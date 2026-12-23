# ZENSENSI.BOT Ultimate — cross-platform starter

A mobile-first React + Capacitor project for Android and iOS. Includes:
- Black/red/white responsive interface
- Sensitivity baseline generator and manual sliders
- Local saved presets, load/delete, JSON import/export
- Native device information through `@capacitor/device`
- Safe optimization guidance
- Aim practice coach with small feedback adjustments
- Android debug APK GitHub Actions workflow

## Honest capability notes
The calibration function is a transparent heuristic, not a trained AI model. Device diagnostics use fields exposed by the Capacitor Device API. RAM, storage, refresh rate, battery and thermal readings are not all provided by this plugin on every platform; this starter does not fabricate them. Add platform-specific Kotlin/Swift plugins only where the OS exposes the required information and permissions.

The app does not inject into Free Fire, modify game files, automate aiming, promise head-lock/headshots, kill background processes or change protected system settings. The "sticky aim" area is a practice coach and sensitivity profile helper.

## Android-phone-first workflow
You can edit this project on an Android phone using a code editor and upload it to a GitHub repository. A cloud GitHub Actions runner can build a debug APK without Android Studio on your phone.

1. Create a GitHub repository.
2. Upload all files in this project.
3. Open the repository's **Actions** tab.
4. Run **Build Android debug APK** (or push to `main`).
5. Download the `zensensi-bot-debug-apk` artifact from the completed workflow run.
6. Install the APK on your test device. For installation, allow the browser/file manager to install apps from that source when Android asks.

For local web preview, use a Node.js environment:
```bash
npm install
npm run dev
```

## Native platform setup
The workflow creates the Android platform during the build. For local development on a computer:
```bash
npm install
npm run build
npx cap add android
npx cap sync android
```
For iOS on a Mac with Xcode:
```bash
npx cap add ios
npx cap sync ios
npx cap open ios
```
iOS distribution requires Apple signing credentials and provisioning. A cloud macOS build service can be used if you do not own a Mac, but it still needs the required Apple developer signing setup for distribution.

## Production checklist
- Add app icon and launch/splash artwork.
- Add privacy policy and support contact.
- Test native diagnostics on physical devices.
- Add robust preset validation and migration.
- Add platform-specific diagnostics plugins only after checking permissions and API availability.
- Configure release signing; the included workflow creates a debug APK only.
- Review Garena and app-store policies before public distribution.
