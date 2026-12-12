import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import type { AIConfig, AIProvider } from '../types/uc';

interface AISettingsModalProps {
  config: AIConfig;
  onSave: (next: AIConfig) => void;
  onClose: () => void;
}

export const AISettingsModal: React.FC<AISettingsModalProps> = ({
  config,
  onSave,
  onClose,
}) => {
  const [provider, setProvider] = useState<AIProvider>(config.provider);
  const [apiKey, setApiKey] = useState<string>(config.apiKey);

  return (
    <div className="sheet-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="AI Engine Settings">
      <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={16} style={{ color: 'var(--uc-accent)' }} /> Hybrid AI Router
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--uc-text-muted)', lineHeight: 1.45 }}>
          Works out of the box with the built-in <strong>Catalog-Grounded Router</strong>. Optionally add a Gemini or OpenAI key for live multimodal photo-to-scope and custom doubt reasoning. Keys stay in your browser session only.
        </p>

        <div>
          <div className="row-label">Provider</div>
          <div className="chip-wrap">
            {(['auto', 'gemini', 'openai'] as AIProvider[]).map((p) => (
              <button
                key={p}
                type="button"
                className={`refine-chip ${provider === p ? 'active' : ''}`}
                onClick={() => setProvider(p)}
              >
                {p === 'auto' ? 'Auto-detect' : p === 'gemini' ? 'Gemini (Multimodal)' : 'OpenAI (GPT-4o-mini)'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="row-label">API Key (Optional)</div>
          <input
            type="password"
            className="doubt-input"
            style={{ width: '100%' }}
            placeholder="AIza... or sk-..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {apiKey && (
            <button
              type="button"
              className="refine-chip"
              onClick={() => {
                onSave({ provider: 'auto', apiKey: '' });
                onClose();
              }}
            >
              Clear Key
            </button>
          )}
          <button
            type="button"
            className="primary-cta"
            onClick={() => {
              onSave({ provider, apiKey: apiKey.trim() });
              onClose();
            }}
          >
            Save AI Settings
          </button>
        </div>
      </div>
    </div>
  );
};
