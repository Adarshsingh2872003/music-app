# Music Player App

A React Native music streaming application built with Expo and TypeScript, powered by the JioSaavn API.

## Features

- Search for songs using JioSaavn API with infinite scroll pagination
- Stream music with full playback controls (play, pause, seek, skip)
- Background audio playback (continues when app is minimized or screen is off)
- Mini player bar synced with the full player screen
- Queue management (add, remove, clear) with local persistence
- Repeat modes (off, repeat one, repeat all)
- Shuffle mode
- Lock screen / notification media controls (Android)
- Persistent state across app restarts (queue, current song, preferences)

## Architecture

```
music-player/
├── index.js                 # Entry point, registers playback service
├── App.tsx                  # Navigation setup + TrackPlayer event sync
├── components/
│   ├── MiniPlayer.tsx       # Persistent bottom bar with progress indicator
│   └── SongItem.tsx         # Reusable song list item
├── screens/
│   ├── HomeScreen.tsx       # Song search, trending list, pagination
│   ├── PlayerScreen.tsx     # Full player with seek bar, controls
│   └── QueueScreen.tsx      # Queue view with remove functionality
├── services/
│   ├── api.ts               # JioSaavn API client + Song types + helpers
│   └── trackPlayerService.ts # react-native-track-player wrapper
├── store/
│   └── usePlayerStore.ts    # Zustand store with AsyncStorage persistence
└── types/
    ├── navigation.d.ts      # Navigation type definitions
    └── slider.d.ts          # Slider component types
```

### State Management

**Zustand** manages the global player state (current song, queue, playback mode). State is persisted to **AsyncStorage** so the queue and preferences survive app restarts.

The `TrackPlayerSync` component in `App.tsx` listens to TrackPlayer events and syncs playback state (playing/paused, active track changes) back into the Zustand store, keeping the Mini Player and Full Player in sync.

### Audio Playback

**react-native-track-player** handles all audio playback, including:
- Background playback with `AppKilledPlaybackBehavior.ContinuePlayback`
- Lock screen and notification controls
- Seek bar powered by `useProgress` hook for real-time position updates
- Repeat modes via TrackPlayer's native `RepeatMode`

### Trade-offs

- **No drag-to-reorder in queue**: Kept the queue simple with add/remove. Adding drag-to-reorder would require `react-native-draggable-flatlist` and additional complexity.
- **No offline downloads**: Would require `expo-file-system` for downloading and a local database for tracking downloaded songs. Left as a future enhancement.
- **Trending songs via search**: The API doesn't have a dedicated trending endpoint, so we use a search query as a proxy.
- **Web not fully supported**: `react-native-track-player` is native-only. Web falls back gracefully but without audio.

## Tech Stack

- **Framework**: React Native (Expo) with TypeScript
- **Navigation**: React Navigation v7 (Stack Navigator, no Expo Router)
- **State Management**: Zustand
- **Audio**: react-native-track-player v4
- **Storage**: AsyncStorage
- **API**: JioSaavn (https://saavn.sumit.co/api)
- **Icons**: lucide-react-native
- **HTTP**: Axios

## Setup

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- Android Studio (for Android builds) or Xcode (for iOS)

### Installation

```bash
cd music-player
npm install
```

### Development Build (required for audio playback)

Since `react-native-track-player` uses native modules, you need a development build:

```bash
npx expo prebuild
npx expo run:android
# or
npx expo run:ios
```

### Generate APK

```bash
eas build -p android --profile preview
```

Or locally:

```bash
npx expo prebuild
cd android
./gradlew assembleRelease
```

## API Reference

Base URL: `https://saavn.sumit.co/api`

| Endpoint | Description |
|---|---|
| `GET /api/search/songs?query=...&page=1&limit=20` | Search songs |
| `GET /api/songs/{id}` | Get song details |
| `GET /api/songs/{id}/suggestions` | Get song suggestions |
| `GET /api/artists/{id}` | Get artist details |
