import React, { useEffect, useRef, useState } from 'react';
import type { CommitEntry, SystemTimer, TelemetryPayload } from '../types';

interface LeftPanelsProps {
  telemetry: TelemetryPayload | null;
  timers: SystemTimer[];
  recentCommits: CommitEntry[];
  extraLogs: { ts: string; tag: string; msg: string; kind: 'cyan' | 'violet' | 'gold'; nodeId?: string }[];
  onSelectNode: (nodeId: string) => void;
}

export const LeftPanels: React.FC<LeftPanelsProps> = ({
  telemetry,
  timers,
  recentCommits,
  extraLogs,
  onSelectNode,
}) => {
  const [eegAmplify, setEegAmplify] = useState(true);
  const [radarActive, setRadarActive] = useState(true);
  const [hoveredTimer, setHoveredTimer] = useState<SystemTimer | null>(null);

  const eegCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const radarCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const telemetryRef = useRef(telemetry);
  telemetryRef.current = telemetry;
  const ampRef = useRef(eegAmplify);
  ampRef.current = eegAmplify;
  const radarActiveRef = useRef(radarActive);
  radarActiveRef.current = radarActive;
  const timersRef = useRef(timers);
  timersRef.current = timers;

  // Live 60fps Dual EEG Oscilloscope driven by real Ryzen CPU & AMD GPU telemetry
  useEffect(() => {
    const canvas = eegCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const samples = 140;
    const alphaBuf = new Float32Array(samples);
    const gammaBuf = new Float32Array(samples);
    let phase = 0;
    let rafId = 0;

    const render = () => {
      rafId = requestAnimationFrame(render);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 260;
      const h = canvas.clientHeight || 130;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const t = telemetryRef.current;
      const cpu = t?.cpuTotal ?? 14;
      const cores = t?.cpuCores ?? [12, 18, 8, 22];
      const gpuW = t?.sensors.gpuWatts ?? 48;
      const gpuTemp = t?.sensors.gpuEdge ?? 56;
      const gain = ampRef.current ? 1.55 : 0.78;

      phase += 0.16;
      for (let i = 0; i < samples - 1; i++) {
        alphaBuf[i] = alphaBuf[i + 1];
        gammaBuf[i] = gammaBuf[i + 1];
      }

      const coreWave =
        cores.length > 0
          ? (cores[Math.floor(phase * 2) % cores.length] - cpu) * 0.018
          : 0;
      const alphaVal =
        (Math.sin(phase * 1.9) * 0.42 +
          Math.sin(phase * 4.7) * 0.25 +
          Math.cos(phase * 8.3) * 0.18 +
          coreWave +
          (Math.random() - 0.5) * (0.28 + cpu * 0.008)) *
        gain;
      const gammaVal =
        (Math.cos(phase * 2.4) * 0.36 +
          Math.sin(phase * 6.1) * 0.28 +
          Math.sin(phase * 11.2) * 0.15 +
          (Math.random() - 0.5) * (0.22 + (gpuW / 240) * 0.6 + (gpuTemp - 45) * 0.006)) *
        gain;

      alphaBuf[samples - 1] = Math.max(-1, Math.min(1, alphaVal));
      gammaBuf[samples - 1] = Math.max(-1, Math.min(1, gammaVal));

      // Subtle horizontal guide lines
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.1)';
      ctx.lineWidth = 1;
      [0.25, 0.5, 0.75].forEach((f) => {
        ctx.beginPath();
        ctx.moveTo(0, h * f);
        ctx.lineTo(w, h * f);
        ctx.stroke();
      });

      const drawWave = (buf: Float32Array, midY: number, ampPx: number, color: string) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.45;
        ctx.shadowColor = color;
        ctx.shadowBlur = 7;
        ctx.beginPath();
        for (let i = 0; i < samples; i++) {
          const x = (i / (samples - 1)) * w;
          const y = midY - buf[i] * ampPx;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      };

      drawWave(alphaBuf, h * 0.27, h * 0.19, '#00f0ff');
      drawWave(gammaBuf, h * 0.75, h * 0.19, '#c084fc');

      // Micro channel labels
      ctx.fillStyle = 'rgba(135, 198, 224, 0.75)';
      ctx.font = '9px "JetBrains Mono", monospace';
      ctx.fillText(`CH1 ALPHA GRINDSET ${cpu.toFixed(1)}%`, 4, 10);
      ctx.fillText(`CH2 DOPAMINE LEVERAGE ${Math.min(99, Math.round(gpuW * 0.42))}%`, 4, h * 0.55 + 9);
    };

    render();
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Live Thought Proximity Orbital Radar driven by real systemd --user timers
  useEffect(() => {
    const canvas = radarCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let angle = -Math.PI / 3;
    let rafId = 0;

    const render = () => {
      rafId = requestAnimationFrame(render);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 260;
      const h = canvas.clientHeight || 155;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.52;
      const cy = h * 0.52;
      const r = Math.min(w, h) * 0.41;

      if (radarActiveRef.current) {
        angle += 0.022;
      }

      // Concentric radar rings
      [0.33, 0.66, 1.0].forEach((frac) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r * frac, 0, Math.PI * 2);
        ctx.strokeStyle = frac === 1 ? 'rgba(0, 240, 255, 0.42)' : 'rgba(0, 240, 255, 0.18)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Crosshairs
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.16)';
      ctx.beginPath();
      ctx.moveTo(cx - r, cy);
      ctx.lineTo(cx + r, cy);
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx, cy + r);
      ctx.stroke();

      // Sweep wedge
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle - 0.65, angle);
      ctx.closePath();
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      grad.addColorStop(0, 'rgba(0, 240, 255, 0.06)');
      grad.addColorStop(1, 'rgba(0, 240, 255, 0.34)');
      ctx.fillStyle = grad;
      ctx.fill();

      // Leading beam line
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
      ctx.stroke();
      ctx.restore();

      // Plot real systemd timers as blips (sooner = closer to center)
      const list = timersRef.current.slice(0, 12);
      list.forEach((tm, idx) => {
        const normDist = Math.min(0.92, Math.max(0.18, Math.log10(tm.leftMinutes + 2) / 3.8));
        const theta = idx * 2.39996;
        const bx = cx + Math.cos(theta) * r * normDist;
        const by = cy + Math.sin(theta) * r * normDist;
        const isSoon = tm.leftMinutes <= 60;

        ctx.beginPath();
        ctx.arc(bx, by, isSoon ? 3.3 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle = isSoon ? '#00f0ff' : '#c084fc';
        ctx.shadowColor = isSoon ? '#00f0ff' : '#c084fc';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Degree markers
      ctx.fillStyle = 'rgba(130, 185, 212, 0.72)';
      ctx.font = '8.5px "JetBrains Mono", monospace';
      ctx.fillText('0°', cx - 5, cy - r - 4);
      ctx.fillText('90°', cx + r + 4, cy + 3);
      ctx.fillText('180°', cx - 10, cy + r + 10);
      ctx.fillText('270°', cx - r - 24, cy + 3);
    };

    render();
    return () => cancelAnimationFrame(rafId);
  }, []);

  const topTimers = timers.slice(0, 4);

  return (
    <aside className="side-col">
      {/* Panel L1: EEG Brainwave */}
      <section className="hud-panel panel-eeg">
        <div className="panel-header">
          <span className="panel-title">EEG Brainwave</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="panel-meta">{eegAmplify ? 'HYPER' : 'RAW'}</span>
            <button
              type="button"
              className={`hud-toggle ${eegAmplify ? 'is-on' : ''}`}
              onClick={() => setEegAmplify((v) => !v)}
              aria-label="Toggle EEG Amplification"
            />
          </div>
        </div>
        <div className="panel-body">
          <canvas ref={eegCanvasRef} className="widget-canvas" />
        </div>
      </section>

      {/* Panel L2: Thought Proximity */}
      <section className="hud-panel panel-radar">
        <div className="panel-header">
          <span className="panel-title">Thought Proximity</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="panel-meta">{timers.length} RITUALS</span>
            <button
              type="button"
              className={`hud-toggle ${radarActive ? 'is-on' : ''}`}
              onClick={() => setRadarActive((v) => !v)}
              aria-label="Toggle Orbital Radar Sweep"
            />
          </div>
        </div>
        <div className="panel-body" style={{ gap: 4 }}>
          <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
            <canvas ref={radarCanvasRef} className="widget-canvas" />
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '2px 8px',
              fontFamily: 'var(--font-mono)',
              fontSize: 8.5,
              color: 'var(--text-muted)',
              borderTop: '1px solid rgba(0,240,255,0.12)',
              paddingTop: 4,
            }}
          >
            {topTimers.map((t) => (
              <div
                key={t.unit}
                onMouseEnter={() => setHoveredTimer(t)}
                onMouseLeave={() => setHoveredTimer(null)}
                style={{
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  color: hoveredTimer?.unit === t.unit ? '#00f0ff' : undefined,
                }}
                title={`${t.unit} — next in ${t.left}`}
              >
                <span style={{ color: '#00f0ff' }}>•</span> {t.label}: <strong>{t.left}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Panel L3: Memory Indexing Matrix */}
      <section className="hud-panel panel-matrix">
        <div className="panel-header">
          <span className="panel-title">Memory Indexing Matrix</span>
          <span className="panel-meta">LIVE DEALFLOW + ALPHA</span>
        </div>
        <div className="panel-body">
          <div className="matrix-list">
            {extraLogs.map((log, i) => (
              <button
                key={`x-${i}`}
                type="button"
                className="matrix-row"
                onClick={() => log.nodeId && onSelectNode(log.nodeId)}
              >
                <span className="matrix-ts">[{log.ts}]</span>
                <span
                  className={`matrix-tag ${
                    log.kind === 'violet' ? 'is-violet' : log.kind === 'gold' ? 'is-gold' : ''
                  }`}
                >
                  {log.tag}
                </span>
                <span className="matrix-msg">{log.msg}</span>
              </button>
            ))}
            {recentCommits.map((c, i) => (
              <button
                key={`${c.hash}-${i}`}
                type="button"
                className="matrix-row"
                onClick={() => onSelectNode(c.projectId)}
                title={`${c.projectLabel} (${c.hash}): ${c.subject}`}
              >
                <span className="matrix-ts">[{c.date.slice(5, 10)}]</span>
                <span className="matrix-tag">{c.projectLabel}</span>
                <span className="matrix-msg">{c.subject}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </aside>
  );
};
