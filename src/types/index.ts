// Types for Jiyan (ژیان) Smart Life Ecosystem

export type AppTheme = 'jiyan' | 'ocean' | 'forest' | 'sunset' | 'rose';
export type ThemeColor = AppTheme;
export type AppMode = 'dark' | 'light' | 'amoled';
export type ThemeMode = AppMode;
export type AppLanguage = 'fa' | 'en' | 'ku';
export type FontSize = 'small' | 'medium' | 'large';
export type BorderRadiusSize = 'small' | 'medium' | 'large' | 'full';

export interface UserProfile {
  name: string;
  avatar?: string;
  goals: string;
  bio?: string;
  joinedDate: string;
}

export interface AppSettings {
  id?: string;
  pinHash?: string | null;
  isPinEnabled: boolean;
  theme: AppTheme;
  mode: AppMode;
  language?: AppLanguage;
  accentColor?: string;
  fontSize?: FontSize;
  borderRadius?: BorderRadiusSize;
  soundEffects?: boolean;
  soundEnabled?: boolean;
  vibration?: boolean;
  profile?: UserProfile;
}

// Gamification
export interface GamificationState {
  xp: number;
  level: number;
  streakDays: number;
  lastActiveDate: string;
  achievements: Achievement[];
  recentEvents: XPEvent[];
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: string;
  category: 'general' | 'finance' | 'habit' | 'sleep' | 'fitness' | 'learning';
}

export interface XPEvent {
  id: string;
  title: string;
  xp: number;
  timestamp: string;
  type: string;
}

// Treasury (Finance)
export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number; // in Tomans
  category: string;
  title: string;
  date: string; // YYYY-MM-DD
  description?: string;
  tags?: string[];
  account?: string;
}

export interface Budget {
  id: string;
  category: string;
  limitAmount: number;
  period: 'monthly' | 'weekly';
  color: string;
  icon: string;
}

export interface FinancialGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: string;
  icon: string;
  color: string;
}

export interface DebtItem {
  id: string;
  personName: string;
  type: 'debt' | 'credit'; // debt = بدهی من به دیگران, credit = طلب من از دیگران
  amount: number;
  dueDate?: string;
  settled: boolean;
  description?: string;
}

// Wardrobe
export interface WardrobeItem {
  id: string;
  name: string;
  category: 'top' | 'bottom' | 'shoes' | 'outerwear' | 'accessory' | 'traditional';
  color: string;
  season: 'spring' | 'summer' | 'autumn' | 'winter' | 'all';
  formality?: 'casual' | 'formal' | 'traditional' | 'sport';
  imageUrl?: string;
  coverUrl?: string;
  images?: string[];
  notes?: string;
  timesWorn: number;
  lastWorn?: string;
  lastWornDate?: string;
  purchasePrice?: number;
  tags?: string[];
  properties?: Record<string, string>;
}

export interface Outfit {
  id: string;
  name: string;
  itemIds: string[];
  occasion: 'casual' | 'formal' | 'workout' | 'party' | 'work';
  season: 'spring' | 'summer' | 'autumn' | 'winter' | 'all';
  rating: number;
  favorite: boolean;
}

export interface OutfitSuggestion {
  id: string;
  name: string;
  items: WardrobeItem[];
  occasion: string;
}

// Sleep
export interface SleepRecord {
  id: string;
  date: string; // date of morning wake up
  bedTime: string; // HH:mm
  wakeTime: string; // HH:mm
  durationMinutes: number;
  qualityScore: number; // 1 to 5
  deepSleepMinutes?: number;
  dreams?: string;
  tags?: string[]; // e.g. 'قهوه عصر', 'ورزش شبانه', 'اتاق خنک'
  notes?: string;
}

// Media
export type MediaType = 'movie' | 'series' | 'anime' | 'documentary' | 'book';
export type MediaStatus = 'watching' | 'completed' | 'plan_to_watch' | 'dropped';

export interface MediaItem {
  id: string;
  title: string;
  type: MediaType;
  status: MediaStatus;
  rating: number; // 1 to 10
  currentEpisode: number;
  totalEpisodes: number;
  platform?: string; // مثلاً فیلیمو، نماوا، نتفلیکس، یوتیوب
  notes?: string;
  coverUrl?: string;
  images?: string[];
  year?: number;
  genre?: string;
  updatedAt?: string;
  properties?: Record<string, string>;
}

// Library & Reading
export interface BookItem {
  id: string;
  title: string;
  author: string;
  type?: 'book' | 'article' | 'podcast';
  totalPages: number;
  currentPage: number;
  status: 'reading' | 'completed' | 'wishlist';
  rating?: number; // 1 to 5
  quotes?: BookQuote[];
  category?: string;
  coverUrl?: string;
  images?: string[];
  notes?: string;
  properties?: Record<string, string>;
}

export type Book = BookItem;

export interface BookQuote {
  id: string;
  text: string;
  page?: number;
  pageNumber?: number;
  date?: string;
}

// Fitness
export interface WorkoutExercise {
  name: string;
  sets: number;
  reps: number;
  weightKg?: number;
  restSeconds?: number;
}

export type ExerciseLog = WorkoutExercise;

export interface WorkoutSession {
  id: string;
  date: string;
  title: string;
  category: 'strength' | 'cardio' | 'hiit' | 'flexibility' | 'kurdish_dance' | 'running';
  durationMinutes: number;
  caloriesBurned?: number;
  exercises: ExerciseLog[];
  targetMuscles?: string[];
  notes?: string;
}

// Habits
export interface Habit {
  id: string;
  name: string;
  category: 'health' | 'mind' | 'productivity' | 'finance' | 'social';
  icon: string;
  color: string;
  frequency: 'daily' | 'weekdays' | 'custom';
  targetDaysPerWeek: number;
  currentStreak: number;
  bestStreak: number;
  createdAt: string;
}

export interface HabitLog {
  id?: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  note?: string;
}

// Pomodoro
export interface FocusSession {
  id: string;
  date: string;
  taskName: string;
  durationMinutes: number;
  type?: 'work' | 'short_break' | 'long_break' | 'focus';
  completed: boolean;
  ambientSound?: string;
}

// Journal
export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  moodScore?: number; // 1 to 5
  mood?: 'great' | 'good' | 'neutral' | 'stressed' | 'sad';
  date: string;
  tags?: string[];
  gratitudeList?: string[];
  gratitude?: string[];
  weather?: string;
  createdAt?: string;
}

// Flashcards (SRS)
export interface FlashcardDeck {
  id: string;
  title: string;
  description: string;
  color: string;
  icon?: string;
  totalCards?: number;
}

export interface Flashcard {
  id: string;
  deckId: string;
  front: string;
  back: string;
  example?: string;
  hint?: string;
  interval: number; // days
  repetition?: number;
  repetitions?: number;
  easeFactor: number;
  dueDate?: string; // YYYY-MM-DD
  nextReviewDate?: string;
  lastReviewed?: string;
}

// Bootcamp Challenge
export interface BootcampChallenge {
  id: string;
  title: string;
  description?: string;
  category?: string;
  totalDays: number;
  currentDay: number;
  startDate: string;
  completed: boolean;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  durationDays: number;
  icon: string;
  color: string;
  xpPerDay: number;
  totalXp: number;
  startDate: string;
  completedDays: number[]; // e.g. [1, 2, 3, 5]
  isActive: boolean;
}

// Self-Mastery / Habit Breaker (NoFap / Willpower)
export interface NoFapRecord {
  id: string;
  startDate: string;
  currentStreakDays: number;
  bestStreakDays: number;
  urgesBlocked: number;
  relapsesCount: number;
}

export interface MasteryTracker {
  id: string;
  startDate: string;
  targetDays: number;
  currentStreakDays: number;
  longestStreakDays: number;
  lastUrgeLog?: {
    date: string;
    intensity: number; // 1 to 5
    trigger: string;
    overcome: boolean;
  };
  journal: {
    id: string;
    date: string;
    notes: string;
    urgeLevel: number;
  }[];
}

// Nova AI
export interface NovaMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface NovaChatMessage {
  id: string;
  sender: 'user' | 'nova';
  text: string;
  timestamp: string;
  suggestedActions?: { label: string; action: string }[];
}

export interface NovaInsight {
  title: string;
  description: string;
  type: 'habit' | 'finance' | 'sleep' | 'fitness' | 'mind';
  priority: 'high' | 'medium' | 'low';
}
