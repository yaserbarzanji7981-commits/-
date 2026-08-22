import { db } from './db';

export async function exportAllDataAsJson(): Promise<string> {
  const data = {
    version: '2.0.0',
    exportDate: new Date().toISOString(),
    transactions: await db.transactions.toArray(),
    budgets: await db.budgets.toArray(),
    goals: await db.goals.toArray(),
    debts: await db.debts.toArray(),
    wardrobe: await db.wardrobe.toArray(),
    outfits: await db.outfits.toArray(),
    sleepRecords: await db.sleepRecords.toArray(),
    media: await db.media.toArray(),
    books: await db.books.toArray(),
    workouts: await db.workouts.toArray(),
    habits: await db.habits.toArray(),
    habitLogs: await db.habitLogs.toArray(),
    focusSessions: await db.focusSessions.toArray(),
    journal: await db.journal.toArray(),
    flashcardDecks: await db.flashcardDecks.toArray(),
    flashcards: await db.flashcards.toArray(),
    bootcamps: await db.bootcamps.toArray(),
    nofap: await db.nofap.toArray(),
    settings: await db.settings.toArray(),
    achievements: await db.achievements.toArray(),
    xpEvents: await db.xpEvents.toArray(),
  };

  return JSON.stringify(data, null, 2);
}

export function downloadJsonFile(jsonString: string, filename = 'jiyan-backup.json') {
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportBackupJSON() {
  const json = await exportAllDataAsJson();
  downloadJsonFile(json, `jiyan-backup-${new Date().toISOString().split('T')[0]}.json`);
}

export async function importDataFromJson(jsonString: string): Promise<boolean> {
  try {
    const data = JSON.parse(jsonString);

    await db.transaction('rw', [
      db.transactions,
      db.budgets,
      db.goals,
      db.debts,
      db.wardrobe,
      db.outfits,
      db.sleepRecords,
      db.media,
      db.books,
      db.workouts,
      db.habits,
      db.habitLogs,
      db.focusSessions,
      db.journal,
      db.flashcardDecks,
      db.flashcards,
      db.bootcamps,
      db.nofap,
      db.settings,
      db.achievements,
      db.xpEvents,
    ], async () => {
      if (data.transactions) await db.transactions.bulkPut(data.transactions);
      if (data.budgets) await db.budgets.bulkPut(data.budgets);
      if (data.goals) await db.goals.bulkPut(data.goals);
      if (data.debts) await db.debts.bulkPut(data.debts);
      if (data.wardrobe) await db.wardrobe.bulkPut(data.wardrobe);
      if (data.outfits) await db.outfits.bulkPut(data.outfits);
      if (data.sleepRecords) await db.sleepRecords.bulkPut(data.sleepRecords);
      if (data.media) await db.media.bulkPut(data.media);
      if (data.books) await db.books.bulkPut(data.books);
      if (data.workouts) await db.workouts.bulkPut(data.workouts);
      if (data.habits) await db.habits.bulkPut(data.habits);
      if (data.habitLogs) await db.habitLogs.bulkPut(data.habitLogs);
      if (data.focusSessions) await db.focusSessions.bulkPut(data.focusSessions);
      if (data.journal) await db.journal.bulkPut(data.journal);
      if (data.flashcardDecks) await db.flashcardDecks.bulkPut(data.flashcardDecks);
      if (data.flashcards) await db.flashcards.bulkPut(data.flashcards);
      if (data.bootcamps) await db.bootcamps.bulkPut(data.bootcamps);
      if (data.nofap) await db.nofap.bulkPut(data.nofap);
      if (data.settings) await db.settings.bulkPut(data.settings);
      if (data.achievements) await db.achievements.bulkPut(data.achievements);
      if (data.xpEvents) await db.xpEvents.bulkPut(data.xpEvents);
    });

    return true;
  } catch (error) {
    console.error('Import error:', error);
    return false;
  }
}

export async function importBackupJSON(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      if (!text) return resolve(false);
      const res = await importDataFromJson(text);
      resolve(res);
    };
    reader.onerror = () => resolve(false);
    reader.readAsText(file);
  });
}

export async function clearAllDatabase() {
  await db.transaction('rw', [
    db.transactions,
    db.budgets,
    db.goals,
    db.debts,
    db.wardrobe,
    db.outfits,
    db.sleepRecords,
    db.media,
    db.books,
    db.workouts,
    db.habits,
    db.habitLogs,
    db.focusSessions,
    db.journal,
    db.flashcardDecks,
    db.flashcards,
    db.bootcamps,
    db.nofap,
    db.settings,
    db.achievements,
    db.xpEvents,
  ], async () => {
    await db.transactions.clear();
    await db.budgets.clear();
    await db.goals.clear();
    await db.debts.clear();
    await db.wardrobe.clear();
    await db.outfits.clear();
    await db.sleepRecords.clear();
    await db.media.clear();
    await db.books.clear();
    await db.workouts.clear();
    await db.habits.clear();
    await db.habitLogs.clear();
    await db.focusSessions.clear();
    await db.journal.clear();
    await db.flashcardDecks.clear();
    await db.flashcards.clear();
    await db.bootcamps.clear();
    await db.nofap.clear();
    await db.settings.clear();
    await db.achievements.clear();
    await db.xpEvents.clear();
  });
}

export const clearDatabase = clearAllDatabase;
