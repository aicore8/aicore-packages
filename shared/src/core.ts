/** Names owned by ai-core that other resources, the bridges and the build step use. */
export const CORE = {
  resource: "ai-core",
  /** Client -> server: (resource: string, text: string). Sent by the reporter every client bundle carries. */
  clientErrorEvent: "ai-core:clientError",

  // Server local events (other resources and the bridges mirror player state from these deltas).
  /** (src, character: CharacterInfo) after a character is loaded and spawned. */
  playerLoadedEvent: "ai-core:playerLoaded",
  /** (src, charId) the loaded character was sent into the world (after `playerLoaded`; after the pick when the player chooses where to appear). */
  playerSpawnedEvent: "ai-core:playerSpawned",
  /** (src, charId, reason: UnloadReason) before a character's state is dropped. */
  playerUnloadedEvent: "ai-core:playerUnloaded",
  /** (src, account: string, balance: number, delta: number, reason: string) */
  moneyChangedEvent: "ai-core:moneyChanged",
  /** (src, jobs: JobMembership[]) */
  jobsChangedEvent: "ai-core:jobsChanged",
  /** (src, job: string | null) */
  dutyChangedEvent: "ai-core:dutyChanged",
  /** (src, gangs: GangMembership[]) */
  gangsChangedEvent: "ai-core:gangsChanged",
  /** (src, gang: string | null) */
  activeGangChangedEvent: "ai-core:activeGangChanged",
  /** Server local: (src, key, value | null) a character metadata value changed. */
  metaChangedEvent: "ai-core:metaChanged",
  /** Server local: (file: "jobs" | "gangs", name) a job or gang definition changed (panel edit, or a script registered / removed one). */
  definitionsChangedEvent: "ai-core:definitionsChanged",
  /** Server local: (charId, userId) a character was deleted (soft delete: character screen, admin panel, `DeleteCharacter`). */
  characterDeletedEvent: "ai-core:characterDeleted",
  /** Server local: (charId, illegal: boolean, src | null) a character's legal / illegal status changed (`SetIllegal`); `src` while loaded. */
  illegalChangedEvent: "ai-core:illegalChanged",
  /** Server local: (kind: "added" | "cleared", warrant: Warrant, by: src | null) one of ai-core's own warrants was issued or cleared (`by`: the issuer's or clearer's server id). */
  warrantChangedEvent: "ai-core:warrantChanged",
  /** GlobalState prefixes: `<prefix><name>` = a job / gang definition a script registered (`RegisterJobDefinition`); panel ones are not here. */
  runtimeJobPrefix: "ai:jobdef:",
  runtimeGangPrefix: "ai:gangdef:",
  /** (src, charIds: number[]) each time a player's character screen loads; ai-core sends the looks, a clothing script may answer with portraits. */
  characterScreenEvent: "ai-core:characterScreen",
  /** (resource: string | null) the inventory behind ai-core's inventory layer changed (the bridge drops its item cache). */
  inventoryChangedEvent: "ai-core:inventoryChanged",
  /** (src, name: string, status: Record<string, number> | null) a player used an item; status = the needs it gives, from inventories that define them. */
  itemUsedEvent: "ai-core:itemUsed",
  /** (src, changes: ItemCountChange[]) a player's totals of these items changed, one event per player per change (a character switch is one: totals go to 0, then up from 0); only from inventories that report it (`ReportsItemCounts`, ai-inventory). A move or split inside the inventory is no change. */
  itemCountEvent: "ai-core:itemCount",
  /** (src, killer: number | null, weaponHash: number, info: DeathInfo) a player with a loaded character died; fired from FXServer's `onPedDeath` (ai-core requires FXServer 38039+); `info` (`deaths.ts`) says who, how and from where, built on the server. */
  playerDiedEvent: "ai-core:playerDied",

  // Client local events (same payloads, for client scripts and bridges).
  clientPlayerLoadedEvent: "ai-core:client:playerLoaded",
  clientPlayerUnloadedEvent: "ai-core:client:playerUnloaded",
  /** (charId: number, url: string) a portrait image of a character on the character screen (e.g. `https://nui-img/<txd>/<txd>`). */
  clientCharacterPortraitEvent: "ai-core:client:characterPortrait",
  /** Server -> client (latent): (looks: { id: number, look: CharacterAppearance }[]) the character screen's looks, read through the appearance layer; ai-core dresses its scene peds with them. */
  characterLooksEvent: "ai-core:client:characterLooks",
  /** (key: keyof PlayerCache, value) a cached value of the local player changed (one watcher in ai-core for every resource). */
  clientCacheEvent: "ai-core:client:cache",
  /** Client local event: (visible: boolean) HUDs show or hide (a full-screen UI opened or closed; lib `hud`). */
  clientHudVisibleEvent: "ai-core:client:hudVisible",
  /** Client local: (paused: boolean) the weather and time sync is paused (interiors, scenes) or runs again. */
  clientWorldSyncEvent: "ai-core:client:worldSync",
  /** Client local: (file: "jobs" | "gangs", name, definition | null) a job or gang definition changed. */
  clientDefinitionsEvent: "ai-core:client:definitions",
  /** Server -> client callback: (model: string) the `CreateVehicleServerSetter` type of a model, null when the game has no such vehicle (ai-core's client answers for every resource, lib `spawnVehicle`). */
  vehicleTypeCallback: "ai-core:vehicleType",
  /** GlobalState: "prompt" | "target", how lib `Points` let players interact (ai-core panel setting). */
  interactionStateKey: "ai:interaction",
  /** GlobalState: "account" | "office", ai-core's panel `paycheck.mode` (`PaycheckMode`; server scripts read `GetPaycheckMode`). */
  paycheckModeStateKey: "ai:paycheckMode",
  /** GlobalState: boolean, players can hurt each other (ai-core panel setting `pvp`, `/togglepvp`). */
  pvpStateKey: "ai:pvp",
  /** GlobalState: the resource name of the death script ai-core's medical layer uses (client adapter pick). */
  medicalStateKey: "ai:medical",
  /** Client local: (dead: boolean) the local player went down (dead or last stand) or got up, in any death script. */
  clientDeadEvent: "ai-core:client:dead",
  /** GlobalState: the resource name of the MDT ai-core's MDT layer uses (client adapter pick). */
  mdtStateKey: "ai:mdt",
  /** Server -> client: (bills: { id, label, amount, sender }[]) the player's open ai-core bills (a new one arrived, or at load); the client lists them to pay. */
  billsEvent: "ai-core:client:bills",
  /** Callback: (id) -> ActionResult the player pays one of their ai-core bills. */
  payBillCallback: "ai-core:payBill",
  /** Client local: (worn: boolean | null) the local player's seat belt changed, in whichever seat belt script runs. */
  clientSeatbeltEvent: "ai-core:client:seatbelt",
  /** Server -> client: (amount: number) stress for a HUD that takes it only from its player's client (QB `hud:server:*Stress`). */
  stressRelayEvent: "ai-core:client:stress",
  /** GlobalState: the resource name of the notification UI ai-lib's notifications go to (unset = ai-lib's own cards). */
  notifyStateKey: "ai:notify",
  /** GlobalState: the resource name of the phone ai-core's phone layer uses (client adapter pick). */
  phoneStateKey: "ai:phone",
  /** Client local: (phone: string) the local player opened the phone (resource name of the active phone); once per opening, at most once per 10 s. */
  clientPhoneUsedEvent: "ai-core:client:phoneUsed",
  /** Client -> server: () the player opened the phone (sent with `clientPhoneUsedEvent`; the server checks and fires `phoneUsedEvent`). */
  phoneOpenedEvent: "ai-core:phoneOpened",
  /** Server local: (src, phone: string) a player with a loaded character opened the phone (resource name of the active phone); at most once per 10 s per player. */
  phoneUsedEvent: "ai-core:phoneUsed",

  // Callbacks (character screen).
  charactersCallback: "ai-core:characters",
  createCharacterCallback: "ai-core:createCharacter",
  deleteCharacterCallback: "ai-core:deleteCharacter",
  selectCharacterCallback: "ai-core:selectCharacter",

  /** Server -> client: (spawn: SpawnPoint) puts the loaded character into the world. */
  spawnEvent: "ai-core:client:spawn",
  /** Server -> client: (options: { id, label, last }[]) the character is loaded; the player picks where to appear. */
  chooseSpawnEvent: "ai-core:client:chooseSpawn",
  /** Callback: (id) -> { ok } the picked spawn option (from `chooseSpawnEvent`); `spawnEvent` follows. */
  spawnChoiceCallback: "ai-core:spawnChoice",
  /** Server -> client: () the character was let go (switch); show the character screen again. */
  openCharactersEvent: "ai-core:client:openCharacters",
  /** GlobalState: the resource name of the external character screen (a multichar) while one runs; unset = ai-core's own screen. */
  characterScreenKey: "ai:characterScreen",
  /** Server -> client: (armour, health) the character loaded under an external character screen, which spawns the ped itself. */
  externalLoadedEvent: "ai-core:client:externalLoaded",
  /** Client -> server: () the character loaded under an external screen stands in the world (`playerSpawned` follows). */
  externalSpawnedEvent: "ai-core:externalSpawned",
  /** Server -> client: () the character was let go under an external character screen (that screen shows itself again). */
  externalLogoutEvent: "ai-core:client:externalLogout",
} as const;

/** GlobalState key holding how many players are on duty in a job (counts only, never member lists). */
export const DUTY_COUNT_PREFIX = "ai:duty:";
export const dutyCountKey = (job: string): string =>
  `${DUTY_COUNT_PREFIX}${job}`;

/** GlobalState key holding the resource name of the active inventory (null while none runs). */
export const INVENTORY_STATE_KEY = "ai:inventory";

/** Client local event: (worn: boolean | null) the local player's seat belt changed (ai-smallresources, read by HUDs). */
export const SEATBELT_EVENT = "ai-smallresources:seatbelt";
/** Player state bag keys several resources read (written by one server resource each). */
export const PLAYER_BAGS = {
  /** true while downed (ai-death). */
  dead: "dead",
  /** true while handcuffed (ai-police). */
  cuffed: "cuffed",
  /** pma-voice's voice range `{ index, distance, mode }` (ai-voice writes it). */
  proximity: "proximity",
} as const;

/** Why a character is let go: the player left, or went back to the character screen. */
export type UnloadReason = "dropped" | "switch";
