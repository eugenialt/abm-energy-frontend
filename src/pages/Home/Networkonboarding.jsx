import { useEffect, useRef, useState, useCallback } from 'react';
import styles from './NetworkOnboarding.module.css';

const NODES_DATA = [
  { label: 'Citizen',      role: 'Individual household decisions drive bottom-up adoption of renewables.',       color: '#7ecf3c', vx: 0.35, vy: 0.25 },
  { label: 'Policy',       role: 'Government regulations and incentives shape the energy landscape.',            color: '#52b8d8', vx: -0.3, vy: 0.4  },
  { label: 'Utility',      role: 'Energy providers bridge production and consumption at scale.',                 color: '#e8a43a', vx: 0.4,  vy: -0.3 },
  { label: 'Researcher',   role: 'Academic and scientific insight accelerates innovation.',                      color: '#c07ee8', vx: -0.35,vy: -0.25},
  { label: 'Industry',     role: 'Industrial actors invest in large-scale renewable infrastructure.',            color: '#e85a5a', vx: 0.2,  vy: 0.45 },
  { label: 'NGO',          role: 'Civil society organizations build public awareness and trust.',                color: '#3acea8', vx: -0.4, vy: 0.2  },
  { label: 'Investor',     role: 'Financial flows determine which technologies scale.',                          color: '#e8c23a', vx: 0.45, vy: -0.2 },
  { label: 'Media',        role: 'Information diffusion shapes public perception and behavior.',                 color: '#7ecf3c', vx: -0.25,vy: 0.4  },
  { label: 'Municipality', role: 'Local governance enables community energy projects.',                          color: '#52b8d8', vx: 0.3,  vy: 0.3  },
  { label: 'Startup',      role: 'Innovative companies disrupt legacy energy systems.',                          color: '#e8a43a', vx: -0.2, vy: -0.4 },
];

const STEPS = [
  { text: 'Identifying key actors in the energy transition…', count: 3 },
  { text: 'Mapping peer influence between citizens and NGOs…', count: 3 },
  { text: 'Connecting policy, finance, and industry…',        count: 4 },
  { text: 'Network complete — click any node to explore',     count: 0 },
];

export default function NetworkOnboarding({ onEnter }) {
  const canvasRef   = useRef(null);
  const stateRef    = useRef({ nodes: [], edges: [], hoveredNode: null, animId: null });
  const [phase,     setPhase]     = useState('idle');   // idle | running | done
  const [stepIdx,   setStepIdx]   = useState(0);
  const [stepText,  setStepText]  = useState('');
  const [tooltip,   setTooltip]   = useState(null);     // { x, y, node }
  const mouseRef    = useRef({ x: 0, y: 0 });

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const r = canvas.parentElement.getBoundingClientRect();
    canvas.width  = r.width  * devicePixelRatio;
    canvas.height = r.height * devicePixelRatio;
    canvas.style.width  = r.width  + 'px';
    canvas.style.height = r.height + 'px';
  }, []);

  const drawFrame = useCallback((ts) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width  / devicePixelRatio;
    const H = canvas.height / devicePixelRatio;
    const { nodes, edges } = stateRef.current;

    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    ctx.clearRect(0, 0, W, H);

    edges.forEach(e => {
      e.opacity = Math.min(1, e.opacity + 0.012);
      const dist  = Math.hypot(e.b.x - e.a.x, e.b.y - e.a.y);
      const alpha = e.opacity * (1 - Math.min(1, dist / 420) * 0.55) * e.strength;
      ctx.beginPath();
      ctx.moveTo(e.a.x, e.a.y);
      ctx.lineTo(e.b.x, e.b.y);
      ctx.strokeStyle = `rgba(126,207,60,${alpha * 0.3})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    });

    nodes.forEach(n => {
      n.opacity = Math.min(1, n.opacity + 0.022);
      n.r       = Math.min(n.targetR, n.r + 1.1);
      const age = (ts - n.born) / 1000;

      n.x += n.vx; n.y += n.vy;
      if (n.x < n.targetR || n.x > W - n.targetR) n.vx *= -1;
      if (n.y < n.targetR || n.y > H - n.targetR) n.vy *= -1;

      const isHov  = n === stateRef.current.hoveredNode;
      const pulse  = isHov ? 1.18 : 1 + Math.sin(age * 1.8) * 0.04;
      const [r,g,b]= hexToRgb(n.color);

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r * pulse + 7, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${n.opacity * (isHov ? 0.2 : 0.08)})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r * pulse, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${n.opacity * (isHov ? 1 : 0.82)})`;
      ctx.fill();

      ctx.fillStyle  = `rgba(13,31,9,${n.opacity})`;
      ctx.font       = `${Math.max(9, n.targetR * 0.52)}px system-ui, sans-serif`;
      ctx.textAlign  = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.label, n.x, n.y);
    });

    stateRef.current.animId = requestAnimationFrame(drawFrame);
  }, []);

  const spawnNode = useCallback((data) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const W = canvas.width  / devicePixelRatio;
    const H = canvas.height / devicePixelRatio;
    const margin = 90;
    return {
      ...data,
      x: margin + Math.random() * (W - margin * 2),
      y: margin + Math.random() * (H - margin * 2),
      vx: data.vx * (0.7 + Math.random() * 0.6),
      vy: data.vy * (0.7 + Math.random() * 0.6),
      r: 0,
      targetR: 18 + Math.random() * 6,
      opacity: 0,
      born: performance.now(),
    };
  }, []);

  const addEdges = useCallback((newNode) => {
    const { nodes, edges } = stateRef.current;
    if (nodes.length < 2) return;
    const pool = [...nodes]
      .filter(n => n !== newNode)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2 + Math.floor(Math.random() * 2));
    pool.forEach(target => {
      const exists = edges.find(
        e => (e.a === newNode && e.b === target) || (e.a === target && e.b === newNode)
      );
      if (!exists) {
        edges.push({ a: newNode, b: target, opacity: 0, strength: 0.3 + Math.random() * 0.5 });
      }
    });
  }, []);

  const runSteps = useCallback((si, spawnedSoFar) => {
    if (si >= STEPS.length) return;
    const step = STEPS[si];
    setStepIdx(si);
    setStepText(step.text);

    let delay = 0;
    let spawned = spawnedSoFar;

    for (let i = 0; i < step.count && spawned < NODES_DATA.length; i++, spawned++) {
      const data = NODES_DATA[spawned];
      setTimeout(() => {
        const node = spawnNode(data);
        if (!node) return;
        stateRef.current.nodes.push(node);
        addEdges(node);
      }, delay);
      delay += 380;
    }

    if (si < STEPS.length - 1) {
      setTimeout(() => runSteps(si + 1, spawned), delay + 1100);
    } else {
      setTimeout(() => setPhase('done'), delay + 400);
    }
  }, [spawnNode, addEdges]);

  const handleStart = useCallback(() => {
    resize();
    setPhase('running');
    stateRef.current.animId = requestAnimationFrame(drawFrame);
    runSteps(0, 0);
  }, [resize, drawFrame, runSteps]);

  const handleMouseMove = useCallback((e) => {
    if (phase === 'idle') return;
    const canvas = canvasRef.current;
    const rect   = canvas.parentElement.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    mouseRef.current = { x: mx, y: my };

    const hit = stateRef.current.nodes.find(
      n => Math.hypot(n.x - mx, n.y - my) < n.targetR + 8
    );
    stateRef.current.hoveredNode = hit || null;

    if (hit) {
      const W = rect.width;
      let tx = mx + 18, ty = my - 12;
      if (tx + 210 > W) tx = mx - 218;
      if (ty + 72 > rect.height) ty = rect.height - 80;
      setTooltip({ x: tx, y: ty, node: hit });
    } else {
      setTooltip(null);
    }
  }, [phase]);

  const handleMouseLeave = useCallback(() => {
    stateRef.current.hoveredNode = null;
    setTooltip(null);
  }, []);

  useEffect(() => {
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (stateRef.current.animId) cancelAnimationFrame(stateRef.current.animId);
    };
  }, [resize]);

  return (
    <div className={styles.page}>
      <div
        className={styles.stage}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <canvas ref={canvasRef} className={styles.canvas} />

        {phase === 'idle' && (
          <div className={styles.hero}>
            <span className={styles.badge}>● ABM4Energy · Social Network</span>
            <h1 className={styles.title}>
              Visualizing the transition.<br />
              <span className={styles.titleAccent}>One connection at a time.</span>
            </h1>
            <p className={styles.subtitle}>
              Discover how social dynamics, politics, and individual choices
              drive renewable energy adoption.
            </p>
            <button className={styles.btnPrimary} onClick={handleStart}>
              Get Started →
            </button>
          </div>
        )}

        {phase === 'running' && (
          <div className={styles.runningUi}>
            <p className={styles.stepText}>{stepText}</p>
            <div className={styles.dots}>
              {STEPS.map((_, i) => (
                <span
                  key={i}
                  className={`${styles.dot} ${i <= stepIdx ? styles.dotActive : ''}`}
                />
              ))}
            </div>
          </div>
        )}

        {phase === 'done' && (
          <div className={styles.runningUi}>
            <p className={styles.stepText}>{STEPS[STEPS.length - 1].text}</p>
            <div className={styles.dots}>
              {STEPS.map((_, i) => (
                <span key={i} className={`${styles.dot} ${styles.dotActive}`} />
              ))}
            </div>
            <button className={styles.btnOutline} onClick={onEnter} >
              
              Open simulation →
            </button>
          </div>
        )}

        {tooltip && (
          <div
            className={styles.tooltip}
            style={{ left: tooltip.x, top: tooltip.y }}
          >
            <strong className={styles.tooltipLabel}>{tooltip.node.label}</strong>
            <span className={styles.tooltipRole}>{tooltip.node.role}</span>
          </div>
        )}

        <span className={styles.simLabel}>
          {phase !== 'idle' ? '● Live simulation' : ''}
        </span>
      </div>
    </div>
  );
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}