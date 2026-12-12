import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  DramaSessionStore
} from "../public/drama-session.mjs";
import {
  buildNarrativeRequest,
  recordNarrativeResponse,
  validateContinuity,
  validateNarrativeResponse
} from "../public/narrative-engine.mjs";

function createStore() {
  let nextId = 0;
  return new DramaSessionStore({
    idFactory: () => `phase4-${++nextId}`,
    clock: () => new Date("2026-12-12T12:00:00.000Z")
  });
}

function createSeries(store, title = "Harbor") {
  return store.createSeries({
    title,
    genre: "drama",
    language: "fr",
    audience: "general",
    country: "France",
    culturalContext: "Contemporary coastal culture",
    seriesFormat: "long",
    seasons: 2,
    episodesPerSeason: 8,
    durationMinutes: 45,
    visualStyle: "cinematic",
    initialIdea: "A family returns to its coastal home."
  });
}

function createSeason(store, seriesId, number = 1) {
  return store.createSeason(seriesId, {
    number,
    title: `Season ${number}`,
    summary: "A new beginning.",
    narrativeGoals: "Reveal the family history.",
    mainPlot: "The town's past resurfaces.",
    subplots: ["A friendship is tested."],
    episodeCount: 6,
    opening: "The family returns.",
    conclusion: "The truth is exposed.",
    reveals: ["The old letter is genuine."],
    carryForward: ["The mayor knows more."]
  });
}

function createEpisode(store, seriesId, seasonId, number = 1, patch = {}) {
  return store.createEpisode(seriesId, seasonId, {
    number,
    title: `Episode ${number}`,
    summary: "A story summary.",
    narrativeObjective: "Raise the stakes.",
    mainPlot: "The family searches for answers.",
    subplots: ["A neighbor offers help."],
    characterIds: [],
    openingSituation: "The town is quiet.",
    incitingIncident: "A letter arrives.",
    centralConflict: "The family disagrees.",
    climax: "The truth is almost revealed.",
    conclusion: "A new question remains.",
    nextEpisodeConsequences: "The investigation continues.",
    timelineEventIds: [],
    status: "draft",
    ...patch
  });
}

function createCharacter(store, seriesId, name = "Maya") {
  return store.createCharacter(seriesId, {
    name,
    role: "lead",
    physicalDescription: "Dark hair",
    personality: "Observant",
    backstory: "Raised by her grandmother",
    motivations: "Protect her family",
    goals: "Discover the truth",
    clothing: "A dark coat",
    visualReferences: "Blue and silver",
    storyArc: "Learns to trust"
  });
}

function createScript(store, seriesId, options = {}) {
  const season = options.season || createSeason(store, seriesId);
  const episode = options.episode || createEpisode(store, seriesId, season.id);
  const act = store.createAct(seriesId, season.id, episode.id, {
    number: 1,
    title: "Opening act",
    summary: "Establish the mystery."
  });
  return { season, episode, act };
}

test("seasons support CRUD and protect dependent episodes unless cascade is explicit", () => {
  const store = createStore();
  const series = createSeries(store);
  const season = createSeason(store, series.id);
  const episode = createEpisode(store, series.id, season.id);

  assert.equal(store.listSeasons(series.id)[0].id, season.id);
  const updated = store.updateSeason(series.id, season.id, {
    title: "The Return",
    episodeCount: 7,
    carryForward: ["A new alliance"]
  });
  assert.equal(updated.id, season.id);
  assert.equal(updated.title, "The Return");
  assert.equal(updated.episodeCount, 7);
  assert.throws(() => store.deleteSeason(series.id, season.id), error => error.code === "SEASON_HAS_EPISODES");
  assert.equal(store.getEpisode(series.id, season.id, episode.id).seasonId, season.id);

  store.deleteSeason(series.id, season.id, { deleteEpisodes: true });
  assert.deepEqual(store.listSeasons(series.id), []);
});

test("episodes are scoped to seasons and support status, updates, and deletion", () => {
  const store = createStore();
  const series = createSeries(store);
  const seasonA = createSeason(store, series.id, 1);
  const seasonB = createSeason(store, series.id, 2);
  const episodeA = createEpisode(store, series.id, seasonA.id, 1);
  const episodeB = createEpisode(store, series.id, seasonB.id, 1);

  assert.equal(episodeA.seasonId, seasonA.id);
  assert.equal(episodeA.seriesId, series.id);
  assert.equal(store.listEpisodes(series.id, seasonA.id)[0].id, episodeA.id);
  assert.deepEqual(store.listEpisodes(series.id, seasonB.id).map(item => item.id), [episodeB.id]);
  const updated = store.updateEpisode(series.id, seasonA.id, episodeA.id, {
    title: "The Letter",
    status: "in-progress",
    conclusion: "A hidden name appears."
  });
  assert.equal(updated.title, "The Letter");
  assert.equal(updated.status, "in-progress");
  assert.throws(() => store.updateEpisode(series.id, seasonA.id, episodeA.id, { status: "published" }), /unsupported value/);
  store.deleteEpisode(series.id, seasonA.id, episodeA.id);
  assert.deepEqual(store.listEpisodes(series.id, seasonA.id), []);
  assert.equal(store.listEpisodes(series.id, seasonB.id).length, 1);
});

test("acts and scenes support stable IDs and explicit reordering", () => {
  const store = createStore();
  const series = createSeries(store);
  const season = createSeason(store, series.id);
  const episode = createEpisode(store, series.id, season.id);
  const actTwo = store.createAct(series.id, season.id, episode.id, { number: 2, title: "Second act" });
  const actOne = store.createAct(series.id, season.id, episode.id, { number: 1, title: "First act" });
  const reorderedActs = store.reorderActs(series.id, season.id, episode.id, [actTwo.id, actOne.id]);
  assert.deepEqual(reorderedActs.map(item => item.id), [actTwo.id, actOne.id]);
  assert.deepEqual(reorderedActs.map(item => item.number), [1, 2]);

  const sceneOne = store.createScene(series.id, season.id, episode.id, actTwo.id, {
    number: 1, title: "Arrival", description: "Maya reaches the harbor."
  });
  const sceneTwo = store.createScene(series.id, season.id, episode.id, actTwo.id, {
    number: 2, title: "The message", description: "A note is left behind."
  });
  const reorderedScenes = store.reorderScenes(series.id, season.id, episode.id, actTwo.id, [sceneTwo.id, sceneOne.id]);
  assert.deepEqual(reorderedScenes.map(item => item.number), [1, 2]);
  assert.equal(store.listScenes(series.id, season.id, episode.id, actTwo.id)[0].id, sceneTwo.id);
  assert.equal(store.updateScene(series.id, season.id, episode.id, sceneOne.id, {
    title: "Arrival at dusk"
  }).id, sceneOne.id);

  assert.throws(() => store.deleteAct(series.id, season.id, episode.id, actTwo.id), error => error.code === "ACT_HAS_SCENES");
  store.deleteAct(series.id, season.id, episode.id, actTwo.id, { deleteScenes: true });
  assert.throws(() => store.listScenes(series.id, season.id, episode.id, actTwo.id), /does not exist in this episode/);
});

test("scene cast and dialogue speakers must use defined character IDs", () => {
  const store = createStore();
  const series = createSeries(store);
  const character = createCharacter(store, series.id);
  const { season, episode, act } = createScript(store, series.id);
  assert.throws(() => store.createScene(series.id, season.id, episode.id, act.id, {
    number: 1,
    title: "Unknown visitor",
    characterIds: ["not-in-this-series"]
  }), /does not exist in this series/);

  const scene = store.createScene(series.id, season.id, episode.id, act.id, {
    number: 1,
    title: "The harbor",
    description: "Maya reads the note.",
    characterIds: [character.id]
  });
  const dialogue = store.createDialogue(series.id, season.id, episode.id, scene.id, {
    order: 1,
    speakerCharacterId: character.id,
    text: "I know this handwriting.",
    emotion: "Uneasy",
    delivery: "Quietly"
  });
  assert.equal(dialogue.speakerCharacterId, character.id);
  assert.throws(() => store.createDialogue(series.id, season.id, episode.id, scene.id, {
    order: 2,
    speakerCharacterId: "unknown",
    text: "Who is there?"
  }), /must be an existing character present/);
  const edited = store.updateDialogue(series.id, season.id, episode.id, scene.id, dialogue.id, {
    text: "I recognize this handwriting.",
    order: 2
  });
  assert.equal(edited.id, dialogue.id);
  assert.equal(store.listDialogues(series.id, season.id, episode.id, scene.id)[0].text, edited.text);
  store.deleteDialogue(series.id, season.id, episode.id, scene.id, dialogue.id);
  assert.deepEqual(store.listDialogues(series.id, season.id, episode.id, scene.id), []);
});

test("episodes and their narrative assets remain isolated between series", () => {
  const store = createStore();
  const first = createSeries(store, "First");
  const second = createSeries(store, "Second");
  const season = createSeason(store, first.id);
  const episode = createEpisode(store, first.id, season.id);

  assert.deepEqual(store.listSeasons(second.id), []);
  assert.throws(() => store.getEpisode(second.id, season.id, episode.id), /does not exist in this series/);
  assert.throws(() => store.createEpisode(second.id, season.id, {
    number: 1, title: "Cross-series"
  }), /does not exist in this series/);
});

test("continuity checks detect chronology, premature reveals, deaths, and relationship reversals", () => {
  const store = createStore();
  const series = createSeries(store);
  const characterA = createCharacter(store, series.id, "Maya");
  const characterB = createCharacter(store, series.id, "Noah");
  const relationship = store.createRelationship(series.id, {
    sourceCharacterId: characterA.id, targetCharacterId: characterB.id, kind: "friendship"
  });
  const eventOne = store.createTimelineEvent(series.id, {
    order: 1, title: "The disappearance", importance: "milestone"
  });
  const eventTwo = store.createTimelineEvent(series.id, {
    order: 2, title: "The funeral", importance: "milestone"
  });
  store.updateStoryBible(series.id, {
    locations: ["Harbor"],
    secrets: ["The letter was forged."]
  });
  const plan = store.createSecretPlan(series.id, {
    secret: "The letter was forged.",
    revealTimelineEventId: eventTwo.id
  });
  store.updateCharacter(series.id, characterA.id, { deathTimelineEventId: eventOne.id });
  const season = createSeason(store, series.id);
  const episode = createEpisode(store, series.id, season.id, 1, {
    timelineEventIds: [eventTwo.id]
  });
  const { act } = createScript(store, series.id, { season, episode });
  const firstScene = store.createScene(series.id, season.id, episode.id, act.id, {
    number: 1, title: "Before the funeral", location: "Station",
    characterIds: [characterA.id, characterB.id],
    timelineEventIds: [eventOne.id],
    revealedSecretIds: [plan.id],
    relationshipStates: [{ relationshipId: relationship.id, state: "ended" }]
  });
  store.createScene(series.id, season.id, episode.id, act.id, {
    number: 2, title: "Afterward", location: "Harbor",
    characterIds: [characterA.id, characterB.id],
    timelineEventIds: [eventTwo.id],
    relationshipStates: [{ relationshipId: relationship.id, state: "active" }]
  });

  const issues = validateContinuity(store, series.id);
  const codes = new Set(issues.map(issue => issue.code));
  assert.ok(codes.has("unlisted-location"));
  assert.ok(codes.has("premature-secret-reveal"));
  assert.ok(codes.has("posthumous-appearance"));
  assert.ok(codes.has("relationship-reversal"));
  assert.ok(codes.has("chronology-reversal"));
  assert.equal(issues.find(issue => issue.code === "premature-secret-reveal").target.sceneId, firstScene.id);
});

test("dialogue and character removals cannot silently damage script references", () => {
  const store = createStore();
  const series = createSeries(store);
  const character = createCharacter(store, series.id);
  const { season, episode, act } = createScript(store, series.id);
  const scene = store.createScene(series.id, season.id, episode.id, act.id, {
    number: 1, title: "Conversation", characterIds: [character.id]
  });
  const dialogue = store.createDialogue(series.id, season.id, episode.id, scene.id, {
    order: 1, speakerCharacterId: character.id, text: "Stay here."
  });
  assert.throws(() => store.updateScene(series.id, season.id, episode.id, scene.id, {
    characterIds: []
  }), /cannot exclude a speaker/);
  assert.throws(() => store.deleteCharacter(series.id, character.id), /referenced by/);
  assert.equal(store.listDialogues(series.id, season.id, episode.id, scene.id)[0].id, dialogue.id);
});

test("narrative context is versioned, includes history, and validates before explicit recording", () => {
  const store = createStore();
  const series = createSeries(store);
  const character = createCharacter(store, series.id);
  const season = createSeason(store, series.id);
  const prior = createEpisode(store, series.id, season.id, 1, { characterIds: [character.id] });
  const current = createEpisode(store, series.id, season.id, 2, { characterIds: [character.id] });
  const request = buildNarrativeRequest(store, {
    seriesId: series.id, seasonId: season.id, episodeId: current.id, language: "fr"
  });
  assert.equal(request.requestVersion, 1);
  assert.equal(request.context.previousEpisodes[0].episode.id, prior.id);
  assert.equal(request.context.characters[0].id, character.id);
  assert.equal(request.context.episode.id, current.id);

  const response = {
    responseVersion: 1,
    episodeId: current.id,
    summary: "The note changes everything.",
    narrativeObjective: "Force Maya to choose whom to trust.",
    acts: [{
      title: "The discovery",
      summary: "Maya finds a hidden note.",
      scenes: [{
        title: "The archive",
        description: "Maya opens a forgotten archive box.",
        location: "Town archive",
        characterIds: [character.id]
      }]
    }]
  };
  assert.equal(validateNarrativeResponse(request, response).acts.length, 1);
  const recorded = recordNarrativeResponse(store, request, response);
  assert.equal(recorded.summary, response.summary);
  assert.equal(recorded.acts.length, 1);
  assert.equal(recorded.acts[0].scenes[0].characterIds[0], character.id);
  assert.throws(() => validateNarrativeResponse(request, {
    ...response, episodeId: "different-episode"
  }), /does not match the request/);
});

test("session data can be serialized and reloaded with schema and IDs intact", () => {
  const store = createStore();
  const series = createSeries(store);
  const character = createCharacter(store, series.id);
  const season = createSeason(store, series.id);
  const episode = createEpisode(store, series.id, season.id, 1, { characterIds: [character.id] });
  const act = store.createAct(series.id, season.id, episode.id, { number: 1, title: "Act one" });
  store.createScene(series.id, season.id, episode.id, act.id, {
    number: 1, title: "Opening", characterIds: [character.id]
  });

  const reloaded = DramaSessionStore.fromSerialized(store.serialize(), {
    idFactory: () => "unused-id"
  });
  const restored = reloaded.getSeries(series.id);
  assert.equal(restored.schemaVersion, 2);
  assert.equal(restored.seasons[0].episodes[0].acts[0].scenes[0].characterIds[0], character.id);
  assert.equal(reloaded.listCharacters(series.id)[0].id, character.id);
  assert.throws(() => DramaSessionStore.fromSerialized("{"), /not valid JSON/);
});

test("Phase 4 interface labels are present in French, English, and Arabic", async () => {
  const source = await readFile(new URL("../public/app.js", import.meta.url), "utf8");
  const start = source.indexOf("const phase4Translations = {");
  const end = source.indexOf("\n};\n\nlet currentLanguage", start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const block = source.slice(start, end);
  const requiredKeys = [
    "seasonCreateTitle", "seasonGoals", "seasonCarryForward", "episodeCreateTitle",
    "episodeOpening", "episodeInciting", "episodeConflict", "episodeClimax",
    "statusDraft", "statusInProgress", "statusCompleted", "statusRevision",
    "actCreateTitle", "sceneCreateTitle", "sceneActions", "sceneStaging",
    "dialogueCreateTitle", "dialogueSpeaker", "dialogueEmotion", "dialogueDelivery",
    "continuityTitle", "continuityLimits", "runContinuityCheck", "openRelatedItem",
    "narrativePrepTitle", "prepareContextButton", "secretPlanTitle",
    "characterDeathEvent", "relationStateRestored"
  ];
  for (const locale of ["fr", "en", "ar"]) {
    const localeStart = block.indexOf(`${locale}: {`);
    const nextLocale = ["fr", "en", "ar"]
      .map(name => block.indexOf(`${name}: {`, localeStart + 1))
      .filter(index => index !== -1)
      .sort((left, right) => left - right)[0] ?? block.length;
    const localeBlock = block.slice(localeStart, nextLocale);
    for (const key of requiredKeys) {
      assert.match(localeBlock, new RegExp(`\\b${key}:\\s*"[^"]+"`), `${locale} translation missing: ${key}`);
    }
  }
});
