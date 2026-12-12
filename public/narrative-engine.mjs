export const NARRATIVE_REQUEST_VERSION = 1;
export const NARRATIVE_RESPONSE_VERSION = 1;

const SUPPORTED_LANGUAGES = new Set(["fr", "en", "ar"]);

function orderedStory(series) {
  return series.seasons
    .slice()
    .sort((left, right) => left.number - right.number)
    .flatMap(season => season.episodes
      .slice()
      .sort((left, right) => left.number - right.number)
      .map(episode => ({ season, episode })));
}

function orderedScenes(episode) {
  return episode.acts
    .slice()
    .sort((left, right) => left.number - right.number)
    .flatMap(act => act.scenes
      .slice()
      .sort((left, right) => left.number - right.number)
      .map(scene => ({ act, scene })));
}

export function buildNarrativeRequest(store, { seriesId, seasonId, episodeId, language }) {
  if (!SUPPORTED_LANGUAGES.has(language)) {
    throw new TypeError("Narrative request language must be fr, en, or ar.");
  }
  const series = store.getSeries(seriesId);
  const season = series.seasons.find(item => item.id === seasonId);
  if (!season) throw new RangeError(`Season "${seasonId}" does not exist in this series.`);
  const episode = season.episodes.find(item => item.id === episodeId);
  if (!episode) throw new RangeError(`Episode "${episodeId}" does not exist in this season.`);

  const story = orderedStory(series);
  const targetIndex = story.findIndex(item => item.episode.id === episodeId);
  const previousEpisodes = story.slice(0, targetIndex).map(({ season: previousSeason, episode: previous }) => ({
    seasonId: previousSeason.id,
    seasonNumber: previousSeason.number,
    episode: structuredClone(previous)
  }));
  const scenes = orderedScenes(episode);
  const characterIds = new Set(episode.characterIds);
  const relationshipIds = new Set();
  const timelineEventIds = new Set(episode.timelineEventIds);
  const secretPlanIds = new Set();
  scenes.forEach(({ scene }) => {
    scene.characterIds.forEach(id => characterIds.add(id));
    scene.timelineEventIds.forEach(id => timelineEventIds.add(id));
    scene.revealedSecretIds.forEach(id => secretPlanIds.add(id));
    scene.relationshipStates.forEach(assertion => relationshipIds.add(assertion.relationshipId));
    scene.dialogues.forEach(line => characterIds.add(line.speakerCharacterId));
  });
  const characters = series.characters.filter(character => characterIds.has(character.id));
  const relationships = series.relationships.filter(relationship =>
    relationshipIds.has(relationship.id)
    || (characterIds.has(relationship.sourceCharacterId) && characterIds.has(relationship.targetCharacterId))
  );
  const secretPlans = series.secretPlans.filter(plan => secretPlanIds.has(plan.id));
  secretPlans.forEach(plan => timelineEventIds.add(plan.revealTimelineEventId));
  const timelineEvents = series.timelineEvents
    .filter(event => timelineEventIds.has(event.id))
    .sort((left, right) => left.order - right.order);

  return {
    requestVersion: NARRATIVE_REQUEST_VERSION,
    kind: "episode-narrative-context",
    language,
    context: {
      series: {
        id: series.id,
        title: series.title,
        genre: series.genre,
        language: series.language,
        country: series.country,
        culturalContext: series.culturalContext,
        visualStyle: series.visualStyle,
        initialIdea: series.initialIdea
      },
      storyBible: structuredClone(series.storyBible),
      season: structuredClone(season),
      previousEpisodes,
      episode: structuredClone(episode),
      scenes: scenes.map(({ act, scene }) => ({
        actId: act.id,
        actNumber: act.number,
        scene: structuredClone(scene)
      })),
      characters: structuredClone(characters),
      relationships: structuredClone(relationships),
      timelineEvents: structuredClone(timelineEvents),
      secretPlans: structuredClone(secretPlans),
      coherenceRules: series.storyBible.coherenceRules.slice()
    }
  };
}

export function validateNarrativeResponse(request, response) {
  if (!request || request.requestVersion !== NARRATIVE_REQUEST_VERSION) {
    throw new TypeError("Narrative request version is unsupported.");
  }
  if (!response || typeof response !== "object" || Array.isArray(response)) {
    throw new TypeError("Narrative response must be an object.");
  }
  if (response.responseVersion !== NARRATIVE_RESPONSE_VERSION) {
    throw new TypeError("Narrative response version is unsupported.");
  }
  if (response.episodeId !== request.context?.episode?.id) {
    throw new TypeError("Narrative response episode does not match the request.");
  }
  if (typeof response.summary !== "string" || !response.summary.trim()) {
    throw new TypeError("Narrative response summary is required.");
  }
  if (typeof response.narrativeObjective !== "string") {
    throw new TypeError("Narrative response objective must be a string.");
  }
  if (!Array.isArray(response.acts)) {
    throw new TypeError("Narrative response acts must be an array.");
  }
  const acts = response.acts.map((act, actIndex) => {
    if (!act || typeof act !== "object" || typeof act.title !== "string" || !act.title.trim()) {
      throw new TypeError(`Narrative response act ${actIndex + 1} needs a title.`);
    }
    if (!Array.isArray(act.scenes)) {
      throw new TypeError(`Narrative response act ${actIndex + 1} needs a scenes array.`);
    }
    return {
      title: act.title.trim(),
      summary: typeof act.summary === "string" ? act.summary.trim() : "",
      scenes: act.scenes.map((scene, sceneIndex) => {
        if (!scene || typeof scene !== "object" || typeof scene.title !== "string" || !scene.title.trim()) {
          throw new TypeError(`Narrative response scene ${sceneIndex + 1} in act ${actIndex + 1} needs a title.`);
        }
        if (typeof scene.description !== "string" || !scene.description.trim()) {
          throw new TypeError(`Narrative response scene ${sceneIndex + 1} in act ${actIndex + 1} needs a description.`);
        }
        const characterIds = scene.characterIds ?? [];
        if (!Array.isArray(characterIds) || characterIds.some(id => typeof id !== "string")) {
          throw new TypeError(`Narrative response scene ${sceneIndex + 1} has invalid character IDs.`);
        }
        return {
          title: scene.title.trim(),
          description: scene.description.trim(),
          location: typeof scene.location === "string" ? scene.location.trim() : "",
          timeMarker: typeof scene.timeMarker === "string" ? scene.timeMarker.trim() : "",
          characterIds: [...new Set(characterIds)]
        };
      })
    };
  });
  return {
    responseVersion: NARRATIVE_RESPONSE_VERSION,
    episodeId: response.episodeId,
    summary: response.summary.trim(),
    narrativeObjective: response.narrativeObjective.trim(),
    acts
  };
}

export function recordNarrativeResponse(store, request, response) {
  const validated = validateNarrativeResponse(request, response);
  const seriesId = request.context.series.id;
  const seasonId = request.context.season.id;
  const episodeId = validated.episodeId;
  if (store.listActs(seriesId, seasonId, episodeId).length) {
    throw new Error("Narrative response cannot replace existing acts; preserve or remove them explicitly first.");
  }
  const knownCharacters = new Set(store.listCharacters(seriesId).map(character => character.id));
  validated.acts.forEach((act, index) => act.scenes.forEach(scene => {
    const unknownId = scene.characterIds.find(id => !knownCharacters.has(id));
    if (unknownId) throw new RangeError(`Narrative response references unknown character "${unknownId}".`);
  }));

  store.updateEpisode(seriesId, seasonId, episodeId, {
    summary: validated.summary,
    narrativeObjective: validated.narrativeObjective,
    status: "draft"
  });
  validated.acts.forEach((act, actIndex) => {
    const savedAct = store.createAct(seriesId, seasonId, episodeId, {
      number: actIndex + 1,
      title: act.title,
      summary: act.summary
    });
    act.scenes.forEach((scene, sceneIndex) => {
      store.createScene(seriesId, seasonId, episodeId, savedAct.id, {
        number: sceneIndex + 1,
        title: scene.title,
        description: scene.description,
        location: scene.location,
        timeMarker: scene.timeMarker,
        characterIds: scene.characterIds
      });
    });
  });
  return store.getEpisode(seriesId, seasonId, episodeId);
}

export function validateContinuity(store, seriesId) {
  const series = store.getSeries(seriesId);
  const issues = [];
  const characterIds = new Set(series.characters.map(character => character.id));
  const relationshipById = new Map(series.relationships.map(item => [item.id, item]));
  const timelineById = new Map(series.timelineEvents.map(item => [item.id, item]));
  const secretPlanById = new Map(series.secretPlans.map(item => [item.id, item]));
  const eventOrder = new Map(series.timelineEvents.map(item => [item.id, item.order]));
  const scenesInStoryOrder = [];

  const addIssue = (level, code, message, target = {}) => {
    issues.push({
      id: `${code}:${target.sceneId || target.episodeId || target.seasonId || series.id}`,
      level,
      code,
      message,
      target: { seriesId, ...target }
    });
  };

  const seasons = series.seasons.slice().sort((left, right) => left.number - right.number);
  for (const season of seasons) {
    if (season.episodes.length > season.episodeCount) {
      addIssue("warning", "season-episode-count",
        `Season ${season.number} has more episodes than its planned count.`,
        { seasonId: season.id });
    }
    const episodes = season.episodes.slice().sort((left, right) => left.number - right.number);
    for (const episode of episodes) {
      const episodeTarget = { seasonId: season.id, episodeId: episode.id };
      for (const characterId of episode.characterIds) {
        if (!characterIds.has(characterId)) {
          addIssue("error", "unknown-character", `Episode references undefined character "${characterId}".`, {
            ...episodeTarget,
            characterId
          });
        }
      }
      for (const eventId of episode.timelineEventIds) {
        if (!timelineById.has(eventId)) {
          addIssue("error", "unknown-timeline-event", `Episode references undefined timeline event "${eventId}".`, {
            ...episodeTarget,
            timelineEventId: eventId
          });
        }
      }
      const episodeEvents = episode.timelineEventIds.map(id => eventOrder.get(id)).filter(Number.isInteger);
      const orderedActs = episode.acts.slice().sort((left, right) => left.number - right.number);
      for (const act of orderedActs) {
        const orderedActScenes = act.scenes.slice().sort((left, right) => left.number - right.number);
        for (const scene of orderedActScenes) {
          const target = { ...episodeTarget, actId: act.id, sceneId: scene.id };
          scenesInStoryOrder.push({ season, episode, act, scene, target });
          for (const characterId of scene.characterIds) {
            if (!characterIds.has(characterId)) {
              addIssue("error", "unknown-character", `Scene references undefined character "${characterId}".`, {
                ...target,
                characterId
              });
            }
          }
          for (const dialogue of scene.dialogues) {
            if (!characterIds.has(dialogue.speakerCharacterId)
              || !scene.characterIds.includes(dialogue.speakerCharacterId)) {
              addIssue("error", "unknown-dialogue-speaker",
                `Dialogue speaker "${dialogue.speakerCharacterId}" is not a defined character present in this scene.`,
                { ...target, dialogueId: dialogue.id, characterId: dialogue.speakerCharacterId });
            }
          }
          for (const eventId of scene.timelineEventIds) {
            if (!timelineById.has(eventId)) {
              addIssue("error", "unknown-timeline-event", `Scene references undefined timeline event "${eventId}".`, {
                ...target,
                timelineEventId: eventId
              });
            }
          }
          for (const planId of scene.revealedSecretIds) {
            if (!secretPlanById.has(planId)) {
              addIssue("error", "unknown-secret-plan", `Scene references undefined secret reveal plan "${planId}".`, {
                ...target,
                secretPlanId: planId
              });
            }
          }
          for (const assertion of scene.relationshipStates) {
            const relationship = relationshipById.get(assertion.relationshipId);
            if (!relationship) {
              addIssue("error", "unknown-relationship",
                `Scene references undefined relationship "${assertion.relationshipId}".`, {
                  ...target,
                  relationshipId: assertion.relationshipId
                });
            } else if (!scene.characterIds.includes(relationship.sourceCharacterId)
              || !scene.characterIds.includes(relationship.targetCharacterId)) {
              addIssue("error", "relationship-participants",
                `Relationship "${assertion.relationshipId}" is asserted without both characters present.`,
                { ...target, relationshipId: assertion.relationshipId });
            }
          }
          if (scene.location && series.storyBible.locations.length
            && !series.storyBible.locations.some(location => location.toLocaleLowerCase() === scene.location.toLocaleLowerCase())) {
            addIssue("warning", "unlisted-location",
              `Location "${scene.location}" is not listed in this series' story bible.`,
              { ...target, value: scene.location });
          }
          const sceneOrders = scene.timelineEventIds.map(id => eventOrder.get(id)).filter(Number.isInteger);
          const relevantOrders = sceneOrders.length ? sceneOrders : episodeEvents;
          for (const planId of scene.revealedSecretIds) {
            const plan = secretPlanById.get(planId);
            if (!plan) continue;
            const plannedOrder = eventOrder.get(plan.revealTimelineEventId);
            if (!Number.isInteger(plannedOrder)) {
              addIssue("error", "missing-secret-reveal-event",
                `Reveal plan for "${plan.secret}" points to a missing timeline event.`,
                { ...target, value: plan.secret, secretPlanId: plan.id });
            } else if (!relevantOrders.length) {
              addIssue("warning", "unverifiable-secret-timing",
                `Cannot verify whether "${plan.secret}" is revealed at its planned point because this scene has no timeline event.`,
                { ...target, value: plan.secret, secretPlanId: plan.id });
            } else if (Math.min(...relevantOrders) < plannedOrder) {
              addIssue("error", "premature-secret-reveal",
                `Secret "${plan.secret}" is revealed before its planned timeline event.`,
                { ...target, value: plan.secret, secretPlanId: plan.id });
            }
          }
          for (const characterId of scene.characterIds) {
            const character = series.characters.find(item => item.id === characterId);
            if (!character?.deathTimelineEventId) continue;
            const deathOrder = eventOrder.get(character.deathTimelineEventId);
            if (!Number.isInteger(deathOrder)) {
              addIssue("error", "missing-death-event",
                `Death record for "${character.name}" points to a missing timeline event.`,
                { ...target, value: character.name, characterId: character.id });
            } else if (!relevantOrders.length) {
              addIssue("warning", "unverifiable-death-continuity",
                `Cannot verify the appearance of "${character.name}" after the recorded death without a scene timeline event.`,
                { ...target, value: character.name, characterId: character.id });
            } else if (Math.min(...relevantOrders) > deathOrder && !scene.continuityNote) {
              addIssue("error", "posthumous-appearance",
                `"${character.name}" appears after their recorded death without a continuity explanation.`,
                { ...target, value: character.name, characterId: character.id });
            } else if (Math.min(...relevantOrders) > deathOrder && scene.continuityNote) {
              addIssue("info", "posthumous-explanation",
                `A continuity explanation is recorded for "${character.name}" appearing after their death.`,
                { ...target, value: character.name, characterId: character.id });
            }
          }
        }
      }
    }
  }

  let lastTimelineOrder = null;
  const checkChronology = (ids, target) => {
    for (const id of ids) {
      const order = eventOrder.get(id);
      if (!Number.isInteger(order)) continue;
      if (lastTimelineOrder !== null && order < lastTimelineOrder) {
        addIssue("error", "chronology-reversal",
          "A later episode or scene refers to an earlier timeline event.", target);
      }
      lastTimelineOrder = order;
    }
  };
  for (const season of seasons) {
    for (const episode of season.episodes.slice().sort((left, right) => left.number - right.number)) {
      checkChronology(episode.timelineEventIds, { seasonId: season.id, episodeId: episode.id });
      for (const { act, scene } of orderedScenes(episode)) {
        checkChronology(scene.timelineEventIds, {
          seasonId: season.id,
          episodeId: episode.id,
          actId: act.id,
          sceneId: scene.id
        });
      }
    }
  }

  const relationshipState = new Map();
  for (const { scene, target } of scenesInStoryOrder) {
    for (const assertion of scene.relationshipStates) {
      const prior = relationshipState.get(assertion.relationshipId);
      if (prior && ["ended", "betrayed"].includes(prior.state)
        && ["active", "strained"].includes(assertion.state)
        && !scene.continuityNote) {
        addIssue("error", "relationship-reversal",
          "A relationship resumes after ending or betrayal without a recorded explanation.", target);
      } else if (prior && ["ended", "betrayed"].includes(prior.state)
        && ["active", "strained"].includes(assertion.state)
        && scene.continuityNote) {
        addIssue("info", "relationship-reversal-explained",
          "A continuity explanation is recorded for this relationship change.", target);
      }
      relationshipState.set(assertion.relationshipId, assertion);
    }
  }

  if (!series.storyBible.locations.length && scenesInStoryOrder.length) {
    addIssue("info", "no-canonical-locations",
      "The story bible has no canonical locations, so scene locations cannot be compared against it.");
  }
  if (!seasons.length) {
    addIssue("info", "no-seasons", "No seasons have been added to this series yet.");
  } else if (!seasons.some(season => season.episodes.length)) {
    addIssue("info", "no-episodes", "No episodes have been added to this series yet.");
  }
  return issues;
}
