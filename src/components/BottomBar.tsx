import React, { useEffect, useRef } from 'react';
import { Power, Sparkles } from 'lucide-react';
import type { TelemetryPayload } from '../types';

export type MobileSheet = 'brain' | 'telemetry' | 'biometric' | 'index';

interface BottomBarProps {
  telemetry: TelemetryPayload | null;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSynthesizeSubmit: (text: string) => void;
  onTriggerShockwave: () => void;
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  autoOrbit: boolean;
  onToggleAutoOrbit: () => void;
  overdrive: boolean;
  onToggleOverdrive: () => void;
  mobileSheet: MobileSheet;
  onSelectMobileSheet: (sheet: MobileSheet) => void;
}

const CATEGORIES = [
  { id: 'all', label: 'ALL' },
  { id: 'crypto', label: 'CRYPTO' },
  { id: 'agency', label: 'AGENCY' },
  { id: 'dropship', label: 'DROPSHIP' },
  { id: 'mindset', label: 'MINDSET' },
  { id: 'thought', label: 'ALPHA' },
];

function formatUptime(sec: number): string {
  const days = Math.floor(sec / 86400);
  const hrs = Math.floor((sec % 86400) / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  if (days > 0) return `${days}d ${hrs}h ${mins}m`;
  return `${hrs}h ${mins}m`;
}

export const BottomBar: React.FC<BottomBarProps> = ({
  telemetry,
  searchQuery,
  onSearchChange,
  onSynthesizeSubmit,
  onTriggerShockwave,
  activeCategory,
  onSelectCategory,
  autoOrbit,
  onToggleAutoOrbit,
  overdrive,
  onToggleOverdrive,
  mobileSheet,
  onSelectMobileSheet,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Press '/' anywhere to focus the SYNTHESIZE CONSCIOUSNESS command bar
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      onSynthesizeSubmit(trimmed);
    } else {
      onTriggerShockwave();
    }
  };

  const eqHeights = (telemetry?.cpuCores ?? [22, 48, 35, 65, 30, 52, 74, 40, 28, 60, 44, 32]).slice(0, 12);

  return (
    <footer className="bottom-bar">
      <div className="bottom-left">
        <div className="status-lines">
          <div>
            STATUS: <strong>{overdrive ? 'GODMODE OVERDRIVE' : 'MONETIZATION LOCKED'}</strong>
          </div>
          <div>
            STREAK {formatUptime(telemetry?.uptimeSeconds ?? 0)} · ROAS 11.4x
          </div>
        </div>

        <div className="filter-pills">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`filter-pill ${activeCategory === c.id ? 'is-active' : ''}`}
              onClick={() => onSelectCategory(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="synth-center">
        <form className="synth-form" onSubmit={handleSubmit}>
          <Sparkles size={14} color="#00f0ff" style={{ marginRight: 8, flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            className="synth-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="SYNTHESIZE ALPHA OR ADD THOUGHT..."
            aria-label="Synthesize Consciousness Command Input"
          />
          <button type="submit" className="synth-btn">
            {searchQuery.trim() ? 'INJECT NODE' : 'SYNTHESIZE'}
          </button>
        </form>

        <button
          type="button"
          className="icon-btn is-on"
          style={{ height: 34, width: 34, justifyContent: 'center', padding: 0 }}
          onClick={onTriggerShockwave}
          title="Fire full-cortex synthesis shockwave"
          aria-label="Fire Synthesis Shockwave"
        >
          <Power size={15} />
        </button>
      </div>

      <div className="bottom-right">
        <div className="mini-eq" title="Live 12x Leverage Grindset Equalizer">
          {eqHeights.map((v, i) => (
            <div
              key={i}
              className="mini-eq-bar"
              style={{ height: `${Math.max(18, Math.min(100, v * 1.4 + 14))}%` }}
            />
          ))}
        </div>

        <div className="toggle-group">
          <label className="toggle-item">
            <span>ORBIT</span>
            <button
              type="button"
              className={`hud-toggle ${autoOrbit ? 'is-on' : ''}`}
              onClick={onToggleAutoOrbit}
              aria-label="Toggle Auto Orbit"
            />
          </label>
          <label className="toggle-item">
            <span>OVERDRIVE</span>
            <button
              type="button"
              className={`hud-toggle ${overdrive ? 'is-on' : ''}`}
              onClick={onToggleOverdrive}
              aria-label="Toggle Overdrive"
            />
          </label>
        </div>
      </div>

      {/* Mobile-only 4-tab view switcher */}
      <nav className="mobile-nav-row" aria-label="Mobile Cockpit Views">
        {(
          [
            { id: 'brain', label: '3D BRAIN' },
            { id: 'telemetry', label: 'TELEMETRY' },
            { id: 'biometric', label: 'BIOHACK' },
            { id: 'index', label: 'INDEX' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            className={`mobile-nav-btn ${mobileSheet === item.id ? 'is-active' : ''}`}
            onClick={() => onSelectMobileSheet(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </footer>
  );
};
