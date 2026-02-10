import * as SQLite from 'expo-sqlite';
import type { HealthEvent, HealthEventInsert } from '../types/events';

const DB_NAME = 'biotrack.db';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      timestamp INTEGER NOT NULL,
      details TEXT
    );
  `);
  return db;
}

export async function insertEvent(event: HealthEventInsert): Promise<number> {
  const database = await getDb();
  const result = await database.runAsync(
    'INSERT INTO events (type, timestamp, details) VALUES (?, ?, ?)',
    [event.type, event.timestamp, event.details ?? null]
  );
  return result.lastInsertRowId;
}

export async function getEvents(limit = 200): Promise<HealthEvent[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ id: number; type: string; timestamp: number; details: string | null }>(
    'SELECT id, type, timestamp, details FROM events ORDER BY timestamp DESC LIMIT ?',
    [limit]
  );
  return rows.map((r) => ({
    id: r.id,
    type: r.type as HealthEvent['type'],
    timestamp: r.timestamp,
    details: r.details,
  }));
}

export async function getEventsByType(type: HealthEvent['type'], limit = 100): Promise<HealthEvent[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ id: number; type: string; timestamp: number; details: string | null }>(
    'SELECT id, type, timestamp, details FROM events WHERE type = ? ORDER BY timestamp DESC LIMIT ?',
    [type, limit]
  );
  return rows.map((r) => ({
    id: r.id,
    type: r.type as HealthEvent['type'],
    timestamp: r.timestamp,
    details: r.details,
  }));
}

export async function deleteAllEvents(): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM events');
}
