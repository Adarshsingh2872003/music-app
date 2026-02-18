import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { usePlayerStore } from '../store/usePlayerStore';
import { SongItem } from '../components/SongItem';
import { getArtistNames } from '../services/api';
import { skipToTrack } from '../services/trackPlayerService';
import { ChevronDown, Trash2, X } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

export const QueueScreen: React.FC = () => {
  const { queue, currentSong, removeFromQueue, clearQueue } = usePlayerStore();
  const navigation = useNavigation();

  const handleSongPress = async (index: number) => {
    const song = queue[index];
    usePlayerStore.getState().setCurrentSong(song, false);
    await skipToTrack(index);
    usePlayerStore.getState().setIsPlaying(true);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <ChevronDown color="#fff" size={28} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>Queue</Text>
          <Text style={styles.subtitle}>{queue.length} songs</Text>
        </View>
        {queue.length > 0 ? (
          <TouchableOpacity onPress={clearQueue} style={styles.headerButton}>
            <Trash2 color="#b3b3b3" size={22} />
          </TouchableOpacity>
        ) : (
          <View style={styles.headerButton} />
        )}
      </View>

      {queue.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Your queue is empty</Text>
          <Text style={styles.emptySubText}>Search and play songs to build your queue</Text>
        </View>
      ) : (
        <FlatList
          data={queue}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          renderItem={({ item, index }) => {
            const isCurrentSong = item.id === currentSong?.id;
            return (
              <View style={styles.queueItem}>
                <View style={styles.indexContainer}>
                  <Text style={[styles.indexText, isCurrentSong && styles.activeIndex]}>
                    {index + 1}
                  </Text>
                </View>
                <View style={styles.songItemWrapper}>
                  <SongItem
                    song={item}
                    onPress={() => handleSongPress(index)}
                    isActive={isCurrentSong}
                  />
                </View>
                {!isCurrentSong && (
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => removeFromQueue(item.id)}
                  >
                    <X color="#999" size={18} />
                  </TouchableOpacity>
                )}
              </View>
            );
          }}
          contentContainerStyle={styles.listContent}
        />
      )}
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
    padding: 16,
  },
  headerButton: {
    width: 40,
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#b3b3b3',
    fontSize: 12,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: 8,
    paddingBottom: 20,
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  indexContainer: {
    width: 30,
    alignItems: 'center',
  },
  indexText: {
    color: '#666',
    fontSize: 14,
  },
  activeIndex: {
    color: '#1db954',
    fontWeight: 'bold',
  },
  songItemWrapper: {
    flex: 1,
  },
  removeButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubText: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
  },
});
