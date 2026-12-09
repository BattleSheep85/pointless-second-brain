import React, { useEffect, useState } from 'react';
import { Activity, AlertTriangle, Brain, Volume2, VolumeX, Zap } from 'lucide-react';

export type HudTab = 'intake' | 'biometric' | 'index' | 'synapse';

interface TopBarProps {
  activeTab: HudTab;
  onSelectTab: (tab: HudTab) => void;
  runningContainers: number;
  totalProjects: number;
  dirtyRepos: number;
  audioOn: boolean;
  onToggleAudio: () => void;
  overdrive: boolean;
  onToggleOverdrive: () => void;
}

const TABS: { id: HudTab; label: string }[] = [
  { id: 'intake', label: 'NEURAL INTAKE' },
  { id: 'biometric', label: 'BIOMETRIC SYNC' },
  { id: 'index', label: 'QUANTUM INDEX' },
  { id: 'synapse', label: 'SYNAPSE MAP' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  runningContainers,
  totalProjects,
  dirtyRepos,
  audioOn,
  onToggleAudio,
  overdrive,
  onToggleOverdrive,
}) => {
  const [clock, setClock] = useState(() => new Date().toLocaleTimeString('en-US', { hour12: false }));

  useEffect(() => {
    const id = setInterval(() => {
      setClock(new Date().toLocaleTimeString('en-US', { hour12: false }));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="top-bar">
      <div className="brand-block">
        <div className="brand-icon" aria-hidden="true">
          <Brain size={17} />
        </div>
        <div>
          <div className="brand-title">SECOND BRAIN</div>
          <div className="brand-sub">
            APEX-MIND-01 · {totalProjects} FUNNELS · $142K/MO MRR
          </div>
        </div>
      </div>

      <nav className="nav-tabs" aria-label="Neural Cockpit Views">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`nav-tab ${activeTab === t.id ? 'is-active' : ''}`}
            onClick={() => onSelectTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div className="top-right">
        {dirtyRepos > 0 && (
          <button
            type="button"
            className="icon-btn is-warn"
            onClick={() => onSelectTab('index')}
            title={`${dirtyRepos} unmonetized high-ticket leads`}
          >
            <AlertTriangle size={12} />
            {dirtyRepos} UNMONETIZED
          </button>
        )}
        <span className="hud-clock">{clock}</span>
        <Activity size={16} color="#00f0ff" />
        <button
          type="button"
          className={`icon-btn ${audioOn ? 'is-on' : ''}`}
          onClick={onToggleAudio}
          title="Toggle procedural cockpit synth hum and pings"
        >
          {audioOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
          {audioOn ? 'SYNTH ON' : 'AUDIO'}
        </button>
        <button
          type="button"
          className={`icon-btn ${overdrive ? 'is-alert' : ''}`}
          onClick={onToggleOverdrive}
          title="Toggle pointless visual overdrive"
        >
          <Zap size={13} />
          {overdrive ? 'OVERDRIVE' : 'BOOST'}
        </button>
      </div>
    </header>
  );
};
