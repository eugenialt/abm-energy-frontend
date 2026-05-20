// ── mockData.js ──────────────────────────────────────────────────────────────
// Импортируй coords.js отдельно в своём проекте:
//   import { MUNI_COORDS } from './coords';
// Здесь экспортируем только то, что нужно Map.jsx

import { MUNI_COORDS } from "./coords";

export { MUNI_COORDS };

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
// Из step-level статистики вычисляет состояние каждого агента на каждом шаге.
// Возвращает: { [agentId]: { 0: 'ADOPTED', 1: 'AWARE', ... } }
export function buildTimeline(agents, steps) {
  const timeline = {};
  // Шаг 0 — начальное состояние агента
  agents.forEach((a) => {
    timeline[a.id] = { 0: a.state };
  });

  for (let t = 1; t < steps.length; t++) {
    const prev = steps[t - 1].state_distribution;
    const curr = steps[t].state_distribution;

    const dAdopted = (curr.ADOPTED || 0) - (prev.ADOPTED || 0);
    const dAware = (curr.AWARE || 0) - (prev.AWARE || 0);

    // Копируем предыдущий шаг
    agents.forEach((a) => {
      timeline[a.id][t] = timeline[a.id][t - 1];
    });

    // AWARE → ADOPTED
    const toAdopt = Math.max(0, dAdopted + Math.max(0, -dAware));
    if (toAdopt > 0) {
      agents
        .filter((a) => timeline[a.id][t] === "AWARE")
        .slice(0, toAdopt)
        .forEach((a) => {
          timeline[a.id][t] = "ADOPTED";
        });
    }

    // UNAWARE → AWARE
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

// ── Raw demo data (Stainz) ────────────────────────────────────────────────────
const RAW_AGENTS = [
  {
    id: 4,
    group: 1,
    income: 3,
    age: 1959,
    building_type: "1",
    build_age: 4,
    energy_std: "3",
    subsidy: 1,
    info_pas: 1,
    state: "ADOPTED",
  },
  {
    id: 16,
    group: 1,
    income: 2,
    age: 1972,
    building_type: "1",
    build_age: 1,
    energy_std: "6",
    subsidy: 1,
    info_pas: 1,
    state: "ADOPTED",
  },
  {
    id: 28,
    group: 6,
    income: 3,
    age: 1972,
    building_type: "1",
    build_age: 1,
    energy_std: "6",
    subsidy: 1,
    info_pas: 2,
    state: "UNAWARE",
  },
  {
    id: 183,
    group: 1,
    income: null,
    age: 1953,
    building_type: "1",
    build_age: 5,
    energy_std: "4",
    subsidy: 1,
    info_pas: 1,
    state: "ADOPTED",
  },
  {
    id: 235,
    group: 2,
    income: 3,
    age: 1968,
    building_type: "1",
    build_age: 7,
    energy_std: "4",
    subsidy: 1,
    info_pas: 2,
    state: "ADOPTED",
  },
  {
    id: 238,
    group: 2,
    income: 5,
    age: 1961,
    building_type: "1",
    build_age: 7,
    energy_std: "4",
    subsidy: 1,
    info_pas: 2,
    state: "ADOPTED",
  },
  {
    id: 262,
    group: 6,
    income: 3,
    age: 1981,
    building_type: "1",
    build_age: 9,
    energy_std: "2",
    subsidy: 1,
    info_pas: 2,
    state: "UNAWARE",
  },
  {
    id: 342,
    group: 6,
    income: 2,
    age: 1955,
    building_type: "1",
    build_age: 4,
    energy_std: "4",
    subsidy: null,
    info_pas: null,
    state: "UNAWARE",
  },
  {
    id: 401,
    group: 6,
    income: 1,
    age: 1957,
    building_type: "1",
    build_age: 6,
    energy_std: "6",
    subsidy: null,
    info_pas: null,
    state: "UNAWARE",
  },
  {
    id: 406,
    group: 5,
    income: 3,
    age: 1987,
    building_type: "1",
    build_age: 9,
    energy_std: "4",
    subsidy: 1,
    info_pas: 3,
    state: "AWARE",
  },
  {
    id: 411,
    group: 6,
    income: 2,
    age: 1985,
    building_type: "1",
    build_age: 6,
    energy_std: "6",
    subsidy: 0,
    info_pas: 1,
    state: "UNAWARE",
  },
  {
    id: 431,
    group: 1,
    income: 4,
    age: 1946,
    building_type: "1",
    build_age: 6,
    energy_std: "4",
    subsidy: 1,
    info_pas: 2,
    state: "ADOPTED",
  },
  {
    id: 700,
    group: 1,
    income: 2,
    age: 1951,
    building_type: "1",
    build_age: 1,
    energy_std: "6",
    subsidy: 1,
    info_pas: 2,
    state: "ADOPTED",
  },
  {
    id: 718,
    group: 1,
    income: null,
    age: 1963,
    building_type: "1",
    build_age: 7,
    energy_std: "3",
    subsidy: 1,
    info_pas: 3,
    state: "ADOPTED",
  },
  {
    id: 760,
    group: 2,
    income: 4,
    age: 1970,
    building_type: "1",
    build_age: 3,
    energy_std: "5",
    subsidy: 0,
    info_pas: 1,
    state: "ADOPTED",
  },
  {
    id: 942,
    group: 1,
    income: 3,
    age: 1957,
    building_type: "1",
    build_age: 4,
    energy_std: "5",
    subsidy: 1,
    info_pas: 1,
    state: "ADOPTED",
  },
  {
    id: 944,
    group: 6,
    income: 3,
    age: 1976,
    building_type: "1",
    build_age: 9,
    energy_std: "3",
    subsidy: null,
    info_pas: null,
    state: "UNAWARE",
  },
  {
    id: 1058,
    group: 2,
    income: 5,
    age: 1988,
    building_type: "1",
    build_age: 9,
    energy_std: "2",
    subsidy: 1,
    info_pas: 2,
    state: "ADOPTED",
  },
  {
    id: 1273,
    group: 4,
    income: null,
    age: null,
    building_type: "1",
    build_age: 1,
    energy_std: "4",
    subsidy: 0,
    info_pas: 3,
    state: "AWARE",
  },
  {
    id: 1343,
    group: 1,
    income: 3,
    age: 1966,
    building_type: "2",
    build_age: 7,
    energy_std: "6",
    subsidy: 0,
    info_pas: 0,
    state: "ADOPTED",
  },
];

const RAW_EDGES = [
  { source: 4, target: 16, weight: 0.905 },
  { source: 4, target: 28, weight: 0.756 },
  { source: 4, target: 235, weight: 0.912 },
  { source: 4, target: 238, weight: 0.922 },
  { source: 4, target: 942, weight: 0.997 },
  { source: 4, target: 431, weight: 0.905 },
  { source: 4, target: 700, weight: 0.913 },
  { source: 4, target: 718, weight: 0.882 },
  { source: 4, target: 183, weight: 0.879 },
  { source: 4, target: 760, weight: 0.908 },
  { source: 16, target: 700, weight: 0.969 },
  { source: 16, target: 235, weight: 0.919 },
  { source: 16, target: 238, weight: 0.908 },
  { source: 16, target: 760, weight: 0.922 },
  { source: 16, target: 942, weight: 0.902 },
  { source: 16, target: 431, weight: 0.886 },
  { source: 235, target: 238, weight: 0.989 },
  { source: 235, target: 760, weight: 0.922 },
  { source: 235, target: 718, weight: 0.955 },
  { source: 238, target: 760, weight: 0.911 },
  { source: 238, target: 718, weight: 0.96 },
  { source: 942, target: 431, weight: 0.908 },
  { source: 942, target: 235, weight: 0.909 },
  { source: 942, target: 700, weight: 0.916 },
  { source: 700, target: 238, weight: 0.91 },
  { source: 718, target: 700, weight: 0.869 },
  { source: 1058, target: 406, weight: 0.908 },
  { source: 1058, target: 235, weight: 0.895 },
  { source: 1058, target: 942, weight: 0.878 },
  { source: 262, target: 406, weight: 0.751 },
  { source: 28, target: 700, weight: 0.818 },
  { source: 411, target: 431, weight: 0.791 },
  { source: 401, target: 431, weight: 0.833 },
  { source: 342, target: 235, weight: 0.755 },
  { source: 1343, target: 235, weight: 0.922 },
  { source: 1343, target: 718, weight: 0.883 },
  { source: 1273, target: 16, weight: 0.85 },
  { source: 1273, target: 235, weight: 0.775 },
  { source: 406, target: 28, weight: 0.663 },
  { source: 944, target: 262, weight: 0.693 },
];

const RAW_STEPS = [
  {
    step: 0,
    adopted_count: 13,
    total_agents: 20,
    adopted_rate: 0.65,
    state_distribution: { ADOPTED: 13, UNAWARE: 6, AWARE: 1 },
  },
  {
    step: 1,
    adopted_count: 14,
    total_agents: 20,
    adopted_rate: 0.7,
    state_distribution: { ADOPTED: 14, UNAWARE: 6 },
  },
  {
    step: 2,
    adopted_count: 14,
    total_agents: 20,
    adopted_rate: 0.7,
    state_distribution: { ADOPTED: 14, UNAWARE: 6 },
  },
  {
    step: 3,
    adopted_count: 14,
    total_agents: 20,
    adopted_rate: 0.7,
    state_distribution: { ADOPTED: 14, UNAWARE: 6 },
  },
  {
    step: 4,
    adopted_count: 14,
    total_agents: 20,
    adopted_rate: 0.7,
    state_distribution: { ADOPTED: 14, UNAWARE: 6 },
  },
  {
    step: 5,
    adopted_count: 14,
    total_agents: 20,
    adopted_rate: 0.7,
    state_distribution: { ADOPTED: 14, UNAWARE: 5, AWARE: 1 },
  },
  {
    step: 6,
    adopted_count: 15,
    total_agents: 20,
    adopted_rate: 0.75,
    state_distribution: { ADOPTED: 15, UNAWARE: 5 },
  },
  {
    step: 7,
    adopted_count: 15,
    total_agents: 20,
    adopted_rate: 0.75,
    state_distribution: { ADOPTED: 15, UNAWARE: 5 },
  },
  {
    step: 8,
    adopted_count: 15,
    total_agents: 20,
    adopted_rate: 0.75,
    state_distribution: { ADOPTED: 15, UNAWARE: 3, AWARE: 2 },
  },
  {
    step: 9,
    adopted_count: 16,
    total_agents: 20,
    adopted_rate: 0.8,
    state_distribution: { ADOPTED: 16, UNAWARE: 3, AWARE: 1 },
  },
];

// ── Главный экспорт ───────────────────────────────────────────────────────────
// Map.jsx вызывает getDemoData() и получает всё необходимое
export function getDemoData(municipality = "Stainz") {
  const center = MUNI_COORDS[municipality] || [46.88, 15.27];
  const positions = buildPositions(RAW_AGENTS, center);
  const timeline = buildTimeline(RAW_AGENTS, RAW_STEPS);

  return {
    municipality,
    agents: RAW_AGENTS,
    edges: RAW_EDGES,
    steps: RAW_STEPS, // статистика по шагам (adopted_rate, state_distribution)
    positions, // { [agentId]: [lat, lng] }
    timeline, // { [agentId]: { [stepIdx]: 'ADOPTED'|'AWARE'|'UNAWARE' } }
  };
}
