import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { searchSongs, getTrendingSongs, Song } from '../services/api';
import { SongItem } from '../components/SongItem';
import { MiniPlayer } from '../components/MiniPlayer';
import { usePlayerStore } from '../store/usePlayerStore';
import { Search } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

export const HomeScreen: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const { playSongFromList, currentSong } = usePlayerStore();
  const navigation = useNavigation();

  useEffect(() => {
    loadTrendingSongs();
  }, []);

  const loadTrendingSongs = async () => {
    setLoading(true);
    try {
      const response = await getTrendingSongs();
      if (response.success && response.data?.results) {
        setSongs(response.data.results);
      }
    } catch (error) {
      console.error('Error loading trending songs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadTrendingSongs();
      return;
    }

    setLoading(true);
    setPage(1);
    setHasMore(true);
    try {
      const response = await searchSongs(searchQuery, 1, 20);
      if (response.success && response.data?.results) {
        setSongs(response.data.results);
        setHasMore(response.data.results.length >= 20);
      }
    } catch (error) {
      console.error('Error searching songs:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore || !searchQuery.trim()) return;

    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const response = await searchSongs(searchQuery, nextPage, 20);
      if (response.success && response.data?.results) {
        setSongs((prev) => [...prev, ...response.data.results]);
        setPage(nextPage);
        setHasMore(response.data.results.length >= 20);
      }
    } catch (error) {
      console.error('Error loading more songs:', error);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, searchQuery, page]);

  const handleSongPress = (song: Song) => {
    playSongFromList(song, songs);
    navigation.navigate('Player' as never);
  };

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <ActivityIndicator color="#1db954" size="small" style={{ marginVertical: 16 }} />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Music Player</Text>
        <View style={styles.searchContainer}>
          <Search color="#666" size={20} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search songs, artists..."
            placeholderTextColor="#666"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
        </View>
      </View>

      {loading ? (
        <ActivityIndicator
          color="#1db954"
          size="large"
          style={{ marginTop: 40 }}
        />
      ) : (
        <FlatList
          data={songs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <SongItem
              song={item}
              onPress={() => handleSongPress(item)}
              isActive={currentSong?.id === item.id}
            />
          )}
          contentContainerStyle={styles.listContent}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No songs found. Try searching!</Text>
          }
        />
      )}

      {currentSong && <MiniPlayer />}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    padding: 16,
    paddingTop: 8,
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#282828',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    paddingVertical: 12,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 40,
  },
});
