import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  makeDefaultData,
  makeDefaultGlasses,
  makeDefaultReminders,
  makeDefaultSettings,
  DEFAULT_GOAL_ML,
  MAX_GOAL_ML,
} from '../data/defaults';
import { isValidDateString, isValidTimeString } from '../utils/dates';
import { makeId } from '../utils/ids';

const STORAGE_KEY = 'sproutlyra:appData:v1';

function toIsoOrNow(value) {
  return typeof value === 'string' && value ? value : new Date().toISOString();
}

// Returns a safe entry or null if the raw value is unusable.
function sanitizeEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!isValidDateString(raw.date)) return null;
  const amount = Number(raw.amountMl);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const snapshotVolume = Number(raw.glassVolumeMlSnapshot);
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : makeId('entry'),
    date: raw.date,
    time: isValidTimeString(raw.time) ? raw.time : '00:00',
    amountMl: Math.min(Math.round(amount), 100000),
    glassId: typeof raw.glassId === 'string' ? raw.glassId : '',
    glassNameSnapshot:
      typeof raw.glassNameSnapshot === 'string' && raw.glassNameSnapshot
        ? raw.glassNameSnapshot
        : 'Water',
    glassVolumeMlSnapshot: Number.isFinite(snapshotVolume) && snapshotVolume > 0
      ? Math.round(snapshotVolume)
      : Math.round(amount),
    source: raw.source === 'glass' ? 'glass' : 'custom',
    label: typeof raw.label === 'string' ? raw.label : '',
    createdAt: toIsoOrNow(raw.createdAt),
    updatedAt: toIsoOrNow(raw.updatedAt),
  };
}

function sanitizeGlass(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const volume = Number(raw.volumeMl);
  if (!Number.isFinite(volume) || volume <= 0) return null;
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : makeId('glass'),
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : 'Glass',
    volumeMl: Math.min(Math.round(volume), 5000),
    colorKey: typeof raw.colorKey === 'string' && raw.colorKey ? raw.colorKey : 'teal',
    favorite: raw.favorite === true,
    custom: raw.custom === true,
    createdAt: toIsoOrNow(raw.createdAt),
    updatedAt: toIsoOrNow(raw.updatedAt),
  };
}

function sanitizeReminders(raw) {
  const defaults = makeDefaultReminders();
  if (!raw || typeof raw !== 'object') return defaults;
  return {
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : defaults.enabled,
    morningEnabled:
      typeof raw.morningEnabled === 'boolean' ? raw.morningEnabled : defaults.morningEnabled,
    afternoonEnabled:
      typeof raw.afternoonEnabled === 'boolean'
        ? raw.afternoonEnabled
        : defaults.afternoonEnabled,
    eveningEnabled:
      typeof raw.eveningEnabled === 'boolean' ? raw.eveningEnabled : defaults.eveningEnabled,
  };
}

function sanitizeSettings(raw) {
  const defaults = makeDefaultSettings();
  if (!raw || typeof raw !== 'object') return defaults;
  const goal = Number(raw.dailyGoalMl);
  return {
    onboardingCompleted: raw.onboardingCompleted === true,
    dailyGoalMl:
      Number.isFinite(goal) && goal > 0 && goal <= MAX_GOAL_ML
        ? Math.round(goal)
        : DEFAULT_GOAL_ML,
    compactMode: raw.compactMode === true,
    reminders: sanitizeReminders(raw.reminders),
  };
}

// Merge anything loaded from storage with safe defaults. Never throws.
export function sanitizeAppData(raw) {
  try {
    if (!raw || typeof raw !== 'object') return makeDefaultData();
    const entries = Array.isArray(raw.entries)
      ? raw.entries.map(sanitizeEntry).filter(Boolean)
      : [];
    const glassesRaw = Array.isArray(raw.glasses)
      ? raw.glasses.map(sanitizeGlass).filter(Boolean)
      : [];
    return {
      entries,
      glasses: glassesRaw.length ? glassesRaw : makeDefaultGlasses(),
      settings: sanitizeSettings(raw.settings),
    };
  } catch (e) {
    return makeDefaultData();
  }
}

export async function loadAppData() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return makeDefaultData();
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      // Corrupted JSON: fall back to defaults instead of crashing.
      return makeDefaultData();
    }
    return sanitizeAppData(parsed);
  } catch (e) {
    return makeDefaultData();
  }
}

export async function saveAppData(data) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data ?? makeDefaultData()));
  } catch (e) {
    // Ignore write errors; in-memory state stays usable.
  }
}

export async function clearAppData() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    // Ignore.
  }
}
