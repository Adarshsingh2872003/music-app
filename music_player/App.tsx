import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { HomeScreen } from './screens/HomeScreen';
import { PlayerScreen } from './screens/PlayerScreen';
import { QueueScreen } from './screens/QueueScreen';
import { usePlayerStore } from './store/usePlayerStore';
import { setupPlayer, TrackPlayer, Event, State } from './services/trackPlayerService';

const Stack = createStackNavigator();

function TrackPlayerSync() {
  useEffect(() => {
    // Sync playback state changes to Zustand store
    const playbackStateSub = TrackPlayer.addEventListener(
      Event.PlaybackState,
      (data: any) => {
        const store = usePlayerStore.getState();
        if (data.state === State.Playing) {
          store.setIsPlaying(true);
        } else if (data.state === State.Paused || data.state === State.Stopped) {
          store.setIsPlaying(false);
        }
      },
    );

    // When a track ends and moves to next, sync the current song
    const trackChangeSub = TrackPlayer.addEventListener(
      Event.PlaybackActiveTrackChanged,
      async (data: any) => {
        if (data.track) {
          const store = usePlayerStore.getState();
          const queue = store.queue;
          const matchingSong = queue.find((s) => s.id === data.track.id);
          if (matchingSong && matchingSong.id !== store.currentSong?.id) {
            store.setCurrentSong(matchingSong, false);
          }
        }
      },
    );

    return () => {
      playbackStateSub.remove();
      trackChangeSub.remove();
    };
  }, []);

  return null;
}

export default function App() {
  const loadPersistedState = usePlayerStore((state) => state.loadPersistedState);

  useEffect(() => {
    const init = async () => {
      await loadPersistedState();
      await setupPlayer();
    };
    init();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <StatusBar style="light" />
        <TrackPlayerSync />
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            cardStyle: { backgroundColor: '#121212' },
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen
            name="Player"
            component={PlayerScreen}
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen
            name="Queue"
            component={QueueScreen}
            options={{ presentation: 'modal' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
