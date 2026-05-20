import React, { useState, useEffect } from "react";
import styles from "./Map.module.css";
import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { MUNI_COORDS, getDemoData, STATE_COLORS } from "../../mockData";
import { CircleMarker, Tooltip, Polyline } from "react-leaflet";

const Map = () => {
  const [city, changecity] = useState("Graz");
  const [numSteps, setNumSteps] = useState(10);
  const [apiData, setApiData] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setisPlaying] = useState(false);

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
      <aside className={styles.aside}>
        <div className={styles.panel}>
          <div className={styles.plabel}>Simulation Config</div>

          <div className={styles.field}></div>
          <select
            className={styles.citySelect}
            value={city}
            onChange={(e) => changecity(e.target.value)}
          >
            {Object.keys(MUNI_COORDS).map((cityI) => (
              <option key={cityI} value={cityI}>
                {cityI}
              </option>
            ))}
          </select>
          <label className={styles.stepsLabel} htmlFor="">Steps: {numSteps}</label>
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
        <button  className={styles.playBtn} onClick={() => setisPlaying(!isPlaying)}>
          {isPlaying ? "Pause" : "Play"}
        </button>
      </aside>

      <main className={styles.mapWrapper}>
        <MapContainer
          center={MUNI_COORDS[city] || [47.07, 15.44]}
          zoom={14}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png" />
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
                >
                  <Tooltip>
                    Агент #{agent.id} — Статус: {currentState}
                  </Tooltip>
                </CircleMarker>
              );
            })}
        </MapContainer>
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
