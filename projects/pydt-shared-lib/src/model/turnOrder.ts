import { HOUR_OF_DAY_KEY } from "./constants";

// Just the parts of a user the play time sort needs, so the api and web can pass their own models
export interface PlayTimeUser {
  steamId: string;
  hourOfDayQueue?: string;
  timezone?: string;
}

export interface TurnOrderPlayer {
  steamId?: string;
}

// The UTC hour a user most often plays at: the busiest hour of their recent turns, else noon in
// their profile timezone, else noon UTC.
export const playHourUtc = (user: PlayTimeUser | undefined): number => {
  const queue = user?.hourOfDayQueue || "";

  if (queue.length) {
    const counts = new Array<number>(24).fill(0);

    for (const key of queue) {
      const hour = HOUR_OF_DAY_KEY.indexOf(key);

      if (hour >= 0) {
        counts[hour]++;
      }
    }

    return counts.reduce((maxIndex, x, i, arr) => (x > arr[maxIndex] ? i : maxIndex), 0);
  }

  const offset = user?.timezone?.match(/^GMT\s*([-+]\d{1,2}):\d{2}$/);

  if (offset) {
    return (((12 - parseInt(offset[1], 10)) % 24) + 24) % 24;
  }

  return 12;
};

// Returns the players with the host (first) kept first and the other humans ordered by when they
// usually play, starting from the host's hour and wrapping around the day, so turns flow from one
// player to the next. Players without a steamId (AI) keep their positions, ties keep their current
// order, and the player objects themselves are reused.
export const sortPlayersByPlayTimes = <T extends TurnOrderPlayer>(players: T[], users: PlayTimeUser[]): T[] => {
  const [host, ...rest] = players;

  if (!host) {
    return [...players];
  }

  const hourFor = (steamId: string | undefined) => playHourUtc(users.find(u => u.steamId === steamId));

  const hostHour = hourFor(host.steamId);
  const humanIndexes = rest.map((p, i) => (p.steamId ? i : -1)).filter(i => i >= 0);
  const sortedHumans = humanIndexes
    .map(i => {
      const hour = hourFor(rest[i].steamId);
      return { player: rest[i], i, sortHour: hour < hostHour ? hour + 24 : hour };
    })
    .sort((a, b) => a.sortHour - b.sortHour || a.i - b.i)
    .map(x => x.player);

  const newRest = [...rest];
  humanIndexes.forEach((slot, n) => (newRest[slot] = sortedHumans[n]));

  return [host, ...newRest];
};
