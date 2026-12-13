import React, { useState } from 'react';
import {
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Droplets,
  GraduationCap,
  PlugZap,
  Star,
  X,
} from 'lucide-react';
import { RealityCard } from './RealityCard';
import { DoubtBuster } from './DoubtBuster';
import type { AIConfig, RealityCardData } from '../types/uc';

interface ServiceDetailSheetProps {
  data: RealityCardData;
  addedAddOnLabels: string[];
  isAdded: boolean;
  aiConfig: AIConfig;
  onToggleAdd: () => void;
  onToggleRefinementChip: (chipId: string) => void;
  onToggleAddOn: (label: string, linkedServiceId?: string) => void;
  onPreviewService: (serviceId: string) => void;
  onSavePlan: () => void;
  onClose: () => void;
}

export const ServiceDetailSheet: React.FC<ServiceDetailSheetProps> = ({
  data,
  addedAddOnLabels,
  isAdded,
  aiConfig,
  onToggleAdd,
  onToggleRefinementChip,
  onToggleAddOn,
  onPreviewService,
  onSavePlan,
  onClose,
}) => {
  const [summaryOpen, setSummaryOpen] = useState(false);
  const svc = data.primary_service;

  const howItWorksSteps = svc.included_tasks.slice(0, 4).map((task, idx) => ({
    num: idx + 1,
    title: task,
    desc:
      idx === 0
        ? 'Done with safe, non-harsh kitchen cleaners and steam/scrubbers.'
        : idx === 1
          ? 'Targeted grease and oil stain removal without scratching surfaces.'
          : 'Final wipe-down and check before handover.',
  }));

  return (
    <div
      className="uc-dropsheet-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${svc.service_name} details`}
    >
      {/* Floating X Close button above sheet (matches UC screenshots) */}
      <div className="uc-dropsheet-close-wrap">
        <button
          type="button"
          className="uc-dropsheet-close"
          onClick={onClose}
          aria-label="Close service details"
        >
          <X size={18} />
        </button>
      </div>

      <div className="uc-dropsheet-body" onClick={(e) => e.stopPropagation()}>
        {/* 1. UPFRONT SUMMARY DROPDOWN (native UC flat styling, closed initially) */}
        <div className="uc-dropsheet-section">
          <button
            type="button"
            className={`uc-summary-toggle ${summaryOpen ? 'open' : ''}`}
            onClick={() => setSummaryOpen((prev) => !prev)}
            aria-expanded={summaryOpen}
          >
            <span>
              {summaryOpen
                ? 'Upfront Summary (Tap to hide)'
                : 'Upfront Summary (Tap to show)'}
            </span>
            {summaryOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {summaryOpen && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="chip-wrap">
                {data.refinement_chips.slice(0, 4).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    className={`uc-chip-neutral ${chip.active ? 'active' : ''}`}
                    onClick={() => onToggleRefinementChip(chip.id)}
                    title={chip.effect}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <RealityCard
                data={data}
                addedAddOnLabels={addedAddOnLabels}
                onToggleAddOn={onToggleAddOn}
                onPreviewService={onPreviewService}
              />
            </div>
          )}
        </div>

        {/* 2. HOW IT WORKS (UC numbered steps) */}
        <div className="uc-dropsheet-section">
          <h2 className="uc-dropsheet-h2">How it works</h2>
          <div className="uc-timeline">
            {howItWorksSteps.map((step) => (
              <div key={step.num} className="uc-timeline-step">
                <div className="uc-timeline-num">{step.num}</div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--uc-text)' }}>
                    {step.title}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--uc-text-muted)', marginTop: 2 }}>
                    {step.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. WHAT IS NOT COVERED (matches UC red X list) */}
        <div className="uc-dropsheet-section">
          <h2 className="uc-dropsheet-h2">What is not covered</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {svc.excluded_tasks.map((ex, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 13.5, color: 'var(--uc-text-muted)' }}>
                <X size={16} style={{ color: 'var(--uc-red)', flexShrink: 0, marginTop: 2 }} />
                <span>{ex}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 4. OUR CLEANING EQUIPMENTS & WHAT WE WILL NEED FROM YOU */}
        <div className="uc-dropsheet-section">
          <h2 className="uc-dropsheet-h2">Our cleaning equipments</h2>
          <div className="uc-equip-box">
            <img
              src="./images/steam-cleaner.jpg"
              alt="Steam cleaner, nozzles and microfibre cloths"
              className="uc-equip-img"
            />
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--uc-text)' }}>
                Steam cleaner &amp; microfibre kit
              </div>
              <div style={{ fontSize: 12, color: 'var(--uc-text-muted)', marginTop: 2 }}>
                Includes multiple cleaning heads, non-scratch sponges &amp; safe degreasers.
              </div>
            </div>
          </div>

          <h2 className="uc-dropsheet-h2" style={{ marginTop: 4 }}>What we will need from you</h2>
          <div className="uc-need-grid">
            <div className="uc-need-tile">
              <Droplets size={22} />
              <span>Bucket &amp; water</span>
            </div>
            <div className="uc-need-tile">
              <PlugZap size={22} />
              <span>Power point</span>
            </div>
            <div className="uc-need-tile">
              <Award size={22} />
              <span>Ladder or Stool</span>
            </div>
          </div>
        </div>

        {/* 5. TOP CLEANERS & QUICK DOUBTS */}
        <div className="uc-dropsheet-section">
          <h2 className="uc-dropsheet-h2">Top cleaners</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: 'var(--uc-text-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <GraduationCap size={16} style={{ color: 'var(--uc-text)' }} />
              <span>Trained for 100+ hours on UC standards</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Star size={16} style={{ color: 'var(--uc-text)' }} />
              <span>{svc.public_rating_tier}</span>
            </div>
          </div>

          <div style={{ marginTop: 4 }}>
            <DoubtBuster
              service={svc}
              starterDoubts={data.starter_doubts}
              aiConfig={aiConfig}
            />
          </div>
        </div>

        {/* Sticky Drop Sheet Footer */}
        <div className="uc-dropsheet-footer">
          <button
            type="button"
            className="uc-float-add-btn"
            style={{
              marginTop: 0,
              height: 44,
              padding: '0 22px',
              boxShadow: 'none',
              background: isAdded ? 'var(--uc-accent-soft)' : '#ffffff',
              borderColor: isAdded ? 'var(--uc-accent)' : 'var(--uc-border)',
            }}
            onClick={onToggleAdd}
          >
            {isAdded ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Check size={14} /> Added
              </span>
            ) : (
              'Add'
            )}
          </button>
          <button
            type="button"
            className="primary-cta"
            style={{ flex: 1, height: 44 }}
            onClick={onSavePlan}
          >
            Save My Service Plan
          </button>
        </div>
      </div>
    </div>
  );
};
