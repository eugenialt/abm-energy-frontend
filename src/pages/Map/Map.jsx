import React, { useState, useEffect } from "react";
import styles from "./Map.module.css";
import "leaflet/dist/leaflet.css";
import {
  getDemoData,
  STATE_COLORS,
  GROUP_LABEL,
  calcTransitionProbability,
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
      : "Graz",
  );
  const [numSteps, setNumSteps] = useState(10);
  const [apiData, setApiData] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setisPlaying] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [isPanelOpen, setIsPanelOpen] = useState(() => {

    if (typeof window !== "undefined") {
      return window.innerWidth > 768;
    }
    return false;
  });

  const runSimulation = () => {
    const data = getDemoData(city);
    setApiData(data);
    setCurrentStep(0);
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

  return (
    <div className={styles.mapPage}>
      <header className={styles.header}> {city}</header>
      <button
        className={styles.panelToggle}
        onClick={() => setIsPanelOpen(!isPanelOpen)}
      >
        {isPanelOpen ? "✕ Close" : "⚙ Open Menu "}
      </button>

      {isPanelOpen && (
        <aside className={styles.aside}>
          <div className={styles.panel}>
            <div className={styles.plabel}>Simulation Config</div>

            <div className={styles.field}></div>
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
            <label className={styles.stepsLabel}>Steps: {numSteps}</label>
            <input
              className={styles.rangeSlider}
              type="range"
              min={1}
              max={30}
              value={numSteps}
              onChange={(e) => setNumSteps(Number(e.target.value))}
            />
            <button className={styles.btn} onClick={runSimulation}>
              {" "}
              ▶ Run Simulation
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
            <button
              className={styles.playBtn}
              onClick={() => setisPlaying(!isPlaying)}
            >
              {isPlaying ? "Pause" : "Play"}
            </button>
            <button
              className={styles.themeBtn}
              onClick={() => setIsDark(!isDark)}
            >
              {isDark ? "☀ Light" : "☾ Dark"}
            </button>
          </div>
        </aside>
      )}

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
                  pathOptions={{
                    color: "rgba(216, 151, 60, 0.5)",
                    weight: 1,
                  }}
                />
              );
            })}
          {apiData &&
            apiData.agents.map((agent) => {
              const pos = apiData.positions[agent.id];
              // Берем статус из таймлайна для текущего шага. Если его там нет, берем базовый статус агента.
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
                  {/* English Agent Tooltip */}
                  <Tooltip
                    direction="top"
                    offset={[0, -10]}
                    opacity={1}
                    className={styles.agentTooltip}
                  >
                    <div className={styles.tooltipHeader}>
                      <span className={styles.tooltipId}>
                        Agent #{agent.id}
                      </span>
                      <span
                        className={styles.tooltipState}
                        style={{ color: markerColor }}
                      >
                        {currentState}
                      </span>
                    </div>
                    <div className={styles.tooltipBody}>
                      <div className={styles.tRow}>
                        <span>Group:</span>
                        <span className={styles.tValue}>
                          {GROUP_LABEL[agent.group] || "Unknown"}
                        </span>
                      </div>
                      <div className={styles.tRow}>
                        <span>Income (1-5):</span>
                        <span className={styles.tValue}>
                          {agent.income ? agent.income : "N/A"}
                        </span>
                      </div>
                      <div className={styles.tRow}>
                        <span>Building Year:</span>
                        <span className={styles.tValue}>
                          {agent.age || "N/A"}
                        </span>
                      </div>
                      <div className={styles.tRow}>
                        <span>Energy Standard:</span>
                        <span className={styles.tValue}>
                          {agent.energy_std || "N/A"}
                        </span>
                      </div>
                    </div>
                  </Tooltip>
                </CircleMarker>
              );
            })}
        </MapContainer>
        {selectedAgent && (
          <div
            className={styles.modalOverlay}
            onClick={() => setSelectedAgent(null)}
          >
            <div
              className={styles.modalCard}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className={styles.modalClose}
                onClick={() => setSelectedAgent(null)}
              >
                ✕
              </button>
              <div className={styles.modalTitle}>SELECTED AGENT</div>
              <div className={styles.modalBody}>
                <div className={styles.modalName}>
                  Agent #{selectedAgent.id} —
                  <span
                    style={{ color: STATE_COLORS[selectedAgent.currentState] }}
                  >
                    {" "}
                    {selectedAgent.currentState}
                  </span>
                </div>
                <div className={styles.modalRow}>
                  <span>Group:</span>
                  <b>
                    {selectedAgent.group} · {GROUP_LABEL[selectedAgent.group]}
                  </b>
                </div>
                <div className={styles.modalRow}>
                  <span>Age:</span>
                  <b>{selectedAgent.age}</b>
                  <span style={{ marginLeft: 16 }}>Income:</span>
                  <b>{selectedAgent.income}</b>
                </div>
                <div className={styles.modalRow}>
                  <span>Build age cat:</span>
                  <b>{selectedAgent.build_age}</b>
                  <span style={{ marginLeft: 16 }}>Energy std:</span>
                  <b>{selectedAgent.energy_std}</b>
                </div>
                <div className={styles.modalRow}>
                  <span>Subsidy:</span>
                  <b>{selectedAgent.subsidy ? "Yes" : "No"}</b>
                </div>
                <div className={styles.modalRow}>
                  <span>Network:</span>
                  <b>
                    {
                      apiData.edges.filter(
                        (e) =>
                          e.source === selectedAgent.id ||
                          e.target === selectedAgent.id,
                      ).length
                    }{" "}
                    known renovators
                  </b>
                </div>
                {(() => {
                  const transition = calcTransitionProbability(
                    selectedAgent.id,
                    selectedAgent.currentState,
                    apiData.edges,
                    apiData.timeline,
                    currentStep,
                  );
                  return transition ? (
                    <div className={styles.modalRow}>
                      <span>
                        Transition to{" "}
                        <b
                          style={{ color: STATE_COLORS[transition.nextState] }}
                        >
                          {transition.nextState}
                        </b>
                        :
                      </span>
                      <b>{transition.prob}%</b>
                    </div>
                  ) : (
                    <div className={styles.modalRow}>
                      <span>Status:</span>
                      <b style={{ color: STATE_COLORS["ADOPTED"] }}>
                        Final state
                      </b>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}
      </main>

      <div className={styles.rightPanel}>
        <div className={styles.panel}>
          <div className={styles.plabel}>Statistics</div>

          {apiData ? (
            <>
              <div className={styles.statRow}>
                <span className={styles.statLabel}>Total agents</span>
                <span className={styles.statValue}>
                  {apiData.agents.length}
                </span>
              </div>
              <div className={styles.statRow}>
                <span className={styles.statLabel}>Connections</span>
                <span className={styles.statValue}>{apiData.edges.length}</span>
              </div>

              {["ADOPTED", "AWARE", "UNAWARE"].map((state) => (
                <div key={state} className={styles.statRow}>
                  <span
                    className={styles.statDot}
                    style={{ background: STATE_COLORS[state] }}
                  />
                  <span className={styles.statLabel}>{state}</span>
                </div>
              ))}
            </>
          ) : (
            <div className={styles.ainfo}>
              No data yet.
              <br />
              Press <b>Run Simulation</b>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Map;
