import Dexie, { type Table } from 'dexie';
import { ImageBlobRecord } from '../lib/imageStorage';
import {
  Transaction,
  Budget,
  FinancialGoal,
  DebtItem,
  WardrobeItem,
  Outfit,
  SleepRecord,
  MediaItem,
  BookItem,
  WorkoutSession,
  Habit,
  HabitLog,
  FocusSession,
  JournalEntry,
  FlashcardDeck,
  Flashcard,
  Challenge,
  BootcampChallenge,
  MasteryTracker,
  NoFapRecord,
  AppSettings,
  Achievement,
  XPEvent,
} from '../types';

export class JiyanDatabase extends Dexie {
  transactions!: Table<Transaction>;
  budgets!: Table<Budget>;
  goals!: Table<FinancialGoal>;
  debts!: Table<DebtItem>;
  wardrobe!: Table<WardrobeItem>;
  outfits!: Table<Outfit>;
  sleepRecords!: Table<SleepRecord>;
  media!: Table<MediaItem>;
  books!: Table<BookItem>;
  workouts!: Table<WorkoutSession>;
  habits!: Table<Habit>;
  habitLogs!: Table<HabitLog>;
  focusSessions!: Table<FocusSession>;
  journalEntries!: Table<JournalEntry>;
  journal!: Table<JournalEntry>;
  flashcardDecks!: Table<FlashcardDeck>;
  flashcards!: Table<Flashcard>;
  challenges!: Table<Challenge>;
  bootcamps!: Table<BootcampChallenge>;
  masteryTracker!: Table<MasteryTracker>;
  nofap!: Table<NoFapRecord>;
  settings!: Table<AppSettings>;
  achievements!: Table<Achievement>;
  xpEvents!: Table<XPEvent>;
  imageBlobs!: Table<ImageBlobRecord>;

  constructor() {
    super('JiyanLifeEcosystemDB');

    this.version(3).stores({
      transactions: 'id, type, category, date',
      budgets: 'id, category',
      goals: 'id, category, deadline',
      debts: 'id, personName, type, settled',
      wardrobe: 'id, category, season',
      outfits: 'id, occasion, season, favorite',
      sleepRecords: 'id, date, qualityScore',
      media: 'id, type, status, rating',
      books: 'id, type, status, category',
      workouts: 'id, date, category',
      habits: 'id, category, createdAt',
      habitLogs: 'id, habitId, date, completed',
      focusSessions: 'id, date, type, completed',
      journalEntries: 'id, date, moodScore',
      journal: 'id, date',
      flashcardDecks: 'id, title',
      flashcards: 'id, deckId, dueDate',
      challenges: 'id, isActive',
      bootcamps: 'id, completed, category',
      masteryTracker: 'id',
      nofap: 'id',
      settings: 'id',
      achievements: 'id, code, unlocked, category',
      xpEvents: 'id, timestamp',
      imageBlobs: 'id, createdAt',
    });
  }
}

export const db = new JiyanDatabase();
