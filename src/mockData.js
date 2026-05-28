// ── mockData.js ──────────────────────────────────────────────────────────────

import citiesData from "./austria_cities.json";
export const MUNI_COORDS = citiesData;

export const STATE_COLORS = {
  ADOPTED: "#00E5A0",
  AWARE: "#FFB930",
  UNAWARE: "#FF4D6D",
};

export const GROUP_LABEL = {
  1: "Transition Leader",
  2: "CO₂ Reducer",
  3: "Energy Saver",
  4: "Tech Adopter",
  5: "New Builder",
  6: "No Actions",
};

// ── Seeded PRNG — reproducible раскладка агентов ─────────────────────────────
function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Возвращает { [agentId]: [lat, lng] } — случайные позиции вокруг центра города
export function buildPositions(agents, center) {
  const rand = seededRand(agents.length * 7919);
  const radius = Math.max(
    0.007,
    Math.min(0.022, 0.0025 * Math.sqrt(agents.length)),
  );
  const positions = {};
  agents.forEach((a) => {
    const angle = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * radius;
    positions[a.id] = [
      center[0] + dist * Math.cos(angle),
      center[1] + dist * Math.sin(angle) * 1.5,
    ];
  });
  return positions;
}

// ── Timeline builder ─────────────────────────────────────────────────────────
export function buildTimeline(agents, steps) {
  const timeline = {};
  agents.forEach((a) => {
    timeline[a.id] = { 0: a.state };
  });

  for (let t = 1; t < steps.length; t++) {
    const prev = steps[t - 1].state_distribution;
    const curr = steps[t].state_distribution;

    const dAdopted = (curr.ADOPTED || 0) - (prev.ADOPTED || 0);
    const dAware = (curr.AWARE || 0) - (prev.AWARE || 0);

    agents.forEach((a) => {
      timeline[a.id][t] = timeline[a.id][t - 1];
    });

    const toAdopt = Math.max(0, dAdopted + Math.max(0, -dAware));
    if (toAdopt > 0) {
      agents
        .filter((a) => timeline[a.id][t] === "AWARE")
        .slice(0, toAdopt)
        .forEach((a) => {
          timeline[a.id][t] = "ADOPTED";
        });
    }

    const toAware = Math.max(0, dAware);
    if (toAware > 0) {
      agents
        .filter((a) => timeline[a.id][t] === "UNAWARE")
        .slice(0, toAware)
        .forEach((a) => {
          timeline[a.id][t] = "AWARE";
        });
    }
  }
  return timeline;
}

// ── Synthetic Data Generator for Any Municipality ─────────────────────────────

function getRandomInt(min, max, randFunc) {
  return Math.floor(randFunc() * (max - min + 1)) + min;
}

function generateSyntheticAgents(count, randFunc) {
  const agents = [];
  const buildingTypes = ["1", "2", "3"];

  for (let i = 1; i <= count; i++) {
    agents.push({
      id: i,
      group: getRandomInt(1, 6, randFunc),
      income: getRandomInt(1, 5, randFunc),
      age: getRandomInt(1940, 2020, randFunc),
      building_type: buildingTypes[getRandomInt(0, 2, randFunc)],
      build_age: getRandomInt(1, 9, randFunc),
      energy_std: String(getRandomInt(1, 6, randFunc)),
      subsidy: getRandomInt(0, 1, randFunc),
      info_pas: getRandomInt(0, 3, randFunc),
      state:
        randFunc() > 0.6 ? "ADOPTED" : randFunc() > 0.3 ? "UNAWARE" : "AWARE",
    });
  }
  return agents;
}

function generateSyntheticEdges(agents, randFunc) {
  const edges = [];
  agents.forEach((agent) => {
    const connections = getRandomInt(1, 3, randFunc);
    for (let i = 0; i < connections; i++) {
      const targetId = getRandomInt(1, agents.length, randFunc);
      if (targetId !== agent.id) {
        edges.push({
          source: agent.id,
          target: targetId,
          weight: (0.5 + randFunc() * 0.5).toFixed(3),
        });
      }
    }
  });
  return edges;
}

function generateSyntheticSteps(agents, numSteps = 10, randFunc) {
  const steps = [];
  let currentStates = agents.map((a) => a.state);

  for (let s = 0; s < numSteps; s++) {
    let adoptedCount = 0;
    let unawareCount = 0;
    let awareCount = 0;

    currentStates = currentStates.map((state) => {
      let newState = state;
      if (s > 0) {
        if (state === "UNAWARE" && randFunc() > 0.8) newState = "AWARE";
        if (state === "AWARE" && randFunc() > 0.7) newState = "ADOPTED";
      }

      if (newState === "ADOPTED") adoptedCount++;
      else if (newState === "AWARE") awareCount++;
      else unawareCount++;

      return newState;
    });

    steps.push({
      step: s,
      adopted_count: adoptedCount,
      total_agents: agents.length,
      adopted_rate: (adoptedCount / agents.length).toFixed(2),
      state_distribution: {
        ADOPTED: adoptedCount,
        UNAWARE: unawareCount,
        AWARE: awareCount,
      },
    });
  }
  return steps;
}

// ── Main Export ───────────────────────────────────────────────────────────────
export function getDemoData(municipality = "Stainz") {
  const center = MUNI_COORDS[municipality] || [46.88, 15.27];

  const seed = municipality
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const randFunc = seededRand(seed);

  const agents = generateSyntheticAgents(100, randFunc);
  const edges = generateSyntheticEdges(agents, randFunc);
  const steps = generateSyntheticSteps(agents, 15, randFunc);

  const positions = buildPositions(agents, center);
  const timeline = buildTimeline(agents, steps);

  return {
    municipality,
    agents,
    edges,
    steps,
    positions,
    timeline,
  };
}

const P_BASE = 0.05;

export function calcTransitionProbability(agentId, agentState, edges, timeline, currentStep) {
  if (agentState === "ADOPTED") return null; // уже финальный стейт

  const nextState = agentState === "UNAWARE" ? "AWARE" : "ADOPTED";
  const requiredNeighborState = agentState === "UNAWARE" ? "AWARE" : "ADOPTED";

  // Соседи агента
  const neighborIds = edges
    .filter(e => e.source === agentId || e.target === agentId)
    .map(e => e.source === agentId ? e.target : e.source);

  // Только соседи в нужном стейте
  const activeNeighbors = neighborIds.filter(nId => {
    const nTimeline = timeline[nId] || {};
    const nState = nTimeline[currentStep] ?? null;
    return nState === requiredNeighborState;
  });

  if (activeNeighbors.length === 0) return { prob: P_BASE, nextState };

  // P = 1 − ∏(1 − w · p_base)
  const edges_filtered = edges.filter(e =>
    (e.source === agentId || e.target === agentId) &&
    activeNeighbors.includes(e.source === agentId ? e.target : e.source)
  );

  const product = edges_filtered.reduce((acc, e) => {
    return acc * (1 - parseFloat(e.weight) * P_BASE);
  }, 1);

  return { prob: Math.round((1 - product) * 100), nextState };
}
