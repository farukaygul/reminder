# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── birthday-reminder/  # Expo React Native birthday reminder app
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package
```

## Birthday Reminder App (Dayly)

A mobile birthday and special day reminder app built with Expo React Native.

### Features

- **5 Event Types**: Birthday, Wedding Anniversary, Relationship Anniversary, Special Day, Custom
- **8 Languages**: English, Turkish, German, French, Spanish, Italian, Arabic, Russian
- **Contact Picker**: Import contacts and auto-fill birthdays from phone contacts
- **Local Notifications**: Reminders for same day, 1 day, 3 days, or 1 week before
- **Local Storage**: AsyncStorage for all data persistence
- **4 Screens**: Home, Events, Add Event, Settings
- **Event Detail**: Full view with edit/delete capability

### Tech Stack

- Expo Router (file-based navigation)
- AsyncStorage (data persistence)
- expo-notifications (local reminders)
- expo-contacts (contact picker)
- react-native-reanimated (animations)
- Inter font

### App Structure

```text
artifacts/birthday-reminder/
├── app/
│   ├── _layout.tsx          # Root layout with providers
│   ├── (tabs)/
│   │   ├── _layout.tsx      # Tab bar (NativeTabs + liquid glass for iOS 26+)
│   │   ├── index.tsx        # Home screen
│   │   ├── events.tsx       # Events list + search + filter
│   │   └── settings.tsx     # Language, notifications, default reminder
│   ├── add-event.tsx        # Add/edit event modal
│   ├── event-detail/[id].tsx # Event detail screen
│   └── contact-picker.tsx   # Contact picker modal
├── components/
│   ├── EventCard.tsx        # Reusable event card with animation
│   ├── TypeBadge.tsx        # Event type badge
│   ├── ErrorBoundary.tsx    # Error boundary
│   └── ErrorFallback.tsx    # Error fallback UI
├── constants/
│   ├── colors.ts            # Design system colors
│   └── i18n.ts              # 8-language translation system
├── context/
│   └── AppContext.tsx       # Global app state (events + settings)
├── types/
│   └── event.ts             # TypeScript types
└── utils/
    ├── dateUtils.ts         # Date calculations, sorting, colors
    └── notifications.ts     # Local notification scheduling
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
