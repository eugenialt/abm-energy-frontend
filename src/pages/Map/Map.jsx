import React, { useState, useEffect } from "react";
import styles from "./Map.module.css";
import "leaflet/dist/leaflet.css";
import {
  fetchDemoData,
  STATE_COLORS,
  GROUP_LABEL,
  getAgentDetails,
} from "../../mockData";
import citiesData from "../../austria_cities.json";
import {
  CircleMarker,
  Tooltip,
  Polyline,
  useMap,
  MapContainer,
  TileLayer,
} from "react-leaflet";

export const MUNI_COORDS = citiesData;

const MapRecenter = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center.length === 2) {
      map.flyTo([center[0], center[1]], 14, { animate: true, duration: 1.5 });
    }
  }, [center, map]);
  return null;
};

const Map = () => {
  const [city, changecity] = useState(
    MUNI_COORDS && Object.keys(MUNI_COORDS).length > 0
      ? Object.keys(MUNI_COORDS).sort()[0]
      : "Graz"
  );
  
  const [simulationSteps, setSimulationSteps] = useState(14);
  const [isLoading, setIsLoading] = useState(false);
  const [apiData, setApiData] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setisPlaying] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [isPanelOpen, setIsPanelOpen] = useState(() => {
    if (typeof window !== "undefined") return window.innerWidth > 768;
    return false;
  });

  const runSimulation = async () => {
    setIsLoading(true);
    try {
      const data = await fetchDemoData(city, simulationSteps);
      setApiData(data);
      setCurrentStep(0);
      if (window.innerWidth <= 768) {
        setIsPanelOpen(false);
      }
    } catch (error) {
      console.error("Failed to load simulation", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let interval;
    if (isPlaying && apiData) {
      interval = setInterval(() => {
        setCurrentStep((prevStep) => {
          if (prevStep >= apiData.steps.length - 1) {
            setisPlaying(false);
            return prevStep;
          }
          return prevStep + 1;
        });
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, apiData]);

  // Генерируем детальную информацию
  const agentDetails = selectedAgent && apiData
    ? getAgentDetails(selectedAgent, apiData.edges, apiData.timeline, currentStep)
    : null;

  // Подсчет связей и вероятности для выбранного агента (как на 1-м скриншоте)
  let networkCount = 0;
  let transitionNext = "NONE";
  let transitionProb = "0.0";
  
  if (selectedAgent && apiData) {
    networkCount = apiData.edges.filter(
      e => e.source === selectedAgent.id || e.target === selectedAgent.id
    ).length;
    
    transitionNext = selectedAgent.currentState === "UNAWARE" 
      ? "AWARE" 
      : selectedAgent.currentState === "AWARE" 
        ? "ADOPTED" 
        : "FINAL";
        
    if (agentDetails && agentDetails.history.length > 0) {
      transitionProb = agentDetails.history[0].prob;
    }
  }

  return (
    <div className={styles.mapPage}>
      <header className={styles.header}> {city}</header>
      <button
        className={styles.panelToggle}
        onClick={() => setIsPanelOpen(!isPanelOpen)}
      >
        {isPanelOpen ? "✕ Close" : "⚙ Open Menu"}
      </button>

      {/* ЛЕВАЯ ПАНЕЛЬ КОНФИГУРАЦИИ */}
      {isPanelOpen && (
        <aside className={styles.aside}>
          <div className={styles.panel}>
            <div className={styles.plabel}>Simulation Config</div>
            
            <select
              className={styles.citySelect}
              value={city}
              onChange={(e) => changecity(e.target.value)}
            >
              {Object.keys(MUNI_COORDS)
                .sort()
                .map((cityI) => (
                  <option key={cityI} value={cityI}>
                    {cityI}
                  </option>
                ))}
            </select>

            <div style={{ marginBottom: '16px' }}>
              <label className={styles.stepsLabel}>
                Total Steps: <span>{simulationSteps}</span>
              </label>
              <input
                className={styles.rangeSlider}
                type="range"
                min={5}
                max={50}
                value={simulationSteps}
                onChange={(e) => setSimulationSteps(Number(e.target.value))}
              />
            </div>
            
            <button className={styles.btn} onClick={runSimulation} disabled={isLoading}>
              {isLoading ? "⏳ Loading Data..." : "▶ Run Simulation"}
            </button>
          </div>

          {apiData && (
            <div className={styles.stepHdr}>
              <div className={styles.stepLbl}>
                Step {currentStep} / {apiData.steps.length - 1}
              </div>
              <input
                className={styles.rangeSlider}
                type="range"
                min={0}
                max={apiData.steps.length - 1}
                value={currentStep}
                onChange={(e) => setCurrentStep(Number(e.target.value))}
              />
            </div>
          )}
          <div style={{ display: "flex", gap: 6 }}>
            <button className={styles.playBtn} onClick={() => setisPlaying(!isPlaying)}>
              {isPlaying ? "Pause" : "Play"}
            </button>
            <button className={styles.themeBtn} onClick={() => setIsDark(!isDark)}>
              {isDark ? "☀ Light" : "☾ Dark"}
            </button>
          </div>
        </aside>
      )}

      {/* КАРТА */}
      <main className={isDark ? styles.mapWrapper : styles.mapWrapperLight}>
        <MapContainer
          center={MUNI_COORDS[city] || [47.07, 15.44]}
          zoom={14}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            url={
              isDark
                ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            }
          />
          <MapRecenter center={MUNI_COORDS[city]} />
          {apiData &&
            apiData.edges.map((edge, index) => {
              const a = apiData.positions[edge.source];
              const b = apiData.positions[edge.target];
              if (!a || !b) return null;
              return (
                <Polyline
                  key={index}
                  positions={[a, b]}
                  pathOptions={{ color: "rgba(216, 151, 60, 0.5)", weight: 1 }}
                />
              );
            })}
          {apiData &&
            apiData.agents.map((agent) => {
              const pos = apiData.positions[agent.id];
              const agentTimeline = apiData.timeline[agent.id] || {};
              const currentState = agentTimeline[currentStep] ?? agent.state;
              const markerColor = STATE_COLORS[currentState] || "#999999";
              if (!pos) return null;
              
              return (
                <CircleMarker
                  key={agent.id}
                  center={pos}
                  radius={6}
                  pathOptions={{
                    fillColor: markerColor,
                    color: "rgba(255, 255, 255, 0.5)",
                    weight: 1.5,
                    fillOpacity: 0.92,
                  }}
                  eventHandlers={{
                    click: () => setSelectedAgent({ ...agent, currentState }),
                  }}
                >
                  <Tooltip
                    direction="top"
                    offset={[0, -10]}
                    opacity={1}
                    className={styles.agentTooltip}
                  >
                    <div className={styles.tooltipHeader}>
                      <span className={styles.tooltipId}>Agent #{agent.id}</span>
                      <span className={styles.tooltipState} style={{ color: markerColor }}>
                        {currentState}
                      </span>
                    </div>
                    <div className={styles.tooltipBody}>
                      <div className={styles.tRow}>
                        <span>Group:</span>
                        <span className={styles.tValue}>{GROUP_LABEL[agent.group] || "Unknown"}</span>
                      </div>
                      <div className={styles.tRow}>
                        <span>Income (1-5):</span>
                        <span className={styles.tValue}>{agent.income ? agent.income : "N/A"}</span>
                      </div>
                      <div className={styles.tRow}>
                        <span>Building Year:</span>
                        <span className={styles.tValue}>{agent.age || "N/A"}</span>
                      </div>
                      <div className={styles.tRow}>
                        <span>Energy Standard:</span>
                        <span className={styles.tValue}>{agent.energy_std || "N/A"}</span>
                      </div>
                    </div>
                  </Tooltip>
                </CircleMarker>
              );
            })}
        </MapContainer>
      </main>

      {/* ПАНЕЛЬ СТАТИСТИКИ (Скрывается при открытии боковой панели агента) */}
      {isPanelOpen && !selectedAgent && (
        <div className={styles.rightPanel}>
          <div className={styles.panel}>
            <div className={styles.plabel}>Statistics</div>
            {apiData ? (
              <>
                <div className={styles.statRow}>
                  <span className={styles.statLabel}>Total agents</span>
                  <span className={styles.statValue}>{apiData.agents.length}</span>
                </div>
                {["ADOPTED", "AWARE", "UNAWARE"].map((state) => (
                  <div key={state} className={styles.statRow}>
                    <span className={styles.statDot} style={{ background: STATE_COLORS[state] }} />
                    <span className={styles.statLabel}>{state}</span>
                  </div>
                ))}
              </>
            ) : (
              <div className={styles.ainfo}>
                No data yet.<br />Press <b>Run Simulation</b>.
              </div>
            )}
          </div>
        </div>
      )}

      {/* БОКОВАЯ ПАНЕЛЬ АГЕНТА (Справа) */}
      {selectedAgent && agentDetails && (
        <aside className={styles.agentSidePanel}>
          <button className={styles.sidePanelClose} onClick={() => setSelectedAgent(null)}>✕</button>
          
          <div className={styles.sidePanelTitle}>SELECTED AGENT</div>
          
          <div className={styles.sidePanelName}>
            Agent #{selectedAgent.id} — <span style={{ color: STATE_COLORS[selectedAgent.currentState] }}>{selectedAgent.currentState}</span>
          </div>

          {/* Базовая информация с первого скриншота */}
          <div className={styles.basicInfoGrid}>
            <div className={styles.bRow}>
              <span>Group:</span> 
              <b>{selectedAgent.group} · {GROUP_LABEL[selectedAgent.group]}</b>
            </div>
            <div className={styles.bRowDouble}>
              <div className={styles.bCol}><span>Age:</span> <b>{selectedAgent.age}</b></div>
              <div className={styles.bCol}><span>Income:</span> <b>{selectedAgent.income}</b></div>
            </div>
            <div className={styles.bRowDouble}>
              <div className={styles.bCol}><span>Build age cat:</span> <b>{selectedAgent.build_age}</b></div>
              <div className={styles.bCol}><span>Energy std:</span> <b>{selectedAgent.energy_std}</b></div>
            </div>
            <div className={styles.bRow}>
              <span>Subsidy:</span> 
              <b>{selectedAgent.subsidy ? "Yes" : "No"}</b>
            </div>
            <div className={styles.bRow}>
              <span>Network:</span> 
              <b>{networkCount} known renovators</b>
            </div>
            {transitionNext !== "FINAL" && (
              <div className={styles.bRow}>
                <span>Transition to <b style={{ color: STATE_COLORS[transitionNext] }}>{transitionNext}</b>:</span> 
                <b>{transitionProb}%</b>
              </div>
            )}
          </div>

          <div className={styles.panelsDivider} />

          {/* Кибер-панели вертикально */}
          <div className={styles.panelsContainerVertical}>
            <div className={styles.cyberPanel}>
              <div className={styles.cyberPanelTitle}>DECISION MODEL</div>
              <div className={styles.cyberPanelContent}>
                <div className={styles.decisionScoreBlock}>
                  <span className={styles.decisionLabel}>DECISION SCORE</span>
                  <div className={styles.decisionValue}>{agentDetails.decisionModel.score}%</div>
                </div>
                <div className={styles.divider}></div>
                <div className={styles.cyberRow}>
                  <span className={styles.cyberRowLabel}>Subsidy/Support</span>
                  <span className={styles.cyberRowValueWhite}>✓ {agentDetails.decisionModel.subsidy}</span>
                </div>
                <div className={styles.cyberRow}>
                  <span className={styles.cyberRowLabel}>Trigger Event</span>
                  <span className={styles.cyberRowValueWhite}>✓ {agentDetails.decisionModel.triggerEvent}</span>
                </div>
                <div className={styles.cyberRow}>
                  <span className={styles.cyberRowLabel}>Social Influence</span>
                  <span className={styles.cyberRowValueWhite}>{agentDetails.decisionModel.socialInfluence}</span>
                </div>
                <div className={styles.cyberRow}>
                  <span className={styles.cyberRowLabel}>Info Sources</span>
                  <span className={styles.cyberRowValueWhite}>{agentDetails.decisionModel.infoSources}</span>
                </div>
                <div className={styles.cyberRow}>
                  <span className={styles.cyberRowLabel}>Known Renovators</span>
                  <span className={styles.cyberRowValueWhite}>{agentDetails.decisionModel.knownRenovators}</span>
                </div>
              </div>
            </div>

            <div className={styles.cyberPanel}>
              <div className={styles.cyberPanelTitle}>STEP-BY-STEP HISTORY</div>
              <div className={styles.historyScrollBox}>
                {agentDetails.history.length === 0 && (
                  <div className={styles.historyEmpty}>No history yet...</div>
                )}
                {agentDetails.history.map((h, idx) => (
                  <div key={idx} className={styles.historyItem}>
                    <div className={styles.historyHeader}>
                      <span className={styles.historyStep}>step {h.step}</span>
                      <span className={styles.historyState} style={{ color: STATE_COLORS[h.state] }}>
                        ▸ {h.state}
                      </span>
                    </div>
                    <div className={styles.historyProb}>
                      prob {h.prob}% — {h.changed ? "state changed" : "not enough to change"}
                    </div>
                    {h.influences.map((inf, iIdx) => (
                      <div key={iIdx} className={styles.historyInfluence}>
                        #{inf.id} w={inf.weight} +{inf.boost}%
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

        </aside>
      )}
    </div>
  );
};

export default Map;