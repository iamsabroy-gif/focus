import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Problem } from './model';

const KEY = 'focus:v2';

export async function load(): Promise<Problem[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try { return JSON.parse(raw) as Problem[]; } catch { return []; }
}

export const save = (ps: Problem[]) => AsyncStorage.setItem(KEY, JSON.stringify(ps));
