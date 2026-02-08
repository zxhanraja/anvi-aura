
import { AppData, UserSettings, DailyLog, Flow, CyclePhase, Symptom, PartnerNote } from '../types';
import { supabase } from './supabase';

const STORAGE_KEY = 'anvi_aura_data_v6';
const DB_ID = 'anvi_v6';

const DEFAULT_SETTINGS: UserSettings = {
  name: 'Anvi',
  averageCycleLength: 28,
  averagePeriodLength: 5,
  lastPeriodStart: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0],
  partnerPin: '1111',
  intimatePin: '0000',
  theme: 'light',
  welcomeSeen: false,
};

const DEFAULT_DATA: AppData = {
  settings: DEFAULT_SETTINGS,
  logs: {},
  cycleHistory: [],
  gameScores: [],
  partnerNotes: [],
};

export const getLocalAppData = (): AppData => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...DEFAULT_DATA, ...parsed };
    }
  } catch (e) {
    console.warn("Failed to parse local storage", e);
  }
  return DEFAULT_DATA;
};

export const syncWithCloud = async (): Promise<AppData> => {
  // If supabase failed to init, just return local data immediately
  if (!supabase) return getLocalAppData();

  try {
    const { data, error } = await supabase
      .from('sync_store')
      .select('data')
      .eq('id', DB_ID)
      .single();

    if (error) {
      console.warn("Cloud sync error, falling back to local:", error.message);
      return getLocalAppData();
    }

    if (data && data.data) {
      const cloudData = data.data as AppData;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cloudData));
      return cloudData;
    } else {
      // Seed the cloud if empty
      const local = getLocalAppData();
      await saveToCloud(local);
      return local;
    }
  } catch (e) {
    console.error("Cloud sync exception:", e);
    return getLocalAppData();
  }
};

const saveToCloud = async (data: AppData) => {
  if (!supabase) return;
  try {
    await supabase
      .from('sync_store')
      .upsert({ id: DB_ID, data: data });
  } catch (e) {
    console.error("Failed to save to cloud:", e);
  }
};

export const saveAppData = (data: AppData): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  saveToCloud(data);
};

export const updateLog = (date: string, update: Partial<DailyLog>): AppData => {
  const data = getLocalAppData();
  const currentLog = data.logs[date] || {
    date,
    moods: [],
    symptoms: [],
    flow: Flow.None,
    waterIntake: 0,
    sleepHours: 8,
    notes: '',
    medicationsTaken: false
  };

  data.logs[date] = { ...currentLog, ...update };
  saveAppData(data);
  return data;
};

export const toggleDashboardSymptom = (date: string, symptom: Symptom): AppData => {
  const data = getLocalAppData();
  const currentLog = data.logs[date] || {
    date,
    moods: [],
    symptoms: [],
    flow: Flow.None,
    waterIntake: 0,
    sleepHours: 8,
    notes: '',
    medicationsTaken: false
  };

  const hasSymptom = currentLog.symptoms.includes(symptom);
  if (hasSymptom) {
    currentLog.symptoms = currentLog.symptoms.filter(s => s !== symptom);
  } else {
    currentLog.symptoms.push(symptom);
  }

  data.logs[date] = currentLog;
  saveAppData(data);
  return data;
};

export const updateSettings = (settings: Partial<UserSettings>): AppData => {
  const data = getLocalAppData();
  data.settings = { ...data.settings, ...settings };
  saveAppData(data);
  return data;
};

export const addGameScore = (gameId: string, score: number): AppData => {
  const data = getLocalAppData();
  data.gameScores.push({ gameId, score, date: new Date().toISOString() });
  saveAppData(data);
  return data;
};

export const addPartnerNote = (content: string): AppData => {
  const data = getLocalAppData();
  if (!data.partnerNotes) data.partnerNotes = [];
  data.partnerNotes.unshift({
    id: Date.now().toString(),
    content,
    date: new Date().toISOString()
  });
  saveAppData(data);
  return data;
};

export const uploadAvatar = async (file: File): Promise<string | null> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      updateSettings({
        avatarUrl: base64String,
        avatarUploadDate: new Date().toISOString()
      });
      resolve(base64String);
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
};

export const getLatestPeriodStartDate = (data: AppData): string => {
  const logs = data.logs;
  const datesWithFlow = Object.keys(logs)
    .filter(date => logs[date].flow && logs[date].flow !== Flow.None)
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  if (datesWithFlow.length === 0) return data.settings.lastPeriodStart;

  let currentDate = new Date(datesWithFlow[0]);
  let startDate = datesWithFlow[0];

  while (true) {
    const prevDate = new Date(currentDate);
    prevDate.setDate(prevDate.getDate() - 1);
    const prevDateStr = prevDate.toISOString().split('T')[0];
    if (logs[prevDateStr] && logs[prevDateStr].flow !== Flow.None) {
      currentDate = prevDate;
      startDate = prevDateStr;
    } else {
      break;
    }
  }

  if (new Date(startDate) > new Date(data.settings.lastPeriodStart)) return startDate;
  return data.settings.lastPeriodStart;
};

export const calculateCycleStats = (data: AppData) => {
  const startDateStr = getLatestPeriodStartDate(data);
  const startDate = new Date(startDateStr);
  const today = new Date();

  const start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const diffTime = now.getTime() - start.getTime();
  const currentCycleDay = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;

  let currentPhase = CyclePhase.Follicular;
  const len = data.settings.averageCycleLength;
  const pLen = data.settings.averagePeriodLength;

  if (currentCycleDay <= pLen) {
    currentPhase = CyclePhase.Menstrual;
  } else if (currentCycleDay >= len - 15 && currentCycleDay <= len - 12) {
    currentPhase = CyclePhase.Ovulation;
  } else if (currentCycleDay > len - 12) {
    currentPhase = CyclePhase.Luteal;
  }

  const nextPeriodDate = new Date(start);
  nextPeriodDate.setDate(start.getDate() + len);

  const nextPeriodTime = new Date(nextPeriodDate.getFullYear(), nextPeriodDate.getMonth(), nextPeriodDate.getDate());
  const daysUntil = Math.ceil((nextPeriodTime.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  return {
    currentCycleDay: Math.max(1, currentCycleDay),
    currentPhase,
    startDate: startDateStr,
    nextPeriodDate,
    daysUntil
  };
};
