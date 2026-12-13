import React from 'react';
import {
  Check,
  ListChecks,
  IndianRupee,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  X,
  ClipboardList,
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
    scope_items,
    prep_summary,
    drying_window,
    fee_model,
    fee_detail,
    public_starting_price,
    post_service_price_change,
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
    <div className="uc-native-summary" aria-label="Upfront Service Summary">
      <div className="uc-native-summary-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {is_bundle_match && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 7px',
                borderRadius: 5,
                background: '#eaf7f0',
                color: '#0b7a4b',
              }}
            >
              COMBO BUNDLE
            </span>
          )}
          {split_alert.required && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 7px',
                borderRadius: 5,
                background: '#fff6e5',
                color: '#9a5b00',
              }}
            >
              2 Separate Visits
            </span>
          )}
          <span style={{ fontSize: 12, color: '#5c5c66', fontWeight: 500 }}>
            ★ {primary_service.public_rating_tier}
          </span>
        </div>

        <h3 className="uc-native-summary-title">
          {primary_service.service_name}
          {secondary_services.length > 0 &&
            ` + ${secondary_services.map((s) => s.category).join(' & ')}`}
        </h3>
        {reasoning_note && <p className="uc-native-summary-sub">{reasoning_note}</p>}
      </div>

      {/* 1. What's included & what's not */}
      <div className="uc-native-row">
        <div className="uc-native-icon">
          <ListChecks size={16} />
        </div>
        <div className="row-body">
          <h4 className="uc-native-heading">What&apos;s included &amp; what&apos;s not</h4>
          <div className="scope-list">
            {scope_items.map((item, idx) => {
              const isAdded =
                item.add_on_label && addedAddOnLabels.includes(item.add_on_label);
              return (
                <div key={`${item.label}-${idx}`} className="scope-item">
                  <div className="scope-left">
                    {item.status === 'included' ? (
                      <Check size={15} style={{ color: '#0b7a4b', flexShrink: 0, marginTop: 2 }} />
                    ) : (
                      <X size={15} style={{ color: '#c93636', flexShrink: 0, marginTop: 2 }} />
                    )}
                    <span style={{ color: item.status === 'excluded' && !isAdded ? '#5c5c66' : '#0f0f10' }}>
                      {item.label}
                    </span>
                  </div>
                  {item.status === 'excluded' && item.add_on_label && (
                    <button
                      type="button"
                      className="uc-native-link"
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

      {/* 2. Before & after you book */}
      <div className="uc-native-row">
        <div className="uc-native-icon">
          <ClipboardList size={16} />
        </div>
        <div className="row-body">
          <h4 className="uc-native-heading">What you do before &amp; after</h4>
          <p className="row-text">
            <strong>Before:</strong> {prep_summary}
          </p>
          <p className="row-subtext">
            <strong>After:</strong> {drying_window}
          </p>
        </div>
      </div>

      {/* 3. How pricing works */}
      <div className="uc-native-row">
        <div className="uc-native-icon">
          <IndianRupee size={16} />
        </div>
        <div className="row-body">
          <h4 className="uc-native-heading">How pricing works</h4>
          <p className="row-text" style={{ fontWeight: 700, fontSize: 14 }}>
            {public_starting_price} · {friendlyFeeLabel}
          </p>
          <p className="row-subtext">{fee_detail}</p>
          <p
            className="row-subtext"
            style={{
              marginTop: 5,
              fontWeight: 600,
              color: fee_model === 'Fixed Upfront Rate' ? '#0b7a4b' : '#9a5b00',
            }}
          >
            {post_service_price_change}
          </p>
        </div>
      </div>

      {/* 4. Time & visits needed */}
      <div className="uc-native-row">
        <div className="uc-native-icon">
          <Clock size={16} />
        </div>
        <div className="row-body">
          <h4 className="uc-native-heading">Time &amp; visits needed</h4>
          <p className="row-text">Takes about {estimated_duration}</p>
          {split_alert.required && (
            <div className="split-alert-box">
              <strong style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <AlertTriangle size={13} /> Which visit to book first
              </strong>
              <span>{split_alert.order_instruction}</span>
            </div>
          )}
        </div>
      </div>

      {/* 5. Safety & often booked next */}
      <div className="uc-native-row">
        <div className="uc-native-icon">
          <ShieldCheck size={16} />
        </div>
        <div className="row-body">
          <h4 className="uc-native-heading">Safety &amp; often booked next</h4>
          <p className="row-text" style={{ fontSize: 12.5, color: '#5c5c66' }}>
            {trust_note}
          </p>
          {paired_services.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 7 }}>
              {paired_services.map((ps) => (
                <button
                  key={ps.service_id}
                  type="button"
                  className="uc-native-link"
                  onClick={() => onPreviewService(ps.service_id)}
                >
                  <span>{ps.category}</span>
                  <ArrowRight size={12} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
