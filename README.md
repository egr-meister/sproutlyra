# Sproutlyra

Sproutlyra is a calm, offline, manual personal water log for Android. A small plant grows through simple daily stages — Seed, Sprout, Leaf, Bloom — as you add water entries during the day.

Sproutlyra is a personal water log. It does not provide medical advice and does not claim to improve health. It is not a medical, treatment, diagnostic, fitness, or sports performance app. All language in the app is neutral personal-log language: daily water record, manual water journal, visual progress plant.

## Manual tracking disclaimer

> Sproutlyra is a manual personal water log. It does not detect drinking automatically and does not connect to Health Connect, Google Fit, sensors, or wearable devices.

Water entries are added manually. There is no automatic water detection of any kind.

## Features

- Personal daily water log with a default goal of 2000 ml (configurable, 1–10000 ml)
- A plant scene as the primary home-screen visual, growing through four stages
- Glass presets (Small Cup 150 ml, Glass 250 ml, Bottle 500 ml) plus custom glasses with favorites
- Custom amounts with optional labels
- Edit and delete entries; reset a day after confirmation
- Garden history: past days shown as small daily gardens with plant previews
- Simple informational streak (current and best) — no rewards, prizes, coins, or leaderboards
- Gentle in-app reminder cards — never system notifications
- Everything stored locally with AsyncStorage; works fully in airplane mode

## Plant growth visual

The plant is a visual metaphor for daily log progress only — not a reward, health indicator, or real-world result. Progress = daily total / daily goal, visually capped at 100% (real totals above the goal are still shown numerically).

| Stage | Progress | Text |
|---|---|---|
| Seed | 0–24% | No water entries yet. |
| Sprout | 25–49% | Your daily log has started. |
| Leaf | 50–74% | More entries added today. |
| Bloom | 75–100%+ | Daily goal reached. |

The plant is drawn with lightweight `react-native-svg` shapes — no image assets, no animations.

## Glass presets and glass settings

Glasses can be added, renamed, resized (1–5000 ml), favorited, and (for custom glasses) deleted. Every entry stores a snapshot of the glass name and volume, so history stays correct even if a glass is edited or deleted later. Default glasses can be restored via "Reset Default Glasses".

## Daily goal

The goal must be greater than 0 and at most 10000 ml; invalid values show friendly validation text. A missing or invalid stored goal safely falls back to 2000 ml. "Daily goal reached" is a neutral tracking state, not a health claim.

## Garden history and day detail

The history screen lists past days as daily garden cards: date, total, goal state, stage reached, entry count, and a small plant preview. Opening a day shows the full entry list where entries can be edited or deleted, and the day can be reset after confirmation.

## Streak

A streak counts consecutive days where the logged total reached the daily goal. Current and best streaks are shown. If a day ends below the goal, the current streak starts over; an unfinished today never incorrectly increases the streak. The streak is informational only — no rewards or leaderboards.

## In-app reminders

> Sproutlyra uses in-app reminder cards only. It does not send system notifications.

Reminders are evaluated only while the app is open, based on today's log and the current time: a morning note after 11:00 if the log is empty, an afternoon note after 16:00 below 50% progress, and an evening note after 19:00 if the goal is not reached. Each can be toggled in Reminder Settings. There is no expo-notifications, no notification permission, no background task, no alarm manager, and no calendar integration.

## Offline-first, permissions, privacy

Sproutlyra works fully offline, including airplane mode. There is no backend, no Firebase, no ads, no analytics, no payments, no external APIs, no cloud sync, and no account. The Android manifest does not include the INTERNET permission (blocked via `blockedPermissions` in `app.json`), and the app requests no runtime permissions: no location, camera, microphone, contacts, storage, files, notifications, calendar, alarms, activity recognition, body sensors, Google Fit, Health Connect, or wearable access.

Privacy note (also shown in the app): *Sproutlyra stores water entries, glass presets, goals, garden history, streaks, reminders, and settings only on this device. No account, no ads, no analytics, no internet connection, no sensors, no Google Fit, no Health Connect, and no notification permission.*

All data lives in AsyncStorage under a single key. Loading merges stored data with safe defaults and survives empty storage, missing fields, corrupted JSON, empty arrays, deleted glass references, and invalid dates, times, amounts, or goals.

## Visual style — "Sproutlyra Daily Plant Log"

Warm cream background, soft green plant accents, pale aqua water accents, deep blue-gray text, light sand note cards, and soft teal buttons. Calm, cozy, personal, non-medical, non-sport.

### Layout uniqueness

The home screen is a daily plant scene, not a generic dashboard: a compact header with title and settings icon, one large central plant, a stage label near the plant, quiet log labels for total/goal/remaining, glass presets as small watering controls, custom amount as a secondary action, streak as a small note, and a small past-garden card. It deliberately avoids circular trackers, bottle/jar/shelf trackers, drop or tile grids, timelines, spreadsheet-style logs, mascot-centered headers, and large vertical button stacks.

### App icon and splash

The icon is a simple sprout growing from a pale aqua water drop on a warm cream background — readable at small sizes, no medical symbols. The splash shows the same centered sprout-and-drop with the app name on a warm cream background. Both are custom (no default Expo assets) and can be regenerated with `python3 scripts/gen_assets.py` (requires Pillow).

## Project setup

### Scaffold and install

The project was created from the Expo template and every package is a direct dependency installed through Expo:

```bash
npx create-expo-app sproutlyra
cd sproutlyra
npx expo install expo-asset expo-constants expo-font expo-modules-core
npx expo install @react-native-async-storage/async-storage
npx expo install react-native-svg
npx expo install react-native-screens react-native-safe-area-context
npx expo install expo-build-properties expo-status-bar
npm install @react-navigation/native @react-navigation/native-stack
```

To set up this repository locally:

```bash
npm install
npx expo install --fix
npx expo-doctor
npx expo install --check
```

Commit the `package-lock.json` produced by a full `npm install`.

### Run locally

```bash
npx expo start
```

Note: the release manifest blocks the INTERNET permission, so for local development use Expo Go or a development build (development builds need INTERNET for Metro; remove the block temporarily if you build a dev client). The production app never uses the network.

## Android build

### Configuration

- `compileSdkVersion 35`, `targetSdkVersion 35` (not 34), `minSdkVersion 24`, Build Tools 35.0.0 — set via the `expo-build-properties` plugin in `app.json`
- Expo SDK 53 / React Native 0.79 with Hermes; AABs built on current AGP support Android 15+ 16 KB memory page sizes
- Portrait orientation only
- No Firebase, ads, analytics, payments, Google Fit, Health Connect, sensor, wearable, notification, or background-task SDKs

### Generate the PKCS12 keystore

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore sproutlyra-release-key.p12 -alias sproutlyra_key -keyalg RSA -keysize 2048 -validity 10000
```

Use the same password for the keystore and the key. Never commit the keystore or passwords to the repository (`.gitignore` already excludes keystores).

### Add GitHub Secrets

In the repository settings, add:

- `ANDROID_KEYSTORE_BASE64` — the keystore encoded with `base64 -w 0 sproutlyra-release-key.p12` (macOS: `base64 -i sproutlyra-release-key.p12`)
- `ANDROID_KEYSTORE_PASSWORD` — the keystore password
- `ANDROID_KEY_ALIAS` — e.g. `sproutlyra_key`
- `ANDROID_KEY_PASSWORD` — same as the keystore password

### Build signed release APK and AAB locally

```bash
npx expo prebuild --platform android
node scripts/configure-android-signing.js
cp /path/to/sproutlyra-release-key.p12 android/app/release.keystore
export ANDROID_KEYSTORE_PASSWORD=... ANDROID_KEY_ALIAS=sproutlyra_key ANDROID_KEY_PASSWORD=...
cd android
./gradlew assembleRelease   # APK: android/app/build/outputs/apk/release/app-release.apk
./gradlew bundleRelease     # AAB: android/app/build/outputs/bundle/release/app-release.aab
```

`scripts/configure-android-signing.js` inserts a `release` signing config that reads credentials from environment variables and switches the `release` buildType from the default debug key to `signingConfigs.release`, so signing works from the very first release build.

### Verify the signature

```bash
"$ANDROID_HOME/build-tools/35.0.0/apksigner" verify --print-certs android/app/build/outputs/apk/release/app-release.apk
```

The certificate must not contain `CN=Android Debug`. CI performs this check automatically and fails the build otherwise. This prevents Google Play rejections for debug-signed artifacts.

### Google Play

Upload the `.aab` only — never the `.apk`. The build targets API 35 and supports 16 KB page sizes, avoiding the common Play Console errors (target API 34, unsupported page sizes, debug-signed artifacts).

### Release optimization

Verify a non-minified release first:

```gradle
minifyEnabled false
shrinkResources false
```

After confirming the app launches, enable standard R8/Proguard in `android/app/build.gradle` and re-test:

```gradle
minifyEnabled true
shrinkResources true
proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
```

Only standard Android R8/Proguard is used — no third-party obfuscation.

## GitHub Actions

`.github/workflows/android-build.yml` runs on every push to `main`:

1. Installs Node.js 20 and dependencies (`npm install`)
2. Pre-flight checks: `npx expo install --fix`, `npx expo-doctor`, `npx expo install --check`
3. Installs Android SDK Platform 35 and Build Tools 35.0.0 via `sdkmanager`
4. Runs `npx expo prebuild` and the signing configuration script
5. Decodes the keystore from `ANDROID_KEYSTORE_BASE64`
6. Builds the signed release APK and AAB
7. Verifies the APK signature with `apksigner verify --print-certs`, printing the certificate and failing on `CN=Android Debug`
8. Uploads both artifacts

CI is responsible for fast, stable build and signing only; no emulator smoke tests run on free runners.

## Local launch verification

CI success is not proof the app launches. Before release:

```bash
adb install android/app/build/outputs/apk/release/app-release.apk
adb logcat
```

Checklist:

- [ ] First launch with empty storage shows onboarding, then the Seed home screen
- [ ] Add Small Cup, Glass, Bottle, and a custom amount
- [ ] Seed → Sprout → Leaf → Bloom stages appear at 0/25/50/75% progress
- [ ] Create, edit, and delete a custom glass; old entries still show glass snapshots
- [ ] Edit and delete a water entry; reset the selected day (with confirmation)
- [ ] Change the daily goal; invalid goals show friendly validation
- [ ] Garden history and day detail open correctly
- [ ] Streak shows current and best values
- [ ] In-app reminder cards appear per settings; no system notifications ever
- [ ] Reset all local data, relaunch, and confirm defaults
- [ ] Launch in airplane mode — everything works
- [ ] `apksigner verify --print-certs` shows a non-debug certificate
- [ ] App info shows no INTERNET, sensor, Google Fit, Health Connect, wearable, or notification permission
- [ ] logcat shows no native-module, Invariant Violation, theme.fonts, JSON-parse, route-param, date/time, glass-preset, plant-stage, or SVG errors

## License / positioning summary

Sproutlyra is a private, offline, manual personal water log with a calm plant visual. No health improvement claims, no medical advice, no automatic tracking, no notifications, no network.
