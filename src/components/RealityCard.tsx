import React from 'react';
import {
  Check,
  X,
  ClipboardList,
  IndianRupee,
  Clock,
  ShieldCheck,
  Layers,
  AlertTriangle,
} from 'lucide-react';
import type { RealityCardData } from '../types/uc';

interface RealityCardProps {
  data: RealityCardData;
  addedAddOnLabels: string[];
  onToggleAddOn: (label: string, linkedServiceId?: string) => void;
  onPreviewService: (serviceId: string) => void;
}

export const RealityCard: React.FC<RealityCardProps> = ({
  data,
  addedAddOnLabels,
  onToggleAddOn,
  onPreviewService,
}) => {
  const {
    primary_service,
    secondary_services,
    is_bundle_match,
    bundle_badge_text,
    scope_items,
    prep_summary,
    drying_window,
    fee_model,
    fee_detail,
    estimated_duration,
    split_alert,
    trust_note,
    paired_services,
    reasoning_note,
  } = data;

  return (
    <article className="reality-card" aria-label="5-Second Reality Card">
      <div className="reality-header">
        <div className="reality-badges">
          {is_bundle_match && (
            <span className="badge-bundle">{bundle_badge_text || 'UC Bundle Match'}</span>
          )}
          {split_alert.required && (
            <span
              className="badge-bundle"
              style={{ background: 'var(--uc-amber-soft)', color: 'var(--uc-amber)' }}
            >
              2-Specialist Plan
            </span>
          )}
          <span className="badge-rating">{primary_service.public_rating_tier}</span>
        </div>

        <h2 className="reality-title">
          {primary_service.service_name}
          {secondary_services.length > 0 &&
            ` + ${secondary_services.map((s) => s.category).join(' & ')}`}
        </h2>

        {reasoning_note && <p className="reality-reasoning">{reasoning_note}</p>}
      </div>

      <div className="reality-rows">
        {/* Row 1: Scope Reality */}
        <div className="reality-row">
          <div className="row-icon">
            <Layers size={15} />
          </div>
          <div className="row-body">
            <h3 className="row-title">1. Scope Reality</h3>
            <div className="scope-list">
              {scope_items.map((item, idx) => {
                const isAdded =
                  item.add_on_label && addedAddOnLabels.includes(item.add_on_label);
                return (
                  <div key={`${item.label}-${idx}`} className="scope-item">
                    <div className="scope-left">
                      {item.status === 'included' ? (
                        <Check size={15} className="scope-check" />
                      ) : (
                        <X size={15} className="scope-cross" />
                      )}
                      <span
                        className={
                          item.status === 'excluded' && !isAdded ? 'scope-text-excluded' : ''
                        }
                      >
                        {item.label}
                      </span>
                    </div>
                    {item.status === 'excluded' && item.add_on_label && (
                      <button
                        type="button"
                        className={`mini-add-btn ${isAdded ? 'added' : ''}`}
                        onClick={() =>
                          onToggleAddOn(item.add_on_label!, item.linked_service_id)
                        }
                      >
                        {isAdded ? '✓ Added' : item.add_on_label}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 2: Prep & Aftermath */}
        <div className="reality-row">
          <div className="row-icon">
            <ClipboardList size={15} />
          </div>
          <div className="row-body">
            <h3 className="row-title">2. Prep &amp; Aftermath</h3>
            <p className="row-text">{prep_summary}</p>
            <p className="row-subtext">{drying_window}</p>
          </div>
        </div>

        {/* Row 3: Fee Reality */}
        <div className="reality-row">
          <div className="row-icon">
            <IndianRupee size={15} />
          </div>
          <div className="row-body">
            <h3 className="row-title">3. Fee Reality</h3>
            <span
              className={`fee-pill ${
                fee_model === 'Fixed Upfront Rate' ? 'fixed' : 'ratecard'
              }`}
            >
              {fee_model}
            </span>
            <p className="row-text" style={{ fontSize: 12.5, color: 'var(--uc-text-muted)' }}>
              {fee_detail}
            </p>
          </div>
        </div>

        {/* Row 4: Time & Visit Reality */}
        <div className="reality-row">
          <div className="row-icon">
            <Clock size={15} />
          </div>
          <div className="row-body">
            <h3 className="row-title">4. Time &amp; Visit Reality</h3>
            <p className="row-text">
              <strong>Est. Duration:</strong> {estimated_duration}
            </p>
            {split_alert.required && (
              <div className="split-alert-box">
                <strong style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <AlertTriangle size={13} /> Split-Category Visit Order
                </strong>
                <span>{split_alert.order_instruction}</span>
              </div>
            )}
          </div>
        </div>

        {/* Row 5: Trust & Next-Need Pairing */}
        <div className="reality-row">
          <div className="row-icon">
            <ShieldCheck size={15} />
          </div>
          <div className="row-body">
            <h3 className="row-title">5. Trust &amp; Next-Need Pairing</h3>
            <p className="row-text" style={{ fontSize: 12.5 }}>
              {trust_note}
            </p>
            {paired_services.length > 0 && (
              <div className="paired-links">
                {paired_services.map((ps) => (
                  <button
                    key={ps.service_id}
                    type="button"
                    className="paired-chip"
                    onClick={() => onPreviewService(ps.service_id)}
                  >
                    <span>{ps.category}</span>
                    <span className="paired-preview-link">Preview Scope</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
