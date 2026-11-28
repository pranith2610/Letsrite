import { LetterData, AppSettings, DraftItem } from '@/types/letter';
import { DEFAULT_SETTINGS, INITIAL_LETTER_DATA } from '@/constants/defaults';

const DRAFTS_KEY = 'letsrite_drafts_v1';
const AUTOSAVE_KEY = 'letsrite_current_autosave_v1';
const SETTINGS_KEY = 'letsrite_settings_v1';

/**
 * Safely access localStorage with error fallback
 */
function isStorageAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const testKey = '__storage_test__';
    window.localStorage.setItem(testKey, testKey);
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/* ==================== DRAFT METHODS ==================== */

export function getAllDrafts(): DraftItem[] {
  if (!isStorageAvailable()) return [];
  try {
    const raw = window.localStorage.getItem(DRAFTS_KEY);
    if (!raw) return [];
    const list: DraftItem[] = JSON.parse(raw);
    return Array.isArray(list) ? list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()) : [];
  } catch (err) {
    console.error('Failed to read drafts from localStorage', err);
    return [];
  }
}

export function saveDraft(letter: LetterData): DraftItem | null {
  if (!isStorageAvailable()) return null;
  try {
    const drafts = getAllDrafts();
    const id = letter.id && letter.id.trim() ? letter.id : `draft_${Date.now()}`;
    const now = new Date().toISOString();
    
    const draftItem: DraftItem = {
      id,
      title: letter.title || letter.subject || 'Untitled Letter',
      fromName: letter.fromName || 'Unnamed Sender',
      subject: letter.subject || 'No Subject',
      date: letter.date,
      updatedAt: now,
      data: {
        ...letter,
        id,
        updatedAt: now,
        createdAt: letter.createdAt || now,
      },
    };

    const existingIndex = drafts.findIndex((d) => d.id === id);
    if (existingIndex >= 0) {
      drafts[existingIndex] = draftItem;
    } else {
      drafts.unshift(draftItem);
    }

    window.localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
    return draftItem;
  } catch (err) {
    console.error('Failed to save draft to localStorage', err);
    return null;
  }
}

export function getDraftById(id: string): DraftItem | null {
  const drafts = getAllDrafts();
  return drafts.find((d) => d.id === id) || null;
}

export function deleteDraft(id: string): boolean {
  if (!isStorageAvailable()) return false;
  try {
    const drafts = getAllDrafts();
    const filtered = drafts.filter((d) => d.id !== id);
    window.localStorage.setItem(DRAFTS_KEY, JSON.stringify(filtered));
    return true;
  } catch (err) {
    console.error('Failed to delete draft', err);
    return false;
  }
}

export function duplicateDraft(id: string): DraftItem | null {
  const source = getDraftById(id);
  if (!source) return null;
  const newLetter: LetterData = {
    ...source.data,
    id: `draft_${Date.now()}`,
    title: `${source.data.title || 'Letter'} (Copy)`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return saveDraft(newLetter);
}

/* ==================== AUTOSAVE METHODS ==================== */

export function saveAutoSaveDraft(letter: LetterData): void {
  if (!isStorageAvailable()) return;
  try {
    const payload = {
      letter,
      savedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('Auto-save failed', err);
  }
}

export function getAutoSaveDraft(): { letter: LetterData; savedAt: string } | null {
  if (!isStorageAvailable()) return null;
  try {
    const raw = window.localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearAutoSaveDraft(): void {
  if (!isStorageAvailable()) return;
  try {
    window.localStorage.removeItem(AUTOSAVE_KEY);
  } catch {}
}

/* ==================== SETTINGS METHODS ==================== */

export function getSettings(): AppSettings {
  if (!isStorageAvailable()) return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): boolean {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch (err) {
    console.error('Failed to save settings', err);
    return false;
  }
}

export function resetSettings(): AppSettings {
  if (!isStorageAvailable()) return DEFAULT_SETTINGS;
  try {
    window.localStorage.removeItem(SETTINGS_KEY);
  } catch {}
  return DEFAULT_SETTINGS;
}
