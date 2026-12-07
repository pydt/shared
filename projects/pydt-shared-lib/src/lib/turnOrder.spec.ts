// Lives in lib/ rather than next to the code: create-models.sh compiles everything in model/
import { HOUR_OF_DAY_KEY } from "../model/constants";
import { playHourUtc, sortPlayersByPlayTimes, TurnOrderPlayer } from "../model/turnOrder";

// A turn history where every turn ended at this UTC hour
const playsAt = (steamId: string, hour: number) => ({
  steamId,
  hourOfDayQueue: HOUR_OF_DAY_KEY[hour].repeat(5),
});

const order = (players: (TurnOrderPlayer & { civType?: string })[]) => players.map(p => p.steamId || p.civType);

describe("playHourUtc", () => {
  it("uses the busiest hour of recent turns", () => {
    expect(playHourUtc({ steamId: "a", hourOfDayQueue: "CCDDDE", timezone: "GMT +5:00" })).toBe(3);
  });

  it("falls back to noon in their timezone", () => {
    expect(playHourUtc({ steamId: "a", hourOfDayQueue: "", timezone: "GMT +5:00" })).toBe(7);
    expect(playHourUtc({ steamId: "a", timezone: "GMT -8:00" })).toBe(20);
  });

  it("falls back to noon UTC with nothing to go on", () => {
    expect(playHourUtc({ steamId: "a" })).toBe(12);
    expect(playHourUtc(undefined)).toBe(12);
  });
});

describe("sortPlayersByPlayTimes", () => {
  it("keeps the host first and orders everyone else from the host hour, wrapping past midnight", () => {
    const players = ["host", "early", "late", "mid"].map(steamId => ({ steamId }));

    const sorted = sortPlayersByPlayTimes(players, [
      playsAt("host", 18),
      playsAt("early", 2),
      playsAt("late", 23),
      playsAt("mid", 20),
    ]);

    expect(order(sorted)).toEqual(["host", "mid", "late", "early"]);
    expect(sorted[1]).toBe(players[3]);
    expect(order(players)).toEqual(["host", "early", "late", "mid"]);
  });

  it("leaves AI slots where they are", () => {
    const players = [{ steamId: "host" }, { civType: "AI1" }, { steamId: "b" }, { steamId: "a" }];

    const sorted = sortPlayersByPlayTimes(players, [playsAt("host", 1), playsAt("a", 5), playsAt("b", 9)]);

    expect(order(sorted)).toEqual(["host", "AI1", "a", "b"]);
  });

  it("keeps the current order for ties", () => {
    const players = ["host", "x", "y"].map(steamId => ({ steamId }));

    expect(order(sortPlayersByPlayTimes(players, []))).toEqual(["host", "x", "y"]);
  });

  it("handles an empty list", () => {
    expect(sortPlayersByPlayTimes([], [])).toEqual([]);
  });
});
