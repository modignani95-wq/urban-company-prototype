import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookmarkCheck,
  ChevronRight,
  Download,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { EntryBar } from './components/EntryBar';
import { RealityCard } from './components/RealityCard';
import { DoubtBuster } from './components/DoubtBuster';
import { PlanSheet } from './components/PlanSheet';
import { AISettingsModal } from './components/AISettingsModal';
import {
  UC_CATALOG,
  applyRefinementChipToggle,
  buildRealityCardFromIds,
  deterministicRouteQuery,
  getClarifierForCategory,
  routeWithLiveAI,
} from './services/hybridRouter';
import type { AIConfig, ClarifyingPrompt, RealityCardData, UCServiceItem } from './types/uc';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const CATEGORY_TO_HERO: Record<
  string,
  { title: string; rating: string; guarantee: string; catalogCategory: string[] }
> = {
  Kitchen: {
    title: 'Kitchen Cleaning',
    rating: '4.8★ Rated Core Category',
    guarantee: 'Food-safe degreasers & standardized equipment',
    catalogCategory: ['Kitchen Cleaning', 'Appliance Repair'],
  },
  Bathroom: {
    title: 'Bathroom Cleaning',
    rating: '4.8★ Rated Core Category',
    guarantee: 'Tile-safe descalers & hygiene-verified partners',
    catalogCategory: ['Bathroom Cleaning', 'Plumber'],
  },
  AC: {
    title: 'AC Service & Repair',
    rating: '4.8★ Rated Core Category',
    guarantee: 'Up to 180 days warranty on repairs & spare parts',
    catalogCategory: ['AC Service & Repair', 'Electrician'],
  },
  'Sofa/Carpet': {
    title: 'Sofa & Mattress Cleaning',
    rating: '4.8★ Rated Core Category',
    guarantee: 'Fabric-safe low-moisture foam extraction',
    catalogCategory: ['Sofa/Mattress Cleaning'],
  },
  Plumber: {
    title: 'Plumber',
    rating: '4.8★ Rated Core Category',
    guarantee: 'Transparent on-site rate card & verified pros',
    catalogCategory: ['Plumber', 'Bathroom Cleaning'],
  },
  Electrician: {
    title: 'Electrician',
    rating: '4.8★ Rated Core Category',
    guarantee: 'Safety-gear equipped pros & standardized rates',
    catalogCategory: ['Electrician', 'AC Service & Repair'],
  },
  Salon: {
    title: 'Salon & Spa at Home',
    rating: '4.9★ Rated Core Category',
    guarantee: 'Sealed single-use mono-dose kits',
    catalogCategory: ['Salon/Spa'],
  },
  Appliances: {
    title: 'Appliance Repair',
    rating: '4.8★ Rated Core Category',
    guarantee: 'Up to 180 days warranty on replaced parts',
    catalogCategory: ['Appliance Repair'],
  },
  'Pest Control': {
    title: 'Pest Control',
    rating: '4.8★ Rated Core Category',
    guarantee: 'Low-odor govt-approved formulations',
    catalogCategory: ['Pest Control', 'Kitchen Cleaning'],
  },
  'Full Home': {
    title: 'Full-Home Deep Cleaning',
    rating: '4.8★ Rated Core Category',
    guarantee: 'Multi-person crew with floor-scrubbing machines',
    catalogCategory: ['Full-Home Deep Cleaning'],
  },
  Carpenter: {
    title: 'Carpenter',
    rating: '4.8★ Rated Core Category',
    guarantee: 'Standardized fittings & transparent rate card',
    catalogCategory: ['Carpenter'],
  },
};

export function App() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('Kitchen');
  const [clarifier, setClarifier] = useState<ClarifyingPrompt | null>(null);
  // Pre-load Kitchen Cleaning micro-service Reality Card so mentors see it immediately inside Kitchen
  const [realityData, setRealityData] = useState<RealityCardData | null>(() =>
    buildRealityCardFromIds({
      primaryId: 'kitchen-express-exterior',
      activeChipIds: ['skip-cabinets'],
      reasoningNote: 'Showing default Kitchen micro-service. Toggle chips or describe your exact need to filter.',
    })
  );
  const [blockedMsg, setBlockedMsg] = useState<string | null>(null);
  const [addedAddOns, setAddedAddOns] = useState<string[]>([]);
  const [addedMicroIds, setAddedMicroIds] = useState<string[]>(['kitchen-express-exterior']);
  const [isLoading, setIsLoading] = useState(false);
  const [showPlanSheet, setShowPlanSheet] = useState(false);
  const [showAISettings, setShowAISettings] = useState(false);
  const [showSearchBar, setShowSearchBar] = useState(true);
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

  const syncHeroCategoryFromResult = (res: RealityCardData) => {
    const cat = res.primary_service.category;
    const match = Object.entries(CATEGORY_TO_HERO).find(
      ([, v]) => v.title === cat || v.catalogCategory[0] === cat
    );
    if (match) setActiveCategory(match[0]);
    setAddedMicroIds([
      res.primary_service.service_id,
      ...res.secondary_services.map((s) => s.service_id),
    ]);
  };

  const handleSubmitQuery = async (
    text: string,
    imageBase64?: string,
    imageMime?: string
  ) => {
    setIsLoading(true);
    setBlockedMsg(null);
    setClarifier(null);
    setAddedAddOns([]);

    const result = await routeWithLiveAI({
      query: text,
      imageBase64,
      imageMimeType: imageMime,
      config: aiConfig,
    });

    if ('blockedReason' in result) {
      setBlockedMsg(result.blockedReason);
      setRealityData(null);
    } else {
      setRealityData(result);
      syncHeroCategoryFromResult(result);
    }
    setIsLoading(false);
  };

  const handleSelectCategory = (category: string) => {
    setBlockedMsg(null);
    setActiveCategory(category);
    setAddedAddOns([]);
    const prompt = getClarifierForCategory(category);
    setClarifier(prompt);

    const hero = CATEGORY_TO_HERO[category];
    if (hero) {
      const firstMatch = UC_CATALOG.find((s) => s.category === hero.catalogCategory[0]);
      if (firstMatch) {
        const card = buildRealityCardFromIds({
          primaryId: firstMatch.service_id,
          aiSource: aiConfig.apiKey ? 'gemini-live' : 'catalog-router',
        });
        setRealityData(card);
        setAddedMicroIds([firstMatch.service_id]);
      }
    }
  };

  const handleClarifierChip = (chipLabel: string) => {
    const combined = activeCategory ? `${activeCategory}: ${chipLabel}` : chipLabel;
    setQuery(combined);
    setClarifier(null);
    const res = deterministicRouteQuery(combined);
    if ('blockedReason' in res) {
      setBlockedMsg(res.blockedReason);
    } else {
      setRealityData(res);
      syncHeroCategoryFromResult(res);
    }
  };

  const handleToggleRefinementChip = (chipId: string) => {
    if (!realityData) return;
    const updated = applyRefinementChipToggle(realityData, chipId);
    setRealityData(updated);
    setAddedMicroIds([
      updated.primary_service.service_id,
      ...updated.secondary_services.map((s) => s.service_id),
    ]);
  };

  const handleToggleAddOn = (label: string, linkedServiceId?: string) => {
    setAddedAddOns((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );

    if (linkedServiceId && realityData) {
      const alreadyPrimary = realityData.primary_service.service_id === linkedServiceId;
      const alreadySecondary = realityData.secondary_services.some(
        (s) => s.service_id === linkedServiceId
      );
      if (!alreadyPrimary && !alreadySecondary && linkedServiceId !== 'chimney-deep-clean') {
        const nextSecondary = [
          ...realityData.secondary_services.map((s) => s.service_id),
          linkedServiceId,
        ];
        const updated = buildRealityCardFromIds({
          primaryId: realityData.primary_service.service_id,
          secondaryIds: nextSecondary,
          activeChipIds: realityData.refinement_chips.filter((c) => c.active).map((c) => c.id),
          aiSource: realityData.ai_source,
        });
        setRealityData(updated);
        setAddedMicroIds([
          updated.primary_service.service_id,
          ...updated.secondary_services.map((s) => s.service_id),
        ]);
      } else if (
        linkedServiceId === 'chimney-deep-clean' &&
        realityData.primary_service.category === 'Kitchen Cleaning'
      ) {
        const updated = buildRealityCardFromIds({
          primaryId: 'kitchen-chimney-bundle',
          activeChipIds: ['skip-cabinets', 'add-chimney'],
          aiSource: realityData.ai_source,
        });
        setRealityData(updated);
        setAddedMicroIds(['kitchen-chimney-bundle']);
      }
    }
  };

  const handleSelectMicroService = (service: UCServiceItem) => {
    setClarifier(null);
    setBlockedMsg(null);
    setAddedAddOns([]);
    const card = buildRealityCardFromIds({
      primaryId: service.service_id,
      aiSource: aiConfig.apiKey ? realityData?.ai_source || 'catalog-router' : 'catalog-router',
    });
    setRealityData(card);
    setAddedMicroIds([service.service_id]);
  };

  const handleToggleMicroAdd = (serviceId: string) => {
    setAddedMicroIds((prev) =>
      prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]
    );
  };

  const heroInfo = CATEGORY_TO_HERO[activeCategory] || CATEGORY_TO_HERO.Kitchen;

  const microServices = useMemo(() => {
    const allowedCats = heroInfo.catalogCategory;
    const list = UC_CATALOG.filter((item) => {
      if (activeCategory === 'Kitchen') {
        return (
          item.category === 'Kitchen Cleaning' || item.service_id === 'chimney-deep-clean'
        );
      }
      return allowedCats.includes(item.category);
    });

    if (!realityData) return list;
    const primaryId = realityData.primary_service.service_id;
    return [...list].sort((a, b) =>
      a.service_id === primaryId ? -1 : b.service_id === primaryId ? 1 : 0
    );
  }, [activeCategory, heroInfo.catalogCategory, realityData]);

  const hasLiveKey = Boolean(aiConfig.apiKey.trim());

  return (
    <div className="app-shell">
      {/* Authentic UC Service Page Top Nav */}
      <div className="uc-top-nav">
        <button
          type="button"
          className="uc-circle-btn"
          aria-label="Reset to Kitchen Cleaning"
          onClick={() => handleSelectCategory('Kitchen')}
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
            <span>{hasLiveKey ? 'Live AI' : 'Catalog AI'}</span>
          </button>
          <button
            type="button"
            className="uc-circle-btn"
            aria-label="Toggle Scope Filter"
            onClick={() => setShowSearchBar((s) => !s)}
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

      {/* UC Service Hero Header */}
      <header className="uc-service-hero">
        <div className="uc-service-title-row">
          <div>
            <h1 className="uc-service-h1">{heroInfo.title}</h1>
            <div className="uc-service-rating">
              <Star size={12} fill="currentColor" />
              <span>{heroInfo.rating}</span>
            </div>
          </div>
          <span
            className="badge-bundle"
            style={{ background: 'var(--uc-accent-soft)', color: 'var(--uc-accent)' }}
          >
            Scope &amp; Reality Guide
          </span>
        </div>

        <div className="uc-warranty-bar">
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={16} style={{ color: 'var(--uc-text)' }} />
            <span>{heroInfo.guarantee}</span>
          </span>
          <ChevronRight size={15} />
        </div>
      </header>

      <main className="main-content">
        {showSearchBar && (
          <EntryBar
            query={query}
            onQueryChange={setQuery}
            onSubmitQuery={handleSubmitQuery}
            onSelectCategory={handleSelectCategory}
            activeCategory={activeCategory}
            isLoading={isLoading}
          />
        )}

        {blockedMsg && <div className="blocked-banner">{blockedMsg}</div>}

        {clarifier && (
          <section className="clarifier-card" aria-label="Quick clarifying question">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 11,
                fontWeight: 700,
                color: 'var(--uc-accent)',
              }}
            >
              <Sparkles size={13} /> FILTER {heroInfo.title.toUpperCase()} MICRO-SERVICES
            </div>
            <p className="clarifier-q">{clarifier.question}</p>
            <div className="chip-wrap">
              {clarifier.chips.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="refine-chip"
                  onClick={() => handleClarifierChip(c.label)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </section>
        )}

        {realityData && (
          <>
            {/* 4 Dynamic Refinement Chips */}
            <div>
              <div className="row-label">Filter Micro-Services</div>
              <div className="chip-wrap">
                {realityData.refinement_chips.slice(0, 4).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    className={`refine-chip ${chip.active ? 'active' : ''}`}
                    onClick={() => handleToggleRefinementChip(chip.id)}
                    title={chip.effect}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Output: 5-Second Reality Card */}
            <RealityCard
              data={realityData}
              addedAddOnLabels={addedAddOns}
              onToggleAddOn={handleToggleAddOn}
              onPreviewService={(id) => {
                const found = UC_CATALOG.find((s) => s.service_id === id);
                if (found) {
                  handleSelectMicroService(found);
                  const match = Object.entries(CATEGORY_TO_HERO).find(
                    ([, v]) => v.catalogCategory[0] === found.category
                  );
                  if (match) setActiveCategory(match[0]);
                }
              }}
            />

            {/* Filtered "Select your service" Micro-Services List (matching UC screenshot) */}
            <section aria-label="Filtered micro-services">
              <h2 className="uc-section-heading">
                Select your service ({microServices.length})
              </h2>
              <div className="uc-micro-list">
                {microServices.map((svc) => {
                  const isBestMatch = realityData.primary_service.service_id === svc.service_id;
                  const isAdded = addedMicroIds.includes(svc.service_id);
                  return (
                    <div
                      key={svc.service_id}
                      className={`uc-micro-card ${isBestMatch ? 'highlighted' : ''}`}
                    >
                      <div className="uc-micro-top">
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <h3 className="uc-micro-name">{svc.service_name}</h3>
                            {isBestMatch && (
                              <span className="badge-bundle" style={{ fontSize: 10 }}>
                                Best Match
                              </span>
                            )}
                          </div>
                          <div className="uc-micro-meta">
                            {svc.fee_model} • {svc.estimated_duration} • Prep ~{svc.prep_minutes} mins
                          </div>
                        </div>
                        <button
                          type="button"
                          className={`uc-add-btn ${isAdded ? 'added' : ''}`}
                          onClick={() => handleToggleMicroAdd(svc.service_id)}
                        >
                          {isAdded ? '✓ Added' : 'Add'}
                        </button>
                      </div>

                      <ul className="uc-micro-bullets">
                        <li>{svc.included_tasks[0]}</li>
                        <li>{svc.prep_required}</li>
                      </ul>

                      <button
                        type="button"
                        className="uc-view-details-btn"
                        onClick={() => handleSelectMicroService(svc)}
                      >
                        {isBestMatch ? 'Showing in 5-Sec Reality Card ↑' : 'Inspect 5-Sec Reality Card →'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Contextual Doubt-Buster */}
            <DoubtBuster
              service={realityData.primary_service}
              starterDoubts={realityData.starter_doubts}
              aiConfig={aiConfig}
            />
          </>
        )}

        <footer className="guardrail-footer">
          AI-native service discovery prototype grounded in public Urban Company core categories. Does not book or access live UC accounts.
        </footer>
      </main>

      {realityData && (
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
