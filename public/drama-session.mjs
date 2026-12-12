export const RELATIONSHIP_TYPES = Object.freeze([
  "family",
  "friendship",
  "love",
  "rivalry",
  "conflict",
  "alliance",
  "betrayal"
]);

export const CHARACTER_ROLES = Object.freeze([
  "lead",
  "supporting",
  "antagonist"
]);

export const EPISODE_STATUSES = Object.freeze([
  "draft",
  "in-progress",
  "completed",
  "revision"
]);

export const RELATIONSHIP_STATES = Object.freeze([
  "active",
  "strained",
  "ended",
  "betrayed",
  "restored"
]);

const SERIES_FORMATS = new Set(["mini", "long"]);
const LANGUAGES = new Set(["fr", "en", "ar"]);
const AUDIENCES = new Set(["general", "family", "teen", "adult"]);
const VISUAL_STYLES = new Set(["cinematic", "naturalistic", "stylized", "noir", "period"]);
const EVENT_IMPORTANCE = new Set(["milestone", "reveal", "turning-point"]);
const SESSION_SCHEMA_VERSION = 2;
const STORY_BIBLE_TEXT_FIELDS = [
  "universe",
  "era",
  "mainPlot",
  "culturalContext",
  "chronologyNotes"
];
const STORY_BIBLE_LIST_FIELDS = ["locations", "coherenceRules", "secrets"];
const SEASON_TEXT_FIELDS = [
  "title",
  "summary",
  "narrativeGoals",
  "mainPlot",
  "opening",
  "conclusion"
];
const SEASON_LIST_FIELDS = ["subplots", "reveals", "carryForward"];
const EPISODE_TEXT_FIELDS = [
  "title",
  "summary",
  "narrativeObjective",
  "mainPlot",
  "openingSituation",
  "incitingIncident",
  "centralConflict",
  "climax",
  "conclusion",
  "nextEpisodeConsequences"
];
const EPISODE_LIST_FIELDS = ["subplots"];
const ACT_TEXT_FIELDS = ["title", "summary"];
const SCENE_TEXT_FIELDS = [
  "title",
  "description",
  "location",
  "timeMarker",
  "dramaticObjective",
  "conflict",
  "dominantEmotion",
  "actions",
  "staging",
  "transition",
  "continuityNote"
];
const DIALOGUE_TEXT_FIELDS = ["text", "emotion", "delivery"];
const CHARACTER_TEXT_FIELDS = [
  "name",
  "physicalDescription",
  "personality",
  "backstory",
  "motivations",
  "goals",
  "clothing",
  "visualReferences",
  "storyArc"
];
const RELATIONSHIP_TEXT_FIELDS = ["notes"];
const TIMELINE_TEXT_FIELDS = ["timeMarker", "title", "description"];

function requiredText(value, field) {
  if (typeof value !== "string" || !value.trim()) {
    throw new TypeError(`${field} is required.`);
  }
  return value.trim();
}

function optionalText(value, field) {
  if (value === undefined) return "";
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string.`);
  }
  return value.trim();
}

function positiveInteger(value, field) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw new TypeError(`${field} must be a positive integer.`);
  }
  return number;
}

function textList(value, field) {
  if (!Array.isArray(value)) {
    throw new TypeError(`${field} must be an array of strings.`);
  }
  return value.map((item, index) => requiredText(item, `${field}[${index}]`));
}

function optionalTextList(value, field) {
  if (value === undefined) return [];
  return textList(value, field);
}

function idList(value, field, validateId) {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    throw new TypeError(`${field} must be an array of IDs.`);
  }
  const seen = new Set();
  return value.map((id, index) => {
    const validId = requiredText(id, `${field}[${index}]`);
    if (seen.has(validId)) {
      throw new TypeError(`${field} cannot contain duplicate IDs.`);
    }
    validateId(validId);
    seen.add(validId);
    return validId;
  });
}

function arrayField(value, field, validate) {
  if (!Array.isArray(value)) {
    throw new TypeError(`${field} must be an array.`);
  }
  return value.map((item, index) => validate(item, `${field}[${index}]`));
}

function reorderRecords(records, orderedIds, field) {
  if (!Array.isArray(orderedIds) || orderedIds.length !== records.length) {
    throw new TypeError(`${field} must include every record exactly once.`);
  }
  const byId = new Map(records.map(record => [record.id, record]));
  const ordered = orderedIds.map((id, index) => {
    const record = byId.get(id);
    if (!record || orderedIds.indexOf(id) !== index) {
      throw new TypeError(`${field} contains an unknown or duplicate ID.`);
    }
    return record;
  });
  ordered.forEach((record, index) => { record.number = index + 1; });
  return ordered;
}

function ensureKnownValue(value, allowed, field) {
  if (!allowed.has(value)) {
    throw new TypeError(`${field} has an unsupported value.`);
  }
  return value;
}

function defaultIdFactory() {
  if (typeof globalThis.crypto?.randomUUID !== "function") {
    throw new Error("A secure UUID generator is not available in this runtime.");
  }
  return globalThis.crypto.randomUUID();
}

function dependencyError(code, count, label) {
  const error = new Error(`${label} has ${count} dependent item(s).`);
  error.code = code;
  error.count = count;
  return error;
}

function assertPatch(patch, allowedFields, label) {
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) {
    throw new TypeError(`${label} updates must be an object.`);
  }
  const unknownField = Object.keys(patch).find(field => !allowedFields.has(field));
  if (unknownField) throw new TypeError(`Unsupported ${label.toLowerCase()} field "${unknownField}".`);
}

export class DramaSessionStore {
  #series = [];

  constructor({ idFactory = defaultIdFactory, clock = () => new Date() } = {}) {
    this.idFactory = idFactory;
    this.clock = clock;
  }

  #timestamp() {
    const date = this.clock();
    const parsed = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(parsed.getTime())) {
      throw new TypeError("The session clock returned an invalid date.");
    }
    return parsed.toISOString();
  }

  #newId() {
    const id = this.idFactory();
    if (typeof id !== "string" || !id.trim()) {
      throw new TypeError("The ID factory must return a non-empty string.");
    }
    const exists = this.#series.some(series =>
      series.id === id
      || series.characters.some(character => character.id === id)
      || series.relationships.some(relationship => relationship.id === id)
      || series.timelineEvents.some(event => event.id === id)
      || series.secretPlans.some(plan => plan.id === id)
      || series.seasons.some(season =>
        season.id === id
        || season.episodes.some(episode =>
          episode.id === id
          || episode.acts.some(act =>
            act.id === id
            || act.scenes.some(scene =>
              scene.id === id || scene.dialogues.some(dialogue => dialogue.id === id)
            )
          )
        )
      )
    );
    if (exists) {
      throw new Error("The ID factory returned a duplicate ID.");
    }
    return id;
  }

  #getSeries(seriesId) {
    const series = this.#series.find(item => item.id === seriesId);
    if (!series) {
      throw new RangeError(`Series "${seriesId}" does not exist in this session.`);
    }
    return series;
  }

  #getCharacter(series, characterId) {
    const character = series.characters.find(item => item.id === characterId);
    if (!character) {
      throw new RangeError(`Character "${characterId}" does not exist in this series.`);
    }
    return character;
  }

  #getRelationship(series, relationshipId) {
    const relationship = series.relationships.find(item => item.id === relationshipId);
    if (!relationship) {
      throw new RangeError(`Relationship "${relationshipId}" does not exist in this series.`);
    }
    return relationship;
  }

  #getTimelineEvent(series, eventId) {
    const event = series.timelineEvents.find(item => item.id === eventId);
    if (!event) {
      throw new RangeError(`Timeline event "${eventId}" does not exist in this series.`);
    }
    return event;
  }

  #getSeason(series, seasonId) {
    const season = series.seasons.find(item => item.id === seasonId);
    if (!season) {
      throw new RangeError(`Season "${seasonId}" does not exist in this series.`);
    }
    return season;
  }

  #getEpisode(series, seasonId, episodeId) {
    const season = this.#getSeason(series, seasonId);
    const episode = season.episodes.find(item => item.id === episodeId);
    if (!episode) {
      throw new RangeError(`Episode "${episodeId}" does not exist in this season.`);
    }
    return { series, season, episode };
  }

  #getAct(series, seasonId, episodeId, actId) {
    const { season, episode } = this.#getEpisode(series, seasonId, episodeId);
    const act = episode.acts.find(item => item.id === actId);
    if (!act) {
      throw new RangeError(`Act "${actId}" does not exist in this episode.`);
    }
    return { series, season, episode, act };
  }

  #getScene(series, seasonId, episodeId, sceneId) {
    const { season, episode } = this.#getEpisode(series, seasonId, episodeId);
    for (const act of episode.acts) {
      const scene = act.scenes.find(item => item.id === sceneId);
      if (scene) return { series, season, episode, act, scene };
    }
    throw new RangeError(`Scene "${sceneId}" does not exist in this episode.`);
  }

  #getDialogue(series, seasonId, episodeId, sceneId, dialogueId) {
    const path = this.#getScene(series, seasonId, episodeId, sceneId);
    const dialogue = path.scene.dialogues.find(item => item.id === dialogueId);
    if (!dialogue) {
      throw new RangeError(`Dialogue "${dialogueId}" does not exist in this scene.`);
    }
    return { ...path, dialogue };
  }

  #characterIds(series, value, field) {
    return idList(value, field, id => this.#getCharacter(series, id));
  }

  #timelineEventIds(series, value, field) {
    return idList(value, field, id => this.#getTimelineEvent(series, id));
  }

  #relationshipIds(series, value, field) {
    return idList(value, field, id => {
      if (!series.relationships.some(relationship => relationship.id === id)) {
        throw new RangeError(`Relationship "${id}" does not exist in this series.`);
      }
    });
  }

  #secretPlanIds(series, value, field) {
    return idList(value, field, id => {
      if (!series.secretPlans.some(plan => plan.id === id)) {
        throw new RangeError(`Secret plan "${id}" does not exist in this series.`);
      }
    });
  }

  createSeries(input) {
    if (!input || typeof input !== "object") {
      throw new TypeError("Series data is required.");
    }

    const now = this.#timestamp();
    const series = {
      id: this.#newId(),
      schemaVersion: SESSION_SCHEMA_VERSION,
      createdAt: now,
      updatedAt: now,
      title: requiredText(input.title, "title"),
      genre: requiredText(input.genre, "genre"),
      language: ensureKnownValue(input.language, LANGUAGES, "language"),
      audience: ensureKnownValue(input.audience, AUDIENCES, "audience"),
      country: requiredText(input.country, "country"),
      culturalContext: requiredText(input.culturalContext, "culturalContext"),
      seriesFormat: ensureKnownValue(input.seriesFormat, SERIES_FORMATS, "seriesFormat"),
      seasons: positiveInteger(input.seasons, "seasons"),
      episodesPerSeason: positiveInteger(input.episodesPerSeason, "episodesPerSeason"),
      durationMinutes: positiveInteger(input.durationMinutes, "durationMinutes"),
      visualStyle: ensureKnownValue(input.visualStyle, VISUAL_STYLES, "visualStyle"),
      initialIdea: requiredText(input.initialIdea, "initialIdea"),
      storyBible: {
        universe: "",
        era: "",
        mainPlot: input.initialIdea.trim(),
        culturalContext: input.culturalContext.trim(),
        chronologyNotes: "",
        locations: [],
        coherenceRules: [],
        secrets: []
      },
      secretPlans: [],
      characters: [],
      relationships: [],
      timelineEvents: [],
      seasons: []
    };

    this.#series.unshift(series);
    return structuredClone(series);
  }

  listSeries() {
    return structuredClone(this.#series);
  }

  serialize() {
    return JSON.stringify({
      schemaVersion: SESSION_SCHEMA_VERSION,
      series: this.#series
    });
  }

  static fromSerialized(serialized, options = {}) {
    let snapshot;
    try {
      snapshot = typeof serialized === "string" ? JSON.parse(serialized) : structuredClone(serialized);
    } catch (error) {
      throw new TypeError(`Session snapshot is not valid JSON: ${error.message}`);
    }
    if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
      throw new TypeError("Session snapshot must be an object.");
    }
    if (![1, SESSION_SCHEMA_VERSION].includes(snapshot.schemaVersion)) {
      throw new TypeError(`Unsupported session schema version "${snapshot.schemaVersion}".`);
    }
    if (!Array.isArray(snapshot.series)) {
      throw new TypeError("Session snapshot must contain a series array.");
    }
    const store = new DramaSessionStore(options);
    store.#series = snapshot.series.map((source, index) => {
      if (!source || typeof source !== "object" || Array.isArray(source)) {
        throw new TypeError(`Session series at index ${index} is invalid.`);
      }
      const series = structuredClone(source);
      for (const field of ["characters", "relationships", "timelineEvents"]) {
        if (!Array.isArray(series[field])) {
          throw new TypeError(`Session series "${series.id}" must contain a ${field} array.`);
        }
      }
      if (snapshot.schemaVersion === 1) {
        series.seasons = [];
        series.secretPlans = [];
        series.schemaVersion = SESSION_SCHEMA_VERSION;
      }
      if (!Array.isArray(series.seasons) || !Array.isArray(series.secretPlans)) {
        throw new TypeError(`Session series "${series.id}" has invalid narrative collections.`);
      }
      series.characters.forEach(character => {
        if (!Object.hasOwn(character, "deathTimelineEventId")) character.deathTimelineEventId = null;
      });
      return series;
    });
    const ids = new Set();
    const registerId = (id, label) => {
      if (typeof id !== "string" || !id.trim() || ids.has(id)) {
        throw new TypeError(`Session snapshot contains an invalid or duplicate ${label} ID.`);
      }
      ids.add(id);
    };
    for (const series of store.#series) {
      registerId(series.id, "series");
      for (const collection of [
        series.characters,
        series.relationships,
        series.timelineEvents,
        series.secretPlans,
        series.seasons
      ]) {
        for (const record of collection) registerId(record.id, "record");
      }
      for (const season of series.seasons) {
        if (!Array.isArray(season.episodes)) throw new TypeError("Season episodes must be an array.");
        for (const episode of season.episodes) {
          registerId(episode.id, "episode");
          if (!Array.isArray(episode.acts)) throw new TypeError("Episode acts must be an array.");
          for (const act of episode.acts) {
            registerId(act.id, "act");
            if (!Array.isArray(act.scenes)) throw new TypeError("Act scenes must be an array.");
            for (const scene of act.scenes) {
              registerId(scene.id, "scene");
              if (!Array.isArray(scene.dialogues)) throw new TypeError("Scene dialogues must be an array.");
              for (const dialogue of scene.dialogues) registerId(dialogue.id, "dialogue");
            }
          }
        }
      }
    }
    return store;
  }

  getSeries(seriesId) {
    return structuredClone(this.#getSeries(seriesId));
  }

  getStoryBible(seriesId) {
    return structuredClone(this.#getSeries(seriesId).storyBible);
  }

  updateStoryBible(seriesId, patch) {
    const series = this.#getSeries(seriesId);
    if (!patch || typeof patch !== "object" || Array.isArray(patch)) {
      throw new TypeError("Story bible updates must be an object.");
    }
    const allowedFields = new Set([...STORY_BIBLE_TEXT_FIELDS, ...STORY_BIBLE_LIST_FIELDS]);
    const unknownField = Object.keys(patch).find(field => !allowedFields.has(field));
    if (unknownField) {
      throw new TypeError(`Unsupported story bible field "${unknownField}".`);
    }

    const next = { ...series.storyBible };
    for (const field of STORY_BIBLE_TEXT_FIELDS) {
      if (Object.hasOwn(patch, field)) next[field] = optionalText(patch[field], field);
    }
    for (const field of STORY_BIBLE_LIST_FIELDS) {
      if (Object.hasOwn(patch, field)) next[field] = textList(patch[field], field);
    }
    if (Object.hasOwn(patch, "secrets")) {
      const removedPlannedSecret = series.secretPlans.find(plan => !next.secrets.includes(plan.secret));
      if (removedPlannedSecret) {
        throw new Error("Delete or update the secret reveal plan before removing its secret from the story bible.");
      }
    }
    series.storyBible = next;
    series.updatedAt = this.#timestamp();
    return structuredClone(next);
  }

  listSecretPlans(seriesId) {
    return structuredClone(this.#getSeries(seriesId).secretPlans);
  }

  createSecretPlan(seriesId, input) {
    const series = this.#getSeries(seriesId);
    if (!input || typeof input !== "object") {
      throw new TypeError("Secret reveal plan data is required.");
    }
    const secret = requiredText(input.secret, "secret");
    if (!series.storyBible.secrets.includes(secret)) {
      throw new RangeError("The secret must be present in the story bible before it can be scheduled.");
    }
    const revealTimelineEventId = this.#getTimelineEvent(
      series,
      requiredText(input.revealTimelineEventId, "revealTimelineEventId")
    ).id;
    if (series.secretPlans.some(plan => plan.secret === secret)) {
      throw new Error("This secret already has a reveal plan.");
    }
    const now = this.#timestamp();
    const plan = {
      id: this.#newId(),
      seriesId,
      schemaVersion: 1,
      createdAt: now,
      updatedAt: now,
      secret,
      revealTimelineEventId
    };
    series.secretPlans.push(plan);
    series.updatedAt = now;
    return structuredClone(plan);
  }

  updateSecretPlan(seriesId, planId, patch) {
    const series = this.#getSeries(seriesId);
    const plan = series.secretPlans.find(item => item.id === planId);
    if (!plan) throw new RangeError(`Secret plan "${planId}" does not exist in this series.`);
    if (!patch || typeof patch !== "object" || Array.isArray(patch)) {
      throw new TypeError("Secret reveal plan updates must be an object.");
    }
    const unknownField = Object.keys(patch).find(field => !["secret", "revealTimelineEventId"].includes(field));
    if (unknownField) throw new TypeError(`Unsupported secret plan field "${unknownField}".`);
    const secret = Object.hasOwn(patch, "secret") ? requiredText(patch.secret, "secret") : plan.secret;
    if (!series.storyBible.secrets.includes(secret)) {
      throw new RangeError("The secret must be present in the story bible before it can be scheduled.");
    }
    const revealTimelineEventId = Object.hasOwn(patch, "revealTimelineEventId")
      ? this.#getTimelineEvent(series, requiredText(patch.revealTimelineEventId, "revealTimelineEventId")).id
      : plan.revealTimelineEventId;
    const duplicate = series.secretPlans.some(item =>
      item.id !== planId && item.secret === secret
    );
    if (duplicate) throw new Error("This secret already has a reveal plan.");
    plan.secret = secret;
    plan.revealTimelineEventId = revealTimelineEventId;
    plan.updatedAt = this.#timestamp();
    series.updatedAt = plan.updatedAt;
    return structuredClone(plan);
  }

  deleteSecretPlan(seriesId, planId) {
    const series = this.#getSeries(seriesId);
    const plan = series.secretPlans.find(item => item.id === planId);
    if (!plan) throw new RangeError(`Secret plan "${planId}" does not exist in this series.`);
    const uses = series.seasons.reduce((total, season) => total + season.episodes.reduce(
      (episodeTotal, episode) => episodeTotal + episode.acts.reduce(
        (actTotal, act) => actTotal + act.scenes.reduce(
          (sceneTotal, scene) => sceneTotal + Number(scene.revealedSecretIds.includes(planId)),
          0
        ),
        0
      ),
      0
    ), 0);
    if (uses > 0) {
      throw new Error(`Secret plan is referenced by ${uses} scene(s); remove those references first.`);
    }
    series.secretPlans = series.secretPlans.filter(item => item.id !== planId);
    series.updatedAt = this.#timestamp();
    return structuredClone(plan);
  }

  listCharacters(seriesId) {
    return structuredClone(this.#getSeries(seriesId).characters);
  }

  createCharacter(seriesId, input) {
    const series = this.#getSeries(seriesId);
    if (!input || typeof input !== "object") {
      throw new TypeError("Character data is required.");
    }
    const now = this.#timestamp();
    const character = {
      id: this.#newId(),
      seriesId,
      schemaVersion: 1,
      createdAt: now,
      updatedAt: now,
      name: requiredText(input.name, "name"),
      role: ensureKnownValue(input.role, new Set(CHARACTER_ROLES), "role"),
      deathTimelineEventId: input.deathTimelineEventId
        ? this.#getTimelineEvent(series, requiredText(input.deathTimelineEventId, "deathTimelineEventId")).id
        : null
    };
    for (const field of CHARACTER_TEXT_FIELDS.filter(name => name !== "name")) {
      character[field] = optionalText(input[field], field);
    }
    series.characters.push(character);
    series.updatedAt = now;
    return structuredClone(character);
  }

  updateCharacter(seriesId, characterId, patch) {
    const series = this.#getSeries(seriesId);
    const character = this.#getCharacter(series, characterId);
    if (!patch || typeof patch !== "object" || Array.isArray(patch)) {
      throw new TypeError("Character updates must be an object.");
    }
    const allowedFields = new Set([...CHARACTER_TEXT_FIELDS, "role", "deathTimelineEventId"]);
    const unknownField = Object.keys(patch).find(field => !allowedFields.has(field));
    if (unknownField) {
      throw new TypeError(`Unsupported character field "${unknownField}".`);
    }
    const next = { ...character };
    if (Object.hasOwn(patch, "name")) next.name = requiredText(patch.name, "name");
    if (Object.hasOwn(patch, "role")) {
      next.role = ensureKnownValue(patch.role, new Set(CHARACTER_ROLES), "role");
    }
    if (Object.hasOwn(patch, "deathTimelineEventId")) {
      next.deathTimelineEventId = patch.deathTimelineEventId
        ? this.#getTimelineEvent(series, requiredText(patch.deathTimelineEventId, "deathTimelineEventId")).id
        : null;
    }
    for (const field of CHARACTER_TEXT_FIELDS.filter(name => name !== "name")) {
      if (Object.hasOwn(patch, field)) next[field] = optionalText(patch[field], field);
    }
    next.updatedAt = this.#timestamp();
    Object.assign(character, next);
    series.updatedAt = character.updatedAt;
    return structuredClone(character);
  }

  deleteCharacter(seriesId, characterId) {
    const series = this.#getSeries(seriesId);
    const character = this.#getCharacter(series, characterId);
    const uses = series.seasons.reduce((total, season) => total + season.episodes.reduce(
      (episodeTotal, episode) => episodeTotal
        + Number(episode.characterIds.includes(characterId))
        + episode.acts.reduce(
          (actTotal, act) => actTotal + act.scenes.reduce((sceneTotal, scene) =>
            sceneTotal
            + Number(scene.characterIds.includes(characterId))
            + scene.dialogues.filter(dialogue => dialogue.speakerCharacterId === characterId).length,
          0),
          0
        ),
      0
    ), 0);
    if (uses > 0) {
      throw new Error(`Character is referenced by ${uses} narrative item(s); remove those references first.`);
    }
    series.characters = series.characters.filter(item => item.id !== characterId);
    series.relationships = series.relationships.filter(item =>
      item.sourceCharacterId !== characterId && item.targetCharacterId !== characterId
    );
    series.updatedAt = this.#timestamp();
    return structuredClone(character);
  }

  listRelationships(seriesId) {
    return structuredClone(this.#getSeries(seriesId).relationships);
  }

  createRelationship(seriesId, input) {
    const series = this.#getSeries(seriesId);
    if (!input || typeof input !== "object") {
      throw new TypeError("Relationship data is required.");
    }
    const sourceCharacterId = requiredText(input.sourceCharacterId, "sourceCharacterId");
    const targetCharacterId = requiredText(input.targetCharacterId, "targetCharacterId");
    this.#getCharacter(series, sourceCharacterId);
    this.#getCharacter(series, targetCharacterId);
    if (sourceCharacterId === targetCharacterId) {
      throw new TypeError("A character cannot have a relationship with itself.");
    }
    const kind = ensureKnownValue(input.kind, new Set(RELATIONSHIP_TYPES), "kind");
    const duplicate = series.relationships.some(item =>
      item.sourceCharacterId === sourceCharacterId
      && item.targetCharacterId === targetCharacterId
      && item.kind === kind
    );
    if (duplicate) {
      throw new Error("This relationship already exists.");
    }

    const now = this.#timestamp();
    const relationship = {
      id: this.#newId(),
      seriesId,
      schemaVersion: 1,
      createdAt: now,
      updatedAt: now,
      sourceCharacterId,
      targetCharacterId,
      kind,
      notes: optionalText(input.notes, "notes")
    };
    series.relationships.push(relationship);
    series.updatedAt = now;
    return structuredClone(relationship);
  }

  updateRelationship(seriesId, relationshipId, patch) {
    const series = this.#getSeries(seriesId);
    const relationship = this.#getRelationship(series, relationshipId);
    if (!patch || typeof patch !== "object" || Array.isArray(patch)) {
      throw new TypeError("Relationship updates must be an object.");
    }
    const allowedFields = new Set(["sourceCharacterId", "targetCharacterId", "kind", ...RELATIONSHIP_TEXT_FIELDS]);
    const unknownField = Object.keys(patch).find(field => !allowedFields.has(field));
    if (unknownField) {
      throw new TypeError(`Unsupported relationship field "${unknownField}".`);
    }
    const sourceCharacterId = Object.hasOwn(patch, "sourceCharacterId")
      ? requiredText(patch.sourceCharacterId, "sourceCharacterId")
      : relationship.sourceCharacterId;
    const targetCharacterId = Object.hasOwn(patch, "targetCharacterId")
      ? requiredText(patch.targetCharacterId, "targetCharacterId")
      : relationship.targetCharacterId;
    this.#getCharacter(series, sourceCharacterId);
    this.#getCharacter(series, targetCharacterId);
    if (sourceCharacterId === targetCharacterId) {
      throw new TypeError("A character cannot have a relationship with itself.");
    }
    const kind = Object.hasOwn(patch, "kind")
      ? ensureKnownValue(patch.kind, new Set(RELATIONSHIP_TYPES), "kind")
      : relationship.kind;
    const duplicate = series.relationships.some(item =>
      item.id !== relationshipId
      && item.sourceCharacterId === sourceCharacterId
      && item.targetCharacterId === targetCharacterId
      && item.kind === kind
    );
    if (duplicate) {
      throw new Error("This relationship already exists.");
    }
    relationship.sourceCharacterId = sourceCharacterId;
    relationship.targetCharacterId = targetCharacterId;
    relationship.kind = kind;
    if (Object.hasOwn(patch, "notes")) relationship.notes = optionalText(patch.notes, "notes");
    relationship.updatedAt = this.#timestamp();
    series.updatedAt = relationship.updatedAt;
    return structuredClone(relationship);
  }

  deleteRelationship(seriesId, relationshipId) {
    const series = this.#getSeries(seriesId);
    const relationship = this.#getRelationship(series, relationshipId);
    series.relationships = series.relationships.filter(item => item.id !== relationshipId);
    series.updatedAt = this.#timestamp();
    return structuredClone(relationship);
  }

  listTimelineEvents(seriesId) {
    return structuredClone(this.#getSeries(seriesId).timelineEvents
      .slice()
      .sort((left, right) => left.order - right.order || left.createdAt.localeCompare(right.createdAt)));
  }

  createTimelineEvent(seriesId, input) {
    const series = this.#getSeries(seriesId);
    if (!input || typeof input !== "object") {
      throw new TypeError("Timeline event data is required.");
    }
    const now = this.#timestamp();
    const event = {
      id: this.#newId(),
      seriesId,
      schemaVersion: 1,
      createdAt: now,
      updatedAt: now,
      order: positiveInteger(input.order, "order"),
      title: requiredText(input.title, "title"),
      timeMarker: optionalText(input.timeMarker, "timeMarker"),
      description: optionalText(input.description, "description"),
      importance: ensureKnownValue(input.importance, EVENT_IMPORTANCE, "importance")
    };
    series.timelineEvents.push(event);
    series.updatedAt = now;
    return structuredClone(event);
  }

  updateTimelineEvent(seriesId, eventId, patch) {
    const series = this.#getSeries(seriesId);
    const event = this.#getTimelineEvent(series, eventId);
    if (!patch || typeof patch !== "object" || Array.isArray(patch)) {
      throw new TypeError("Timeline event updates must be an object.");
    }
    const allowedFields = new Set(["order", "importance", ...TIMELINE_TEXT_FIELDS]);
    const unknownField = Object.keys(patch).find(field => !allowedFields.has(field));
    if (unknownField) {
      throw new TypeError(`Unsupported timeline field "${unknownField}".`);
    }
    const next = { ...event };
    if (Object.hasOwn(patch, "order")) next.order = positiveInteger(patch.order, "order");
    if (Object.hasOwn(patch, "title")) next.title = requiredText(patch.title, "title");
    if (Object.hasOwn(patch, "timeMarker")) next.timeMarker = optionalText(patch.timeMarker, "timeMarker");
    if (Object.hasOwn(patch, "description")) next.description = optionalText(patch.description, "description");
    if (Object.hasOwn(patch, "importance")) {
      next.importance = ensureKnownValue(patch.importance, EVENT_IMPORTANCE, "importance");
    }
    next.updatedAt = this.#timestamp();
    Object.assign(event, next);
    series.updatedAt = event.updatedAt;
    return structuredClone(event);
  }

  deleteTimelineEvent(seriesId, eventId) {
    const series = this.#getSeries(seriesId);
    const event = this.#getTimelineEvent(series, eventId);
    const uses = series.characters.filter(character => character.deathTimelineEventId === eventId).length
      + series.secretPlans.filter(plan => plan.revealTimelineEventId === eventId).length
      + series.seasons.reduce((total, season) => total + season.episodes.reduce(
        (episodeTotal, episode) => episodeTotal
          + Number(episode.timelineEventIds.includes(eventId))
          + episode.acts.reduce((actTotal, act) => actTotal + act.scenes.reduce(
            (sceneTotal, scene) => sceneTotal + Number(scene.timelineEventIds.includes(eventId)),
            0
          ), 0),
        0
      ), 0);
    if (uses > 0) throw dependencyError("TIMELINE_EVENT_IN_USE", uses, "Timeline event");
    series.timelineEvents = series.timelineEvents.filter(item => item.id !== eventId);
    series.updatedAt = this.#timestamp();
    return structuredClone(event);
  }

  listSeasons(seriesId) {
    return structuredClone(this.#getSeries(seriesId).seasons
      .slice()
      .sort((left, right) => left.number - right.number));
  }

  getSeason(seriesId, seasonId) {
    return structuredClone(this.#getSeason(this.#getSeries(seriesId), seasonId));
  }

  createSeason(seriesId, input) {
    const series = this.#getSeries(seriesId);
    if (!input || typeof input !== "object") throw new TypeError("Season data is required.");
    const number = positiveInteger(input.number, "number");
    if (series.seasons.some(season => season.number === number)) {
      throw new Error(`Season number ${number} already exists in this series.`);
    }
    const now = this.#timestamp();
    const season = {
      id: this.#newId(),
      seriesId,
      schemaVersion: 1,
      createdAt: now,
      updatedAt: now,
      number,
      title: requiredText(input.title, "title"),
      summary: optionalText(input.summary, "summary"),
      narrativeGoals: optionalText(input.narrativeGoals, "narrativeGoals"),
      mainPlot: optionalText(input.mainPlot, "mainPlot"),
      subplots: optionalTextList(input.subplots, "subplots"),
      episodeCount: positiveInteger(input.episodeCount, "episodeCount"),
      opening: optionalText(input.opening, "opening"),
      conclusion: optionalText(input.conclusion, "conclusion"),
      reveals: optionalTextList(input.reveals, "reveals"),
      carryForward: optionalTextList(input.carryForward, "carryForward"),
      episodes: []
    };
    series.seasons.push(season);
    series.updatedAt = now;
    return structuredClone(season);
  }

  updateSeason(seriesId, seasonId, patch) {
    const series = this.#getSeries(seriesId);
    const season = this.#getSeason(series, seasonId);
    const textFields = new Set(SEASON_TEXT_FIELDS);
    const listFields = new Set(SEASON_LIST_FIELDS);
    const allowed = new Set([...textFields, ...listFields, "number", "episodeCount"]);
    assertPatch(patch, allowed, "Season");
    const next = { ...season };
    if (Object.hasOwn(patch, "number")) {
      const number = positiveInteger(patch.number, "number");
      if (series.seasons.some(item => item.id !== seasonId && item.number === number)) {
        throw new Error(`Season number ${number} already exists in this series.`);
      }
      next.number = number;
    }
    if (Object.hasOwn(patch, "episodeCount")) {
      next.episodeCount = positiveInteger(patch.episodeCount, "episodeCount");
    }
    for (const field of textFields) {
      if (!Object.hasOwn(patch, field)) continue;
      next[field] = field === "title"
        ? requiredText(patch[field], field)
        : optionalText(patch[field], field);
    }
    for (const field of listFields) {
      if (Object.hasOwn(patch, field)) next[field] = textList(patch[field], field);
    }
    next.updatedAt = this.#timestamp();
    Object.assign(season, next);
    series.updatedAt = season.updatedAt;
    return structuredClone(season);
  }

  deleteSeason(seriesId, seasonId, { deleteEpisodes = false } = {}) {
    const series = this.#getSeries(seriesId);
    const season = this.#getSeason(series, seasonId);
    if (season.episodes.length && !deleteEpisodes) {
      throw dependencyError("SEASON_HAS_EPISODES", season.episodes.length, "Season");
    }
    series.seasons = series.seasons.filter(item => item.id !== seasonId);
    series.updatedAt = this.#timestamp();
    return structuredClone(season);
  }

  listEpisodes(seriesId, seasonId) {
    const { season } = this.#getEpisodeParent(seriesId, seasonId);
    return structuredClone(season.episodes.slice().sort((left, right) => left.number - right.number));
  }

  #getEpisodeParent(seriesId, seasonId) {
    const series = this.#getSeries(seriesId);
    return { series, season: this.#getSeason(series, seasonId) };
  }

  getEpisode(seriesId, seasonId, episodeId) {
    return structuredClone(this.#getEpisode(this.#getSeries(seriesId), seasonId, episodeId).episode);
  }

  createEpisode(seriesId, seasonId, input) {
    const { series, season } = this.#getEpisodeParent(seriesId, seasonId);
    if (!input || typeof input !== "object") throw new TypeError("Episode data is required.");
    const number = positiveInteger(input.number, "number");
    if (season.episodes.some(episode => episode.number === number)) {
      throw new Error(`Episode number ${number} already exists in this season.`);
    }
    const now = this.#timestamp();
    const episode = {
      id: this.#newId(),
      seriesId,
      seasonId,
      schemaVersion: 1,
      createdAt: now,
      updatedAt: now,
      number,
      title: requiredText(input.title, "title"),
      summary: optionalText(input.summary, "summary"),
      narrativeObjective: optionalText(input.narrativeObjective, "narrativeObjective"),
      mainPlot: optionalText(input.mainPlot, "mainPlot"),
      subplots: optionalTextList(input.subplots, "subplots"),
      characterIds: this.#characterIds(series, input.characterIds, "characterIds"),
      openingSituation: optionalText(input.openingSituation, "openingSituation"),
      incitingIncident: optionalText(input.incitingIncident, "incitingIncident"),
      centralConflict: optionalText(input.centralConflict, "centralConflict"),
      climax: optionalText(input.climax, "climax"),
      conclusion: optionalText(input.conclusion, "conclusion"),
      nextEpisodeConsequences: optionalText(input.nextEpisodeConsequences, "nextEpisodeConsequences"),
      timelineEventIds: this.#timelineEventIds(series, input.timelineEventIds, "timelineEventIds"),
      status: ensureKnownValue(input.status || "draft", new Set(EPISODE_STATUSES), "status"),
      acts: []
    };
    season.episodes.push(episode);
    const timestamp = this.#timestamp();
    episode.updatedAt = timestamp;
    season.updatedAt = timestamp;
    series.updatedAt = timestamp;
    return structuredClone(episode);
  }

  updateEpisode(seriesId, seasonId, episodeId, patch) {
    const { series, season, episode } = this.#getEpisode(this.#getSeries(seriesId), seasonId, episodeId);
    const textFields = new Set(EPISODE_TEXT_FIELDS);
    const listFields = new Set(EPISODE_LIST_FIELDS);
    const allowed = new Set([
      ...textFields, ...listFields, "number", "characterIds", "timelineEventIds", "status"
    ]);
    assertPatch(patch, allowed, "Episode");
    const next = { ...episode };
    if (Object.hasOwn(patch, "number")) {
      const number = positiveInteger(patch.number, "number");
      if (season.episodes.some(item => item.id !== episodeId && item.number === number)) {
        throw new Error(`Episode number ${number} already exists in this season.`);
      }
      next.number = number;
    }
    if (Object.hasOwn(patch, "status")) {
      next.status = ensureKnownValue(patch.status, new Set(EPISODE_STATUSES), "status");
    }
    if (Object.hasOwn(patch, "characterIds")) {
      next.characterIds = this.#characterIds(series, patch.characterIds, "characterIds");
    }
    if (Object.hasOwn(patch, "timelineEventIds")) {
      next.timelineEventIds = this.#timelineEventIds(series, patch.timelineEventIds, "timelineEventIds");
    }
    for (const field of textFields) {
      if (!Object.hasOwn(patch, field)) continue;
      next[field] = field === "title"
        ? requiredText(patch[field], field)
        : optionalText(patch[field], field);
    }
    for (const field of listFields) {
      if (Object.hasOwn(patch, field)) next[field] = textList(patch[field], field);
    }
    const now = this.#timestamp();
    next.updatedAt = now;
    Object.assign(episode, next);
    season.updatedAt = now;
    series.updatedAt = now;
    return structuredClone(episode);
  }

  deleteEpisode(seriesId, seasonId, episodeId) {
    const { series, season, episode } = this.#getEpisode(this.#getSeries(seriesId), seasonId, episodeId);
    season.episodes = season.episodes.filter(item => item.id !== episodeId);
    series.updatedAt = this.#timestamp();
    return structuredClone(episode);
  }

  listActs(seriesId, seasonId, episodeId) {
    const { episode } = this.#getEpisode(this.#getSeries(seriesId), seasonId, episodeId);
    return structuredClone(episode.acts.slice().sort((left, right) => left.number - right.number));
  }

  createAct(seriesId, seasonId, episodeId, input) {
    const { series, season, episode } = this.#getEpisode(this.#getSeries(seriesId), seasonId, episodeId);
    if (!input || typeof input !== "object") throw new TypeError("Act data is required.");
    const number = positiveInteger(input.number, "number");
    if (episode.acts.some(act => act.number === number)) {
      throw new Error(`Act number ${number} already exists in this episode.`);
    }
    const now = this.#timestamp();
    const act = {
      id: this.#newId(),
      seriesId,
      seasonId,
      episodeId,
      schemaVersion: 1,
      createdAt: now,
      updatedAt: now,
      number,
      title: requiredText(input.title, "title"),
      summary: optionalText(input.summary, "summary"),
      scenes: []
    };
    episode.acts.push(act);
    episode.updatedAt = now;
    season.updatedAt = now;
    series.updatedAt = now;
    return structuredClone(act);
  }

  updateAct(seriesId, seasonId, episodeId, actId, patch) {
    const { series, season, episode, act } = this.#getAct(
      this.#getSeries(seriesId), seasonId, episodeId, actId
    );
    const allowed = new Set(["number", ...ACT_TEXT_FIELDS]);
    assertPatch(patch, allowed, "Act");
    const next = { ...act };
    if (Object.hasOwn(patch, "number")) {
      const number = positiveInteger(patch.number, "number");
      if (episode.acts.some(item => item.id !== actId && item.number === number)) {
        throw new Error(`Act number ${number} already exists in this episode.`);
      }
      next.number = number;
    }
    for (const field of ACT_TEXT_FIELDS) {
      if (!Object.hasOwn(patch, field)) continue;
      next[field] = field === "title" ? requiredText(patch[field], field) : optionalText(patch[field], field);
    }
    const now = this.#timestamp();
    next.updatedAt = now;
    Object.assign(act, next);
    episode.updatedAt = now;
    season.updatedAt = now;
    series.updatedAt = now;
    return structuredClone(act);
  }

  deleteAct(seriesId, seasonId, episodeId, actId, { deleteScenes = false } = {}) {
    const { series, season, episode, act } = this.#getAct(
      this.#getSeries(seriesId), seasonId, episodeId, actId
    );
    if (act.scenes.length && !deleteScenes) {
      throw dependencyError("ACT_HAS_SCENES", act.scenes.length, "Act");
    }
    episode.acts = episode.acts.filter(item => item.id !== actId);
    const now = this.#timestamp();
    episode.updatedAt = now;
    season.updatedAt = now;
    series.updatedAt = now;
    return structuredClone(act);
  }

  reorderActs(seriesId, seasonId, episodeId, orderedActIds) {
    const { series, season, episode } = this.#getEpisode(this.#getSeries(seriesId), seasonId, episodeId);
    episode.acts = reorderRecords(episode.acts, orderedActIds, "orderedActIds");
    const now = this.#timestamp();
    episode.acts.forEach(act => { act.updatedAt = now; });
    episode.updatedAt = now;
    season.updatedAt = now;
    series.updatedAt = now;
    return structuredClone(episode.acts);
  }

  listScenes(seriesId, seasonId, episodeId, actId) {
    const { act } = this.#getAct(this.#getSeries(seriesId), seasonId, episodeId, actId);
    return structuredClone(act.scenes.slice().sort((left, right) => left.number - right.number));
  }

  #validateRelationshipStates(series, value, sceneCharacterIds, field = "relationshipStates") {
    if (value === undefined) return [];
    return arrayField(value, field, (item, itemField) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        throw new TypeError(`${itemField} must be an object.`);
      }
      const relationshipId = requiredText(item.relationshipId, `${itemField}.relationshipId`);
      const relationship = series.relationships.find(record => record.id === relationshipId);
      if (!relationship) throw new RangeError(`Relationship "${relationshipId}" does not exist in this series.`);
      if (!sceneCharacterIds.includes(relationship.sourceCharacterId)
        || !sceneCharacterIds.includes(relationship.targetCharacterId)) {
        throw new TypeError(`${itemField} refers to characters not present in the scene.`);
      }
      return {
        relationshipId,
        state: ensureKnownValue(item.state, new Set(RELATIONSHIP_STATES), `${itemField}.state`),
        note: optionalText(item.note, `${itemField}.note`)
      };
    });
  }

  createScene(seriesId, seasonId, episodeId, actId, input) {
    const { series, season, episode, act } = this.#getAct(
      this.#getSeries(seriesId), seasonId, episodeId, actId
    );
    if (!input || typeof input !== "object") throw new TypeError("Scene data is required.");
    const number = positiveInteger(input.number, "number");
    if (act.scenes.some(scene => scene.number === number)) {
      throw new Error(`Scene number ${number} already exists in this act.`);
    }
    const characterIds = this.#characterIds(series, input.characterIds, "characterIds");
    const relationshipStates = this.#validateRelationshipStates(series, input.relationshipStates, characterIds);
    const now = this.#timestamp();
    const scene = {
      id: this.#newId(),
      seriesId,
      seasonId,
      episodeId,
      actId,
      schemaVersion: 1,
      createdAt: now,
      updatedAt: now,
      number,
      title: requiredText(input.title, "title"),
      description: optionalText(input.description, "description"),
      location: optionalText(input.location, "location"),
      timeMarker: optionalText(input.timeMarker, "timeMarker"),
      characterIds,
      timelineEventIds: this.#timelineEventIds(series, input.timelineEventIds, "timelineEventIds"),
      revealedSecretIds: this.#secretPlanIds(series, input.revealedSecretIds, "revealedSecretIds"),
      relationshipStates,
      dramaticObjective: optionalText(input.dramaticObjective, "dramaticObjective"),
      conflict: optionalText(input.conflict, "conflict"),
      dominantEmotion: optionalText(input.dominantEmotion, "dominantEmotion"),
      actions: optionalText(input.actions, "actions"),
      staging: optionalText(input.staging, "staging"),
      transition: optionalText(input.transition, "transition"),
      continuityNote: optionalText(input.continuityNote, "continuityNote"),
      dialogues: []
    };
    act.scenes.push(scene);
    episode.updatedAt = now;
    season.updatedAt = now;
    series.updatedAt = now;
    return structuredClone(scene);
  }

  updateScene(seriesId, seasonId, episodeId, sceneId, patch) {
    const { series, season, episode, act, scene } = this.#getScene(
      this.#getSeries(seriesId), seasonId, episodeId, sceneId
    );
    const allowed = new Set([
      "number", ...SCENE_TEXT_FIELDS, "characterIds", "timelineEventIds",
      "revealedSecretIds", "relationshipStates"
    ]);
    assertPatch(patch, allowed, "Scene");
    const next = { ...scene };
    if (Object.hasOwn(patch, "number")) {
      const number = positiveInteger(patch.number, "number");
      if (act.scenes.some(item => item.id !== sceneId && item.number === number)) {
        throw new Error(`Scene number ${number} already exists in this act.`);
      }
      next.number = number;
    }
    if (Object.hasOwn(patch, "characterIds")) {
      next.characterIds = this.#characterIds(series, patch.characterIds, "characterIds");
      const missingSpeaker = scene.dialogues.find(line => !next.characterIds.includes(line.speakerCharacterId));
      if (missingSpeaker) {
        throw new Error("Scene character list cannot exclude a speaker used by an existing dialogue.");
      }
    }
    if (Object.hasOwn(patch, "timelineEventIds")) {
      next.timelineEventIds = this.#timelineEventIds(series, patch.timelineEventIds, "timelineEventIds");
    }
    if (Object.hasOwn(patch, "revealedSecretIds")) {
      next.revealedSecretIds = this.#secretPlanIds(series, patch.revealedSecretIds, "revealedSecretIds");
    }
    if (Object.hasOwn(patch, "relationshipStates")) {
      next.relationshipStates = this.#validateRelationshipStates(
        series, patch.relationshipStates, next.characterIds
      );
    }else if (Object.hasOwn(patch, "characterIds")) {
      next.relationshipStates = this.#validateRelationshipStates(
        series, next.relationshipStates, next.characterIds
      );
    }
    for (const field of SCENE_TEXT_FIELDS) {
      if (Object.hasOwn(patch, field)) {
        next[field] = field === "title" ? requiredText(patch[field], field) : optionalText(patch[field], field);
      }
    }
    const now = this.#timestamp();
    next.updatedAt = now;
    Object.assign(scene, next);
    act.updatedAt = now;
    episode.updatedAt = now;
    season.updatedAt = now;
    series.updatedAt = now;
    return structuredClone(scene);
  }

  deleteScene(seriesId, seasonId, episodeId, sceneId) {
    const { series, season, episode, act, scene } = this.#getScene(
      this.#getSeries(seriesId), seasonId, episodeId, sceneId
    );
    act.scenes = act.scenes.filter(item => item.id !== sceneId);
    const now = this.#timestamp();
    act.updatedAt = now;
    episode.updatedAt = now;
    season.updatedAt = now;
    series.updatedAt = now;
    return structuredClone(scene);
  }

  reorderScenes(seriesId, seasonId, episodeId, actId, orderedSceneIds) {
    const { series, season, episode, act } = this.#getAct(
      this.#getSeries(seriesId), seasonId, episodeId, actId
    );
    act.scenes = reorderRecords(act.scenes, orderedSceneIds, "orderedSceneIds");
    const now = this.#timestamp();
    act.scenes.forEach(scene => { scene.updatedAt = now; });
    act.updatedAt = now;
    episode.updatedAt = now;
    season.updatedAt = now;
    series.updatedAt = now;
    return structuredClone(act.scenes);
  }

  listDialogues(seriesId, seasonId, episodeId, sceneId) {
    const { scene } = this.#getScene(this.#getSeries(seriesId), seasonId, episodeId, sceneId);
    return structuredClone(scene.dialogues.slice().sort((left, right) => left.order - right.order));
  }

  #validateDialogueSpeaker(scene, speakerCharacterId) {
    const speakerId = requiredText(speakerCharacterId, "speakerCharacterId");
    if (!scene.characterIds.includes(speakerId)) {
      throw new RangeError("Dialogue speaker must be an existing character present in the scene.");
    }
    return speakerId;
  }

  createDialogue(seriesId, seasonId, episodeId, sceneId, input) {
    const { series, season, episode, act, scene } = this.#getScene(
      this.#getSeries(seriesId), seasonId, episodeId, sceneId
    );
    if (!input || typeof input !== "object") throw new TypeError("Dialogue data is required.");
    const order = positiveInteger(input.order, "order");
    if (scene.dialogues.some(dialogue => dialogue.order === order)) {
      throw new Error(`Dialogue order ${order} already exists in this scene.`);
    }
    const now = this.#timestamp();
    const dialogue = {
      id: this.#newId(),
      seriesId,
      seasonId,
      episodeId,
      actId: act.id,
      sceneId,
      schemaVersion: 1,
      createdAt: now,
      updatedAt: now,
      order,
      speakerCharacterId: this.#validateDialogueSpeaker(scene, input.speakerCharacterId),
      text: requiredText(input.text, "text"),
      emotion: optionalText(input.emotion, "emotion"),
      delivery: optionalText(input.delivery, "delivery")
    };
    scene.dialogues.push(dialogue);
    const timestamp = this.#timestamp();
    scene.updatedAt = timestamp;
    act.updatedAt = timestamp;
    episode.updatedAt = timestamp;
    season.updatedAt = timestamp;
    series.updatedAt = timestamp;
    return structuredClone(dialogue);
  }

  updateDialogue(seriesId, seasonId, episodeId, sceneId, dialogueId, patch) {
    const { series, season, episode, act, scene, dialogue } = this.#getDialogue(
      this.#getSeries(seriesId), seasonId, episodeId, sceneId, dialogueId
    );
    const allowed = new Set(["order", "speakerCharacterId", ...DIALOGUE_TEXT_FIELDS]);
    assertPatch(patch, allowed, "Dialogue");
    const next = { ...dialogue };
    if (Object.hasOwn(patch, "order")) {
      const order = positiveInteger(patch.order, "order");
      if (scene.dialogues.some(item => item.id !== dialogueId && item.order === order)) {
        throw new Error(`Dialogue order ${order} already exists in this scene.`);
      }
      next.order = order;
    }
    if (Object.hasOwn(patch, "speakerCharacterId")) {
      next.speakerCharacterId = this.#validateDialogueSpeaker(scene, patch.speakerCharacterId);
    }
    for (const field of DIALOGUE_TEXT_FIELDS) {
      if (Object.hasOwn(patch, field)) {
        next[field] = field === "text" ? requiredText(patch[field], field) : optionalText(patch[field], field);
      }
    }
    const now = this.#timestamp();
    next.updatedAt = now;
    Object.assign(dialogue, next);
    scene.updatedAt = now;
    act.updatedAt = now;
    episode.updatedAt = now;
    season.updatedAt = now;
    series.updatedAt = now;
    return structuredClone(dialogue);
  }

  deleteDialogue(seriesId, seasonId, episodeId, sceneId, dialogueId) {
    const { series, season, episode, act, scene, dialogue } = this.#getDialogue(
      this.#getSeries(seriesId), seasonId, episodeId, sceneId, dialogueId
    );
    scene.dialogues = scene.dialogues.filter(item => item.id !== dialogueId);
    const now = this.#timestamp();
    scene.updatedAt = now;
    act.updatedAt = now;
    episode.updatedAt = now;
    season.updatedAt = now;
    series.updatedAt = now;
    return structuredClone(dialogue);
  }
}
