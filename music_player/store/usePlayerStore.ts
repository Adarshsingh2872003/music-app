import { create } from 'zustand';
import { Song } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  playSong,
  togglePlayback,
  setTrackPlayerRepeatMode,
  skipToNext as tpSkipToNext,
  skipToPrevious as tpSkipToPrevious,
} from '../services/trackPlayerService';

interface PlayerState {
  currentSong: Song | null;
  queue: Song[];
  isPlaying: boolean;
  repeatMode: 'off' | 'one' | 'all';
  shuffleMode: boolean;

  // Actions
  setCurrentSong: (song: Song, autoPlay?: boolean) => void;
  setQueue: (songs: Song[]) => void;
  playSongFromList: (song: Song, songList: Song[]) => void;
  addToQueue: (song: Song) => void;
  removeFromQueue: (songId: string) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  togglePlayPause: () => void;
  setRepeatMode: (mode: 'off' | 'one' | 'all') => void;
  toggleShuffle: () => void;
  playNext: () => void;
  playPrevious: () => void;
  clearQueue: () => void;
  loadPersistedState: () => Promise<void>;
  persistState: () => Promise<void>;
}

const STORAGE_KEY = '@music_player_state';

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentSong: null,
  queue: [],
  isPlaying: false,
  repeatMode: 'off',
  shuffleMode: false,

  setCurrentSong: (song, autoPlay = true) => {
    set({ currentSong: song });
    if (autoPlay) {
      const { queue } = get();
      playSong(song, queue);
      set({ isPlaying: true });
    }
    get().persistState();
  },

  setQueue: (songs) => {
    set({ queue: songs });
    get().persistState();
  },

  playSongFromList: (song, songList) => {
    set({ currentSong: song, queue: songList, isPlaying: true });
    playSong(song, songList);
    get().persistState();
  },

  addToQueue: (song) => {
    set((state) => ({
      queue: [...state.queue, song],
    }));
    get().persistState();
  },

  removeFromQueue: (songId) => {
    set((state) => ({
      queue: state.queue.filter((s) => s.id !== songId),
    }));
    get().persistState();
  },

  setIsPlaying: (isPlaying) => set({ isPlaying }),

  togglePlayPause: () => {
    const { isPlaying } = get();
    set({ isPlaying: !isPlaying });
    togglePlayback();
  },

  setRepeatMode: (mode) => {
    set({ repeatMode: mode });
    setTrackPlayerRepeatMode(mode);
    get().persistState();
  },

  toggleShuffle: () => {
    set((state) => ({ shuffleMode: !state.shuffleMode }));
    get().persistState();
  },

  playNext: () => {
    const { queue, currentSong, shuffleMode } = get();

    if (!currentSong || queue.length === 0) return;

    const currentIndex = queue.findIndex((s) => s.id === currentSong.id);
    let nextIndex: number;

    if (shuffleMode) {
      nextIndex = Math.floor(Math.random() * queue.length);
      // Avoid playing the same song
      if (queue.length > 1 && nextIndex === currentIndex) {
        nextIndex = (nextIndex + 1) % queue.length;
      }
    } else {
      nextIndex = currentIndex + 1;
      if (nextIndex >= queue.length) {
        nextIndex = 0;
      }
    }

    const nextSong = queue[nextIndex];
    set({ currentSong: nextSong });
    tpSkipToNext();
    get().persistState();
  },

  playPrevious: () => {
    const { queue, currentSong } = get();

    if (!currentSong || queue.length === 0) return;

    const currentIndex = queue.findIndex((s) => s.id === currentSong.id);
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : queue.length - 1;

    const prevSong = queue[prevIndex];
    set({ currentSong: prevSong });
    tpSkipToPrevious();
    get().persistState();
  },

  clearQueue: () => {
    set({ queue: [], currentSong: null, isPlaying: false });
    get().persistState();
  },

  loadPersistedState: async () => {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
      if (jsonValue != null) {
        const state = JSON.parse(jsonValue);
        set({
          currentSong: state.currentSong,
          queue: state.queue || [],
          repeatMode: state.repeatMode || 'off',
          shuffleMode: state.shuffleMode || false,
        });
      }
    } catch (error) {
      console.error('Error loading persisted state:', error);
    }
  },

  persistState: async () => {
    try {
      const { currentSong, queue, repeatMode, shuffleMode } = get();
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ currentSong, queue, repeatMode, shuffleMode }),
      );
    } catch (error) {
      console.error('Error persisting state:', error);
    }
  },
}));
