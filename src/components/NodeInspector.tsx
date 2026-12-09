import React from 'react';
import { Trash2, X, Zap } from 'lucide-react';
import type { BrainNode } from '../types';

interface NodeInspectorProps {
  node: BrainNode;
  connectedNodes: BrainNode[];
  onClose: () => void;
  onSelectNode: (id: string) => void;
  onFirePulse: (id: string) => void;
  onDeleteThought: (id: string) => void;
}

export const NodeInspector: React.FC<NodeInspectorProps> = ({
  node,
  connectedNodes,
  onClose,
  onSelectNode,
  onFirePulse,
  onDeleteThought,
}) => {
  return (
    <section className="hud-panel node-inspector" aria-label="Node Inspector">
      <div className="panel-header">
        <span className="panel-title">
          <span style={{ color: '#00f0ff' }}>◈</span> {node.label}
          <span
            className={`chip ${
              node.kind === 'stack' ? 'is-violet' : node.kind === 'thought' ? 'is-gold' : ''
            }`}
            style={{ fontSize: 9, marginLeft: 4 }}
          >
            {node.category.toUpperCase()}
          </span>
        </span>
        <button
          type="button"
          className="icon-btn"
          onClick={onClose}
          style={{ height: 22, padding: '0 6px' }}
          aria-label="Close Node Inspector"
        >
          <X size={12} />
        </button>
      </div>

      <div className="inspector-body">
        <p className="inspector-summary">{node.summary}</p>

        <div className="inspector-meta-row">
          {node.localPath && <span className="chip">PATH: {node.localPath}</span>}
          {node.runsOn && <span className="chip is-violet">NODE: {node.runsOn}</span>}
          {(node.openIssues > 0 || node.closedIssues > 0) && (
            <span className="chip is-gold">
              TASKS: {node.openIssues} OPEN / {node.closedIssues} SHIPPED
            </span>
          )}
          {node.recentCommits.length > 0 && (
            <span className="chip">EVENTS: {node.recentCommits.length} RECENT</span>
          )}
        </div>

        {node.issueSamples.length > 0 && (
          <div>
            <div className="panel-meta" style={{ marginBottom: 3 }}>
              REVENUE ACTION ITEMS:
            </div>
            <ul className="inspector-list">
              {node.issueSamples.slice(0, 4).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {node.recentCommits.length > 0 && (
          <div>
            <div className="panel-meta" style={{ marginBottom: 3 }}>
              RECENT EXECUTION LOG:
            </div>
            <ul className="inspector-list">
              {node.recentCommits.slice(0, 3).map((c) => (
                <li key={c.hash}>
                  <code style={{ color: '#00f0ff' }}>{c.hash}</code> ({c.date.slice(0, 10)}) {c.subject}
                </li>
              ))}
            </ul>
          </div>
        )}

        {connectedNodes.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
            <span className="panel-meta">LINKED:</span>
            {connectedNodes.slice(0, 6).map((cn) => (
              <button
                key={cn.id}
                type="button"
                className="filter-pill"
                onClick={() => onSelectNode(cn.id)}
              >
                {cn.label}
              </button>
            ))}
          </div>
        )}

        <div className="inspector-actions">
          <button
            type="button"
            className="synth-btn"
            onClick={() => onFirePulse(node.id)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
          >
            <Zap size={12} /> FIRE SYNAPSE PULSE
          </button>
          {node.kind === 'thought' && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => onDeleteThought(node.id)}
              style={{ borderColor: 'rgba(244,63,94,0.55)', color: '#fda4af' }}
            >
              <Trash2 size={12} /> PURGE THOUGHT
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
