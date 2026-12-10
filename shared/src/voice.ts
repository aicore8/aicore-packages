/** What a voice script needs to know about a player with a loaded character. */
export interface VoicePlayer {
  name: string;
  jobs: Array<{ name: string; grade: number }>;
  gangs: Array<{ name: string; grade: number }>;
  /** The job the player is on duty in; null when off duty. */
  dutyJob: string | null;
}

/** ai-core's answers a voice script asks for: items, usable items, free hands. */
export interface VoiceHooks {
  /** How many of an item the player carries; null when unknown (no inventory runs). */
  count(source: number, item: string): number | null;
  /** Gives (`delta` > 0) or takes items; true only when the inventory did it. */
  move(source: number, item: string, delta: number): boolean;
  /** Makes an item usable; using it runs `use(source)`. */
  registerUsable(item: string, use: (source: number) => void): void;
  /** False while the player is cuffed or down. */
  handsFree(source: number): boolean;
}

/** One voice script behind ai-core's voice layer (`resource/server/voice/`): ai-core feeds it settings, players and hooks. */
export interface VoiceAdapter {
  resource: string;
  version?: string;
  /** Replaces the given settings keys (the panel's Voice tab); the voice script keeps the keys left out. */
  setSettings(settings: Record<string, unknown>): void;
  /** Replaces every frequency span (the panel's Frequencies tab). */
  setChannels(channels: Record<string, unknown>): void;
  /** What the voice script runs with now (its own files and cfg convars until ai-core sends values); throws when unreadable. */
  getConfig(): {
    settings: Record<string, unknown>;
    channels: Record<string, unknown>;
  };
  /** A player's character info, null when they left their character. */
  setPlayer(source: number, info: VoicePlayer | null): void;
  setHooks(hooks: VoiceHooks): void;
  /** Whether `countChanged` reports every item count change (else the voice script checks on a timer). */
  setCountReports(on: boolean): void;
  countChanged(source: number, item: string, count: number): void;
}
