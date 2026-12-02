export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  xp: number;
}

/** Add an entry here, then call `unlockAchievement(id)` wherever it is earned. */
export const ACHIEVEMENTS = [
  { id: 'liftoff', title: 'Liftoff', description: 'Left the launch pad and started exploring.', xp: 50 },
  { id: 'loadout', title: 'Loadout Inspector', description: 'Inspected every skill category.', xp: 75 },
  { id: 'analyst', title: 'Signal Analyst', description: 'Switched telemetry channels in the Signal Lab.', xp: 50 },
  { id: 'debrief', title: 'Mission Debrief', description: 'Opened a case-study mission brief.', xp: 50 },
  { id: 'source-diver', title: 'Source Diver', description: 'Opened a project on GitHub.', xp: 50 },
  { id: 'strategist', title: 'Strategist', description: 'Won or drew against the tic-tac-toe AI.', xp: 100 },
  { id: 'exterminator', title: 'Bug Exterminator', description: 'Scored 500+ points in Bug Blaster.', xp: 150 },
  { id: 'grandmaster', title: 'Grandmaster', description: 'Checkmated the chess engine.', xp: 150 },
  { id: 'stargazer', title: 'Stargazer', description: 'Switched between night and day.', xp: 25 },
  { id: 'cartographer', title: 'Cartographer', description: 'Visited every sector of this portfolio.', xp: 150 },
  { id: 'first-contact', title: 'First Contact', description: 'Opened a comms channel.', xp: 100 },
] as const satisfies readonly AchievementDefinition[];

export type AchievementId = (typeof ACHIEVEMENTS)[number]['id'];

export const TOTAL_XP = ACHIEVEMENTS.reduce((sum, a) => sum + a.xp, 0);
export const XP_PER_LEVEL = 150;

export function getAchievement(id: AchievementId): AchievementDefinition {
  return ACHIEVEMENTS.find((a) => a.id === id)!;
}
