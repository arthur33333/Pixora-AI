import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { DramaSessionStore } from "../public/drama-session.mjs";

let idSequence = 0;
const makeStore = () => new DramaSessionStore({
  idFactory: () => `stable-id-${++idSequence}`,
  clock: () => new Date("2026-01-02T03:04:05.000Z")
});

function createSeries(store, title = "Northern Lights") {
  return store.createSeries({
    title,
    genre: "drama",
    language: "fr",
    audience: "general",
    country: "France",
    culturalContext: "Contemporary",
    seriesFormat: "mini",
    seasons: 1,
    episodesPerSeason: 6,
    durationMinutes: 30,
    visualStyle: "cinematic",
    initialIdea: "A family uncovers a secret."
  });
}

function createCharacter(store, seriesId, name) {
  return store.createCharacter(seriesId, {
    name,
    role: "lead",
    physicalDescription: "Dark hair",
    personality: "Observant",
    backstory: "Raised by a grandparent",
    motivations: "Protect her family",
    goals: "Uncover the truth",
    clothing: "Practical coat",
    visualReferences: "Blue and silver palette",
    storyArc: "Learns to trust"
  });
}

test("characters can be created, updated, deleted, and keep stable IDs", () => {
  const store = makeStore();
  const series = createSeries(store);
  const character = createCharacter(store, series.id, "Maya");

  const updated = store.updateCharacter(series.id, character.id, {
    name: "Maya Laurent",
    role: "antagonist",
    goals: "Take control"
  });
  assert.equal(updated.id, character.id);
  assert.equal(updated.name, "Maya Laurent");
  assert.equal(updated.role, "antagonist");
  assert.equal(updated.goals, "Take control");
  assert.equal(store.listCharacters(series.id).length, 1);

  store.deleteCharacter(series.id, character.id);
  assert.deepEqual(store.listCharacters(series.id), []);
});

test("relationships can be created, updated, deleted, and cascade on character deletion", () => {
  const store = makeStore();
  const series = createSeries(store);
  const maya = createCharacter(store, series.id, "Maya");
  const noah = createCharacter(store, series.id, "Noah");
  const relationship = store.createRelationship(series.id, {
    sourceCharacterId: maya.id,
    targetCharacterId: noah.id,
    kind: "friendship",
    notes: "Childhood friends"
  });

  assert.throws(() => store.createRelationship(series.id, {
    sourceCharacterId: maya.id,
    targetCharacterId: noah.id,
    kind: "friendship"
  }), /already exists/);
  assert.throws(() => store.createRelationship(series.id, {
    sourceCharacterId: maya.id,
    targetCharacterId: maya.id,
    kind: "family"
  }), /cannot have a relationship with itself/);

  const updated = store.updateRelationship(series.id, relationship.id, {
    kind: "rivalry",
    notes: "Compete for the same role"
  });
  assert.equal(updated.id, relationship.id);
  assert.equal(updated.kind, "rivalry");
  assert.equal(updated.notes, "Compete for the same role");

  store.deleteRelationship(series.id, relationship.id);
  assert.deepEqual(store.listRelationships(series.id), []);
  store.createRelationship(series.id, {
    sourceCharacterId: maya.id,
    targetCharacterId: noah.id,
    kind: "alliance"
  });
  store.deleteCharacter(series.id, maya.id);
  assert.deepEqual(store.listRelationships(series.id), []);
});

test("series changes isolate story bibles, characters, relationships, and events", () => {
  const store = makeStore();
  const first = createSeries(store, "First Series");
  const second = createSeries(store, "Second Series");
  const character = createCharacter(store, first.id, "Maya");

  store.updateStoryBible(first.id, {
    universe: "A coastal town",
    locations: ["Old harbor"],
    coherenceRules: ["No one knows the secret"],
    secrets: ["The lighthouse is inhabited"]
  });
  store.createTimelineEvent(first.id, {
    order: 2,
    title: "The letter arrives",
    timeMarker: "Autumn",
    importance: "reveal",
    description: "A letter reveals the family connection."
  });
  store.createTimelineEvent(first.id, {
    order: 1,
    title: "The disappearance",
    importance: "milestone",
    description: "A person goes missing."
  });

  assert.deepEqual(store.listCharacters(second.id), []);
  assert.deepEqual(store.listRelationships(second.id), []);
  assert.deepEqual(store.listTimelineEvents(second.id), []);
  assert.equal(store.getStoryBible(second.id).universe, "");
  assert.equal(store.listCharacters(first.id)[0].id, character.id);
  assert.deepEqual(store.listTimelineEvents(first.id).map(event => event.order), [1, 2]);
  assert.deepEqual(store.getStoryBible(first.id).locations, ["Old harbor"]);
});

test("creating a first and second season initializes optional season fields", () => {
  const store = makeStore();
  const series = createSeries(store);
  const first = store.createSeason(series.id, {
    number: 1,
    title: "First season",
    episodeCount: 6
  });
  const second = store.createSeason(series.id, {
    number: 2,
    title: "Second season",
    episodeCount: 8
  });

  assert.notEqual(first.id, second.id);
  assert.deepEqual(store.listSeasons(series.id).map(season => season.number), [1, 2]);
  assert.deepEqual(second.subplots, []);
  assert.deepEqual(second.reveals, []);
  assert.deepEqual(second.carryForward, []);
});

test("French, English, and Arabic provide every Drama Studio phase 3 translation", async () => {
  const source = await readFile(new URL("../public/app.js", import.meta.url), "utf8");
  const blockStart = source.indexOf("const narrativeTranslations = {");
  const blockEnd = source.indexOf("\n};\n\nlet currentLanguage", blockStart);
  assert.notEqual(blockStart, -1, "narrativeTranslations declaration exists");
  assert.notEqual(blockEnd, -1, "narrativeTranslations declaration is closed");
  const block = source.slice(blockStart, blockEnd);
  const requiredKeys = [
    "dramaActiveSeriesLabel", "dramaChooseSeries", "dramaSessionOnlyHint",
    "dramaBibleTitle", "bibleUniverse", "bibleEra", "bibleMainPlot", "bibleCulture",
    "bibleLocations", "bibleChronology", "bibleRules", "bibleSecrets",
    "dramaTimelineTitle", "timelineOrder", "timelineMarker", "timelineEventTitle",
    "timelineImportance", "timelineEventDescription", "timelineAddButton",
    "dramaCharactersSelectHint", "characterCreateTitle", "characterName", "characterRole",
    "characterPhysical", "characterPersonality", "characterBackstory", "characterMotivations",
    "characterGoals", "characterClothing", "characterVisualReferences", "characterStoryArc",
    "characterRoster", "relationshipsTitle", "relationshipSource", "relationshipKind",
    "relationshipTarget", "relationshipNotes", "relationshipAddButton", "relationshipChooseCharacter",
    "relationFamily", "relationFriendship", "relationLove", "relationRivalry",
    "relationConflict", "relationAlliance", "relationBetrayal", "editButton", "deleteButton"
  ];

  for (const locale of ["fr", "en", "ar"]) {
    const localeStart = block.indexOf(`${locale}: {`);
    const nextLocaleStart = ["fr", "en", "ar"]
      .map(name => block.indexOf(`${name}: {`, localeStart + 1))
      .filter(index => index !== -1)
      .sort((left, right) => left - right)[0] ?? block.length;
    const localeBlock = block.slice(localeStart, nextLocaleStart);
    for (const key of requiredKeys) {
      assert.match(localeBlock, new RegExp(`\\b${key}:\\s*"[^"]+"`), `${locale} translation missing: ${key}`);
    }
  }
});
