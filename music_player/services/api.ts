import axios from 'axios';

const BASE_URL = 'https://saavn.sumit.co/api';

export interface Artist {
  id: string;
  name: string;
  role?: string;
  type?: string;
  url?: string;
  image?: Array<{ quality: string; url: string }>;
}

export interface Song {
  id: string;
  name: string;
  type?: string;
  year: string;
  releaseDate: string | null;
  duration: number;
  label: string;
  explicitContent: boolean;
  playCount: number;
  language: string;
  hasLyrics: boolean;
  url: string;
  copyright: string;
  album: {
    id: string;
    name: string;
    url?: string;
  };
  artists: {
    primary: Artist[];
    featured: Artist[];
    all: Artist[];
  };
  image: Array<{
    quality: string;
    url: string;
  }>;
  downloadUrl: Array<{
    quality: string;
    url: string;
  }>;
}

export interface SearchResponse {
  success: boolean;
  data: {
    total: number;
    start: number;
    results: Song[];
  };
}

export interface SongDetailsResponse {
  success: boolean;
  data: Song[];
}

/** Helper to get the primary artists as a display string */
export const getArtistNames = (song: Song): string => {
  if (song.artists?.primary?.length > 0) {
    return song.artists.primary.map((a) => a.name).join(', ');
  }
  return 'Unknown Artist';
};

/** Helper to get the best quality image URL */
export const getImageUrl = (song: Song): string => {
  if (!song.image || song.image.length === 0) return '';
  const hq = song.image.find((img) => img.quality === '500x500');
  return hq?.url || song.image[song.image.length - 1]?.url || '';
};

/** Helper to get the best quality download URL */
export const getDownloadUrl = (song: Song): string => {
  if (!song.downloadUrl || song.downloadUrl.length === 0) return '';
  const hq = song.downloadUrl.find((d) => d.quality === '320kbps');
  const mid = song.downloadUrl.find((d) => d.quality === '160kbps');
  return hq?.url || mid?.url || song.downloadUrl[song.downloadUrl.length - 1]?.url || '';
};

/**
 * Search for songs using the JioSaavn API
 */
export const searchSongs = async (
  query: string,
  page: number = 1,
  limit: number = 20,
): Promise<SearchResponse> => {
  const response = await axios.get(`${BASE_URL}/search/songs`, {
    params: { query, page, limit },
  });
  return response.data;
};

/**
 * Get song details by ID
 */
export const getSongDetails = async (id: string): Promise<SongDetailsResponse> => {
  const response = await axios.get(`${BASE_URL}/songs/${id}`);
  return response.data;
};

/**
 * Get song suggestions by ID
 */
export const getSongSuggestions = async (id: string): Promise<SongDetailsResponse> => {
  const response = await axios.get(`${BASE_URL}/songs/${id}/suggestions`);
  return response.data;
};

/**
 * Get trending songs (uses a popular search term)
 */
export const getTrendingSongs = async (): Promise<SearchResponse> => {
  return searchSongs('trending', 1, 20);
};
