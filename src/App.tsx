import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CloudLightning, Compass, Cpu, Radio, RefreshCw, X } from 'lucide-react';
import { BrainCanvas } from './components/BrainCanvas';
import { MatrixRain } from './components/MatrixRain';
import { TopBar, type HudTab } from './components/TopBar';
import { LeftPanels } from './components/LeftPanels';
import { RightPanels } from './components/RightPanels';
import { NodeInspector } from './components/NodeInspector';
import { BottomBar, type MobileSheet } from './components/BottomBar';
import { BiometricOverlay, QuantumIndexOverlay } from './components/ModeOverlays';
import { synthAudio } from './utils/synthAudio';
import type { BrainDataPayload, BrainNode, TelemetryPayload } from './types';

interface ExtraLogEntry {
  ts: string;
  tag: string;
  msg: string;
  kind: 'cyan' | 'violet' | 'gold';
  nodeId?: string;
}

const COUNCIL_AGENTS = [
  { id: 'CLOSER-AI', role: 'High-Ticket AI', color: '#00f0ff' },
  { id: 'DEGEN-BOT', role: 'Solana Sniper', color: '#a855f7' },
  { id: 'FUNNEL-X', role: 'Upsell Engine', color: '#38bdf8' },
  { id: 'GHOST-WRT', role: 'LinkedIn Slop', color: '#e879f9' },
  { id: 'ARBITRAGE', role: '40x Markup', color: '#34d399' },
  { id: 'MINDSET-9', role: '4AM Ice Bath', color: '#fbbf24' },
];

export const App: React.FC = () => {
  const [brainData, setBrainData] = useState<BrainDataPayload | null>(null);
  const [sessionThoughts, setSessionThoughts] = useState<BrainNode[]>([]);
  const [deletedThoughtIds, setDeletedThoughtIds] = useState<Set<string>>(() => new Set());
  const [telemetry, setTelemetry] = useState<TelemetryPayload | null>(null);
  const [activeTab, setActiveTab] = useState<HudTab>('intake');
  const [mobileSheet, setMobileSheet] = useState<MobileSheet>('brain');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [overdrive, setOverdrive] = useState(false);
  const [neuralStorm, setNeuralStorm] = useState(false);
  const [cortexDive, setCortexDive] = useState(false);
  const [matrixRain, setMatrixRain] = useState(false);
  const [recalibrating, setRecalibrating] = useState(false);
  const [glitching, setGlitching] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [bloomStrength, setBloomStrength] = useState(0.65);
  const [pulseTrigger, setPulseTrigger] = useState<{ seq: number; nodeId?: string | null }>({
    seq: 0,
  });
  const [activeAgentPing, setActiveAgentPing] = useState<{ seq: number; agentIdx: number }>({
    seq: 0,
    agentIdx: 0,
  });
  const [toast, setToast] = useState<string | null>(null);
  const [extraLogs, setExtraLogs] = useState<ExtraLogEntry[]>([
    {
      ts: 'LIVE',
      tag: 'WHALE-BOT',
      msg: '+420% unrealized paper gains on $GRIND pre-sale',
      kind: 'violet',
      nodeId: 'asset:grind-token',
    },
    {
      ts: 'SYNC',
      tag: 'FUNNEL-V9',
      msg: 'Fake webinar urgency countdown reset to 04:59',
      kind: 'cyan',
      nodeId: 'asset:webinar-timer',
    },
  ]);

  const triggerGlitch = useCallback(() => {
    setGlitching(true);
    setTimeout(() => setGlitching(false), 360);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 5500);
  }, []);

  const fetchBrainData = useCallback(async (refresh = false) => {
    try {
      const res = await fetch(`/api/brain-data${refresh ? '?refresh=1' : ''}`);
      if (!res.ok) return;
      const json = (await res.json()) as BrainDataPayload;
      setBrainData(json);
    } catch {
      // keep existing state
    }
  }, []);

  useEffect(() => {
    void fetchBrainData();
    const id = setInterval(() => void fetchBrainData(), 60_000);
    return () => clearInterval(id);
  }, [fetchBrainData]);

  useEffect(() => {
    let active = true;
    const poll = async () => {
      try {
        const res = await fetch('/api/telemetry');
        if (!res.ok || !active) return;
        const json = (await res.json()) as TelemetryPayload;
        if (active) setTelemetry(json);
      } catch {
        // ignore
      }
    };
    void poll();
    const id = setInterval(poll, 1200);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  const handleSelectNode = useCallback((nodeId: string | null) => {
    setSelectedNodeId(nodeId);
    if (nodeId) {
      setMobileSheet('brain');
      synthAudio.playNodePing(680);
    }
  }, []);

  const handleSelectMobileSheet = useCallback((sheet: MobileSheet) => {
    setMobileSheet(sheet);
    if (sheet === 'biometric') setActiveTab('biometric');
    else if (sheet === 'index') setActiveTab('index');
    else setActiveTab('intake');
  }, []);

  const handleToggleAudio = useCallback(() => {
    const next = synthAudio.setEnabled(!audioOn);
    setAudioOn(next);
  }, [audioOn]);

  const handleFirePulse = useCallback((nodeId?: string | null) => {
    setPulseTrigger((prev) => ({ seq: prev.seq + 1, nodeId }));
    synthAudio.playSynthesisWave();
  }, []);

  const handlePingAgent = useCallback(
    (idx: number) => {
      setActiveAgentPing((prev) => ({ seq: prev.seq + 1, agentIdx: idx }));
      synthAudio.playLightningCrackle();
      const agent = COUNCIL_AGENTS[idx];
      const nowTs = new Date().toTimeString().slice(0, 8);
      setExtraLogs((prev) => [
        { ts: nowTs, tag: agent.id, msg: `Autonomous hustle drone pinged (${agent.role})`, kind: 'violet' },
        ...prev.slice(0, 14),
      ]);
      showToast(`SUB-AGENT ${agent.id} (${agent.role}) fired orbital alpha arc.`);
    },
    [showToast]
  );

  const handleRecalibrate = useCallback(() => {
    setRecalibrating(true);
    triggerGlitch();
    handleFirePulse(null);
    synthAudio.playRecalibrateSweep();
    void fetchBrainData(true);
    showToast(
      `RECALIBRATING $142,800/mo MRR PROJECTIONS & ${brainData?.nodes.length ?? 60} WEALTH NODES...`
    );
    setTimeout(() => setRecalibrating(false), 1650);
  }, [brainData, fetchBrainData, handleFirePulse, showToast, triggerGlitch]);

  const handleTriggerShockwave = useCallback(() => {
    handleFirePulse(null);
    triggerGlitch();
    if (brainData && brainData.nodes.length >= 2) {
      const assets = brainData.nodes.filter((n) => n.kind === 'project');
      const thoughts = brainData.nodes.filter((n) => n.kind === 'thought');
      const a = assets[Math.floor(Math.random() * assets.length)];
      const b = assets[Math.floor(Math.random() * assets.length)];
      const th = thoughts[Math.floor(Math.random() * thoughts.length)];
      const msg =
        a && b && a.id !== b.id
          ? `10X ALPHA CONVERGENCE: Cross-monetized "${a.label}" ↔ "${b.label}" at 11.4x ROAS. Immediate priority: ${th?.label ?? 'Rent Lambo for Thumbnail'}.`
          : `CONSCIOUSNESS SYNTHESIS: Projected MRR inflated across ${brainData.nodes.length} funnels.`;
      showToast(msg);
      const nowTs = new Date().toTimeString().slice(0, 8);
      setExtraLogs((prev) => [
        { ts: nowTs, tag: 'ALPHA', msg: `${a?.label ?? 'CORE'} ↔ ${b?.label ?? 'FUNNEL'}`, kind: 'violet', nodeId: a?.id },
        ...prev.slice(0, 14),
      ]);
    }
  }, [brainData, handleFirePulse, showToast, triggerGlitch]);

  const handleSynthesizeSubmit = useCallback(
    async (text: string) => {
      try {
        const res = await fetch('/api/thoughts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ label: text }),
        });
        if (!res.ok) return;
        const json = (await res.json()) as { thought: BrainNode };
        setSearchQuery('');
        setSessionThoughts((prev) => [json.thought, ...prev.filter((t) => t.id !== json.thought.id)]);
        await fetchBrainData(true);
        setSelectedNodeId(json.thought.id);
        handleFirePulse(json.thought.id);
        triggerGlitch();
        const nowTs = new Date().toTimeString().slice(0, 8);
        setExtraLogs((prev) => [
          {
            ts: nowTs,
            tag: 'ALPHA',
            msg: `Injected "${json.thought.label}" into wealth cortex`,
            kind: 'gold',
            nodeId: json.thought.id,
          },
          ...prev.slice(0, 14),
        ]);
        showToast(`NEURAL INTAKE: "${json.thought.label}" tokenized into the 3D constellation.`);
      } catch {
        showToast('Failed to inject alpha node.');
      }
    },
    [fetchBrainData, handleFirePulse, showToast, triggerGlitch]
  );

  const handleDeleteThought = useCallback(
    async (id: string) => {
      try {
        const res = await fetch(`/api/thoughts/${encodeURIComponent(id)}`, { method: 'DELETE' });
        if (!res.ok) return;
        setSessionThoughts((prev) => prev.filter((t) => t.id !== id));
        setDeletedThoughtIds((prev) => new Set(prev).add(id));
        setSelectedNodeId(null);
        await fetchBrainData(true);
        showToast('Alpha fragment liquidated from wealth cortex.');
      } catch {
        // ignore
      }
    },
    [fetchBrainData, showToast]
  );

  const effectiveBrainData = useMemo<BrainDataPayload | null>(() => {
    if (!brainData) return null;
    const existingIds = new Set(brainData.nodes.map((n) => n.id));
    const extraNodes = sessionThoughts.filter((t) => !existingIds.has(t.id) && !deletedThoughtIds.has(t.id));
    const mergedNodes = [
      ...brainData.nodes.filter((n) => !deletedThoughtIds.has(n.id)),
      ...extraNodes,
    ];
    const extraEdges = extraNodes.map((t) => ({
      source: t.id,
      target: 'asset:master-universe',
      kind: 'assoc' as const,
    }));
    return {
      ...brainData,
      nodes: mergedNodes,
      edges: [...brainData.edges, ...extraEdges],
    };
  }, [brainData, sessionThoughts, deletedThoughtIds]);

  const selectedNode = useMemo(
    () => effectiveBrainData?.nodes.find((n) => n.id === selectedNodeId) ?? null,
    [effectiveBrainData, selectedNodeId]
  );

  const connectedNodes = useMemo(() => {
    if (!selectedNode || !effectiveBrainData) return [];
    const ids = new Set<string>();
    for (const e of effectiveBrainData.edges) {
      if (e.source === selectedNode.id) ids.add(e.target);
      else if (e.target === selectedNode.id) ids.add(e.source);
    }
    return effectiveBrainData.nodes.filter((n) => ids.has(n.id));
  }, [effectiveBrainData, selectedNode]);

  const matrixTokens = useMemo(
    () => (brainData?.nodes ?? []).map((n) => n.label.toUpperCase()),
    [brainData]
  );

  const wideMode = activeTab === 'synapse';
  const roasPct = telemetry?.gpuBusyPct ?? 82;
  const mrrPct =
    telemetry && telemetry.vramTotalGB > 0
      ? Math.min(100, (telemetry.vramUsedGB / telemetry.vramTotalGB) * 100)
      : 78;
  const alphaPct = Math.min(100, Math.max(12, ((telemetry?.sensors.gpuWatts ?? 215) / 260) * 100));
  const topDaemon = telemetry?.topProcesses?.[0];

  const marqueeText = [
    `LIQUIDITY VELOCITY ${roasPct}%`,
    `SKOOL MRR $142,800/mo`,
    `DROPSHIP ROAS 11.4x`,
    `ACTIVE AI WRAPPERS: ${brainData?.stats.runningContainers ?? 14}`,
    `DUBAI TAX SHIELD: ARMED (0%)`,
    `COLD PLUNGE STREAK: 412 DAYS`,
    `TOP DAEMON: ${topDaemon ? `${topDaemon.name} (${topDaemon.cpu}%)` : 'cold-dm-blaster'}`,
    `ATTENTION CAPTURE: 99.7%`,
    `VIBE RESONANCE: ${neuralStorm ? 'SUPERCRITICAL' : overdrive ? 'GODMODE' : 'OPTIMAL'}`,
  ].join('   ◈   ');

  return (
    <div
      className={`cockpit-shell ${overdrive || neuralStorm ? 'is-overdrive' : ''} ${
        glitching ? 'is-glitching' : ''
      }`}
    >
      {/* Optional Live Matrix Code Rain Layer */}
      <MatrixRain active={matrixRain || overdrive} tokens={matrixTokens} />

      {/* Full-bleed 3D Holographic Brain & Synaptic Constellation */}
      <BrainCanvas
        nodes={effectiveBrainData?.nodes ?? []}
        edges={effectiveBrainData?.edges ?? []}
        selectedNodeId={selectedNodeId}
        searchQuery={searchQuery}
        activeCategory={activeCategory}
        autoOrbit={autoOrbit}
        overdrive={overdrive}
        neuralStorm={neuralStorm}
        cortexDive={cortexDive}
        bloomStrength={bloomStrength}
        cpuLoad={telemetry?.cpuTotal ?? 68}
        pulseTrigger={pulseTrigger}
        activeAgentPing={activeAgentPing}
        wideMode={wideMode}
        onSelectNode={handleSelectNode}
      />

      {/* Full-Screen Holographic Recalibration Laser Sweep */}
      {recalibrating && <div className="recalibrate-laser" aria-hidden="true" />}

      {/* Top Navigation Bar */}
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        runningContainers={brainData?.stats.runningContainers ?? 14}
        totalProjects={brainData?.stats.totalProjects ?? 46}
        dirtyRepos={brainData?.stats.dirtyRepos ?? 7}
        audioOn={audioOn}
        onToggleAudio={handleToggleAudio}
        overdrive={overdrive}
        onToggleOverdrive={() => {
          setOverdrive((v) => !v);
          triggerGlitch();
        }}
      />

      {/* Live Scrolling Neural Telemetry Marquee Ticker */}
      <div className="telemetry-marquee" aria-label="Live Telemetry Ticker">
        <div className="marquee-track">
          <span>{marqueeText}</span>
          <span aria-hidden="true">{marqueeText}</span>
        </div>
      </div>

      {/* Main 3-Column HUD Layout */}
      <main className={`cockpit-main ${wideMode ? 'is-wide' : ''}`}>
        <LeftPanels
          telemetry={telemetry}
          timers={brainData?.timers ?? []}
          recentCommits={brainData?.recentCommits ?? []}
          extraLogs={extraLogs}
          onSelectNode={handleSelectNode}
        />

        <div className="center-stage-hud">
          {/* Mobile-only compact live HUD strip & 1-thumb chaos controls */}
          <div className="mobile-hud-strip">
            <div className="mobile-kpi-row">
              <span className="mobile-kpi">
                LOAD <strong>{overdrive || neuralStorm ? '98.4%' : '96.2%'}</strong>
              </span>
              <span className="mobile-kpi">
                MRR <strong>$142.8K</strong>
              </span>
              <span className="mobile-kpi">
                ROAS <strong>11.4x</strong>
              </span>
              <span className="mobile-kpi">
                FUNNELS <strong>{brainData?.stats.totalProjects ?? 46}</strong>
              </span>
            </div>
            <div className="mobile-chaos-row">
              <button
                type="button"
                className={`chaos-btn ${neuralStorm ? 'is-storm' : ''}`}
                onClick={() => {
                  setNeuralStorm((v) => !v);
                  triggerGlitch();
                  synthAudio.playLightningCrackle();
                }}
              >
                <CloudLightning size={12} /> STORM
              </button>
              <button
                type="button"
                className={`chaos-btn ${cortexDive ? 'is-active' : ''}`}
                onClick={() => setCortexDive((v) => !v)}
              >
                <Compass size={12} /> DIVE
              </button>
              <button
                type="button"
                className={`chaos-btn ${matrixRain ? 'is-active' : ''}`}
                onClick={() => setMatrixRain((v) => !v)}
              >
                <Cpu size={12} /> MATRIX
              </button>
              <button
                type="button"
                className={`chaos-btn ${recalibrating ? 'is-storm' : ''}`}
                onClick={handleRecalibrate}
              >
                <RefreshCw size={12} /> CALIBRATE
              </button>
            </div>
          </div>

          {/* Left Flank: Wealth Cortex + Sub-Agent Drones + Active Revenue Daemons */}
          <div className="flank-readout-left">
            <div className="flank-title">APEX-MIND // WEALTH CORTEX</div>
            <div>
              MRR $142.8K · LEADS {telemetry?.activeSockets ?? 420}
            </div>
            <div>
              FUNNELS {brainData?.stats.totalProjects ?? 46} · ROAS 11.4x · 0% TAX
            </div>

            <div className="mini-meter-row">
              <span>CAPITAL VELOCITY {mrrPct.toFixed(0)}%</span>
              <div className="mini-meter-track">
                <div className="mini-meter-fill is-violet" style={{ width: `${mrrPct}%` }} />
              </div>
            </div>
            <div className="mini-meter-row">
              <span>FUNNEL SATURATION {telemetry?.diskUsedPct ?? 85}%</span>
              <div className="mini-meter-track">
                <div className="mini-meter-fill" style={{ width: `${telemetry?.diskUsedPct ?? 85}%` }} />
              </div>
            </div>

            <div className="flank-divider">SUB-AGENT DRONES (CLICK TO PING)</div>
            <div className="agent-grid">
              {COUNCIL_AGENTS.map((ag, idx) => (
                <button
                  key={ag.id}
                  type="button"
                  className="agent-pill"
                  onClick={() => handlePingAgent(idx)}
                  title={`Ping orbiting 3D drone ${ag.id} (${ag.role})`}
                >
                  <span className="agent-led" style={{ background: ag.color, boxShadow: `0 0 6px ${ag.color}` }} />
                  {ag.id}
                </button>
              ))}
            </div>

            {(telemetry?.topProcesses?.length ?? 0) > 0 && (
              <>
                <div className="flank-divider">ACTIVE REVENUE DAEMONS</div>
                <div className="proc-list">
                  {telemetry!.topProcesses.slice(0, 4).map((p) => (
                    <div key={p.name} className="proc-row">
                      <span className="proc-name">{p.name}</span>
                      <div className="proc-bar">
                        <div style={{ width: `${Math.min(100, p.cpu)}%` }} />
                      </div>
                      <span className="proc-val">{p.cpu.toFixed(0)}%</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Right Flank: Triple ROAS/MRR/ALPHA Bars + 4-Button Tactical Chaos Console */}
          <div className="flank-readout-right">
            <div className="reactor-bars-card" title="Projected ROAS, MRR Velocity, and Alpha Index">
              <div className="reactor-col">
                <div className="cal-track">
                  <div className="cal-fill" style={{ height: `${Math.max(12, roasPct)}%` }} />
                </div>
                <span>ROAS</span>
                <strong>11.4x</strong>
              </div>
              <div className="reactor-col">
                <div className="cal-track">
                  <div className="cal-fill is-violet" style={{ height: `${Math.max(12, mrrPct)}%` }} />
                </div>
                <span>MRR</span>
                <strong>$142K</strong>
              </div>
              <div className="reactor-col">
                <div className="cal-track">
                  <div className="cal-fill is-gold" style={{ height: `${alphaPct}%` }} />
                </div>
                <span>ALPHA</span>
                <strong>{Math.round(alphaPct)}%</strong>
              </div>
            </div>

            <div className="chaos-console">
              <button
                type="button"
                className={`chaos-btn ${neuralStorm ? 'is-storm' : ''}`}
                onClick={() => {
                  setNeuralStorm((v) => !v);
                  triggerGlitch();
                  synthAudio.playLightningCrackle();
                }}
                title="Unleash continuous 3D synaptic lightning bolts & gyro overdrive"
              >
                <CloudLightning size={11} /> STORM
              </button>
              <button
                type="button"
                className={`chaos-btn ${cortexDive ? 'is-active' : ''}`}
                onClick={() => setCortexDive((v) => !v)}
                title="Cinematic camera fly-through into the holographic cortex"
              >
                <Compass size={11} /> DIVE
              </button>
              <button
                type="button"
                className={`chaos-btn ${matrixRain ? 'is-active' : ''}`}
                onClick={() => setMatrixRain((v) => !v)}
                title="Toggle live Matrix alpha rain"
              >
                <Cpu size={11} /> MATRIX
              </button>
              <button
                type="button"
                className={`chaos-btn ${recalibrating ? 'is-storm' : ''}`}
                onClick={handleRecalibrate}
                title="Run full-screen holographic laser recalibration sweep"
              >
                <RefreshCw size={11} /> CALIBRATE
              </button>
            </div>

            {wideMode && (
              <div className="hud-panel" style={{ padding: '6px 9px', gap: 4 }}>
                <span className="panel-meta">
                  <Radio size={10} /> BLOOM {bloomStrength.toFixed(2)}
                </span>
                <input
                  type="range"
                  min={0.2}
                  max={1.4}
                  step={0.05}
                  value={bloomStrength}
                  onChange={(e) => setBloomStrength(Number(e.target.value))}
                  style={{ width: 96, accentColor: '#00f0ff' }}
                />
              </div>
            )}
          </div>

          {toast && <div className="synth-toast">{toast}</div>}

          {(activeTab === 'biometric' || mobileSheet === 'biometric') && (
            <BiometricOverlay
              telemetry={telemetry}
              brainData={brainData}
              onClose={() => {
                setActiveTab('intake');
                setMobileSheet('brain');
              }}
            />
          )}

          {(activeTab === 'index' || mobileSheet === 'index') && (
            <QuantumIndexOverlay
              brainData={effectiveBrainData}
              onSelectNode={handleSelectNode}
              onClose={() => {
                setActiveTab('intake');
                setMobileSheet('brain');
              }}
            />
          )}

          {/* Mobile-only slide-up telemetry drawer containing all 6 live panels + drones */}
          {mobileSheet === 'telemetry' && (
            <div className="mobile-telemetry-drawer">
              <div className="panel-header">
                <span className="panel-title">LIVE TELEMETRY // ALL 6 CORTEX PANELS</span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setMobileSheet('brain')}
                >
                  <X size={12} /> CLOSE
                </button>
              </div>
              <div className="mobile-drawer-scroll">
                <RightPanels
                  telemetry={telemetry}
                  commitVelocity={brainData?.commitVelocity ?? []}
                  totalOpenIssues={brainData?.stats.totalOpenIssues ?? 420}
                  runningContainers={brainData?.stats.runningContainers ?? 14}
                  totalContainers={brainData?.stats.totalContainers ?? 14}
                  overdrive={overdrive || neuralStorm}
                />
                <LeftPanels
                  telemetry={telemetry}
                  timers={brainData?.timers ?? []}
                  recentCommits={brainData?.recentCommits ?? []}
                  extraLogs={extraLogs}
                  onSelectNode={handleSelectNode}
                />
                <div className="hud-panel" style={{ padding: '8px 10px', gap: 6 }}>
                  <div className="flank-title">SUB-AGENT DRONES (TAP TO PING)</div>
                  <div className="agent-grid">
                    {COUNCIL_AGENTS.map((ag, idx) => (
                      <button
                        key={ag.id}
                        type="button"
                        className="agent-pill"
                        style={{ padding: '6px 8px', fontSize: 10 }}
                        onClick={() => handlePingAgent(idx)}
                      >
                        <span
                          className="agent-led"
                          style={{ background: ag.color, boxShadow: `0 0 6px ${ag.color}` }}
                        />
                        {ag.id}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {selectedNode && activeTab !== 'biometric' && activeTab !== 'index' && mobileSheet === 'brain' && (
            <NodeInspector
              node={selectedNode}
              connectedNodes={connectedNodes}
              onClose={() => setSelectedNodeId(null)}
              onSelectNode={handleSelectNode}
              onFirePulse={handleFirePulse}
              onDeleteThought={handleDeleteThought}
            />
          )}
        </div>

        <RightPanels
          telemetry={telemetry}
          commitVelocity={brainData?.commitVelocity ?? []}
          totalOpenIssues={brainData?.stats.totalOpenIssues ?? 420}
          runningContainers={brainData?.stats.runningContainers ?? 14}
          totalContainers={brainData?.stats.totalContainers ?? 14}
          overdrive={overdrive || neuralStorm}
        />
      </main>

      {/* Bottom Command Bar */}
      <BottomBar
        telemetry={telemetry}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSynthesizeSubmit={handleSynthesizeSubmit}
        onTriggerShockwave={handleTriggerShockwave}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        autoOrbit={autoOrbit}
        onToggleAutoOrbit={() => setAutoOrbit((v) => !v)}
        overdrive={overdrive}
        onToggleOverdrive={() => {
          setOverdrive((v) => !v);
          triggerGlitch();
        }}
        mobileSheet={mobileSheet}
        onSelectMobileSheet={handleSelectMobileSheet}
      />
    </div>
  );
};
