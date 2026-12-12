# 아침 한 줄 (Morning One-Line)

A calm, minimal mobile app that shows one short morning line a day for Korean job seekers and early-career workers (취준생 · 사회초년생).

The line is meant to be useful before a job application, an interview, or a first month at work: warm, concrete, and short enough to read once and put the phone down.

## 한국어 요약

아침 한 줄은 취준생과 사회초년생을 위한 조용한 아침 앱입니다. 매일 짧은 문장 하나를 보여주고, 취준/면접 · 첫 출근/적응 · 멘탈/회복 · 꾸준함으로 골라 보거나 저장하고, 그 문장을 공유할 수 있습니다. 지금은 출시 전 MVP입니다. Google Play에 올라간 앱이 아니고, 사용자 수나 다운로드 수는 없습니다. 아침 알림, Grok으로 만드는 개인화 문장, 스토어 출시는 다음 단계입니다.

## Status

Active work-in-progress MVP.

- Not published on the Google Play Store.
- No accounts, analytics, push credentials, or download numbers.
- The quote set is a fixed starter list of 20 original lines written for this app. They are not quotations from named people.

## Features

### In this MVP

- **Today's line.** A local calendar date picks one quote. The same date and the same category always open the same line.
- **Browse.** "다른 한 줄 보기" walks forward through the filtered set. "오늘 한 줄로" returns to the date's line. Browsing does not change tomorrow's pick.
- **Category filters.** 전체, 취준/면접, 첫 출근/적응, 멘탈/회복, 꾸준함.
- **Bookmarks.** Save or unsave a line. Favorites persist on device with AsyncStorage. If storage cannot be read, the toggle still works in memory for that session.
- **Saved view.** "저장함" lists bookmarked lines and still respects the category filter.
- **Share.** The system share sheet sends the line as text, with its category and the app name. If the device has no share sheet, the app copies the line and says so.
- **Morning UI.** Soft cream background, dark type, and a clay accent. The interface copy is Korean.

### Roadmap

These are not built yet:

- Daily morning push notification with that day's line.
- Grok-powered personalized lines (tone matched to this set, shaped by what someone bookmarked or which category they read).
- Quote-card image export, for sharing a picture rather than text.
- Google Play release: EAS Build, internal testing, then a store listing. `android.package` is reserved as `com.morningoneline.app` so a later build has a stable id. There is no listing today.

## How Grok is used

Grok is a building partner for this project. It is not a runtime dependency of the app. There is no Grok API call, no API key, and no per-user generation in this MVP.

Grok is used in three places while the product is still taking shape:

1. **Product ideation.** Narrowing the audience to 취준생 and 사회초년생, keeping the promise to "one line in the morning," and deciding what belongs in the first build (daily line, filters, bookmarks, share) versus later (notifications, personalized generation, Play Store).
2. **Quote curation and tone.** Drafting Korean lines, then editing them so they stay short and practical — something you could use on an application or in a first week at work — without empty encouragement or stock slogans.
3. **Rapid iteration.** Scaffolding the Expo + TypeScript app, adjusting the screen and palette, and keeping this README aligned with what the project actually does.

Personalized generation stays on the roadmap until the daily reading habit works with the curated set on its own.

## Tech stack

- [Expo](https://expo.dev) SDK 58 (`expo ~58.1.3`)
- React Native 0.88 and React 19
- TypeScript (strict)
- `@react-native-async-storage/async-storage` for bookmarks
- `react-native-safe-area-context` for insets
- Target store: Google Play, via Expo Go during development. Native `android/` and `ios/` folders are not checked in; Expo generates them at build time.

## Folder structure

```
.
├── App.tsx                     # Root: safe area, status bar, home screen
├── index.ts                    # Expo entry
├── app.json                    # App name, icon, Android package
├── assets/                     # Icon and adaptive icon
└── src
    ├── components/AppText.tsx      # Sans type, words kept intact
    ├── components/QuoteCard.tsx
    ├── data/quotes.ts          # 20 starter lines
    ├── screens/HomeScreen.tsx  # Daily line, filters, saved view
    ├── storage/favorites.ts    # AsyncStorage read/write
    ├── types/quote.ts
    ├── theme.ts                # Cream / ink / clay palette
    └── utils/dailyQuote.ts     # Date-stable index
```

## Local setup

Requirements: Node.js 20 or newer, npm, and the Expo Go app on a phone (or an Android emulator).

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go on Android, or press `a` for an Android emulator. A browser preview is also available:

```bash
npx expo start --web
```

Typecheck:

```bash
npx tsc --noEmit
```

## Daily line

The index is `hash(YYYY-MM-DD + category) % count`, using the device's local calendar date (FNV-1a). Changing the category changes which line is "today," and that choice stays fixed until the next local midnight. "다른 한 줄 보기" only moves a session offset through the filtered list.
