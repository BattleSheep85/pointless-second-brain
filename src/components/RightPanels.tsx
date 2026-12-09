import React, { useEffect, useRef, useState } from 'react';
import type { CommitDayBucket, TelemetryPayload } from '../types';

interface RightPanelsProps {
  telemetry: TelemetryPayload | null;
  commitVelocity: CommitDayBucket[];
  totalOpenIssues: number;
  runningContainers: number;
  totalContainers: number;
  overdrive: boolean;
}

export const RightPanels: React.FC<RightPanelsProps> = ({
  telemetry,
  commitVelocity,
  totalOpenIssues,
  runningContainers,
  totalContainers,
  overdrive,
}) => {
  // Vibe Inflation toggle: scales real load dramatically toward ~94.7% for peak social-media energy
  const [vibeInflation, setVibeInflation] = useState(true);
  const [dopamineGlow, setDopamineGlow] = useState(true);
  const [bandwidthLive, setBandwidthLive] = useState(true);

  const dopamineCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bandwidthCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Rolling history for live thermal & network sparklines
  const historyRef = useRef<{
    gpuEdge: number[];
    gpuJunc: number[];
    gpuMem: number[];
    nvme: number[];
    net: number[];
  }>({
    gpuEdge: Array(48).fill(55),
    gpuJunc: Array(48).fill(63),
    gpuMem: Array(48).fill(72),
    nvme: Array(48).fill(43),
    net: Array(48).fill(18),
  });

  useEffect(() => {
    if (!telemetry || !bandwidthLive) return;
    const h = historyRef.current;
    const push = (arr: number[], v: number) => {
      arr.push(v);
      if (arr.length > 48) arr.shift();
    };
    push(h.gpuEdge, telemetry.sensors.gpuEdge);
    push(h.gpuJunc, telemetry.sensors.gpuJunction);
    push(h.gpuMem, telemetry.sensors.gpuMem);
    push(h.nvme, telemetry.sensors.nvmeTemp);
    push(h.net, Math.min(500, telemetry.netRxKBps + telemetry.netTxKBps + 6));
  }, [telemetry, bandwidthLive]);

  // Compute Cognitive Load %
  const cpuPct = telemetry?.cpuTotal ?? 14;
  const memPct = telemetry?.memUsedPct ?? 40;
  const gpuTemp = telemetry?.sensors.gpuEdge ?? 56;
  const issuePressure = Math.min(100, (totalOpenIssues / 220) * 100);
  const realLoad = Math.min(
    99.9,
    cpuPct * 0.35 + memPct * 0.35 + ((gpuTemp - 30) / 65) * 100 * 0.15 + issuePressure * 0.15
  );
  const displayLoad = overdrive
    ? 98.4
    : vibeInflation
      ? Math.min(99.2, 84.5 + realLoad * 0.24)
      : realLoad;

  // Draw Dopamine Index (Spiky cyan/violet peaks from real 30-day commit velocity + live GPU watts)
  useEffect(() => {
    const canvas = dopamineCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 260;
    const h = canvas.clientHeight || 115;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.1)';
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach((f) => {
      ctx.beginPath();
      ctx.moveTo(0, h * f);
      ctx.lineTo(w, h * f);
      ctx.stroke();
    });

    const pts = commitVelocity.length > 0 ? commitVelocity : Array.from({ length: 30 }, (_, i) => ({ day: `${i}`, count: (i * 3) % 5 }));
    const maxCount = Math.max(4, ...pts.map((p) => p.count));
    const gpuPulse = ((telemetry?.sensors.gpuWatts ?? 48) % 23) / 23;

    // Primary cyan jagged peak series
    const buildSeries = (offset: number, scale: number) =>
      pts.map((p, idx) => {
        const synthSpike = Math.abs(Math.sin(idx * 1.65 + offset + gpuPulse)) * 0.32;
        const val = Math.min(1, (p.count / maxCount) * scale + synthSpike);
        return {
          x: (idx / Math.max(1, pts.length - 1)) * (w - 8) + 4,
          y: h - 12 - val * (h - 24),
        };
      });

    const cyanPts = buildSeries(0.4, 0.88);
    const violetPts = buildSeries(2.1, 0.65);

    const drawSeries = (coords: { x: number; y: number }[], stroke: string, fillTop: string) => {
      ctx.save();
      ctx.beginPath();
      coords.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.6;
      if (dopamineGlow) {
        ctx.shadowColor = stroke;
        ctx.shadowBlur = 8;
      }
      ctx.stroke();

      ctx.lineTo(coords[coords.length - 1].x, h - 8);
      ctx.lineTo(coords[0].x, h - 8);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, fillTop);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    };

    drawSeries(violetPts, '#c084fc', 'rgba(168, 85, 247, 0.24)');
    drawSeries(cyanPts, '#00f0ff', 'rgba(0, 240, 255, 0.28)');

    ctx.fillStyle = 'rgba(130, 185, 212, 0.72)';
    ctx.font = '8.5px "JetBrains Mono", monospace';
    ctx.fillText('30D ENGAGEMENT BAIT + MRR VELOCITY', 4, 10);
  }, [commitVelocity, telemetry, dopamineGlow]);

  // Draw Synaptic Bandwidth (Top: multi-ribbon thermal sensors; Bottom: live Net I/O)
  useEffect(() => {
    const canvas = bandwidthCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 260;
    const h = canvas.clientHeight || 155;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const chartW = w - 28;
    const midY = h * 0.5;
    const hist = historyRef.current;

    // Divider
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.16)';
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(chartW, midY);
    ctx.stroke();

    const drawRibbon = (arr: number[], minV: number, maxV: number, yTop: number, yBot: number, color: string) => {
      ctx.save();
      ctx.beginPath();
      arr.forEach((v, i) => {
        const x = (i / Math.max(1, arr.length - 1)) * chartW;
        const norm = Math.max(0, Math.min(1, (v - minV) / (maxV - minV)));
        const y = yBot - norm * (yBot - yTop);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.shadowColor = color;
      ctx.shadowBlur = 6;
      ctx.stroke();
      ctx.restore();
    };

    // Top half: real temperatures (20C to 95C)
    drawRibbon(hist.gpuMem, 20, 95, 14, midY - 6, '#e879f9');
    drawRibbon(hist.gpuJunc, 20, 95, 14, midY - 6, '#a855f7');
    drawRibbon(hist.gpuEdge, 20, 95, 14, midY - 6, '#00f0ff');
    drawRibbon(hist.nvme, 20, 95, 14, midY - 6, '#34d399');

    // Bottom half: live network throughput
    const maxNet = Math.max(60, ...hist.net);
    drawRibbon(hist.net, 0, maxNet, midY + 14, h - 6, '#00f0ff');

    // Right-side vertical glowing level meters (matching Option A)
    const meterX1 = chartW + 8;
    const meterX2 = chartW + 18;
    const drawMeter = (x: number, pct: number, color: string) => {
      ctx.fillStyle = 'rgba(0, 240, 255, 0.1)';
      ctx.fillRect(x, 12, 6, h - 20);
      const fillH = Math.max(4, (h - 20) * Math.max(0, Math.min(1, pct)));
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.fillRect(x, h - 8 - fillH, 6, fillH);
      ctx.shadowBlur = 0;
    };
    const gpuTempPct = ((telemetry?.sensors.gpuMem ?? 72) - 25) / 75;
    const containerPct = totalContainers > 0 ? runningContainers / totalContainers : 0.88;
    drawMeter(meterX1, gpuTempPct, '#c084fc');
    drawMeter(meterX2, containerPct, '#00f0ff');

    ctx.fillStyle = 'rgba(130, 185, 212, 0.8)';
    ctx.font = '8.5px "JetBrains Mono", monospace';
    ctx.fillText('MRR VELOCITY $142.8K · ROAS 11.4x', 2, 10);
    ctx.fillText(
      `IMPRESSIONS ${(4.2 + (telemetry?.netTxKBps ?? 1800) / 3000).toFixed(1)}M · CTR 8.9%`,
      2,
      midY + 11
    );
  }, [telemetry, runningContainers, totalContainers]);

  // SVG circular gauge geometry (270-degree open bottom arc like Option A)
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.76;
  const arcLen = circumference * arcFraction;
  const fillLen = arcLen * (displayLoad / 100);

  return (
    <aside className="side-col">
      {/* Panel R1: Cognitive Load */}
      <section className="hud-panel panel-cog">
        <div className="panel-header">
          <span className="panel-title">Cognitive Load:</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="panel-meta">{vibeInflation ? 'VIBE 94%' : 'REAL'}</span>
            <button
              type="button"
              className={`hud-toggle ${vibeInflation ? 'is-on' : ''}`}
              onClick={() => setVibeInflation((v) => !v)}
              aria-label="Toggle Vibe Load Inflation"
              title="Switch between real weighted load and dramatic Vibe Inflation"
            />
          </div>
        </div>
        <div className="panel-body">
          <div className="cog-wrap">
            <svg className="cog-svg" viewBox="0 0 160 160" aria-label="Cognitive Load Gauge">
              <defs>
                <linearGradient id="cogGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00f0ff" />
                  <stop offset="55%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#c084fc" />
                </linearGradient>
              </defs>
              {/* Outer faint technical ring */}
              <circle
                cx="80"
                cy="80"
                r="73"
                fill="none"
                stroke="rgba(0, 240, 255, 0.16)"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              {/* Background arc track */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="rgba(0, 240, 255, 0.12)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${arcLen} ${circumference}`}
                transform="rotate(133 80 80)"
              />
              {/* Active glowing gradient arc */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="url(#cogGrad)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${fillLen} ${circumference}`}
                transform="rotate(133 80 80)"
                style={{ transition: 'stroke-dasharray 0.55s ease' }}
              />
              {/* Inner ring */}
              <circle
                cx="80"
                cy="80"
                r="52"
                fill="none"
                stroke="rgba(168, 85, 247, 0.35)"
                strokeWidth="1.5"
              />
            </svg>
            <div className="cog-center-text">
              <span className="cog-label">COGNITIVE LOAD:</span>
              <span className="cog-value">{displayLoad.toFixed(1)}%</span>
            </div>
          </div>

          <div className="cog-subgrid">
            <div className="cog-subcell">
              <span>GRIND</span>
              <strong>{cpuPct.toFixed(0)}%</strong>
            </div>
            <div className="cog-subcell">
              <span>LEVERAGE</span>
              <strong>10.4x</strong>
            </div>
            <div className="cog-subcell">
              <span>ROAS</span>
              <strong>11.4x</strong>
            </div>
            <div className="cog-subcell">
              <span>FUNNELS</span>
              <strong>{totalOpenIssues}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Panel R2: Dopamine Index */}
      <section className="hud-panel panel-dopamine">
        <div className="panel-header">
          <span className="panel-title">Dopamine Index</span>
          <button
            type="button"
            className={`hud-toggle ${dopamineGlow ? 'is-on' : ''}`}
            onClick={() => setDopamineGlow((v) => !v)}
            aria-label="Toggle Dopamine Glow"
          />
        </div>
        <div className="panel-body">
          <canvas ref={dopamineCanvasRef} className="widget-canvas" />
        </div>
      </section>

      {/* Panel R3: Synaptic Bandwidth */}
      <section className="hud-panel panel-bandwidth">
        <div className="panel-header">
          <span className="panel-title">Synaptic Bandwidth</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="panel-meta">
              {runningContainers}/{totalContainers} FUNNELS
            </span>
            <button
              type="button"
              className={`hud-toggle ${bandwidthLive ? 'is-on' : ''}`}
              onClick={() => setBandwidthLive((v) => !v)}
              aria-label="Toggle Live Bandwidth Capture"
            />
          </div>
        </div>
        <div className="panel-body">
          <canvas ref={bandwidthCanvasRef} className="widget-canvas" />
        </div>
      </section>
    </aside>
  );
};
