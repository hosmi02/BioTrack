# BioTrack

A simple, private health-tracking app for Android and iOS. All data stays on your device—no account, no server, no analytics.

## Features

- **Quick log**: Tap a button (Eat, Sleep, Poop, Pee, Exercise, Mood, Other) to record that it happened now.
- **Optional details**: After each tap you can choose "No" (just log the time) or "Yes" (add notes, duration, mood scale, etc.).
- **History**: View and filter past events.
- **Export**: Export your data to a CSV file on your device.
- **Clear data**: Delete all events from the app at any time.

## Tech

- **Expo** (React Native) with TypeScript
- **expo-sqlite** for local storage
- No backend, no analytics, no third-party data collection

## Run locally

```bash
npm install
npm start
```

Then press `i` for iOS simulator or `a` for Android emulator, or scan the QR code with Expo Go on a device.

### iOS: "No iOS devices available"

If you see this, install an iOS Simulator runtime:

1. Open **Xcode**.
2. Go to **Xcode → Settings** (or **Preferences**).
3. Open the **Platforms** tab (or **Components** in older Xcode).
4. Click the **+** button, choose **iOS**, and install the latest **iOS Simulator** (e.g. iOS 18.x). Wait for the download to finish.
5. Quit Xcode, then run `npm start` again and press **i**.

Alternatively, use a physical iPhone: install **Expo Go** from the App Store, ensure your phone and Mac are on the same Wi‑Fi, then scan the QR code from `npm start`.

## Build for app stores

1. Install EAS CLI: `npm install -g eas-cli`
2. Log in: `eas login`
3. Configure the project: `eas build:configure`
4. Build:
   - iOS: `eas build --platform ios`
   - Android: `eas build --platform android`
5. Submit (after builds complete): `eas submit`

Replace the placeholder icons in `assets/` (icon.png, splash-icon.png, adaptive-icon.png) before submitting. Use 1024×1024 PNG for the app icon.

## Privacy

- Data is stored only in the app’s local SQLite database on your device.
- Export and clear data are available in Settings.
- No user or usage data is collected or sent anywhere.
