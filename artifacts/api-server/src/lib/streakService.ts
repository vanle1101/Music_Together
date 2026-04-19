import { db, roomSessionsTable, roomStreakFreezesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function diffDays(later: string, earlier: string): number {
  const a = new Date(later + "T12:00:00Z");
  const b = new Date(earlier + "T12:00:00Z");
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}

export function getMaxFreezes(streak: number): number {
  if (streak < 50) return 0;
  if (streak < 100) return 1;
  if (streak < 200) return 2;
  return 3 + Math.floor((streak - 200) / 50);
}

export async function recordSession(roomId: string): Promise<void> {
  const date = todayDateString();
  try {
    await db
      .insert(roomSessionsTable)
      .values({ roomId, sessionDate: date })
      .onConflictDoNothing();
  } catch {
    // ignore duplicate
  }
}

export interface StreakResult {
  streak: number;
  lastDate: string | null;
  maxFreezes: number;
  freezesUsed: number;
  freezesAvailable: number;
}

export async function getStreak(roomId: string): Promise<StreakResult> {
  const [sessionRows, freezeRows] = await Promise.all([
    db
      .select({ sessionDate: roomSessionsTable.sessionDate })
      .from(roomSessionsTable)
      .where(eq(roomSessionsTable.roomId, roomId))
      .orderBy(desc(roomSessionsTable.sessionDate)),
    db
      .select({ frozenDate: roomStreakFreezesTable.frozenDate })
      .from(roomStreakFreezesTable)
      .where(eq(roomStreakFreezesTable.roomId, roomId)),
  ]);

  const empty: StreakResult = { streak: 0, lastDate: null, maxFreezes: 0, freezesUsed: 0, freezesAvailable: 0 };

  if (sessionRows.length === 0) return empty;

  const sessionDates = new Set(sessionRows.map((r) => r.sessionDate));
  const frozenDates = new Set(freezeRows.map((r) => r.frozenDate));

  const allDates = new Set<string>([...sessionDates, ...frozenDates]);

  const today = todayDateString();
  const mostRecentSession = sessionRows[0].sessionDate;

  if (diffDays(today, mostRecentSession) > 1) {
    return { streak: 0, lastDate: mostRecentSession, maxFreezes: 0, freezesUsed: frozenDates.size, freezesAvailable: 0 };
  }

  const newlyFrozen: string[] = [];
  let streak = 1;
  let prev = mostRecentSession;

  while (true) {
    const expectedPrev = addDays(prev, -1);

    if (allDates.has(expectedPrev)) {
      streak++;
      prev = expectedPrev;
      continue;
    }

    const dayBeforeGap = addDays(prev, -2);
    if (allDates.has(dayBeforeGap)) {
      const totalUsed = frozenDates.size + newlyFrozen.length;
      const maxNow = getMaxFreezes(streak);

      if (totalUsed < maxNow && !frozenDates.has(expectedPrev) && !newlyFrozen.includes(expectedPrev)) {
        newlyFrozen.push(expectedPrev);
        allDates.add(expectedPrev);
        streak += 2;
        prev = dayBeforeGap;
        continue;
      }
    }

    break;
  }

  for (const fd of newlyFrozen) {
    frozenDates.add(fd);
    await db
      .insert(roomStreakFreezesTable)
      .values({ roomId, frozenDate: fd })
      .onConflictDoNothing();
  }

  const maxFreezesNow = getMaxFreezes(streak);
  const freezesUsed = frozenDates.size;
  const freezesAvailable = Math.max(0, maxFreezesNow - freezesUsed);

  return {
    streak,
    lastDate: mostRecentSession,
    maxFreezes: maxFreezesNow,
    freezesUsed,
    freezesAvailable,
  };
}
