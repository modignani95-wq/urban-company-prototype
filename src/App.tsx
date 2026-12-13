import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookmarkCheck,
  Download,
  Menu,
  Search,
  Share2,
  Star,
} from 'lucide-react';
import { PlanSheet } from './components/PlanSheet';
import { AISettingsModal } from './components/AISettingsModal';
import { ServiceThumb } from './components/ServiceThumb';
import { ServiceDetailSheet } from './components/ServiceDetailSheet';
import {
  UC_CATALOG,
  applyRefinementChipToggle,
  buildRealityCardFromIds,
} from './services/hybridRouter';
import type { AIConfig, RealityCardData, UCServiceItem } from './types/uc';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const KITCHEN_TILES = [
  { id: 'value-packs', label: 'Value packs', variant: 'value-packs' as const },
  { id: 'chimney', label: 'Chimney cleaning', variant: 'chimney-deep-clean' as const },
  { id: 'complete', label: 'Complete kitchen cleaning', variant: 'kitchen-deep-clean' as const },
  { id: 'appliances', label: 'Appliance cleaning', variant: 'appliances' as const },
  { id: 'cabinets', label: 'Cabinets & tiles', variant: 'kitchen-express-exterior' as const },
  { id: 'mini', label: 'Mini services', variant: 'mini' as const },
] as const;

type TileId = (typeof KITCHEN_TILES)[number]['id'];

export function App() {
  const [activeTile, setActiveTile] = useState<TileId>('value-packs');
  const [detailSheetOpen, setDetailSheetOpen] = useState(false);
  const [realityData, setRealityData] = useState<RealityCardData | null>(null);
  const [addedAddOns, setAddedAddOns] = useState<string[]>([]);
  const [addedMicroIds, setAddedMicroIds] = useState<string[]>([]);
  const [showPlanSheet, setShowPlanSheet] = useState(false);
  const [showAISettings, setShowAISettings] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const [aiConfig, setAiConfig] = useState<AIConfig>(() => {
    const savedKey = sessionStorage.getItem('uc_guide_api_key') || '';
    const savedProvider =
      (sessionStorage.getItem('uc_guide_provider') as AIConfig['provider']) || 'auto';
    return { provider: savedProvider, apiKey: savedKey };
  });

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const handleSaveAIConfig = (next: AIConfig) => {
    setAiConfig(next);
    if (next.apiKey) {
      sessionStorage.setItem('uc_guide_api_key', next.apiKey);
      sessionStorage.setItem('uc_guide_provider', next.provider);
    } else {
      sessionStorage.removeItem('uc_guide_api_key');
      sessionStorage.removeItem('uc_guide_provider');
    }
  };

  const kitchenServices = useMemo(() => {
    const base = UC_CATALOG.filter(
      (item) =>
        item.category === 'Kitchen Cleaning' || item.service_id === 'chimney-deep-clean'
    );

    if (activeTile === 'chimney') {
      return base.filter(
        (s) =>
          s.service_id === 'chimney-deep-clean' || s.service_id === 'kitchen-chimney-bundle'
      );
    }
    if (activeTile === 'complete') {
      return base.filter((s) => s.service_id === 'kitchen-deep-clean');
    }
    if (activeTile === 'cabinets' || activeTile === 'mini') {
      return base.filter((s) => s.service_id === 'kitchen-express-exterior');
    }
    if (activeTile === 'appliances') {
      return UC_CATALOG.filter((s) => s.category === 'Appliance Repair');
    }
    return [...base].sort((a, b) => (a.is_bundle === b.is_bundle ? 0 : a.is_bundle ? -1 : 1));
  }, [activeTile]);

  const sectionHeading = useMemo(() => {
    const found = KITCHEN_TILES.find((t) => t.id === activeTile);
    return found ? found.label : 'Value packs';
  }, [activeTile]);

  const handleOpenServiceDropSheet = (svc: UCServiceItem) => {
    setAddedAddOns([]);
    const card = buildRealityCardFromIds({
      primaryId: svc.service_id,
      aiSource: aiConfig.apiKey ? 'gemini-live' : 'catalog-router',
    });
    setRealityData(card);
    setDetailSheetOpen(true);
  };

  const handleToggleMicroAdd = (
    e: React.MouseEvent,
    svc: UCServiceItem
  ) => {
    e.stopPropagation();
    setAddedMicroIds((prev) =>
      prev.includes(svc.service_id)
        ? prev.filter((id) => id !== svc.service_id)
        : [...prev, svc.service_id]
    );
    if (!realityData || realityData.primary_service.service_id !== svc.service_id) {
      setRealityData(
        buildRealityCardFromIds({
          primaryId: svc.service_id,
          aiSource: aiConfig.apiKey ? 'gemini-live' : 'catalog-router',
        })
      );
    }
  };

  const handleToggleRefinementChip = (chipId: string) => {
    if (!realityData) return;
    setRealityData(applyRefinementChipToggle(realityData, chipId));
  };

  const handleToggleAddOn = (label: string, linkedServiceId?: string) => {
    setAddedAddOns((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );

    if (linkedServiceId && realityData) {
      if (
        linkedServiceId === 'chimney-deep-clean' &&
        realityData.primary_service.category === 'Kitchen Cleaning'
      ) {
        setRealityData(
          buildRealityCardFromIds({
            primaryId: 'kitchen-chimney-bundle',
            activeChipIds: ['skip-cabinets', 'add-chimney'],
            aiSource: realityData.ai_source,
          })
        );
      }
    }
  };

  const getThumbVariant = (serviceId: string) => {
    if (
      serviceId === 'kitchen-express-exterior' ||
      serviceId === 'kitchen-deep-clean' ||
      serviceId === 'kitchen-chimney-bundle' ||
      serviceId === 'chimney-deep-clean'
    ) {
      return serviceId;
    }
    return 'appliances';
  };

  const hasLiveKey = Boolean(aiConfig.apiKey.trim());

  return (
    <div className="app-shell">
      {/* Top Hero Banner matching real UC Kitchen Cleaning screen */}
      <div
        className="uc-banner-hero photo"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(15, 15, 16, 0.25) 0%, rgba(15, 15, 16, 0.55) 100%), url(${import.meta.env.BASE_URL}images/hero-kitchen-cleaning.jpg)`,
        }}
      >
        <div className="uc-banner-overlay-nav">
          <button
            type="button"
            className="uc-circle-btn"
            aria-label="Back"
            onClick={() => {
              setActiveTile('value-packs');
              setDetailSheetOpen(false);
            }}
          >
            <ArrowLeft size={16} />
          </button>

          <div className="uc-header-actions">
            {installPrompt && (
              <button type="button" className="install-btn" onClick={handleInstallClick}>
                <Download size={12} /> Install
              </button>
            )}
            <button
              type="button"
              className="ai-status-btn"
              onClick={() => setShowAISettings(true)}
              title="Configure Gemini / OpenAI API key"
            >
              <span className={`ai-status-dot ${hasLiveKey ? 'live' : ''}`} />
              <span>{hasLiveKey ? 'Live AI' : 'AI Guide'}</span>
            </button>
            <button
              type="button"
              className="uc-circle-btn"
              aria-label="All packages"
              onClick={() => setActiveTile('value-packs')}
            >
              <Search size={15} />
            </button>
            <button
              type="button"
              className="uc-circle-btn"
              aria-label="Share Service Plan"
              onClick={() => realityData && setShowPlanSheet(true)}
            >
              <Share2 size={15} />
            </button>
          </div>
        </div>

        <div className="uc-banner-caption">
          They need professional care...
        </div>
        <div className="uc-banner-progress">
          <div className="uc-banner-progress-fill" />
        </div>
      </div>

      {/* Kitchen Cleaning Title + Rating */}
      <header className="uc-service-hero" style={{ borderBottom: 'none', paddingTop: 14 }}>
        <h1 className="uc-service-h1">Kitchen Cleaning</h1>
        <div className="uc-service-rating" style={{ borderBottom: '1px dotted #9a9aa6', textDecoration: 'none' }}>
          <Star size={12} fill="currentColor" />
          <span>4.8★ Rated Core Category</span>
        </div>
      </header>

      <div className="uc-section-divider" />

      {/* 3x2 Sub-Category Icon Grid (exact UC screenshot layout) */}
      <section className="uc-cat-grid" aria-label="Kitchen sub-categories">
        {KITCHEN_TILES.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className={`uc-cat-tile ${activeTile === tile.id ? 'active' : ''}`}
            onClick={() => {
              setActiveTile(tile.id);
              setDetailSheetOpen(false);
            }}
          >
            <ServiceThumb variant={tile.variant} size="sm" />
            <span className="uc-cat-tile-label">{tile.label}</span>
          </button>
        ))}
      </section>

      <div className="uc-section-divider" />

      {/* Flat 2-Column UC Service Rows */}
      <main className="main-content" style={{ paddingTop: 14 }}>
        <h2 className="uc-section-heading" style={{ fontSize: 19, marginBottom: 4 }}>
          {sectionHeading}
        </h2>

        <div>
          {kitchenServices.map((svc) => {
            const isAdded = addedMicroIds.includes(svc.service_id);

            return (
              <div
                key={svc.service_id}
                className="uc-service-row"
                style={{ cursor: 'pointer' }}
                onClick={() => handleOpenServiceDropSheet(svc)}
              >
                <div className="uc-service-row-grid">
                  {/* Left Column */}
                  <div className="uc-service-row-left">
                    <h3 className="uc-service-row-title">{svc.service_name}</h3>

                    <div className="uc-service-row-rating">
                      <Star size={11} fill="currentColor" />
                      <span>4.8★ Rated Core Category</span>
                    </div>

                    <div className="uc-service-row-meta">
                      {svc.fee_model} <span>• {svc.estimated_duration}</span>
                    </div>

                    <hr className="uc-service-row-dotted" />

                    <ul className="uc-micro-bullets">
                      <li>{svc.included_tasks[0]}</li>
                      <li>Prep: {svc.prep_required}</li>
                    </ul>

                    <button
                      type="button"
                      className="uc-view-details-btn"
                      style={{ marginTop: 8 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenServiceDropSheet(svc);
                      }}
                    >
                      View details
                    </button>
                  </div>

                  {/* Right Column: Thumbnail + Overlapping Add Button */}
                  <div className="uc-service-row-right">
                    <ServiceThumb variant={getThumbVariant(svc.service_id)} size="lg" />
                    <button
                      type="button"
                      className={`uc-float-add-btn ${isAdded ? 'added' : ''}`}
                      onClick={(e) => handleToggleMicroAdd(e, svc)}
                    >
                      {isAdded ? 'Added' : 'Add'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <footer className="guardrail-footer">
          AI-native service discovery prototype grounded in public Urban Company core categories. Does not book or access live UC accounts.
        </footer>
      </main>

      {/* Floating Menu Pill matching UC screenshot */}
      <button
        type="button"
        className="uc-floating-menu-pill"
        style={{ bottom: addedMicroIds.length > 0 && realityData ? 74 : 18 }}
        onClick={() => {
          setActiveTile('value-packs');
          window.scrollTo({ top: 170, behavior: 'smooth' });
        }}
      >
        <Menu size={14} /> Menu
      </button>

      {addedMicroIds.length > 0 && realityData && !detailSheetOpen && (
        <div className="bottom-cta-bar">
          <button
            type="button"
            className="primary-cta"
            onClick={() => setShowPlanSheet(true)}
          >
            <BookmarkCheck size={17} /> Save My Service Plan
          </button>
        </div>
      )}

      {/* Drop Sheet when clicking View details or any service row */}
      {detailSheetOpen && realityData && (
        <ServiceDetailSheet
          data={realityData}
          addedAddOnLabels={addedAddOns}
          isAdded={addedMicroIds.includes(realityData.primary_service.service_id)}
          aiConfig={aiConfig}
          onToggleAdd={() => {
            const id = realityData.primary_service.service_id;
            setAddedMicroIds((prev) =>
              prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
            );
          }}
          onToggleRefinementChip={handleToggleRefinementChip}
          onToggleAddOn={handleToggleAddOn}
          onPreviewService={(id) => {
            const found = UC_CATALOG.find((s) => s.service_id === id);
            if (found) handleOpenServiceDropSheet(found);
          }}
          onSavePlan={() => {
            setDetailSheetOpen(false);
            setShowPlanSheet(true);
          }}
          onClose={() => setDetailSheetOpen(false)}
        />
      )}

      {showPlanSheet && realityData && (
        <PlanSheet
          data={realityData}
          addedAddOnLabels={addedAddOns}
          onClose={() => setShowPlanSheet(false)}
        />
      )}

      {showAISettings && (
        <AISettingsModal
          config={aiConfig}
          onSave={handleSaveAIConfig}
          onClose={() => setShowAISettings(false)}
        />
      )}
    </div>
  );
}

export default App;
