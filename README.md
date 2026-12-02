# SAT Sprint ⚡

A gamified digital-SAT trainer: 15 questions a day aimed at your weak spots, streaks, XP and badges, a learning hub with lessons and every question you've missed, and a hacks library. Built with Expo (React Native). One codebase runs on iOS, Android and web.

## What's inside

| Path | What it is |
|---|---|
| `App.tsx` | App shell: tab bar and screen stack |
| `src/screens/` | Home, Session (questions plus timer), Results, Learning Hub (skills, missed questions, lessons), Hacks, Profile |
| `src/engine/` | Adaptive engine: PSAT-seeded mastery model, daily-set picker, spaced review, streaks and freezes, XP and levels, badges, insights, storage |
| `src/data/questions/` | Question bank, one JSON file per skill (`math-*.json`, `rw-*.json`) |
| `src/data/lessons/` | One lesson per skill (`rw.json`, `math.json`) |
| `src/data/hacks.json` | The hacks library |
| `scripts/gen-math/`, `scripts/gen-rw/` | Question generators and validators |
| `scripts/hacks/` | Hacks builder and validator |

All progress is stored on the device (AsyncStorage). There are no accounts, server or tracking.

## Run it

```bash
npm install
npx expo start          # press i (iOS simulator), a (Android emulator), w (web)
```
You can also open the QR code with the **Expo Go** app on your phone.

## Tests and validation

```bash
npx tsc --noEmit                                   # typecheck
npx tsx src/engine/__tests__/engine.test.ts        # engine + 200-day simulation
npx tsx scripts/gen-math/validate.ts               # math bank
npx tsx scripts/gen-rw/validate.ts                 # R&W bank
node scripts/build-bank-index.mjs                  # re-index after regenerating questions
```

## Ship to the App Store (Xcode)

1. Join the Apple Developer Program ($99/yr). You need this for TestFlight and the App Store. If you're under 18, a parent or guardian has to enroll.
2. On a Mac with Xcode installed:
   ```bash
   npx expo prebuild --platform ios     # generates the ios/ Xcode project
   cd ios && pod install && open SATSprint.xcworkspace
   ```
3. In Xcode, select your team under *Signing & Capabilities*. The bundle ID is `com.waterloolou.satsprint`. Then choose *Product → Archive* and *Distribute App → App Store Connect*.
4. In App Store Connect, add screenshots, a privacy policy URL, and the privacy label "Data Not Collected", then submit for review.

You can also skip Xcode: `npm i -g eas-cli && eas build -p ios && eas submit -p ios` builds in the cloud.

## Ship to Google Play (Android)

```bash
npx expo prebuild --platform android
cd android && ./gradlew bundleRelease    # app/build/outputs/bundle/release/app-release.aab
```
Or use `eas build -p android`. Upload the `.aab` in the Google Play Console. The developer account is a one-time $25, and the package name is `com.waterloolou.satsprint`.

## Notes
- **Content:** all questions, lessons and hacks are original. SAT® is a trademark of the College Board, which is not affiliated with this app. Keep that disclaimer in the store listing too.
- **Score projection:** it's an estimate from in-app mastery, not an official score.
