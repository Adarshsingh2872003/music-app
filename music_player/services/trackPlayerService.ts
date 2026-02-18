import { Platform } from 'react-native';
import TrackPlayer, {
  AppKilledPlaybackBehavior,
  Capability,
  Event,
  RepeatMode,
  State,
  useActiveTrack,
  usePlaybackState,
  useProgress,
} from 'react-native-track-player';
import { Song, getArtistNames, getImageUrl, getDownloadUrl } from './api';

let isPlayerSetup = false;

export const setupPlayer = async (): Promise<boolean> => {
  if (isPlayerSetup) return true;

  try {
    await TrackPlayer.getActiveTrack();
    isPlayerSetup = true;
  } catch {
    try {
      await TrackPlayer.setupPlayer({
        autoHandleInterruptions: true,
      });
      await TrackPlayer.updateOptions({
        android: {
          appKilledPlaybackBehavior: AppKilledPlaybackBehavior.ContinuePlayback,
        },
        capabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.SkipToNext,
          Capability.SkipToPrevious,
          Capability.SeekTo,
          Capability.Stop,
        ],
        compactCapabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.SkipToNext,
        ],
        progressUpdateEventInterval: 1,
      });
      isPlayerSetup = true;
    } catch (error) {
      console.error('Error setting up player:', error);
      return false;
    }
  }
  return isPlayerSetup;
};

/** Convert a Song to a TrackPlayer track object */
export const songToTrack = (song: Song) => ({
  id: song.id,
  url: getDownloadUrl(song),
  title: song.name,
  artist: getArtistNames(song),
  artwork: getImageUrl(song),
  duration: song.duration,
});

/** Play a song immediately, replacing the current TrackPlayer queue */
/** Play a song immediately, replacing the current TrackPlayer queue */
export const playSong = async (song: Song, queue: Song[] = []) => {
  const isSetup = await setupPlayer();
  if (!isSetup) {
    console.error('Player not setup');
    return;
  }

  try {
    await TrackPlayer.reset();

    const tracks = queue.length > 0 ? queue.map(songToTrack) : [songToTrack(song)];
    await TrackPlayer.add(tracks);

    // Skip to the correct track in the queue
    if (queue.length > 0) {
      const index = queue.findIndex((s) => s.id === song.id);
      if (index > 0) {
        await TrackPlayer.skip(index);
      }
    }

    await TrackPlayer.play();
  } catch (error) {
    console.error('Error in playSong:', error);
  }
};

/** Toggle play/pause */
export const togglePlayback = async () => {
  const playbackState = await TrackPlayer.getPlaybackState();
  const state = playbackState.state;

  if (state === State.Playing) {
    await TrackPlayer.pause();
  } else {
    await TrackPlayer.play();
  }
};

/** Seek to position in seconds */
export const seekTo = async (position: number) => {
  await TrackPlayer.seekTo(position);
};

/** Skip to next track */
export const skipToNext = async () => {
  try {
    await TrackPlayer.skipToNext();
  } catch {
    // End of queue
  }
};

/** Skip to previous track */
export const skipToPrevious = async () => {
  try {
    await TrackPlayer.skipToPrevious();
  } catch {
    // Start of queue
    await TrackPlayer.seekTo(0);
  }
};

/** Set repeat mode on TrackPlayer */
export const setTrackPlayerRepeatMode = async (mode: 'off' | 'one' | 'all') => {
  const modeMap = {
    off: RepeatMode.Off,
    one: RepeatMode.Track,
    all: RepeatMode.Queue,
  };
  await TrackPlayer.setRepeatMode(modeMap[mode]);
};

/** Skip to a specific track in the queue by index */
export const skipToTrack = async (index: number) => {
  await TrackPlayer.skip(index);
  await TrackPlayer.play();
};

/** Playback service - handles remote events (notification controls, lock screen) */
export async function playbackService() {
  TrackPlayer.addEventListener(Event.RemotePlay, () => TrackPlayer.play());
  TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause());
  TrackPlayer.addEventListener(Event.RemoteStop, () => TrackPlayer.stop());
  TrackPlayer.addEventListener(Event.RemoteNext, () => TrackPlayer.skipToNext());
  TrackPlayer.addEventListener(Event.RemotePrevious, () => TrackPlayer.skipToPrevious());
  TrackPlayer.addEventListener(Event.RemoteSeek, (e: { position: number }) => {
    TrackPlayer.seekTo(e.position);
  });
}

// Re-export hooks for use in components
export { useProgress, usePlaybackState, useActiveTrack, State, TrackPlayer, Event };
