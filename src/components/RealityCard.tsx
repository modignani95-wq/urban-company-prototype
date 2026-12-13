import React from 'react';
import {
  Check,
  ListChecks,
  Sparkles,
  IndianRupee,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  XCircle,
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

  const friendlyFeeLabel =
    fee_model === 'Fixed Upfront Rate'
      ? 'Fixed Price (No Surprises)'
      : 'Check-up Fee + Rate Card';

  return (
    <article className="reality-card" aria-label="5-Point Service Overview">
      <div className="reality-header">
        <div className="reality-badges">
          {is_bundle_match && (
            <span className="badge-bundle">{bundle_badge_text || 'Combo Bundle'}</span>
          )}
          {split_alert.required && (
            <span
              className="badge-bundle"
              style={{ background: 'var(--uc-amber-soft)', color: 'var(--uc-amber)' }}
            >
              2 Separate Visits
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
        {/* 1. What's Included & Excluded */}
        <div className="reality-row">
          <div className="row-icon" style={{ background: 'var(--uc-green-soft)', color: 'var(--uc-green)' }}>
            <Sparkles size={15} />
          </div>
          <div className="row-body">
            <h3 className="row-title">1. What&apos;s Included &amp; What&apos;s Not</h3>
            <div className="scope-list">
              {scope_items.map((item, idx) => {
                const isAdded =
                  item.add_on_label && addedAddOnLabels.includes(item.add_on_label);
                return (
                  <div key={`${item.label}-${idx}`} className="scope-item">
                    <div className="scope-left">
                      {item.status === 'included' ? (
                        <CheckCircle2 size={15} className="scope-check" />
                      ) : (
                        <XCircle size={15} className="scope-cross" />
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
                        {isAdded ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                            <Check size={11} /> Added
                          </span>
                        ) : (
                          item.add_on_label
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2. What You Do Before & After */}
        <div className="reality-row">
          <div className="row-icon" style={{ background: '#fdf6e7', color: '#9a5b00' }}>
            <ListChecks size={15} />
          </div>
          <div className="row-body">
            <h3 className="row-title">2. What You Do Before &amp; After</h3>
            <p className="row-text">
              <strong>Before:</strong> {prep_summary}
            </p>
            <p className="row-subtext">
              <strong>After:</strong> {drying_window}
            </p>
          </div>
        </div>

        {/* 3. How Pricing Works */}
        <div className="reality-row">
          <div className="row-icon" style={{ background: 'var(--uc-accent-soft)', color: 'var(--uc-accent)' }}>
            <IndianRupee size={15} />
          </div>
          <div className="row-body">
            <h3 className="row-title">3. How Pricing Works</h3>
            <span
              className={`fee-pill ${
                fee_model === 'Fixed Upfront Rate' ? 'fixed' : 'ratecard'
              }`}
            >
              {friendlyFeeLabel}
            </span>
            <p className="row-text" style={{ fontSize: 12.5, color: 'var(--uc-text-muted)' }}>
              {fee_detail}
            </p>
          </div>
        </div>

        {/* 4. Time & Visits */}
        <div className="reality-row">
          <div className="row-icon">
            <Clock size={15} />
          </div>
          <div className="row-body">
            <h3 className="row-title">4. Time &amp; Visits Needed</h3>
            <p className="row-text">
              <strong>Takes about:</strong> {estimated_duration}
            </p>
            {split_alert.required && (
              <div className="split-alert-box">
                <strong style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <AlertTriangle size={13} /> Which Visit to Book First
                </strong>
                <span>{split_alert.order_instruction}</span>
              </div>
            )}
          </div>
        </div>

        {/* 5. Safety & Often Booked Next */}
        <div className="reality-row">
          <div className="row-icon" style={{ background: 'var(--uc-green-soft)', color: 'var(--uc-green)' }}>
            <ShieldCheck size={15} />
          </div>
          <div className="row-body">
            <h3 className="row-title">5. Safety &amp; Often Booked Next</h3>
            <p className="row-text" style={{ fontSize: 12.5 }}>
              {trust_note}
            </p>
            {paired_services.length > 0 && (
              <div style={{ marginTop: 7 }}>
                <div style={{ fontSize: 11.5, color: 'var(--uc-text-subtle)', marginBottom: 4 }}>
                  People also check:
                </div>
                <div className="paired-links" style={{ marginTop: 0 }}>
                  {paired_services.map((ps) => (
                    <button
                      key={ps.service_id}
                      type="button"
                      className="paired-chip"
                      onClick={() => onPreviewService(ps.service_id)}
                    >
                      <span>{ps.category}</span>
                      <span className="paired-preview-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                        View <ArrowRight size={11} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
