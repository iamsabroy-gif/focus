# Focus

Personal problem-solving app (Expo, React Native). Built to `design/concept-c/` (Concept C "Solve"); see `PLAN.md`.

## Run on your phone
1. Install **Expo Go** from the App Store / Play Store.
2. `npx expo start`, then scan the QR code (iPhone: Camera app; Android: Expo Go). Phone and Mac must be on the same Wi-Fi.

Quick desktop check: `npx expo start --web`.

## Checks
- `node src/model.check.ts`: data model self-check
- `npx tsc --noEmit`: type-check

## Switch colour theme (lime / aqua / paper)
1. `src/theme.ts`: change `export const THEME: ThemeName = 'lime';`
2. Copy the icon: `cp design/concept-c/app-icon/icon-aqua.png assets/icon.png` and `cp design/concept-c/app-icon/adaptive-foreground-aqua.png assets/adaptive-icon.png`
3. `app.json`: set `backgroundColor`, `splash.backgroundColor` and `android.adaptiveIcon.backgroundColor` to the theme's `bg` (lime `#0F1012`, aqua `#0A1020`, paper `#F4F1EA`), and `userInterfaceStyle` to `light` for paper.
