import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@morning-one-line/favorites';

/**
 * Returns stored quote ids, an empty list when nothing is saved,
 * or null when the stored value cannot be read safely.
 */
export async function loadFavoriteIds(): Promise<string[] | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return null;
    }

    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return null;
  }
}

export async function saveFavoriteIds(ids: string[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}
