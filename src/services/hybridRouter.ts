import catalogData from '../data/ucCatalog.json';
import type {
  AIConfig,
  ClarifyingPrompt,
  RealityCardData,
  RefinementChip,
  ScopeTaskItem,
  UCServiceItem,
} from '../types/uc';

export const UC_CATALOG: UCServiceItem[] = catalogData as UCServiceItem[];

const CATALOG_MAP = new Map<string, UCServiceItem>(
  UC_CATALOG.map((item) => [item.service_id, item])
);

export function getServiceById(id: string): UCServiceItem | undefined {
  return CATALOG_MAP.get(id);
}

const CATEGORY_CLARIFIERS: Record<string, ClarifyingPrompt> = {
  Kitchen: {
    question: 'What needs attention in your kitchen?',
    chips: [
      { id: 'stove-tiles', label: 'Stove & Tiles Only' },
      { id: 'sticky-chimney', label: 'Sticky Chimney Too' },
      { id: 'skip-cabinets', label: 'Skip Cabinet Interiors' },
      { id: 'include-fridge', label: 'Include Fridge/Microwave' },
    ],
  },
  Bathroom: {
    question: "What's the main bathroom issue?",
    chips: [
      { id: 'hard-water', label: 'Yellow Hard-Water Stains' },
      { id: 'leaking-tap', label: 'Leaking Tap / Flush Too' },
      { id: 'guest-ready', label: 'Quick Guest-Ready Clean' },
      { id: 'multi-bath', label: '2+ Bathrooms' },
    ],
  },
  AC: {
    question: "What's happening with your AC?",
    chips: [
      { id: 'weak-airflow', label: 'Weak Airflow / Dusty' },
      { id: 'not-cooling', label: 'Not Cooling (Warm Air)' },
      { id: 'dusty-fans', label: 'Dusty Ceiling Fans Too' },
      { id: 'foam-jet', label: 'Annual Foam-Jet Wash' },
    ],
  },
  'Sofa/Carpet': {
    question: 'Which upholstery needs care?',
    chips: [
      { id: 'fabric-sofa', label: 'Fabric Sofa' },
      { id: 'mattress', label: 'Mattress Sanitization' },
      { id: 'carpet-too', label: 'Carpet / Rug Too' },
      { id: 'food-stains', label: 'Fresh Food / Pet Stains' },
    ],
  },
  Plumber: {
    question: 'What plumbing work is needed?',
    chips: [
      { id: 'leaking-tap', label: 'Leaking Tap / Mixer' },
      { id: 'drain-block', label: 'Blocked Sink / Drain' },
      { id: 'flush-repair', label: 'Flush Tank / Jet Spray' },
      { id: 'bath-clean-too', label: 'Need Bathroom Cleaning Too' },
    ],
  },
  Electrician: {
    question: 'What electrical work do you need?',
    chips: [
      { id: 'fan-issue', label: 'Fan Wobble / Capacitor' },
      { id: 'switch-mcb', label: 'Switchboard / MCB Trip' },
      { id: 'light-mount', label: 'Light / Fixture Install' },
      { id: 'fan-dusting', label: 'Just Dusting Ceiling Fans' },
    ],
  },
  Salon: {
    question: 'Which Salon & Spa service are you looking for?',
    chips: [
      { id: 'hair-groom', label: 'Haircut & Grooming' },
      { id: 'facial-wax', label: 'Facial & Waxing' },
      { id: 'mani-pedi', label: 'Manicure & Pedicure' },
      { id: 'spa-massage', label: 'Relaxing Massage' },
    ],
  },
  Appliances: {
    question: 'Which appliance needs attention?',
    chips: [
      { id: 'chimney-clean', label: 'Chimney Degreasing' },
      { id: 'washing-machine', label: 'Washing Machine Repair' },
      { id: 'fridge-check', label: 'Refrigerator Not Cooling' },
      { id: 'kitchen-too', label: 'Chimney + Kitchen Clean' },
    ],
  },
  'Pest Control': {
    question: 'Which pest issue are you dealing with?',
    chips: [
      { id: 'cockroach-ant', label: 'Cockroaches & Ants' },
      { id: 'kitchen-first', label: 'Need Kitchen Clean Too' },
      { id: 'pet-safe', label: 'Pets / Kids at Home' },
    ],
  },
  'Full Home': {
    question: 'What type of Full-Home cleaning do you need?',
    chips: [
      { id: 'occupied-home', label: 'Furnished / Occupied Home' },
      { id: 'move-in', label: 'Empty / Move-In Home' },
      { id: 'add-sofa', label: 'Include Sofa Shampooing' },
      { id: 'fans-windows', label: 'Fans & Windows Focus' },
    ],
  },
  Carpenter: {
    question: 'What carpentry work is needed?',
    chips: [
      { id: 'hinge-door', label: 'Cupboard Hinge / Alignment' },
      { id: 'lock-latch', label: 'Door Lock / Handle Fix' },
      { id: 'wall-drill', label: 'Curtain Rod / Shelf Mount' },
    ],
  },
};

export function getClarifierForCategory(categoryChip: string): ClarifyingPrompt | null {
  return CATEGORY_CLARIFIERS[categoryChip] || null;
}

function buildRefinementChips(
  primaryId: string,
  activeChipIds: string[]
): RefinementChip[] {
  const isSet = (id: string) => activeChipIds.includes(id);

  if (
    primaryId === 'kitchen-express-exterior' ||
    primaryId === 'kitchen-deep-clean' ||
    primaryId === 'kitchen-chimney-bundle'
  ) {
    return [
      {
        id: 'skip-cabinets',
        label: 'Skip Cabinet Interiors',
        active:
          primaryId === 'kitchen-express-exterior' ||
          primaryId === 'kitchen-chimney-bundle' ||
          isSet('skip-cabinets'),
        effect: 'Keeps cabinets closed (~5 mins prep)',
      },
      {
        id: 'add-chimney',
        label: primaryId === 'kitchen-chimney-bundle' ? '✓ Chimney Included' : '+ Add Chimney',
        active: primaryId === 'kitchen-chimney-bundle' || isSet('add-chimney'),
        effect: 'Matches Kitchen + Chimney Bundle',
      },
      {
        id: 'fixed-price',
        label: 'Fixed Price Only',
        active: true,
        effect: 'Upfront rate with zero inspection surprises',
      },
      {
        id: 'add-fridge',
        label: '+ Fridge/Microwave',
        active: isSet('add-fridge'),
        effect: 'Adds interior appliance wipe-down',
      },
    ];
  }

  if (primaryId === 'bathroom-deep-clean' || primaryId === 'plumber-visit') {
    return [
      {
        id: 'include-plumber',
        label: isSet('include-plumber') ? '✓ Plumber Paired' : '+ Add Tap/Leak Fix',
        active: isSet('include-plumber'),
        effect: 'Adds Plumber visit before cleaning',
      },
      {
        id: 'show-visit-order',
        label: 'Show Split-Visit Order',
        active: isSet('show-visit-order') || isSet('include-plumber'),
        effect: 'Highlights which specialist to book first',
      },
      {
        id: 'hard-water-focus',
        label: 'Hard-Water Stains',
        active: isSet('hard-water-focus') || primaryId === 'bathroom-deep-clean',
        effect: 'Focuses on yellow limescale & tile descaling',
      },
      {
        id: 'fixed-price',
        label: 'Fixed Cleaning Rate',
        active: !isSet('include-plumber'),
        effect: 'Cleaning is fixed rate; Plumber uses rate card',
      },
    ];
  }

  if (primaryId === 'ac-repair-checkup' || primaryId === 'ac-foam-jet') {
    return [
      {
        id: 'switch-foam-jet',
        label: primaryId === 'ac-foam-jet' ? '✓ Foam-Jet (Fixed)' : 'Switch to Foam-Jet',
        active: primaryId === 'ac-foam-jet',
        effect: 'Fixed upfront rate for dusty/weak airflow',
      },
      {
        id: 'switch-repair',
        label: primaryId === 'ac-repair-checkup' ? '✓ Repair Check-up' : 'Not Cooling / Gas Check',
        active: primaryId === 'ac-repair-checkup',
        effect: 'Inspection fee adjusted on repair',
      },
      {
        id: 'add-fan-clean',
        label: isSet('add-fan-clean') ? '✓ Fan Dusting Paired' : '+ Ceiling Fan Dusting',
        active: isSet('add-fan-clean'),
        effect: 'Pairs Full-Home Cleaning for fan dusting',
      },
      {
        id: 'show-visit-order',
        label: 'Show Visit Order',
        active: isSet('show-visit-order') || isSet('add-fan-clean'),
        effect: 'Shows specialist sequence',
      },
    ];
  }

  return [
    {
      id: 'fixed-price',
      label: 'Check Fee Model',
      active: true,
      effect: 'Shows upfront vs. rate-card transparency',
    },
    {
      id: 'min-prep',
      label: 'Minimal Prep View',
      active: isSet('min-prep'),
      effect: 'Highlights fastest prep steps',
    },
    {
      id: 'show-visit-order',
      label: 'Show Split-Visit Order',
      active: isSet('show-visit-order'),
      effect: 'Checks if 2 specialists are needed',
    },
  ];
}

export function buildRealityCardFromIds(params: {
  primaryId: string;
  secondaryIds?: string[];
  activeChipIds?: string[];
  userQuery?: string;
  aiSource?: RealityCardData['ai_source'];
  reasoningNote?: string;
  customScopeItems?: ScopeTaskItem[];
  customPrep?: string;
}): RealityCardData {
  const primary = getServiceById(params.primaryId) || UC_CATALOG[0];
  const secondaryServices = (params.secondaryIds || [])
    .map((id) => getServiceById(id))
    .filter((s): s is UCServiceItem => s !== undefined && s.service_id !== primary.service_id);

  const activeChips = params.activeChipIds || [];
  const q = (params.userQuery || '').toLowerCase();

  // Build scope items
  let scopeItems: ScopeTaskItem[] = params.customScopeItems || [];
  if (scopeItems.length === 0) {
    const included = primary.included_tasks.slice(0, 3).map((t) => ({
      label: t,
      status: 'included' as const,
    }));

    const excluded: ScopeTaskItem[] = primary.excluded_tasks.slice(0, 2).map((t) => {
      const matchingAddon = primary.add_on_options.find(
        (a) =>
          a.covers_task.toLowerCase().includes(t.toLowerCase().slice(0, 10)) ||
          t.toLowerCase().includes(a.name.toLowerCase().split(' ')[0])
      );
      return {
        label: t,
        status: 'excluded' as const,
        add_on_id: matchingAddon?.id,
        linked_service_id: matchingAddon?.linked_service_id,
        add_on_label: matchingAddon ? `+ Add ${matchingAddon.name.split('(')[0].trim()}` : undefined,
      };
    });

    // If user asked for ceiling fans with AC
    if (
      (q.includes('fan') || activeChips.includes('add-fan-clean')) &&
      (primary.service_id === 'ac-repair-checkup' || primary.service_id === 'ac-foam-jet')
    ) {
      const fanExIdx = excluded.findIndex((e) => e.label.toLowerCase().includes('fan'));
      if (fanExIdx === -1) {
        excluded.unshift({
          label: 'Ceiling fan dusting (separate Home Cleaning)',
          status: 'excluded',
          linked_service_id: 'full-home-deep-clean',
          add_on_label: '+ Add Home Cleaning',
        });
      }
    }

    scopeItems = [...included, ...excluded];
  }

  // Determine split-category alert
  let splitRequired = secondaryServices.length > 0;
  let orderInstruction = '';

  if (splitRequired) {
    const hasPlumber =
      primary.service_id === 'plumber-visit' ||
      secondaryServices.some((s) => s.service_id === 'plumber-visit');
    const hasBathroom =
      primary.service_id === 'bathroom-deep-clean' ||
      secondaryServices.some((s) => s.service_id === 'bathroom-deep-clean');
    const hasKitchen =
      primary.category === 'Kitchen Cleaning' ||
      secondaryServices.some((s) => s.category === 'Kitchen Cleaning');
    const hasPest =
      primary.service_id === 'pest-control-general' ||
      secondaryServices.some((s) => s.service_id === 'pest-control-general');
    const hasAC =
      primary.category === 'AC Service & Repair' ||
      secondaryServices.some((s) => s.category === 'AC Service & Repair');
    const hasHomeClean =
      primary.service_id === 'full-home-deep-clean' ||
      secondaryServices.some((s) => s.service_id === 'full-home-deep-clean');

    if (hasPlumber && hasBathroom) {
      orderInstruction =
        'Book Plumber first to fix the leaking tap, then Bathroom Deep Cleaning so fresh stains & sealant are cleaned.';
    } else if (hasPlumber && hasKitchen) {
      orderInstruction =
        'Book Plumber first for any tap/sink leak, then Kitchen Cleaning so surfaces stay dry and spotless.';
    } else if (hasKitchen && hasPest) {
      orderInstruction =
        'Book Kitchen Cleaning first, then Pest Control—otherwise scrubbing washes away the cockroach gel bait.';
    } else if (hasAC && hasHomeClean) {
      orderInstruction =
        'Book AC Service first (coil wash can drip water), then Full-Home Cleaning for ceiling fans & floors.';
    } else {
      orderInstruction = `Requires 2 separate UC specialists: ${primary.category} + ${secondaryServices
        .map((s) => s.category)
        .join(' & ')}.`;
    }
  }

  const pairedServices = primary.commonly_paired_services
    .map((id) => getServiceById(id))
    .filter((s): s is UCServiceItem => Boolean(s))
    .slice(0, 2);

  return {
    primary_service: primary,
    secondary_services: secondaryServices,
    is_bundle_match: primary.is_bundle,
    bundle_badge_text: primary.is_bundle ? 'UC Bundle Match' : undefined,
    scope_items: scopeItems,
    prep_summary: params.customPrep || primary.prep_required,
    prep_minutes: primary.prep_minutes,
    drying_window: primary.drying_or_usability_window,
    fee_model: primary.fee_model,
    fee_detail: primary.fee_detail,
    public_starting_price: primary.public_starting_price,
    post_service_price_change: primary.post_service_price_change,
    estimated_duration: primary.estimated_duration,
    split_alert: {
      required: splitRequired,
      order_instruction: orderInstruction,
      secondary_service_ids: secondaryServices.map((s) => s.service_id),
    },
    trust_note: `${primary.public_rating_tier} · ${primary.trust_note}`,
    paired_services: pairedServices,
    refinement_chips: buildRefinementChips(primary.service_id, activeChips),
    starter_doubts: primary.starter_doubts,
    ai_source: params.aiSource || 'catalog-router',
    reasoning_note: params.reasoningNote,
  };
}

export function deterministicRouteQuery(
  rawQuery: string,
  activeChipIds: string[] = []
): RealityCardData | { blockedReason: string } {
  const q = rawQuery.toLowerCase().trim();

  // Strict guardrail: InstaHelp is excluded
  if (q.includes('instahelp') || q.includes('insta help') || q.includes('maid')) {
    return {
      blockedReason:
        'InstaHelp and daily domestic-help services are outside the UC Scope & Reality Guide. Try a core UC category like Kitchen Cleaning, Bathroom Cleaning, AC Service, or Full-Home Deep Cleaning.',
    };
  }

  // Scenario 1 & Kitchen + Chimney + Skip Cabinets
  const mentionsKitchen = q.includes('kitchen') || q.includes('greasy') || q.includes('stove') || q.includes('cabinet');
  const mentionsChimney = q.includes('chimney') || activeChipIds.includes('add-chimney');
  const skipCabinets =
    q.includes("don't want to empty") ||
    q.includes('dont want to empty') ||
    q.includes('skip cabinet') ||
    q.includes('cabinets closed') ||
    activeChipIds.includes('skip-cabinets');

  if (mentionsKitchen && mentionsChimney) {
    return buildRealityCardFromIds({
      primaryId: 'kitchen-chimney-bundle',
      activeChipIds: skipCabinets ? [...activeChipIds, 'skip-cabinets', 'add-chimney'] : [...activeChipIds, 'add-chimney'],
      userQuery: rawQuery,
      reasoningNote: 'Matched Kitchen + Chimney Bundle with cabinets kept closed (~5 mins prep).',
    });
  }

  if (mentionsKitchen) {
    const primaryId = skipCabinets ? 'kitchen-express-exterior' : 'kitchen-deep-clean';
    return buildRealityCardFromIds({
      primaryId,
      activeChipIds,
      userQuery: rawQuery,
      reasoningNote: skipCabinets
        ? 'Matched Exterior Degreasing so you do not have to empty cabinets.'
        : 'Matched Complete Kitchen Deep Cleaning.',
    });
  }

  // Scenario 2: Bathroom stains + leaking tap
  const mentionsBath = q.includes('bathroom') || q.includes('yellow') || q.includes('hard-water') || q.includes('stain') || q.includes('tile');
  const mentionsPlumber =
    q.includes('tap') ||
    q.includes('leak') ||
    q.includes('pipe') ||
    q.includes('flush') ||
    q.includes('plumber') ||
    q.includes('drain') ||
    activeChipIds.includes('include-plumber');

  if (mentionsBath && mentionsPlumber) {
    return buildRealityCardFromIds({
      primaryId: 'bathroom-deep-clean',
      secondaryIds: ['plumber-visit'],
      activeChipIds: [...activeChipIds, 'include-plumber', 'show-visit-order'],
      userQuery: rawQuery,
      reasoningNote: 'Detected both cleaning and plumbing repair—split into 2 specialist visits.',
    });
  }

  if (mentionsBath) {
    return buildRealityCardFromIds({
      primaryId: 'bathroom-deep-clean',
      activeChipIds,
      userQuery: rawQuery,
    });
  }

  // Scenario 3: AC not cooling + dusty ceiling fans
  const mentionsAC = q.includes('ac') || q.includes('air conditioner') || q.includes('cooling') || q.includes('foam');
  const mentionsFan = q.includes('fan') || activeChipIds.includes('add-fan-clean');

  if (mentionsAC) {
    const isFoamJet =
      activeChipIds.includes('switch-foam-jet') ||
      ((q.includes('foam') || q.includes('dusty') || q.includes('wash')) && !q.includes('not cooling'));
    const primaryId = isFoamJet ? 'ac-foam-jet' : 'ac-repair-checkup';
    const secondaryIds = mentionsFan ? ['full-home-deep-clean'] : [];
    return buildRealityCardFromIds({
      primaryId,
      secondaryIds,
      activeChipIds: mentionsFan ? [...activeChipIds, 'add-fan-clean', 'show-visit-order'] : activeChipIds,
      userQuery: rawQuery,
      reasoningNote: mentionsFan
        ? 'AC technicians do not clean ceiling fans; paired Full-Home Cleaning for fan dusting.'
        : undefined,
    });
  }

  if (mentionsPlumber) {
    return buildRealityCardFromIds({
      primaryId: 'plumber-visit',
      activeChipIds,
      userQuery: rawQuery,
    });
  }

  if (mentionsChimney) {
    return buildRealityCardFromIds({
      primaryId: 'chimney-deep-clean',
      activeChipIds,
      userQuery: rawQuery,
    });
  }

  if (q.includes('washing machine') || q.includes('washer') || q.includes('spin')) {
    return buildRealityCardFromIds({ primaryId: 'washing-machine-repair', activeChipIds, userQuery: rawQuery });
  }
  if (q.includes('fridge') || q.includes('refrigerator') || q.includes('freezer')) {
    return buildRealityCardFromIds({ primaryId: 'fridge-repair', activeChipIds, userQuery: rawQuery });
  }
  if (q.includes('sofa') || q.includes('mattress') || q.includes('cushion') || q.includes('carpet')) {
    return buildRealityCardFromIds({ primaryId: 'sofa-mattress-clean', activeChipIds, userQuery: rawQuery });
  }
  if (q.includes('pest') || q.includes('cockroach') || q.includes('ant')) {
    return buildRealityCardFromIds({ primaryId: 'pest-control-general', activeChipIds, userQuery: rawQuery });
  }
  if (q.includes('electric') || q.includes('switch') || q.includes('mcb') || q.includes('fan')) {
    const isDustingOnly = q.includes('dust');
    return buildRealityCardFromIds({
      primaryId: isDustingOnly ? 'full-home-deep-clean' : 'electrician-visit',
      activeChipIds,
      userQuery: rawQuery,
    });
  }
  if (q.includes('carpenter') || q.includes('hinge') || q.includes('door') || q.includes('lock') || q.includes('cupboard')) {
    return buildRealityCardFromIds({ primaryId: 'carpenter-visit', activeChipIds, userQuery: rawQuery });
  }
  if (q.includes('salon') || q.includes('spa') || q.includes('hair') || q.includes('facial') || q.includes('wax') || q.includes('massage')) {
    return buildRealityCardFromIds({ primaryId: 'salon-spa-home', activeChipIds, userQuery: rawQuery });
  }
  if (q.includes('full home') || q.includes('deep clean') || q.includes('house') || q.includes('bhk') || q.includes('guests')) {
    return buildRealityCardFromIds({ primaryId: 'full-home-deep-clean', activeChipIds, userQuery: rawQuery });
  }

  // Default fallback to Full-Home Deep Cleaning if totally ambiguous
  return buildRealityCardFromIds({
    primaryId: 'full-home-deep-clean',
    activeChipIds,
    userQuery: rawQuery,
    reasoningNote: 'Broad request matched to Full-Home Deep Cleaning. Tap chips above to narrow scope.',
  });
}

export function applyRefinementChipToggle(
  current: RealityCardData,
  chipId: string
): RealityCardData {
  const existingActive = current.refinement_chips.filter((c) => c.active).map((c) => c.id);
  const nextActive = existingActive.includes(chipId)
    ? existingActive.filter((id) => id !== chipId)
    : [...existingActive, chipId];

  let primaryId = current.primary_service.service_id;
  let secondaryIds = current.secondary_services.map((s) => s.service_id);

  // Kitchen chip transitions
  if (chipId === 'skip-cabinets') {
    if (primaryId === 'kitchen-deep-clean') {
      primaryId = 'kitchen-express-exterior';
    } else if (primaryId === 'kitchen-express-exterior' && !nextActive.includes('skip-cabinets')) {
      primaryId = 'kitchen-deep-clean';
    }
  } else if (chipId === 'add-chimney') {
    if (primaryId !== 'kitchen-chimney-bundle') {
      primaryId = 'kitchen-chimney-bundle';
    } else {
      primaryId = nextActive.includes('skip-cabinets')
        ? 'kitchen-express-exterior'
        : 'kitchen-deep-clean';
    }
  } else if (chipId === 'include-plumber') {
    if (secondaryIds.includes('plumber-visit')) {
      secondaryIds = secondaryIds.filter((id) => id !== 'plumber-visit');
    } else {
      secondaryIds = [...secondaryIds, 'plumber-visit'];
    }
  } else if (chipId === 'switch-foam-jet') {
    primaryId = 'ac-foam-jet';
  } else if (chipId === 'switch-repair') {
    primaryId = 'ac-repair-checkup';
  } else if (chipId === 'add-fan-clean') {
    if (secondaryIds.includes('full-home-deep-clean')) {
      secondaryIds = secondaryIds.filter((id) => id !== 'full-home-deep-clean');
    } else {
      secondaryIds = [...secondaryIds, 'full-home-deep-clean'];
    }
  }

  return buildRealityCardFromIds({
    primaryId,
    secondaryIds,
    activeChipIds: nextActive,
    aiSource: current.ai_source,
  });
}

// --- LIVE LLM / MULTIMODAL ROUTER (Gemini & OpenAI) ---

const CATALOG_SUMMARY_FOR_LLM = UC_CATALOG.map((s) => ({
  service_id: s.service_id,
  service_name: s.service_name,
  category: s.category,
  is_bundle: s.is_bundle,
  included_tasks: s.included_tasks,
  excluded_tasks: s.excluded_tasks,
  prep_required: s.prep_required,
  fee_model: s.fee_model,
}));

export async function routeWithLiveAI(params: {
  query: string;
  imageBase64?: string;
  imageMimeType?: string;
  config: AIConfig;
}): Promise<RealityCardData | { blockedReason: string }> {
  const { query, imageBase64, imageMimeType, config } = params;

  if (query.toLowerCase().includes('instahelp')) {
    return {
      blockedReason:
        'InstaHelp is strictly excluded from this UC Core Services Guide. Please describe a core service such as Kitchen Cleaning, Bathroom Cleaning, AC Service, or Plumbing.',
    };
  }

  if (!config.apiKey.trim()) {
    return deterministicRouteQuery(query);
  }

  const systemPrompt = `You are the Urban Company "Scope & Reality Guide" AI router.
Strictly use ONLY the verified service_id values from this JSON catalog:
${JSON.stringify(CATALOG_SUMMARY_FOR_LLM)}

Rules:
- NEVER invent fake UC services, discounts, coupons, or live time slots.
- NEVER suggest InstaHelp.
- Return valid JSON with:
  {
    "primary_service_id": "string (must exist in catalog)",
    "secondary_service_ids": ["string (only if split-category specialist needed)"],
    "reasoning_note": "1 short sentence explaining why this package/split was chosen",
    "custom_prep": "optional 1-line prep summary if user had a specific constraint"
  }`;

  const userPrompt = imageBase64
    ? `Analyze this home photo and the user's note: "${query || 'Inspect this photo and recommend the right Urban Company service'}". Identify the visible issue (e.g. kitchen grease, chimney, yellow bathroom stains, AC unit, sofa stain) and map it to the exact catalog service_id(s).`
    : `User request: "${query}". Map this to the exact catalog service_id(s).`;

  try {
    const useGemini =
      config.provider === 'gemini' ||
      (config.provider === 'auto' && config.apiKey.startsWith('AIza'));

    let parsed: {
      primary_service_id?: string;
      secondary_service_ids?: string[];
      reasoning_note?: string;
      custom_prep?: string;
    } = {};

    if (useGemini) {
      const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [
        { text: `${systemPrompt}\n\n${userPrompt}` },
      ];
      if (imageBase64 && imageMimeType) {
        parts.push({
          inlineData: {
            mimeType: imageMimeType,
            data: imageBase64.replace(/^data:[^;]+;base64,/, ''),
          },
        });
      }

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          config.apiKey.trim()
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.2,
            },
          }),
        }
      );

      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      parsed = JSON.parse(text);

      const primaryId =
        parsed.primary_service_id && getServiceById(parsed.primary_service_id)
          ? parsed.primary_service_id
          : 'kitchen-express-exterior';

      return buildRealityCardFromIds({
        primaryId,
        secondaryIds: (parsed.secondary_service_ids || []).filter((id) => Boolean(getServiceById(id))),
        userQuery: query,
        aiSource: 'gemini-live',
        reasoningNote: parsed.reasoning_note,
        customPrep: parsed.custom_prep,
      });
    } else {
      const content: Array<
        | { type: 'text'; text: string }
        | { type: 'image_url'; image_url: { url: string } }
      > = [{ type: 'text', text: userPrompt }];

      if (imageBase64) {
        content.push({
          type: 'image_url',
          image_url: { url: imageBase64 },
        });
      }

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          temperature: 0.2,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content },
          ],
        }),
      });

      if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content || '{}';
      parsed = JSON.parse(text);

      const primaryId =
        parsed.primary_service_id && getServiceById(parsed.primary_service_id)
          ? parsed.primary_service_id
          : 'kitchen-express-exterior';

      return buildRealityCardFromIds({
        primaryId,
        secondaryIds: (parsed.secondary_service_ids || []).filter((id) => Boolean(getServiceById(id))),
        userQuery: query,
        aiSource: 'openai-live',
        reasoningNote: parsed.reasoning_note,
        customPrep: parsed.custom_prep,
      });
    }
  } catch (err) {
    console.warn('Live AI call failed, falling back to catalog router:', err);
    return deterministicRouteQuery(query);
  }
}

export async function answerDoubtGrounded(params: {
  question: string;
  service: UCServiceItem;
  config: AIConfig;
}): Promise<string> {
  const { question, service, config } = params;

  // Check starter doubts first for instant grounded answer
  const qLower = question.toLowerCase().trim();
  const exactStarter = service.starter_doubts.find(
    (d) => d.question.toLowerCase() === qLower
  );
  if (exactStarter) return exactStarter.answer;

  if (config.apiKey.trim()) {
    const prompt = `Answer this customer question in 2-3 concise sentences, strictly grounded ONLY in this Urban Company service data. Do not invent discounts, coupons, or live time slots.
Service: ${JSON.stringify({
      service_name: service.service_name,
      included_tasks: service.included_tasks,
      excluded_tasks: service.excluded_tasks,
      prep_required: service.prep_required,
      drying_or_usability_window: service.drying_or_usability_window,
      fee_model: service.fee_model,
      fee_detail: service.fee_detail,
      estimated_duration: service.estimated_duration,
    })}
Question: "${question}"`;

    try {
      const useGemini =
        config.provider === 'gemini' ||
        (config.provider === 'auto' && config.apiKey.startsWith('AIza'));

      if (useGemini) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            config.apiKey.trim()
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.2, maxOutputTokens: 160 },
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const ans = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (ans) return ans.trim();
        }
      } else {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.apiKey.trim()}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            temperature: 0.2,
            max_tokens: 160,
            messages: [{ role: 'user', content: prompt }],
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const ans = data?.choices?.[0]?.message?.content;
          if (ans) return ans.trim();
        }
      }
    } catch {
      // Fall through to grounded catalog answer
    }
  }

  // Deterministic catalog-grounded answer
  if (qLower.includes('fee') || qLower.includes('price') || qLower.includes('cost') || qLower.includes('adjust')) {
    return `${service.fee_model}: ${service.fee_detail} There are no hidden charges beyond the stated scope or approved on-site rate card.`;
  }
  if (qLower.includes('prep') || qLower.includes('empty') || qLower.includes('before')) {
    return `${service.prep_required} After completion, ${service.drying_or_usability_window.toLowerCase()}`;
  }
  if (qLower.includes('long') || qLower.includes('time') || qLower.includes('dry') || qLower.includes('duration')) {
    return `This service typically takes ${service.estimated_duration}. ${service.drying_or_usability_window}`;
  }

  return `${service.service_name} covers ${service.included_tasks[0].toLowerCase()} and ${service.included_tasks[1]?.toLowerCase() || 'core tasks'}. ${service.prep_required} (${service.fee_model}).`;
}
