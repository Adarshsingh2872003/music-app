import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Song, getArtistNames, getImageUrl } from '../services/api';

interface SongItemProps {
  song: Song;
  onPress: () => void;
  isActive?: boolean;
}

export const SongItem: React.FC<SongItemProps> = ({ song, onPress, isActive }) => {
  const imageUrl = getImageUrl(song);
  const artistName = getArtistNames(song);

  return (
    <TouchableOpacity
      style={[styles.container, isActive && styles.activeContainer]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Image source={{ uri: imageUrl }} style={styles.image} />
      <View style={styles.info}>
        <Text style={[styles.title, isActive && styles.activeTitle]} numberOfLines={1}>
          {song.name}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {artistName}
        </Text>
        <Text style={styles.album} numberOfLines={1}>
          {song.album.name} {song.year ? `\u2022 ${song.year}` : ''}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#1a1a1a',
    marginBottom: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  activeContainer: {
    backgroundColor: '#1db95420',
    borderLeftWidth: 3,
    borderLeftColor: '#1db954',
  },
  image: {
    width: 56,
    height: 56,
    borderRadius: 6,
    marginRight: 12,
    backgroundColor: '#333',
  },
  info: {
    flex: 1,
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  activeTitle: {
    color: '#1db954',
  },
  artist: {
    color: '#b3b3b3',
    fontSize: 14,
    marginBottom: 2,
  },
  album: {
    color: '#666',
    fontSize: 12,
  },
});
