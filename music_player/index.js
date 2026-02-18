import { registerRootComponent } from 'expo';
import { Platform } from 'react-native';
import App from './App';

// Register the playback service on native platforms only
import TrackPlayer from 'react-native-track-player';
import { playbackService } from './services/trackPlayerService';

TrackPlayer.registerPlaybackService(() => playbackService);

registerRootComponent(App);
