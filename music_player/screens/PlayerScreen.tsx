import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Platform,
} from 'react-native';
import { usePlayerStore } from '../store/usePlayerStore';
import { getArtistNames, getImageUrl } from '../services/api';
import { seekTo, useProgress } from '../services/trackPlayerService';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Repeat1,
  Shuffle,
  ChevronDown,
  ListMusic,
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Slider from '@react-native-community/slider';

const { width } = Dimensions.get('window');



export const PlayerScreen: React.FC = () => {
  const {
    currentSong,
    isPlaying,
    repeatMode,
    shuffleMode,
    togglePlayPause,
    setRepeatMode,
    toggleShuffle,
    playNext,
    playPrevious,
  } = usePlayerStore();

  const navigation = useNavigation();

  // Use real TrackPlayer progress
  const progress = useProgress(500);

  if (!currentSong) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ChevronDown color="#fff" size={28} />
          </TouchableOpacity>
          <View />
        </View>
        <Text style={styles.emptyText}>No song playing</Text>
      </SafeAreaView>
    );
  }

  const imageUrl = getImageUrl(currentSong);
  const artistName = getArtistNames(currentSong);
  const duration = progress.duration > 0 ? progress.duration : currentSong.duration;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleRepeatPress = () => {
    const modes: Array<'off' | 'one' | 'all'> = ['off', 'one', 'all'];
    const currentIndex = modes.indexOf(repeatMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    setRepeatMode(nextMode);
  };

  const handleSeek = (value: number) => {
    seekTo(value);
  };

  const getRepeatIcon = () => {
    if (repeatMode === 'one') {
      return <Repeat1 color="#1db954" size={24} />;
    }
    return <Repeat color={repeatMode === 'all' ? '#1db954' : '#b3b3b3'} size={24} />;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronDown color="#fff" size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Now Playing</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Queue' as never)}>
          <ListMusic color="#fff" size={24} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Image source={{ uri: imageUrl }} style={styles.albumArt} />

        <View style={styles.songInfo}>
          <Text style={styles.songTitle} numberOfLines={2}>
            {currentSong.name}
          </Text>
          <Text style={styles.artistName} numberOfLines={1}>
            {artistName}
          </Text>
          <Text style={styles.albumName} numberOfLines={1}>
            {currentSong.album.name}
          </Text>
        </View>

        <View style={styles.progressContainer}>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={duration}
            value={progress.position}
            onSlidingComplete={handleSeek}
            minimumTrackTintColor="#1db954"
            maximumTrackTintColor="#535353"
            thumbTintColor="#fff"
          />
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>{formatTime(progress.position)}</Text>
            <Text style={styles.timeText}>{formatTime(duration)}</Text>
          </View>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity onPress={toggleShuffle} style={styles.sideControl}>
            <Shuffle color={shuffleMode ? '#1db954' : '#b3b3b3'} size={24} />
          </TouchableOpacity>

          <TouchableOpacity onPress={playPrevious} style={styles.skipButton}>
            <SkipBack color="#fff" size={30} fill="#fff" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.playButton} onPress={togglePlayPause}>
            {isPlaying ? (
              <Pause color="#000" size={32} fill="#000" />
            ) : (
              <Play color="#000" size={32} fill="#000" style={{ marginLeft: 4 }} />
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={playNext} style={styles.skipButton}>
            <SkipForward color="#fff" size={30} fill="#fff" />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleRepeatPress} style={styles.sideControl}>
            {getRepeatIcon()}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    color: '#b3b3b3',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  albumArt: {
    width: 300,
    height: 300,
    borderRadius: 8,
    marginBottom: 40,
    backgroundColor: '#333',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  songInfo: {
    alignItems: 'center',
    marginBottom: 32,
    width: '100%',
  },
  songTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  artistName: {
    color: '#b3b3b3',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 4,
  },
  albumName: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
  },
  progressContainer: {
    width: '100%',
    marginBottom: 24,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -4,
  },
  timeText: {
    color: '#b3b3b3',
    fontSize: 12,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    gap: 20,
  },
  sideControl: {
    padding: 8,
  },
  skipButton: {
    padding: 8,
  },
  playButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#1db954',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#666',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 100,
  },
});
