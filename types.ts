
export enum CyclePhase {
  Menstrual = 'Menstrual',
  Follicular = 'Follicular',
  Ovulation = 'Ovulation',
  Luteal = 'Luteal',
}

export enum Mood {
  Happy = 'Happy',
  Sad = 'Sad',
  Irritable = 'Irritable',
  Anxious = 'Anxious',
  Energetic = 'Energetic',
  Tired = 'Tired',
  Calm = 'Calm'
}

export enum Symptom {
  Cramps = 'Cramps',
  Headache = 'Headache',
  Bloating = 'Bloating',
  Fatigue = 'Fatigue',
  Acne = 'Acne',
  BreastTenderness = 'Breast Tenderness',
  Cravings = 'Cravings'
}

export enum Flow {
  None = 'None',
  Light = 'Light',
  Medium = 'Medium',
  Heavy = 'Heavy'
}

export interface DailyLog {
  date: string; // ISO date string YYYY-MM-DD
  moods: Mood[];
  symptoms: Symptom[];
  flow: Flow;
  waterIntake: number; // in glasses
  sleepHours: number;
  medicationsTaken: boolean;
  notes: string;
}

export interface CycleEvent {
  startDate: string;
  endDate?: string;
}

export interface UserSettings {
  name: string;
  avatarUrl?: string;
  avatarUploadDate?: string; // ISO string
  averageCycleLength: number;
  averagePeriodLength: number;
  lastPeriodStart: string;
  partnerPin: string;
  intimatePin: string;
  theme: 'light' | 'dark';
  welcomeSeen: boolean;
}

export interface GameScore {
  gameId: string;
  score: number;
  date: string;
}

// Added PartnerNote interface for PartnerMode support
export interface PartnerNote {
  id: string;
  content: string;
  date: string;
}

// Added ChatMessage interface for Gemini chat support
export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface AppData {
  settings: UserSettings;
  logs: Record<string, DailyLog>;
  cycleHistory: CycleEvent[];
  gameScores: GameScore[];
  // Added partnerNotes to the main AppData structure
  partnerNotes: PartnerNote[];
}
