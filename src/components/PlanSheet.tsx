import React, { useState } from 'react';
import { Check, Copy, X, CheckSquare, Square } from 'lucide-react';
import type { RealityCardData } from '../types/uc';

interface PlanSheetProps {
  data: RealityCardData;
  addedAddOnLabels: string[];
  onClose: () => void;
}

export const PlanSheet: React.FC<PlanSheetProps> = ({
  data,
  addedAddOnLabels,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const prepSteps = [
    data.prep_summary,
    ...data.secondary_services.map((s) => `${s.category}: ${s.prep_required}`),
    `Post-service readiness: ${data.drying_window}`,
  ];

  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const toggleCheck = (idx: number) => {
    setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const selectedNames = [
    data.primary_service.service_name,
    ...data.secondary_services.map((s) => s.service_name),
  ];

  const visitOrderText = data.split_alert.required
    ? data.split_alert.order_instruction
    : `Single UC Visit — ${data.primary_service.category} (${data.estimated_duration})`;

  const handleCopy = async () => {
    const planText = [
      `UC SERVICE PLAN`,
      `Selected: ${selectedNames.join(' + ')}`,
      addedAddOnLabels.length > 0 ? `Add-Ons: ${addedAddOnLabels.join(', ')}` : null,
      `Fee Model: ${data.fee_model}`,
      `Visit Order: ${visitOrderText}`,
      `Prep Checklist:`,
      ...prepSteps.map((s) => `- ${s}`),
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(planText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className="sheet-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Saved Service Plan">
      <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Your UC Service Plan</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div>
          <div className="row-label">Selected Service / Bundle</div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>
            {selectedNames.join(' + ')}
          </div>
          {data.is_bundle_match && (
            <span className="badge-bundle" style={{ marginTop: 4, display: 'inline-block' }}>
              Bundle Match
            </span>
          )}
        </div>

        {addedAddOnLabels.length > 0 && (
          <div>
            <div className="row-label">Included Add-Ons</div>
            <div className="chip-wrap">
              {addedAddOnLabels.map((lbl) => (
                <span key={lbl} className="refine-chip active">
                  {lbl.replace(/^\+\s*Add\s*/i, '✓ ')}
                </span>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="row-label">Recommended Visit Order</div>
          <div
            style={{
              fontSize: 13,
              padding: '9px 11px',
              borderRadius: 10,
              background: data.split_alert.required ? 'var(--uc-amber-soft)' : 'var(--uc-surface)',
              color: data.split_alert.required ? '#6b3f00' : 'var(--uc-text)',
            }}
          >
            {visitOrderText}
          </div>
        </div>

        <div>
          <div className="row-label">Personal Prep Checklist</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {prepSteps.map((step, i) => (
              <div key={i} className="checklist-item" onClick={() => toggleCheck(i)}>
                {checked[i] ? (
                  <CheckSquare size={16} style={{ color: 'var(--uc-green)', flexShrink: 0, marginTop: 1 }} />
                ) : (
                  <Square size={16} style={{ color: 'var(--uc-text-subtle)', flexShrink: 0, marginTop: 1 }} />
                )}
                <span style={{ textDecoration: checked[i] ? 'line-through' : 'none', color: checked[i] ? 'var(--uc-text-subtle)' : 'var(--uc-text)' }}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>

        <button type="button" className="primary-cta" onClick={handleCopy}>
          {copied ? (
            <>
              <Check size={16} /> Copied Plan for UC App!
            </>
          ) : (
            <>
              <Copy size={16} /> Copy Plan for UC App
            </>
          )}
        </button>
      </div>
    </div>
  );
};
