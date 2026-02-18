import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { usePlayerStore } from '../store/usePlayerStore';
import { getArtistNames, getImageUrl } from '../services/api';
import { useProgress } from '../services/trackPlayerService';
import { Play, Pause, SkipForward } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';



export const MiniPlayer: React.FC = () => {
  const { currentSong, isPlaying, togglePlayPause, playNext } = usePlayerStore();
  const navigation = useNavigation();

  // Get progress for the progress bar
  const progress = useProgress(1000);

  if (!currentSong) return null;

  const imageUrl = getImageUrl(currentSong);
  const artistName = getArtistNames(currentSong);
  const progressPercent =
    progress.duration > 0 ? (progress.position / progress.duration) * 100 : 0;

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.9}
      onPress={() => navigation.navigate('Player' as never)}
    >
      {/* Progress bar at top */}
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
      </View>

      <View style={styles.content}>
        <Image source={{ uri: imageUrl }} style={styles.image} />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {currentSong.name}
          </Text>
          <Text style={styles.artist} numberOfLines={1}>
            {artistName}
          </Text>
        </View>
        <TouchableOpacity style={styles.controlButton} onPress={togglePlayPause}>
          {isPlaying ? (
            <Pause color="#fff" size={22} fill="#fff" />
          ) : (
            <Play color="#fff" size={22} fill="#fff" />
          )}
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton} onPress={playNext}>
          <SkipForward color="#fff" size={20} fill="#fff" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#282828',
    borderTopWidth: 1,
    borderTopColor: '#404040',
  },
  progressBar: {
    height: 2,
    backgroundColor: '#404040',
  },
  progressFill: {
    height: 2,
    backgroundColor: '#1db954',
  },
  content: {
    flexDirection: 'row',
    padding: 10,
    alignItems: 'center',
  },
  image: {
    width: 48,
    height: 48,
    borderRadius: 4,
    marginRight: 12,
    backgroundColor: '#333',
  },
  info: {
    flex: 1,
  },
  title: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  artist: {
    color: '#b3b3b3',
    fontSize: 12,
  },
  controlButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
