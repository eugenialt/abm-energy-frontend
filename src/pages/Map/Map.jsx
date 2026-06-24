import React, { useState, useEffect } from "react";
import styles from "./Map.module.css";
import "leaflet/dist/leaflet.css";
import {
  fetchDemoData,
  STATE_COLORS,
  GROUP_LABEL,
  getAgentDetails,
  STATE_TRANSLATION,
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

const INCOME_MAPPING = {
  1: "< 1.500 Euro",
  2: "1.500 bis unter 3.000 Euro",
  3: "3.000 bis unter 4.500 Euro",
  4: "4.500 bis unter 6.000 Euro",
  5: "6.000 bis unter 7.500 Euro",
  6: "7.500 bis unter 9.000 Euro",
  7: "über 9.000 Euro"
};

const ENERGY_STD_MAPPING = {
  0: "Keinen konkreten Energiestandard",
  1: "Passivhaus (A++)",
  2: "Niedrigstenergiehaus (A+,A)",
  3: "Niedrigenergiehaus (B)",
  4: "Energiestandard nach Bauvorschrift (C)",
  5: "Weiß nicht"
};

const BUILD_AGE_MAPPING = {
  1: "Heizungssystem - Fern- oder Nahwärme",
  2: "Heizungssystem - Ölheizung",
  3: "Heizungssystem - Gasheizung",
  4: "Heizungssystem - Biomasseheizung (Stückholz, Hackschnitzel, Pellets)",
  5: "Heizungssystem - Einzelfeuerstätte (Kaminofen, Kachelofen, Herd)",
  6: "Heizungssystem - Stromdirektheizung (z.B. Infrarot)",
  7: "Heizungssystem - Wärmepumpe",
  8: "Heizungssystem - Solaranlage / Solarthermie",
  9: "Heizungssystem - Anderes",
  10: "Heizungssystem - Weiß nicht"
};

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
  const [activeInfo, setActiveInfo] = useState(null);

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
                      {STATE_TRANSLATION[currentState] || currentState}                      </span>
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
          {/* Базовая информация с первого скриншота */}
          <div className={styles.basicInfoGrid}>
            <div className={styles.bRow}>
              <span>Group:</span> 
              <b>{selectedAgent.group} · {GROUP_LABEL[selectedAgent.group]}</b>
            </div>
            
            <div className={styles.bRowDouble}>
              <div className={styles.bCol}><span>Year Built:</span> <b>{selectedAgent.age}</b></div>
              
              {/* Income Bracket (Кликабельный) */}
              <div className={styles.bCol} style={{ display: 'flex', flexDirection: 'column' }}>
                <div 
                  onClick={() => setActiveInfo(activeInfo === 'income' ? null : 'income')} 
                  style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                >
                  <span style={{ borderBottom: "1px dashed var(--text-muted)" }}>Income Bracket:</span> 
                  <b>{selectedAgent.income}</b>
                </div>
                {activeInfo === 'income' && (
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "4px" }}>
                    {INCOME_MAPPING[selectedAgent.income] || "Нет данных"}
                  </span>
                )}
              </div>
            </div>

            <div className={styles.bRowDouble}>
              {/* Building Age Category (Кликабельный) */}
              <div className={styles.bCol} style={{ display: 'flex', flexDirection: 'column' }}>
                <div 
                  onClick={() => setActiveInfo(activeInfo === 'build_age' ? null : 'build_age')} 
                  style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                >
                  <span style={{ borderBottom: "1px dashed var(--text-muted)" }}>Building Age Category:</span> 
                  <b>{selectedAgent.build_age}</b>
                </div>
                {activeInfo === 'build_age' && (
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "4px" }}>
                    {BUILD_AGE_MAPPING[selectedAgent.build_age] || "Нет данных"}
                  </span>
                )}
              </div>

              {/* Energy std (Кликабельный) */}
              <div className={styles.bCol} style={{ display: 'flex', flexDirection: 'column' }}>
                <div 
                  onClick={() => setActiveInfo(activeInfo === 'energy_std' ? null : 'energy_std')} 
                  style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                >
                  <span style={{ borderBottom: "1px dashed var(--text-muted)" }}>Energy std.:</span> 
                  <b>{selectedAgent.energy_std}</b>
                </div>
                {activeInfo === 'energy_std' && (
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "4px" }}>
                    {ENERGY_STD_MAPPING[selectedAgent.energy_std] || "Нет данных"}
                  </span>
                )}
              </div>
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
                {/* Subsidy/Support */}
<div style={{ display: "flex", flexDirection: "column" }}>
  <div 
    className={styles.cyberRow} 
    onClick={() => setActiveInfo(activeInfo === 'subsidy' ? null : 'subsidy')}
    style={{ cursor: "pointer" }}
  >
    <span className={styles.cyberRowLabel} style={{ borderBottom: "1px dashed var(--text-muted)" }}>
      Subsidy/Support
    </span>
    <span className={styles.cyberRowValueWhite}>✓ {agentDetails.decisionModel.subsidy}</span>
  </div>
  {activeInfo === 'subsidy' && (
    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", paddingBottom: "10px", lineHeight: "1.4" }}>
      Availability of subsidies or financial support. E.g., government funding for solar panels significantly increases the probability of transition.
    </div>
  )}
</div>

{/* Trigger Event */}
<div style={{ display: "flex", flexDirection: "column" }}>
  <div 
    className={styles.cyberRow} 
    onClick={() => setActiveInfo(activeInfo === 'trigger' ? null : 'trigger')}
    style={{ cursor: "pointer" }}
  >
    <span className={styles.cyberRowLabel} style={{ borderBottom: "1px dashed var(--text-muted)" }}>
      Trigger Event
    </span>
    <span className={styles.cyberRowValueWhite}>✓ {agentDetails.decisionModel.triggerEvent}</span>
  </div>
  {activeInfo === 'trigger' && (
    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", paddingBottom: "10px", lineHeight: "1.4" }}>
      A specific event that prompts immediate consideration of a transition, such as a broken boiler or a sudden spike in heating prices.
    </div>
  )}
</div>

{/* Social Influence */}
<div style={{ display: "flex", flexDirection: "column" }}>
  <div 
    className={styles.cyberRow} 
    onClick={() => setActiveInfo(activeInfo === 'social' ? null : 'social')}
    style={{ cursor: "pointer" }}
  >
    <span className={styles.cyberRowLabel} style={{ borderBottom: "1px dashed var(--text-muted)" }}>
      Social Influence
    </span>
    <span className={styles.cyberRowValueWhite}>{agentDetails.decisionModel.socialInfluence}</span>
  </div>
  {activeInfo === 'social' && (
    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", paddingBottom: "10px", lineHeight: "1.4" }}>
      The degree to which the agent is susceptible to the opinions and behaviors of their social circle.
    </div>
  )}
</div>

{/* Info Sources */}
<div style={{ display: "flex", flexDirection: "column" }}>
  <div 
    className={styles.cyberRow} 
    onClick={() => setActiveInfo(activeInfo === 'info' ? null : 'info')}
    style={{ cursor: "pointer" }}
  >
    <span className={styles.cyberRowLabel} style={{ borderBottom: "1px dashed var(--text-muted)" }}>
      Info Sources
    </span>
    <span className={styles.cyberRowValueWhite}>{agentDetails.decisionModel.infoSources}</span>
  </div>
  {activeInfo === 'info' && (
    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", paddingBottom: "10px", lineHeight: "1.4" }}>
      How actively the agent seeks and consumes information about renewable energy (e.g., news, brochures).
    </div>
  )}
</div>

{/* Known Renovators */}
<div style={{ display: "flex", flexDirection: "column" }}>
  <div 
    className={styles.cyberRow} 
    onClick={() => setActiveInfo(activeInfo === 'network' ? null : 'network')}
    style={{ cursor: "pointer" }}
  >
    <span className={styles.cyberRowLabel} style={{ borderBottom: "1px dashed var(--text-muted)" }}>
      Known Renovators
    </span>
    <span className={styles.cyberRowValueWhite}>{agentDetails.decisionModel.knownRenovators}</span>
  </div>
  {activeInfo === 'network' && (
    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", paddingBottom: "10px", lineHeight: "1.4" }}>
      The network effect or 'pressure' exerted by acquaintances who have already adopted green energy.
    </div>
  )}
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