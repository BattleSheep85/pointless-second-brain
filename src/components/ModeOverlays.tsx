import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { BrainDataPayload, TelemetryPayload } from '../types';

interface BiometricOverlayProps {
  telemetry: TelemetryPayload | null;
  brainData: BrainDataPayload | null;
  onClose: () => void;
}

export const BiometricOverlay: React.FC<BiometricOverlayProps> = ({
  telemetry,
  brainData,
  onClose,
}) => {
  const cores = telemetry?.cpuCores ?? [];

  return (
    <div className="mode-overlay">
      <div className="panel-header">
        <span className="panel-title">BIOMETRIC SYNC // 10X BIOHACK &amp; EMPIRE TELEMETRY</span>
        <button type="button" className="icon-btn" onClick={onClose}>
          <X size={12} /> RETURN TO COCKPIT
        </button>
      </div>
      <div className="overlay-scroll">
        <div className="biometric-grid">
          <div className="bio-card">
            <h4>NEURAL GRINDSET CORES ({telemetry?.cpuModel ?? '12X LEVERAGE'})</h4>
            <div className="core-bars">
              {cores.map((pct, i) => (
                <div key={i} className="core-bar-item">
                  <div className="core-bar-track">
                    <div className="core-bar-fill" style={{ height: `${Math.max(6, pct)}%` }} />
                  </div>
                  <span>L{i + 1}</span>
                  <strong>{pct.toFixed(0)}%</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="bio-card">
            <h4>BIOHACK &amp; DOPAMINE PROTOCOL</h4>
            <div className="inspector-meta-row" style={{ gap: 8, marginBottom: 8 }}>
              <span className="chip">ICE BATH: 38.0°F</span>
              <span className="chip is-violet">RED LIGHT: 850nm</span>
              <span className="chip is-gold">CAFFEINE: 640 mg</span>
              <span className="chip">SLEEP: 3.5h (ELITE)</span>
              <span className="chip">CORTISOL: MONETIZED</span>
              <span className="chip">LION&apos;S MANE: 4000 mg</span>
              <span className="chip">TAX RATE: 0% (MANIFESTED)</span>
              <span className="chip">MINDSET: SOVEREIGN</span>
            </div>
            <div className="panel-meta">
              PROJECTED MRR: $142,800/mo · DROPSHIP ROAS: 11.4x · ATTENTION CAPTURE: 99.7%
            </div>
          </div>

          <div className="bio-card">
            <h4>OFFSHORE EMPIRE CLUSTERS</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(brainData?.clusters.endpoints ?? []).map((ep) => (
                <div
                  key={ep.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 12,
                    borderBottom: '1px solid rgba(0,240,255,0.12)',
                    paddingBottom: 6,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                  }}
                >
                  <strong style={{ color: '#00f0ff' }}>{ep.name}</strong>
                  <span>
                    {ep.running} FUNNELS LIVE · {ep.cpus}X LEVERAGE · {ep.memGB} GB ALPHA
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bio-card">
            <h4>DAILY GRINDSET RITUALS ({brainData?.timers.length ?? 0})</h4>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
              }}
            >
              {(brainData?.timers ?? []).slice(0, 10).map((tm) => (
                <div key={tm.unit} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#c8f1ff' }}>{tm.label}</span>
                  <span style={{ color: '#c084fc' }}>NEXT IN {tm.left}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface QuantumIndexOverlayProps {
  brainData: BrainDataPayload | null;
  onSelectNode: (nodeId: string) => void;
  onClose: () => void;
}

export const QuantumIndexOverlay: React.FC<QuantumIndexOverlayProps> = ({
  brainData,
  onSelectNode,
  onClose,
}) => {
  const [filter, setFilter] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'project' | 'stack' | 'thought'>('all');

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return (brainData?.nodes ?? []).filter((n) => {
      if (kindFilter !== 'all' && n.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        n.label.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q)
      );
    });
  }, [brainData, filter, kindFilter]);

  return (
    <div className="mode-overlay">
      <div className="panel-header" style={{ gap: 10 }}>
        <span className="panel-title" style={{ whiteSpace: 'nowrap' }}>
          QUANTUM INDEX // {filtered.length} EMPIRE ASSETS
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter funnels, crypto, mindset..."
            style={{
              background: 'rgba(3, 12, 24, 0.9)',
              border: '1px solid rgba(0,240,255,0.35)',
              borderRadius: 4,
              color: '#e2f6ff',
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              padding: '3px 8px',
              width: 210,
            }}
          />
          {(['all', 'project', 'stack', 'thought'] as const).map((k) => (
            <button
              key={k}
              type="button"
              className={`filter-pill ${kindFilter === k ? 'is-active' : ''}`}
              onClick={() => setKindFilter(k)}
            >
              {k === 'project' ? 'FUNNEL' : k.toUpperCase()}
            </button>
          ))}
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={12} /> CLOSE
          </button>
        </div>
      </div>

      <div className="overlay-scroll">
        <table className="index-table">
          <thead>
            <tr>
              <th style={{ width: '20%' }}>ASSET</th>
              <th style={{ width: '12%' }}>VERTICAL</th>
              <th style={{ width: '12%' }}>ACTIONS</th>
              <th style={{ width: '20%' }}>NODE</th>
              <th style={{ width: '36%' }}>MONETIZATION THESIS</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((n) => (
              <tr
                key={n.id}
                onClick={() => {
                  onSelectNode(n.id);
                  onClose();
                }}
              >
                <td style={{ color: '#00f0ff', fontWeight: 600 }}>{n.label}</td>
                <td>{n.category}</td>
                <td>{n.openIssues > 0 ? `${n.openIssues} open` : '—'}</td>
                <td>{n.runsOn || 'Dubai Cloud'}</td>
                <td>{n.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
