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

export const STATE_TRANSLATION = {
  ADOPTED: "Maßnahme umgesetzt",
  AWARE: "aufmerksam / informiert",
  UNAWARE: "noch nicht beeinflusst",
};

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildPositions(agents, center) {
  const rand = seededRand(agents.length * 7919);
  // Радиус увеличен, чтобы агентам было просторнее
  const radius = Math.max(0.01, Math.min(0.04, 0.002 * Math.sqrt(agents.length)));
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
      state: randFunc() > 0.8 ? "ADOPTED" : randFunc() > 0.4 ? "AWARE" : "UNAWARE",
    });
  }
  return agents;
}

function mapSurveyToAgents(surveyData, randFunc) {
  return surveyData.map((data, index) => ({
    id: data.id || index + 1,
    group: data.group || getRandomInt(1, 6, randFunc),
    income: data.income || getRandomInt(1, 5, randFunc),
    age: data.age || getRandomInt(1940, 2020, randFunc),
    building_type: data.building_type || "1",
    build_age: data.build_age || getRandomInt(1, 9, randFunc),
    energy_std: String(data.energy_std || getRandomInt(1, 6, randFunc)),
    subsidy: data.subsidy !== undefined ? data.subsidy : getRandomInt(0, 1, randFunc),
    info_pas: data.info_pas !== undefined ? data.info_pas : getRandomInt(0, 3, randFunc),
    // ПРИНУДИТЕЛЬНО задаем начальные статусы, чтобы симуляции было куда развиваться
    state: randFunc() > 0.9 ? "ADOPTED" : randFunc() > 0.5 ? "AWARE" : "UNAWARE",
  }));
}

function generateSyntheticEdges(agents, randFunc) {
  const edges = [];
  if (!agents || agents.length === 0) return edges;

  agents.forEach((agent) => {
    const connections = getRandomInt(1, 3, randFunc);
    for (let i = 0; i < connections; i++) {
      const randomIndex = getRandomInt(0, agents.length - 1, randFunc);
      const targetId = agents[randomIndex]?.id;
      
      if (targetId !== undefined && targetId !== agent.id) {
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

function generateSimulationTimelineAndSteps(agents, numSteps, randFunc) {
  const steps = [];
  const timeline = {};
  
  let currentStates = agents.map(a => ({ id: a.id, state: a.state }));
  
  currentStates.forEach(a => {
    timeline[a.id] = { 0: a.state };
  });

  steps.push(createStepRecord(0, currentStates));

  // Вероятность перехода фиксированная, чтобы изменения шли до самого конца
  for (let s = 1; s <= numSteps; s++) {
    currentStates = currentStates.map(agentObj => {
      let newState = agentObj.state;

      // 15% шанс перейти в AWARE, 10% шанс перейти в ADOPTED на каждом шаге
      if (newState === "UNAWARE" && randFunc() < 0.15) {
         newState = "AWARE";
      } else if (newState === "AWARE" && randFunc() < 0.10) {
         newState = "ADOPTED";
      }

      timeline[agentObj.id][s] = newState;
      return { id: agentObj.id, state: newState };
    });

    steps.push(createStepRecord(s, currentStates));
  }

  return { steps, timeline };
}

function createStepRecord(stepNum, states) {
  let adoptedCount = 0, awareCount = 0, unawareCount = 0;
  states.forEach(a => {
    if (a.state === "ADOPTED") adoptedCount++;
    else if (a.state === "AWARE") awareCount++;
    else unawareCount++;
  });
  return {
    step: stepNum,
    adopted_count: adoptedCount,
    total_agents: states.length,
    adopted_rate: (adoptedCount / states.length).toFixed(2),
    state_distribution: { ADOPTED: adoptedCount, UNAWARE: unawareCount, AWARE: awareCount },
  };
}

export async function fetchDemoData(municipality = "Stainz", numSteps = 15) {
  const center = MUNI_COORDS[municipality] || [46.88, 15.27];
  const seed = municipality.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const randFunc = seededRand(seed);

  let rawSurveyData = [];
  
  try {
    // ⚡️ ВОТ ТУТ ГЛАВНОЕ ИЗМЕНЕНИЕ: обращаемся к локальному файлу в папке public/data
    const response = await fetch("/data/survey.json");
    
    if (response.ok) {
      rawSurveyData = await response.json();
    } else {
      console.warn("Локальный файл survey.json не найден. Проверь папку public/data!");
    }
  } catch (error) {
    console.error("Ошибка при загрузке локального файла:", error);
  }

  // Защита от кривого формата данных (если вдруг в файле не массив)
  if (!Array.isArray(rawSurveyData)) {
    rawSurveyData = rawSurveyData?.data || [];
  }

  // Ограничиваем количество агентов для красивой отрисовки
  const MAX_AGENTS = 300; 
  let surveySubset = rawSurveyData.slice(0, MAX_AGENTS);

  // Формируем агентов
  const agents = surveySubset.length > 0 
    ? mapSurveyToAgents(surveySubset, randFunc) 
    : generateSyntheticAgents(Math.min(100, MAX_AGENTS), randFunc);

  const edges = generateSyntheticEdges(agents, randFunc);
  const { steps, timeline } = generateSimulationTimelineAndSteps(agents, numSteps, randFunc);
  const positions = buildPositions(agents, center);

  return { municipality, agents, edges, steps, positions, timeline };
}

export function getAgentDetails(agent, edges, timeline, currentStep) {
  const randFunc = seededRand(agent.id * 100 + currentStep);
  
  const decisionScore = (30 + randFunc() * 60).toFixed(1);
  const decisionModel = {
    score: decisionScore,
    subsidy: agent.subsidy ? "Yes" : "No",
    triggerEvent: randFunc() > 0.5 ? "Yes" : "No",
    socialInfluence: (randFunc() * 0.8).toFixed(3),
    infoSources: (randFunc() * 0.5).toFixed(3),
    knownRenovators: (randFunc() * 0.6).toFixed(3)
  };

  const history = [];
  for (let i = 1; i <= currentStep; i++) {
    const stateAtStep = timeline[agent.id][i] || agent.state;
    const baseProb = (40 + randFunc() * 20).toFixed(1);
    
    const neighborInfluences = edges
      .filter(e => e.source === agent.id || e.target === agent.id)
      .slice(0, Math.floor(randFunc() * 3) + 1)
      .map(e => {
        const nId = e.source === agent.id ? e.target : e.source;
        return {
          id: nId,
          weight: parseFloat(e.weight).toFixed(2),
          boost: (randFunc() * 15 + 5).toFixed(1)
        };
      });

    history.push({
      step: i,
      state: stateAtStep,
      prob: baseProb,
      changed: timeline[agent.id][i] !== timeline[agent.id][i - 1],
      influences: neighborInfluences
    });
  }

  return { decisionModel, history: history.reverse() };
}