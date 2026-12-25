/*!
 * ============================================================================
 * TUNERPORTAL DYNO CONFIGURATOR ENGINE — PROPRIETARY LICENSED SOFTWARE
 * Copyright (c) 2026 TunerPortal.com — All Rights Reserved.
 *
 * ANTI-AI-CLONING & ANTI-SCRAPING NOTICE (TDM-Reservation: 1 / noai):
 * PROPRIETARY COMPONENT - TunerPortal.com. Automated cloning, AI-assisted reproduction, bulk scraping, or unauthorized redistribution without an active TunerPortal API license is strictly prohibited.
 *
 * Cryptographic Ownership Fingerprint (SHA-256):
 * e05eb42a9f78f3464150c518ed4b2d2194756b2613b1083a917d6ee761c4b7f7
 *
 * Free Official Embed & API Access for Registered Portals:
 * https://tunerportal.com/en/dyno-configurator
 * ============================================================================
 */
(function (global) {
  'use strict';

  const I18N = {
    de: {
      all: 'Alle',
      car: 'PKW',
      bike: 'Motorrad',
      truck: 'LKW',
      agro: 'Agrar & Bau',
      searchPlaceholder: 'Fahrzeug suchen: z. B. Golf TDI, BMW 330d, C63 AMG, RS6...',
      stepMake: 'Marke',
      stepModel: 'Modell',
      stepGen: 'Generation',
      stepEngine: 'Motorisierung',
      chooseMake: 'Marke wählen...',
      chooseModel: 'Modell wählen...',
      chooseGen: 'Generation wählen...',
      chooseEngine: 'Motor wählen...',
      filterPlaceholder: 'Tippen zum Filtern...',
      featuredExamples: 'Schnell-Beispiele & Preisklassen',
      vehiclesCount: 'Fahrzeuge',
      makesCount: 'Marken',
      power: 'Leistung',
      torque: 'Drehmoment',
      original: 'Serie',
      tuned: 'Optimiert',
      dynoTitle: 'Leistungs- & Drehmomentkurve',
      tabInteractive: 'Interaktiv',
      tabOfficial: 'Original Dyno-Chart',
      chartHint: 'Tippen oder Maus bewegen für Live-Telemetrie (RPM / PS / Nm).',
      addonsTitle: 'Verfügbare Software-Optionen (Add-ons)',
      addonsHint: 'Antippen zum Hinzufügen',
      specsTitle: 'Technische Fahrzeugdaten',
      toolsTitle: 'Unterstützte Auslese- & Programmiergeräte',
      ctaInquiry: 'Termin / Angebot anfragen',
      ctaWhatsapp: 'WhatsApp',
      ctaPrint: 'Datenblatt',
      ctaReset: 'Neu wählen',
      estPrice: 'Gesamtpreis inkl. Auswahl',
      onRequestTitle: 'Individuelle Leistungssteigerung auf Anfrage',
      onRequestText: 'Für diese Motorisierung erstellen wir eine maßgeschneiderte Einzelabstimmung. Sende uns kurz deine Anfrage für exakte Werte.',
      modalTitle: 'Tuning-Anfrage senden',
      fName: 'Vor- & Nachname *',
      fEmail: 'E-Mail-Adresse *',
      fPhone: 'Telefon / WhatsApp (optional)',
      fMsg: 'Wunschtermin, Baujahr oder Hinweise',
      fSend: 'Anfrage unverbindlich absenden',
      fSending: 'Wird gesendet...',
      fDemoSuccess: 'Anfrage erfolgreich simuliert! In deinem kostenlosen TunerPortal-API-Konfigurator landet sie direkt in deinem Portal-Postfach.',
      hl1: 'Prüfstand-erprobte Kennfelder',
      hl2: 'Motorschutz bleibt 100% aktiv',
      hl3: 'Jederzeit rückrüstbar auf Serie',
      hl4: 'Inkl. Vor- & Nachher-Diagnose',
      specFuel: 'Kraftstoff',
      specCc: 'Hubraum',
      specEcu: 'Motorsteuergerät (ECU)',
      specTcu: 'Getriebesteuergerät (TCU)',
      specCode: 'Motorcode',
      specComp: 'Verdichtung',
      specBore: 'Bohrung × Hub',
      specTurbo: 'Aufladung / Turbo',
      specMethod: 'Tuning-Methode',
      noResults: 'Keine Einträge gefunden',
      variantsLabel: 'Motorvarianten:',
      pickModelTitle: 'Modell auswählen',
      pickGenTitle: 'Generation / Baujahr wählen',
      pickEngineTitle: 'Motorisierung wählen',
      tierStandard: 'Standard-Klasse',
      tierStandardSub: 'Normale PKW bis 249 PS',
      tierPerformance: 'Performance-Klasse',
      tierPerformanceSub: 'Starke Motoren / 6-Zyl. ab 250 PS',
      tierPremium: 'Sport & Premium',
      tierPremiumSub: 'C63 AMG, M3/M4, Porsche ab 400 PS',
      tierSupersport: 'High-End & Supersport',
      tierSupersportSub: 'RS6, V8 BiTurbo, Exoten ab 550 PS',
      stockTitle: 'Serie (Original)',
      stockSub: 'Werkseitige Leistung zum Vergleich',
      stage1Title: 'Stage 1',
      stage1Sub: 'Ohne Hardware-Umbau',
      ecoTitle: 'ECO Tuning',
      ecoSub: 'Bis -15% Verbrauch',
      stage2Title: 'Stage 2',
      stage2Sub: 'Mit Downpipe / LLK',
      onRequestShort: 'Auf Anfrage',
      stockBadge: 'Serienzustand'
    },
    en: {
      all: 'All',
      car: 'Cars',
      bike: 'Motorcycles',
      truck: 'Trucks',
      agro: 'Agriculture',
      searchPlaceholder: 'Search vehicle: e.g. Golf TDI, BMW 330d, C63 AMG, RS6...',
      stepMake: 'Make',
      stepModel: 'Model',
      stepGen: 'Generation',
      stepEngine: 'Engine',
      chooseMake: 'Select make...',
      chooseModel: 'Select model...',
      chooseGen: 'Select generation...',
      chooseEngine: 'Select engine...',
      filterPlaceholder: 'Type to filter...',
      featuredExamples: 'Quick Examples & Price Tiers',
      vehiclesCount: 'Vehicles',
      makesCount: 'Makes',
      power: 'Power Output',
      torque: 'Torque',
      original: 'Stock',
      tuned: 'Tuned',
      dynoTitle: 'Power & Torque Dyno Curve',
      tabInteractive: 'Interactive',
      tabOfficial: 'Original Dyno Chart',
      chartHint: 'Tap or hover chart for live RPM / HP / Nm telemetry.',
      addonsTitle: 'Available Software Options (Add-ons)',
      addonsHint: 'Tap to add to build',
      specsTitle: 'Technical Engine Specifications',
      toolsTitle: 'Supported Reading & Flashing Tools',
      ctaInquiry: 'Request Quote / Booking',
      ctaWhatsapp: 'WhatsApp',
      ctaPrint: 'Spec Sheet',
      ctaReset: 'Reset',
      estPrice: 'Estimated Total',
      onRequestTitle: 'Custom Calibration On Request',
      onRequestText: 'This engine requires a bespoke calibration. Send us an inquiry for exact gains and pricing.',
      modalTitle: 'Send Tuning Inquiry',
      fName: 'Full Name *',
      fEmail: 'Email Address *',
      fPhone: 'Phone / WhatsApp (optional)',
      fMsg: 'Preferred date, model year or notes',
      fSend: 'Submit Inquiry',
      fSending: 'Sending...',
      fDemoSuccess: 'Inquiry simulated! With your free TunerPortal API configurator, leads go straight into your own portal & WhatsApp.',
      hl1: 'Dyno-developed calibration maps',
      hl2: 'All factory safety limits active',
      hl3: '100% reversible to stock software',
      hl4: 'Full pre- & post-diagnostics included',
      specFuel: 'Fuel Type',
      specCc: 'Displacement',
      specEcu: 'Engine ECU',
      specTcu: 'Gearbox ECU (TCU)',
      specCode: 'Engine Code',
      specComp: 'Compression Ratio',
      specBore: 'Bore × Stroke',
      specTurbo: 'Turbocharger',
      specMethod: 'Tuning Method',
      noResults: 'No matching entries',
      variantsLabel: 'Engine variants:',
      pickModelTitle: 'Select Model',
      pickGenTitle: 'Select Generation / Year',
      pickEngineTitle: 'Select Engine',
      tierStandard: 'Standard Class',
      tierStandardSub: 'Regular cars up to 249 HP',
      tierPerformance: 'Performance Class',
      tierPerformanceSub: 'Stronger engines / 6-cyl. 250+ HP',
      tierPremium: 'Sport & Premium',
      tierPremiumSub: 'C63 AMG, M3/M4, Porsche 400+ HP',
      tierSupersport: 'High-End & Supersport',
      tierSupersportSub: 'RS6, V8 BiTurbo, Exotics 550+ HP',
      stockTitle: 'Stock (Original)',
      stockSub: 'Factory output baseline',
      stage1Title: 'Stage 1',
      stage1Sub: 'Stock hardware remap',
      ecoTitle: 'ECO Tuning',
      ecoSub: 'Up to -15% fuel use',
      stage2Title: 'Stage 2',
      stage2Sub: 'Downpipe / Intercooler',
      onRequestShort: 'On Request',
      stockBadge: 'Factory Stock'
    }
  };

  const SUPERSPORT_MAKES = new Set([
    'ferrari', 'lamborghini', 'mclaren', 'aston martin', 'bentley', 'rolls royce', 'dallara', 'donkervoort'
  ]);
  const PREMIUM_MAKES = new Set([
    'porsche', 'maserati', 'alpina', 'lotus'
  ]);
  const SUPERSPORT_MODELS_RE = /\b(rs6|rs7|rs\s*q8|r8|m5|m8|amg\s*gt|e\s*63|s\s*63|g\s*63|gle\s*63|gls\s*63|cls\s*63|gt3|gt2|turbo\s*s|huracan|aventador|urus|vantage|db11|continental)\b/i;
  const PREMIUM_MODELS_RE = /\b(amg|c\s*63|63\s*amg|m2|m3|m4|m6|x3\s*m|x4\s*m|x5\s*m|x6\s*m|rs3|rs4|rs5|rs\s*q3|tt\s*rs|quadrifoglio|gta|911|carrera|cayman|boxster|panamera|taycan|macan|cayenne)\b/i;
  const PERFORMANCE_MODELS_RE = /\b(s3|s4|s5|s6|s7|s8|sq5|sq7|sq8|m135|m140|m235|m240|m340|m440|m550|330d|335|340|430|435|440|530|535|540|640|730|740|x5|x6|x7|q7|q8|touareg|clubsport|gti\s*tcr|golf\s*r|cupra|formentor\s*vz|c\s*43|e\s*43|e\s*53|glc\s*43|gle|gls|s\s*350|s\s*400|s\s*500)\b/i;

  const ADDON_META = {
    'dtc removal': { icon: 'dtc-off', label: 'DTC Removal', descDe: 'Gezielte Fehlercode-Deaktivierung', descEn: 'Targeted fault code removal' },
    'vmax': { icon: 'vmax-off', label: 'Vmax Aufhebung', descDe: 'Aufhebung der Höchstgeschwindigkeit', descEn: 'Top speed limiter removal' },
    'flaps': { icon: 'flaps-off', label: 'Drallklappen / FLAPS', descDe: 'Swirl-Flap Software-Lösung', descEn: 'Swirl flaps software solution' },
    'pop & bang crackle map': { icon: 'pop-bang', label: 'Pop & Bang / Schubabschaltung', descDe: 'Motorsport-Schubknallen im Auspuff', descEn: 'Exhaust burble & crackle map' },
    'start/stop off': { icon: 'start-stop', label: 'Start / Stop OFF', descDe: 'Start-Stopp Automatik deaktivieren', descEn: 'Disable auto start-stop system' },
    'egr off': { icon: 'egr-off', label: 'AGR / EGR Lösung', descDe: 'Abgasrückführung Software-Anpassung', descEn: 'EGR valve software calibration' },
    'decat': { icon: 'decat', label: 'DECAT / Kat-Überwachung', descDe: 'Für Sportkat / Downpipe Umbauten', descEn: 'Downpipe & sport cat calibration' },
    'dpf off': { icon: 'dpf-off', label: 'DPF Lösung', descDe: 'Dieselpartikelfilter Software-Anpassung', descEn: 'DPF software calibration (off-road)' },
    'adblue': { icon: 'adblue-off', label: 'AdBlue / SCR Lösung', descDe: 'SCR-System Software-Anpassung', descEn: 'SCR / AdBlue calibration (off-road)' },
    'anti lag': { icon: 'anti-lag', label: 'Anti-Lag System', descDe: 'Sofortiger Ladedruckaufbau', descEn: 'Instant boost response calibration' },
    'launch control': { icon: 'launch-control', label: 'Launch Control', descDe: 'Optimierte Startdrehzahl-Begrenzung', descEn: 'RPM-controlled launch calibration' }
  };

  const TOOL_LOGOS = [
    { match: /kess/i, file: 'alientech-kess.png' },
    { match: /k-tag|ktag/i, file: 'alientech-ktag.png' },
    { match: /alientech/i, file: 'alientech.png' },
    { match: /autotuner/i, file: 'autotuner.png' },
    { match: /bflash/i, file: 'bflash.png' },
    { match: /cmd/i, file: 'cmd.png' },
    { match: /genius/i, file: 'dimsport-genius.png' },
    { match: /dimsport|trasdata/i, file: 'dimsport.png' },
    { match: /flex/i, file: 'magic-bench-flex.png' },
    { match: /magpro/i, file: 'magic-macpro-obd.png' },
    { match: /magic/i, file: 'magic-motorsport.png' },
    { match: /mpps/i, file: 'mpps.png' },
    { match: /fg\s*tech|eobd/i, file: 'fgtech.png' },
    { match: /obd/i, file: 'obdtechnik.png' }
  ];

  const FEATURED_PICKS = [
    { slug: 'volkswagen', matchModel: 'Golf', matchEngine: '2.0 TDI CR 150' },
    { slug: 'bmw', matchModel: '3 serie', matchEngine: '330D 258' },
    { slug: 'mercedes-benz', matchModel: 'C', matchEngine: '63 AMG 457' },
    { slug: 'audi', matchModel: 'RS6', matchEngine: '4.0 TFSI - 560' }
  ];

  const SVG_ICONS = {
    gauge: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>',
    chevron: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>',
    sun: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
    moon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    print: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    send: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
    reset: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>',
    car: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14v-5l-2-5H7l-2 5v5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>',
    bike: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6h3l2 5-5 1-3-4-4 3"/></svg>',
    truck: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="5" width="14" height="11" rx="1"/><path d="M15 9h5l3 3v4h-8V9z"/><circle cx="5.5" cy="18" r="2"/><circle cx="18.5" cy="18" r="2"/></svg>',
    agro: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7" cy="16" r="4"/><circle cx="18" cy="17.5" r="2.5"/><path d="M11 16h4.5M4 12V7h7l2 4h6v4"/></svg>'
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatPower(hp, unit) {
    if (!hp) return 0;
    return unit === 'kw' ? Math.round(hp * 0.73549875) : Math.round(hp);
  }

  function unitLabel(unit, lang) {
    if (unit === 'kw') return 'kW';
    return lang === 'de' ? 'PS' : 'HP';
  }

  function formatMoney(num, currency) {
    return Number(num || 0).toLocaleString('de-DE') + ' ' + (currency || '€');
  }

  function cleanToolLabel(raw) {
    const parts = String(raw || '').trim().split(/\s+/);
    if (parts.length === 2 && parts[0].toLowerCase() === parts[1].toLowerCase()) return parts[0];
    return raw;
  }

  function findToolLogo(raw, iconsUrl) {
    for (let i = 0; i < TOOL_LOGOS.length; i++) {
      if (TOOL_LOGOS[i].match.test(raw)) return iconsUrl + 'tools/' + TOOL_LOGOS[i].file;
    }
    return null;
  }

  function isMobileViewport() {
    return window.innerWidth <= 680;
  }

  /**
   * Animated Motorsport Radial Gauge SVG (240° sweep) with dynamic dashoffset target
   */
  function renderRadialGaugeSvg(opts) {
    const r = 72;
    const cx = 96;
    const cy = 94;
    const startAngle = 150;
    const sweep = 240;
    const arcLen = (2 * Math.PI * r) * (sweep / 360);

    function polarToCartesian(angleDeg) {
      const rad = (angleDeg * Math.PI) / 180;
      return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    }

    function describeArc(startDeg, endDeg) {
      const start = polarToCartesian(startDeg);
      const end = polarToCartesian(endDeg);
      const largeArc = endDeg - startDeg <= 180 ? '0' : '1';
      return 'M ' + start.x.toFixed(1) + ' ' + start.y.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + largeArc + ' 1 ' + end.x.toFixed(1) + ' ' + end.y.toFixed(1);
    }

    const maxScale = Math.max(opts.maxRef * 1.12, opts.tuned * 1.12, 100);
    const stdFrac = Math.min(0.92, Math.max(0.1, opts.std / maxScale));
    const tunFrac = Math.min(0.98, Math.max(stdFrac, opts.tuned / maxScale));

    const trackPath = describeArc(startAngle, startAngle + sweep);
    const stdDashOffset = (arcLen * (1 - stdFrac)).toFixed(1);
    const tunDashOffset = (arcLen * (1 - tunFrac)).toFixed(1);

    let ticks = '';
    for (let i = 0; i <= 12; i++) {
      const a = startAngle + (sweep / 12) * i;
      const rad = (a * Math.PI) / 180;
      const r1 = r - 11;
      const r2 = i % 3 === 0 ? r - 18 : r - 15;
      ticks += `<line x1="${(cx + r1 * Math.cos(rad)).toFixed(1)}" y1="${(cy + r1 * Math.sin(rad)).toFixed(1)}" x2="${(cx + r2 * Math.cos(rad)).toFixed(1)}" y2="${(cy + r2 * Math.sin(rad)).toFixed(1)}" stroke="currentColor" stroke-opacity="${i % 3 === 0 ? '0.32' : '0.14'}" stroke-width="${i % 3 === 0 ? '1.8' : '1.2'}" />`;
    }

    const gradId = 'dcfg-g-' + opts.id;
    return `
      <svg class="dcfg-gauge-svg" viewBox="0 0 192 158" aria-label="${esc(opts.label)}">
        <defs>
          <linearGradient id="${gradId}" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="${esc(opts.colorStart)}" />
            <stop offset="100%" stop-color="${esc(opts.colorEnd)}" />
          </linearGradient>
        </defs>
        ${ticks}
        <path class="dcfg-gauge-track" d="${trackPath}" />
        <path class="dcfg-gauge-tuned" data-gauge-arc="true" data-target-offset="${tunDashOffset}" d="${trackPath}"
          stroke="url(#${gradId})"
          stroke-dasharray="${arcLen.toFixed(1)}"
          stroke-dashoffset="${arcLen.toFixed(1)}"
          style="filter: drop-shadow(0 0 7px ${esc(opts.glow)});" />
        <path class="dcfg-gauge-std" d="${trackPath}"
          stroke-dasharray="${arcLen.toFixed(1)}"
          stroke-dashoffset="${stdDashOffset}" />
        <text x="${cx}" y="${cy + 6}" text-anchor="middle" class="dcfg-gauge-val" data-count-from="${opts.std}" data-count-to="${opts.tuned}">${opts.std}</text>
        <text x="${cx}" y="${cy + 24}" text-anchor="middle" class="dcfg-gauge-unit">${esc(opts.unit)}</text>
      </svg>
    `;
  }

  class DynoConfiguratorApp {
    constructor(rootEl, config) {
      this.root = rootEl;
      this.cfg = Object.assign({
        dataUrl: 'assets/data/',
        iconsUrl: 'assets/icons/',
        restUrl: '',
        restNonce: '',
        brandName: 'TUNERPORTAL DYNO',
        brandSubtitle: 'Chiptuning & Kennfeldoptimierung',
        theme: 'dark',
        allowThemeToggle: true,
        accentColor: '#b31b27',
        language: 'de',
        currency: '€',
        showPrices: true,
        priceStandard: 499,
        pricePerformance: 649,
        pricePremium: 899,
        priceSupersport: 1199,
        perfMinHp: 250,
        premiumMinHp: 400,
        supersportMinHp: 550,
        addonPrice: 99,
        showQuickSearch: true,
        showReadMethods: true,
        showAddons: true,
        showDynoChart: true,
        showInquiryBtn: true,
        whatsappNumber: '352661293088',
        inquiryEmail: 'support@tunerportal.com',
        defaultUnit: 'hp',
        initialMake: '',
        initialCategory: ''
      }, config || {});

      this.state = {
        theme: this.cfg.theme === 'light' ? 'light' : 'dark',
        lang: this.cfg.language === 'en' ? 'en' : 'de',
        unit: this.cfg.defaultUnit === 'kw' ? 'kw' : 'hp',
        category: this.cfg.initialCategory || 'car',
        index: null,
        searchIndex: null,
        makesCache: new Map(),
        featuredRecords: [],

        makeSlug: '',
        makeData: null,
        model: '',
        gen: '',
        engine: '',
        variants: [],
        variantIdx: 0,
        activeStage: 'stage1', // 'stock' | 'stage1' | 'eco' | 'stage2'
        selectedAddons: new Set(),
        chartMode: 'interactive',
        stepFilter: '',
        modalOpen: false
      };

      this.openCombo = null;
      this.chartInstance = null;
      this.applyVisualVars();
      this.bindGlobalClick();
      this.init();
    }

    t(key) {
      return (I18N[this.state.lang] && I18N[this.state.lang][key]) || I18N.de[key] || key;
    }

    getVehiclePricing(makeName, model, engine, bhpStd) {
      const mk = String(makeName || '').toLowerCase().trim();
      const full = `${makeName || ''} ${model || ''} ${engine || ''}`;
      const hp = Number(bhpStd) || 0;

      if (
        SUPERSPORT_MAKES.has(mk) ||
        SUPERSPORT_MODELS_RE.test(full) ||
        hp >= (Number(this.cfg.supersportMinHp) || 550)
      ) {
        return { key: 'supersport', label: this.t('tierSupersport'), price: Number(this.cfg.priceSupersport) || 1199 };
      }

      if (
        PREMIUM_MAKES.has(mk) ||
        PREMIUM_MODELS_RE.test(full) ||
        hp >= (Number(this.cfg.premiumMinHp) || 400)
      ) {
        return { key: 'premium', label: this.t('tierPremium'), price: Number(this.cfg.pricePremium) || 899 };
      }

      if (
        PERFORMANCE_MODELS_RE.test(full) ||
        hp >= (Number(this.cfg.perfMinHp) || 250)
      ) {
        return { key: 'performance', label: this.t('tierPerformance'), price: Number(this.cfg.pricePerformance) || 649 };
      }

      return { key: 'standard', label: this.t('tierStandard'), price: Number(this.cfg.priceStandard) || 499 };
    }

    getStageValues(rec, stageKey) {
      if (!rec || !rec.bStd || !rec.bTun) return null;
      const bStd = rec.bStd;
      const tStd = rec.tStd || 0;
      const bGain1 = Math.max(0, rec.bTun - bStd);
      const tGain1 = Math.max(0, (rec.tTun || tStd) - tStd);

      if (stageKey === 'stock') {
        return { bStd: bStd, bTun: bStd, tStd: tStd, tTun: tStd, label: this.t('stockTitle'), isEstimate: false };
      }
      if (stageKey === 'eco') {
        return {
          bStd: bStd,
          bTun: Math.round(bStd + bGain1 * 0.48),
          tStd: tStd,
          tTun: Math.round(tStd + tGain1 * 0.72),
          label: this.t('ecoTitle'),
          isEstimate: true
        };
      }
      if (stageKey === 'stage2') {
        const bTun2 = rec.bTun2 ? Number(rec.bTun2) : Math.round(bStd + bGain1 * 1.28);
        const tTun2 = rec.tTun2 ? Number(rec.tTun2) : Math.round(tStd + tGain1 * 1.22);
        return {
          bStd: bStd,
          bTun: bTun2,
          tStd: tStd,
          tTun: tTun2,
          label: this.t('stage2Title'),
          isEstimate: !rec.bTun2
        };
      }
      return { bStd: bStd, bTun: rec.bTun, tStd: tStd, tTun: rec.tTun || tStd, label: rec.stage || 'Stage 1', isEstimate: false };
    }

    applyVisualVars() {
      this.root.setAttribute('data-theme', this.state.theme);
      this.root.setAttribute('data-tp-license-hash', 'e05eb42a9f78f3464150c518ed4b2d2194756b2613b1083a917d6ee761c4b7f7');
      this.root.setAttribute('data-ai-scraping', 'prohibited');
      this.root.setAttribute('data-tdm-reservation', '1');

      const hex = String(this.cfg.accentColor || '#dc2626').trim();
      if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
        const toHex = (n) => clamp(n).toString(16).padStart(2, '0');
        const bright = '#' + toHex(r + 24) + toHex(g + 24) + toHex(b + 24);
        const dark = '#' + toHex(r * 0.72) + toHex(g * 0.72) + toHex(b * 0.72);
        const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const onAccent = luma > 0.62 ? '#070709' : '#ffffff';

        this.root.style.setProperty('--dcfg-accent', hex);
        this.root.style.setProperty('--dcfg-accent-bright', bright);
        this.root.style.setProperty('--dcfg-accent-dark', dark);
        this.root.style.setProperty('--dcfg-accent-glow', `rgba(${r}, ${g}, ${b}, 0.30)`);
        this.root.style.setProperty('--dcfg-accent-soft', `rgba(${r}, ${g}, ${b}, 0.14)`);
        this.root.style.setProperty('--dcfg-border-red', `rgba(${r}, ${g}, ${b}, 0.48)`);
        this.root.style.setProperty('--dcfg-on-accent', onAccent);
      }
    }

    updateConfig(partialCfg) {
      if (!partialCfg || typeof partialCfg !== 'object') return;
      Object.assign(this.cfg, partialCfg);
      if (partialCfg.theme === 'light' || partialCfg.theme === 'dark') {
        this.state.theme = partialCfg.theme;
      }
      if (partialCfg.language === 'de' || partialCfg.language === 'en') {
        this.state.lang = partialCfg.language;
      }
      this.applyVisualVars();
      if (this.state.index) {
        this.renderAll();
      }
    }

    bindGlobalClick() {
      document.addEventListener('click', (e) => {
        if (!this.root.contains(e.target)) {
          this.closeAllPopovers();
        } else if (!e.target.closest('.dcfg-combo')) {
          this.closeCombos();
        }
        if (!e.target.closest('.dcfg-search-wrap')) {
          const dd = this.root.querySelector('.dcfg-search-dropdown');
          if (dd) dd.classList.remove('is-open');
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.closeAllPopovers();
          if (this.state.modalOpen) {
            this.state.modalOpen = false;
            this.renderModal();
          }
        }
      });
    }

    closeCombos() {
      this.openCombo = null;
      this.root.querySelectorAll('.dcfg-combo.is-open').forEach((el) => el.classList.remove('is-open'));
      document.body.style.overflow = '';
    }

    closeAllPopovers() {
      this.closeCombos();
      const dd = this.root.querySelector('.dcfg-search-dropdown');
      if (dd) dd.classList.remove('is-open');
    }

    async fetchJson(relPath) {
      const host = (window.location && window.location.hostname || '').toLowerCase();
      const allowed = host === 'localhost' || host === '127.0.0.1' || host === 'tunerportal.com' || host.endsWith('.tunerportal.com');
      if (!allowed && !this.cfg.tpToken) {
        throw new Error('Unauthorized host — TunerPortal API license required (Hash: e05eb42a9f78f346)');
      }
      const headers = {};
      if (this.cfg.tpToken) headers['X-TP-Dyno-Token'] = String(this.cfg.tpToken);
      if (this.cfg.tpExp) headers['X-TP-Dyno-Exp'] = String(this.cfg.tpExp);
      headers['X-TP-Integrity'] = String(this.cfg.tpIntegrity || 'e05eb42a9f78f3464150c518ed4b2d2194756b2613b1083a917d6ee761c4b7f7');

      const url = this.cfg.dataUrl.includes('?')
        ? this.cfg.dataUrl + encodeURIComponent(relPath)
        : this.cfg.dataUrl + relPath;
      const res = await fetch(url, { headers, credentials: 'same-origin' });
      if (!res.ok) throw new Error('HTTP ' + res.status + ' loading ' + relPath);
      return res.json();
    }

    async loadMake(slug) {
      if (this.state.makesCache.has(slug)) return this.state.makesCache.get(slug);
      const data = await this.fetchJson('makes/' + slug + '.json');
      this.state.makesCache.set(slug, data);
      return data;
    }

    async ensureSearchIndex() {
      if (this.state.searchIndex) return this.state.searchIndex;
      this.state.searchIndex = await this.fetchJson('search-index.json');
      return this.state.searchIndex;
    }

    async init() {
      this.root.innerHTML = '<div class="dcfg-shell"><div class="dcfg-loading"><div class="dcfg-spinner"></div><div>Lade Fahrzeug-Datenbank...</div></div></div>';
      try {
        this.state.index = await this.fetchJson('index.json');
        this.renderAll();
        this.loadFeaturedExamples();
        if (this.cfg.initialMake) {
          const found = this.state.index.makes.find((m) => m.slug === this.cfg.initialMake || m.name.toLowerCase() === this.cfg.initialMake.toLowerCase());
          if (found) this.selectMake(found.slug, false);
        }
      } catch (err) {
        this.root.innerHTML = '<div class="dcfg-shell"><div class="dcfg-loading">Fehler beim Laden der Datenbank: ' + esc(err.message) + '</div></div>';
      }
    }

    async loadFeaturedExamples() {
      try {
        const picks = [];
        for (const item of FEATURED_PICKS) {
          const makeData = await this.loadMake(item.slug);
          const rec = makeData.records.find((r) =>
            r.bStd && r.bTun &&
            r.model.toLowerCase() === item.matchModel.toLowerCase() &&
            r.engine.toLowerCase().includes(item.matchEngine.toLowerCase())
          ) || makeData.records.find((r) =>
            r.bStd && r.bTun &&
            r.model.toLowerCase().includes(item.matchModel.toLowerCase()) &&
            r.engine.toLowerCase().includes(item.matchEngine.toLowerCase())
          );
          if (rec) picks.push({ slug: item.slug, makeName: makeData.name, img: rec.img || makeData.img, rec: rec });
        }
        this.state.featuredRecords = picks;
        if (!this.state.makeSlug && !this.getCurrentRecord()) this.renderBody();
      } catch (_) {}
    }

    getCurrentRecord() {
      if (!this.state.variants.length) return null;
      return this.state.variants[this.state.variantIdx] || this.state.variants[0];
    }

    getFilteredMakes() {
      if (!this.state.index) return [];
      if (this.state.category === 'all') return this.state.index.makes;
      return this.state.index.makes.filter((m) => m.category === this.state.category);
    }

    getModels() {
      if (!this.state.makeData) return [];
      const map = new Map();
      for (const r of this.state.makeData.records) map.set(r.model, (map.get(r.model) || 0) + 1);
      return Array.from(map.entries()).map(([val, count]) => ({ val, count }));
    }

    getGenerations() {
      if (!this.state.makeData || !this.state.model) return [];
      const map = new Map();
      for (const r of this.state.makeData.records) {
        if (r.model === this.state.model) map.set(r.gen, (map.get(r.gen) || 0) + 1);
      }
      return Array.from(map.entries()).map(([val, count]) => ({ val, count }));
    }

    getEnginesDetailed() {
      if (!this.state.makeData || !this.state.model || !this.state.gen) return [];
      const seen = new Map();
      for (const r of this.state.makeData.records) {
        if (r.model === this.state.model && r.gen === this.state.gen && !seen.has(r.engine)) {
          seen.set(r.engine, r);
        }
      }
      return Array.from(seen.values());
    }

    async selectMake(slug, openNextDropdown) {
      this.state.makeSlug = slug;
      this.state.model = '';
      this.state.gen = '';
      this.state.engine = '';
      this.state.variants = [];
      this.state.variantIdx = 0;
      this.state.activeStage = 'stage1';
      this.state.selectedAddons.clear();
      this.state.stepFilter = '';
      this.closeCombos();
      this.renderConsoleSelectors();
      if (!slug) {
        this.state.makeData = null;
        this.renderBody();
        return;
      }
      this.state.makeData = await this.loadMake(slug);
      this.renderConsoleSelectors();
      this.renderBody();
      if (openNextDropdown && !isMobileViewport()) this.openDropdown('model');
    }

    selectModel(model, openNextDropdown) {
      this.state.model = model;
      this.state.gen = '';
      this.state.engine = '';
      this.state.variants = [];
      this.state.variantIdx = 0;
      this.state.activeStage = 'stage1';
      this.state.selectedAddons.clear();
      this.state.stepFilter = '';
      this.closeCombos();
      const gens = this.getGenerations();
      if (gens.length === 1) {
        this.selectGeneration(gens[0].val, openNextDropdown);
        return;
      }
      this.renderConsoleSelectors();
      this.renderBody();
      if (openNextDropdown && !isMobileViewport()) this.openDropdown('gen');
    }

    selectGeneration(gen, openNextDropdown) {
      this.state.gen = gen;
      this.state.engine = '';
      this.state.variants = [];
      this.state.variantIdx = 0;
      this.state.activeStage = 'stage1';
      this.state.selectedAddons.clear();
      this.state.stepFilter = '';
      this.closeCombos();
      const engs = this.getEnginesDetailed();
      if (engs.length === 1) {
        this.selectEngine(engs[0].engine);
        return;
      }
      this.renderConsoleSelectors();
      this.renderBody();
      if (openNextDropdown && !isMobileViewport()) this.openDropdown('engine');
    }

    selectEngine(engine, preferId) {
      this.state.engine = engine;
      this.closeCombos();
      const matches = this.state.makeData.records.filter(
        (r) => r.model === this.state.model && r.gen === this.state.gen && r.engine === engine
      );
      this.state.variants = matches;
      this.state.variantIdx = 0;
      if (preferId) {
        const idx = matches.findIndex((m) => m.id === preferId);
        if (idx !== -1) this.state.variantIdx = idx;
      }
      this.state.activeStage = 'stage1';
      this.state.selectedAddons.clear();
      this.state.chartMode = 'interactive';
      this.renderConsoleSelectors();
      this.renderBody();
      const hero = this.root.querySelector('.dcfg-hero');
      if (hero) hero.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    async jumpToRecord(slug, recordId) {
      const makeData = await this.loadMake(slug);
      const rec = makeData.records.find((r) => r.id === recordId);
      if (!rec) return;
      this.state.makeSlug = slug;
      this.state.makeData = makeData;
      this.state.model = rec.model;
      this.state.gen = rec.gen;
      this.state.engine = rec.engine;
      this.state.variants = makeData.records.filter(
        (r) => r.model === rec.model && r.gen === rec.gen && r.engine === rec.engine
      );
      const idx = this.state.variants.findIndex((r) => r.id === recordId);
      this.state.variantIdx = idx !== -1 ? idx : 0;
      this.state.activeStage = 'stage1';
      this.state.selectedAddons.clear();
      this.state.chartMode = 'interactive';
      if (this.state.category !== 'all' && this.state.category !== makeData.category) {
        this.state.category = makeData.category;
        this.renderCategories();
      }
      this.renderConsoleSelectors();
      this.renderBody();
      const hero = this.root.querySelector('.dcfg-hero');
      if (hero) hero.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    resetSelection() {
      this.state.makeSlug = '';
      this.state.makeData = null;
      this.state.model = '';
      this.state.gen = '';
      this.state.engine = '';
      this.state.variants = [];
      this.state.variantIdx = 0;
      this.state.activeStage = 'stage1';
      this.state.selectedAddons.clear();
      this.state.stepFilter = '';
      this.renderConsoleSelectors();
      this.renderBody();
    }

    computeCurrentTotal(rec) {
      if (!rec || !this.state.makeData) return { base: 0, total: 0, tier: null, onRequest: false, isStock: false };
      const tier = this.getVehiclePricing(this.state.makeData.name, rec.model, rec.engine, rec.bStd);
      if (this.state.activeStage === 'stock') {
        return { base: 0, total: 0, tier: tier, onRequest: false, isStock: true };
      }
      if (this.state.activeStage === 'stage2') {
        return { base: null, total: null, tier: tier, onRequest: true, isStock: false };
      }
      const base = this.state.activeStage === 'eco' ? Math.max(299, tier.price - 50) : tier.price;
      const addonsCost = this.state.selectedAddons.size * (Number(this.cfg.addonPrice) || 0);
      return { base: base, total: base + addonsCost, tier: tier, onRequest: false, isStock: false };
    }

    animateGaugesAndCounters(slot) {
      // Sweep SVG arcs smoothly
      requestAnimationFrame(() => {
        slot.querySelectorAll('[data-gauge-arc="true"]').forEach((path) => {
          path.style.strokeDashoffset = path.getAttribute('data-target-offset');
        });
      });

      // Animate count-up numbers
      slot.querySelectorAll('[data-count-to]').forEach((el) => {
        const from = Number(el.getAttribute('data-count-from')) || 0;
        const to = Number(el.getAttribute('data-count-to')) || 0;
        if (from === to) {
          el.textContent = String(to);
          return;
        }
        const start = performance.now();
        const dur = 680;
        function tick(now) {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.round(from + (to - from) * eased));
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }

    renderAll() {
      const stats = this.state.index.stats;
      this.root.innerHTML = `
        <div class="dcfg-shell">
          <div class="dcfg-ambient"></div>
          <header class="dcfg-header">
            <div class="dcfg-brand">
              <div class="dcfg-brand-mark">${SVG_ICONS.gauge}</div>
              <div>
                <h2 class="dcfg-brand-title">${esc(this.cfg.brandName)}</h2>
                <div class="dcfg-brand-sub">
                  <span class="dcfg-live-dot"></span>
                  <span>${esc(this.cfg.brandSubtitle)}</span>
                  <span>•</span>
                  <span style="font-family:var(--dcfg-font-mono)">${stats.vehicles.toLocaleString('de-DE')} ${this.t('vehiclesCount')}</span>
                </div>
              </div>
            </div>
            <div class="dcfg-header-controls">
              <div class="dcfg-segmented">
                <button type="button" class="dcfg-seg-btn ${this.state.unit === 'hp' ? 'is-active' : ''}" data-unit="hp">${this.state.lang === 'de' ? 'PS' : 'HP'}</button>
                <button type="button" class="dcfg-seg-btn ${this.state.unit === 'kw' ? 'is-active' : ''}" data-unit="kw">kW</button>
              </div>
              <div class="dcfg-segmented">
                <button type="button" class="dcfg-seg-btn ${this.state.lang === 'de' ? 'is-active' : ''}" data-lang="de">DE</button>
                <button type="button" class="dcfg-seg-btn ${this.state.lang === 'en' ? 'is-active' : ''}" data-lang="en">EN</button>
              </div>
              ${this.cfg.allowThemeToggle ? `
                <button type="button" class="dcfg-icon-btn" data-action="toggle-theme" title="Theme wechseln">
                  ${this.state.theme === 'dark' ? SVG_ICONS.sun : SVG_ICONS.moon}
                  <span>${this.state.theme === 'dark' ? 'Light' : 'Dark'}</span>
                </button>
              ` : ''}
            </div>
          </header>

          <section class="dcfg-console">
            <div class="dcfg-console-top">
              <div class="dcfg-categories" data-slot="categories"></div>
              ${this.cfg.showQuickSearch ? `
                <div class="dcfg-search-wrap">
                  <span class="dcfg-search-icon">${SVG_ICONS.search}</span>
                  <input type="text" class="dcfg-search-input" placeholder="${esc(this.t('searchPlaceholder'))}" autocomplete="off" />
                  <button type="button" class="dcfg-search-clear" aria-label="Clear">✕</button>
                  <div class="dcfg-search-dropdown"></div>
                </div>
              ` : ''}
            </div>
            <div class="dcfg-steps-grid" data-slot="selectors"></div>
          </section>

          <main class="dcfg-body" data-slot="body"></main>
        </div>
        <div data-slot="modal"></div>
      `;

      this.bindHeaderControls();
      this.bindSearch();
      this.renderCategories();
      this.renderConsoleSelectors();
      this.renderBody();
    }

    bindHeaderControls() {
      this.root.querySelectorAll('[data-unit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.unit = btn.getAttribute('data-unit');
          this.renderAll();
        });
      });
      this.root.querySelectorAll('[data-lang]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.lang = btn.getAttribute('data-lang');
          this.renderAll();
        });
      });
      const themeBtn = this.root.querySelector('[data-action="toggle-theme"]');
      if (themeBtn) {
        themeBtn.addEventListener('click', () => {
          this.state.theme = this.state.theme === 'dark' ? 'light' : 'dark';
          this.applyVisualVars();
          this.renderAll();
        });
      }
    }

    bindSearch() {
      const input = this.root.querySelector('.dcfg-search-input');
      const clearBtn = this.root.querySelector('.dcfg-search-clear');
      const dropdown = this.root.querySelector('.dcfg-search-dropdown');
      if (!input || !dropdown) return;

      let debounceTimer = null;

      const runSearch = async () => {
        const q = input.value.trim().toLowerCase();
        clearBtn.classList.toggle('is-visible', q.length > 0);
        if (q.length < 2) {
          dropdown.classList.remove('is-open');
          return;
        }
        const idx = await this.ensureSearchIndex();
        const terms = q.split(/\s+/).filter(Boolean);
        const results = [];
        for (let i = 0; i < idx.length; i++) {
          const r = idx[i];
          const hay = (r[2] + ' ' + r[3] + ' ' + r[4] + ' ' + r[5] + ' ' + r[8]).toLowerCase();
          let ok = true;
          for (let j = 0; j < terms.length; j++) {
            if (hay.indexOf(terms[j]) === -1) { ok = false; break; }
          }
          if (ok) {
            results.push(r);
            if (results.length >= 25) break;
          }
        }

        if (!results.length) {
          dropdown.innerHTML = '<div style="padding:14px;font-size:13px;color:var(--dcfg-text-3);text-align:center;">' + esc(this.t('noResults')) + '</div>';
        } else {
          const u = unitLabel(this.state.unit, this.state.lang);
          dropdown.innerHTML = results.map((r) => {
            const gain = r[6] && r[7] ? ('+' + (formatPower(r[7], this.state.unit) - formatPower(r[6], this.state.unit)) + ' ' + u) : (r[9] || 'Info');
            const pricing = this.getVehiclePricing(r[2], r[3], r[5], r[6]);
            return `
              <button type="button" class="dcfg-search-item" data-jump-slug="${esc(r[0])}" data-jump-id="${r[1]}">
                <div style="min-width:0;">
                  <div class="dcfg-search-item-title">${esc(r[2])} ${esc(r[3])} — ${esc(r[5])}</div>
                  <div class="dcfg-search-item-sub">${esc(r[4])}${r[8] ? ' • ' + esc(r[8]) : ''}</div>
                </div>
                <div class="dcfg-search-right">
                  <span class="dcfg-search-gain">${esc(gain)}</span>
                  ${this.cfg.showPrices ? `<span class="dcfg-search-price">${esc(formatMoney(pricing.price, this.cfg.currency))}</span>` : ''}
                </div>
              </button>
            `;
          }).join('');
          dropdown.querySelectorAll('[data-jump-slug]').forEach((btn) => {
            btn.addEventListener('click', () => {
              dropdown.classList.remove('is-open');
              input.value = '';
              clearBtn.classList.remove('is-visible');
              this.jumpToRecord(btn.getAttribute('data-jump-slug'), Number(btn.getAttribute('data-jump-id')));
            });
          });
        }
        dropdown.classList.add('is-open');
      };

      input.addEventListener('focus', () => { this.ensureSearchIndex(); if (input.value.trim().length >= 2) runSearch(); });
      input.addEventListener('input', () => { clearTimeout(debounceTimer); debounceTimer = setTimeout(runSearch, 100); });
      clearBtn.addEventListener('click', () => {
        input.value = '';
        clearBtn.classList.remove('is-visible');
        dropdown.classList.remove('is-open');
        input.focus();
      });
    }

    renderCategories() {
      const slot = this.root.querySelector('[data-slot="categories"]');
      if (!slot || !this.state.index) return;
      const c = this.state.index.stats.categories;
      const items = [
        { id: 'car', label: this.t('car'), count: c.car, icon: SVG_ICONS.car },
        { id: 'bike', label: this.t('bike'), count: c.bike, icon: SVG_ICONS.bike },
        { id: 'truck', label: this.t('truck'), count: c.truck, icon: SVG_ICONS.truck },
        { id: 'agro', label: this.t('agro'), count: c.agro, icon: SVG_ICONS.agro },
        { id: 'all', label: this.t('all'), count: c.all, icon: '' }
      ];
      slot.innerHTML = items.map((it) => `
        <button type="button" class="dcfg-cat-btn ${this.state.category === it.id ? 'is-active' : ''}" data-cat="${it.id}">
          ${it.icon}
          <span>${esc(it.label)}</span>
          <span class="dcfg-cat-count">${it.count.toLocaleString('de-DE')}</span>
        </button>
      `).join('');

      slot.querySelectorAll('[data-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.category = btn.getAttribute('data-cat');
          this.renderCategories();
          this.renderConsoleSelectors();
        });
      });
    }

    renderConsoleSelectors() {
      const slot = this.root.querySelector('[data-slot="selectors"]');
      if (!slot) return;

      const makes = this.getFilteredMakes();
      const models = this.getModels();
      const gens = this.getGenerations();
      const engines = this.getEnginesDetailed();
      const u = unitLabel(this.state.unit, this.state.lang);

      const makeName = this.state.makeData ? this.state.makeData.name : (makes.find((m) => m.slug === this.state.makeSlug)?.name || '');

      const combos = [
        {
          id: 'make', num: '01', label: this.t('stepMake'), placeholder: this.t('chooseMake'),
          value: makeName, disabled: false,
          options: makes.map((m) => ({ key: m.slug, label: m.name, meta: String(m.count) }))
        },
        {
          id: 'model', num: '02', label: this.t('stepModel'), placeholder: this.t('chooseModel'),
          value: this.state.model, disabled: !this.state.makeData,
          options: models.map((m) => ({ key: m.val, label: m.val, meta: String(m.count) }))
        },
        {
          id: 'gen', num: '03', label: this.t('stepGen'), placeholder: this.t('chooseGen'),
          value: this.state.gen, disabled: !this.state.model,
          options: gens.map((g) => ({ key: g.val, label: g.val, meta: String(g.count) }))
        },
        {
          id: 'engine', num: '04', label: this.t('stepEngine'), placeholder: this.t('chooseEngine'),
          value: this.state.engine, disabled: !this.state.gen,
          options: engines.map((e) => ({
            key: e.engine,
            label: e.engine,
            meta: e.bStd && e.bTun ? ('+' + (formatPower(e.bTun, this.state.unit) - formatPower(e.bStd, this.state.unit)) + ' ' + u) : (e.fuel || '')
          }))
        }
      ];

      slot.innerHTML = combos.map((cb) => `
        <div class="dcfg-combo ${cb.value ? 'has-value' : ''}" data-combo="${cb.id}">
          <button type="button" class="dcfg-combo-trigger" ${cb.disabled ? 'disabled' : ''}>
            <span class="dcfg-combo-label"><span class="dcfg-step-num">${cb.num}</span> ${esc(cb.label)}</span>
            <span class="dcfg-combo-val ${cb.value ? '' : 'is-placeholder'}">${esc(cb.value || cb.placeholder)}</span>
            <span class="dcfg-combo-chevron">${SVG_ICONS.chevron}</span>
          </button>
          <div class="dcfg-combo-menu">
            <div class="dcfg-combo-sheet-head">
              <span><span class="dcfg-step-num">${cb.num}</span> ${esc(cb.label)}</span>
              <button type="button" class="dcfg-combo-sheet-close" data-sheet-close="true">✕</button>
            </div>
            <div class="dcfg-combo-filter-wrap">
              <input type="text" class="dcfg-combo-filter" placeholder="${esc(this.t('filterPlaceholder'))}" />
            </div>
            <div class="dcfg-combo-list"></div>
          </div>
        </div>
      `).join('');

      combos.forEach((cb) => {
        const el = slot.querySelector('[data-combo="' + cb.id + '"]');
        const trigger = el.querySelector('.dcfg-combo-trigger');
        const filterInput = el.querySelector('.dcfg-combo-filter');
        const listEl = el.querySelector('.dcfg-combo-list');
        const closeSheetBtn = el.querySelector('[data-sheet-close="true"]');

        const renderOptions = (q) => {
          const term = (q || '').trim().toLowerCase();
          const filtered = term ? cb.options.filter((o) => o.label.toLowerCase().includes(term)) : cb.options;
          if (!filtered.length) {
            listEl.innerHTML = '<div style="padding:14px;font-size:13px;color:var(--dcfg-text-3);text-align:center;">' + esc(this.t('noResults')) + '</div>';
            return;
          }
          const currentKey = cb.id === 'make' ? this.state.makeSlug : cb.value;
          listEl.innerHTML = filtered.map((o) => `
            <button type="button" class="dcfg-combo-opt ${o.key === currentKey ? 'is-selected' : ''}" data-opt-key="${esc(o.key)}">
              <span>${esc(o.label)}</span>
              ${o.meta ? '<span class="dcfg-combo-opt-meta">' + esc(o.meta) + '</span>' : ''}
            </button>
          `).join('');

          listEl.querySelectorAll('[data-opt-key]').forEach((optBtn) => {
            optBtn.addEventListener('click', () => {
              const val = optBtn.getAttribute('data-opt-key');
              if (cb.id === 'make') this.selectMake(val, true);
              else if (cb.id === 'model') this.selectModel(val, true);
              else if (cb.id === 'gen') this.selectGeneration(val, true);
              else if (cb.id === 'engine') this.selectEngine(val);
            });
          });
        };

        renderOptions('');
        filterInput.addEventListener('input', () => renderOptions(filterInput.value));
        closeSheetBtn?.addEventListener('click', (e) => { e.stopPropagation(); this.closeCombos(); });

        // Close mobile bottom-sheet if tapping backdrop area on .dcfg-combo
        el.addEventListener('click', (e) => {
          if (e.target === el && el.classList.contains('is-open')) this.closeCombos();
        });

        trigger.addEventListener('click', (e) => {
          e.stopPropagation();
          const willOpen = !el.classList.contains('is-open');
          this.closeCombos();
          if (willOpen) {
            el.classList.add('is-open');
            this.openCombo = cb.id;
            filterInput.value = '';
            renderOptions('');
            if (isMobileViewport()) {
              document.body.style.overflow = 'hidden';
            } else {
              setTimeout(() => filterInput.focus(), 20);
            }
          }
        });
      });
    }

    openDropdown(comboId) {
      const el = this.root.querySelector('[data-combo="' + comboId + '"]');
      if (!el) return;
      const trigger = el.querySelector('.dcfg-combo-trigger');
      if (trigger && !trigger.disabled) {
        this.closeCombos();
        el.classList.add('is-open');
        this.openCombo = comboId;
        const inp = el.querySelector('.dcfg-combo-filter');
        if (inp && !isMobileViewport()) setTimeout(() => inp.focus(), 20);
      }
    }

    renderBody() {
      const slot = this.root.querySelector('[data-slot="body"]');
      if (!slot) return;
      if (this.chartInstance) {
        this.chartInstance.destroy();
        this.chartInstance = null;
      }

      const rec = this.getCurrentRecord();
      if (rec) {
        this.renderVehicleDashboard(slot, rec);
        return;
      }

      if (this.state.makeData && this.state.model && this.state.gen) {
        this.renderEngineStep(slot);
      } else if (this.state.makeData && this.state.model) {
        this.renderGenerationStep(slot);
      } else if (this.state.makeData) {
        this.renderModelStep(slot);
      } else {
        this.renderCleanLanding(slot);
      }
    }

    renderStepperBar(showFilter) {
      const makeName = this.state.makeData ? this.state.makeData.name : '';
      return `
        <div class="dcfg-stepper-bar">
          <div class="dcfg-stepper-crumbs">
            <button type="button" class="dcfg-crumb-btn" data-crumb="home">01 ${esc(this.t('stepMake'))}</button>
            ${makeName ? `
              <span class="dcfg-crumb-sep">›</span>
              <button type="button" class="dcfg-crumb-btn ${!this.state.model ? 'is-current' : ''}" data-crumb="make">${esc(makeName)}</button>
            ` : ''}
            ${this.state.model ? `
              <span class="dcfg-crumb-sep">›</span>
              <button type="button" class="dcfg-crumb-btn ${!this.state.gen ? 'is-current' : ''}" data-crumb="model">${esc(this.state.model)}</button>
            ` : ''}
            ${this.state.gen ? `
              <span class="dcfg-crumb-sep">›</span>
              <button type="button" class="dcfg-crumb-btn is-current" data-crumb="gen">${esc(this.state.gen)}</button>
            ` : ''}
          </div>
          ${showFilter ? `<input type="text" class="dcfg-inline-filter" data-step-filter="true" value="${esc(this.state.stepFilter)}" placeholder="${esc(this.t('filterPlaceholder'))}" />` : ''}
        </div>
      `;
    }

    bindStepperBar(slot, onFilterChange) {
      slot.querySelector('[data-crumb="home"]')?.addEventListener('click', () => this.resetSelection());
      slot.querySelector('[data-crumb="make"]')?.addEventListener('click', () => this.selectMake(this.state.makeSlug, false));
      slot.querySelector('[data-crumb="model"]')?.addEventListener('click', () => this.selectModel(this.state.model, false));
      const inp = slot.querySelector('[data-step-filter="true"]');
      if (inp && onFilterChange) {
        inp.addEventListener('input', () => {
          this.state.stepFilter = inp.value;
          onFilterChange();
        });
      }
    }

    /**
     * Clean, punchy Red-Black landing without brand list bloat!
     */
    renderCleanLanding(slot) {
      const u = unitLabel(this.state.unit, this.state.lang);

      const pricingStripHtml = this.cfg.showPrices ? `
        <div class="dcfg-pricing-strip dcfg-anim">
          <div class="dcfg-tier-pill-card" style="--tier-color: #52525b">
            <div>
              <div class="dcfg-tier-pill-title">${esc(this.t('tierStandard'))}</div>
              <div class="dcfg-tier-pill-sub">${esc(this.t('tierStandardSub'))}</div>
            </div>
            <div class="dcfg-tier-pill-price">${esc(formatMoney(this.cfg.priceStandard, this.cfg.currency))}</div>
          </div>
          <div class="dcfg-tier-pill-card" style="--tier-color: #7d1019">
            <div>
              <div class="dcfg-tier-pill-title">${esc(this.t('tierPerformance'))}</div>
              <div class="dcfg-tier-pill-sub">${esc(this.t('tierPerformanceSub'))}</div>
            </div>
            <div class="dcfg-tier-pill-price">${esc(formatMoney(this.cfg.pricePerformance, this.cfg.currency))}</div>
          </div>
          <div class="dcfg-tier-pill-card" style="--tier-color: #9e1622">
            <div>
              <div class="dcfg-tier-pill-title">${esc(this.t('tierPremium'))}</div>
              <div class="dcfg-tier-pill-sub">${esc(this.t('tierPremiumSub'))}</div>
            </div>
            <div class="dcfg-tier-pill-price">${esc(formatMoney(this.cfg.pricePremium, this.cfg.currency))}</div>
          </div>
          <div class="dcfg-tier-pill-card" style="--tier-color: var(--dcfg-accent)">
            <div>
              <div class="dcfg-tier-pill-title">${esc(this.t('tierSupersport'))}</div>
              <div class="dcfg-tier-pill-sub">${esc(this.t('tierSupersportSub'))}</div>
            </div>
            <div class="dcfg-tier-pill-price">${esc(formatMoney(this.cfg.priceSupersport, this.cfg.currency))}</div>
          </div>
        </div>
      ` : '';

      const featuredHtml = this.state.featuredRecords.length ? `
        <div class="dcfg-section-head">
          <h3 class="dcfg-section-title">${esc(this.t('featuredExamples'))}</h3>
        </div>
        <div class="dcfg-featured-grid dcfg-anim">
          ${this.state.featuredRecords.map((f) => {
            const pStd = formatPower(f.rec.bStd, this.state.unit);
            const pTun = formatPower(f.rec.bTun, this.state.unit);
            const pricing = this.getVehiclePricing(f.makeName, f.rec.model, f.rec.engine, f.rec.bStd);
            return `
              <button type="button" class="dcfg-featured-card" data-feat-slug="${esc(f.slug)}" data-feat-id="${f.rec.id}">
                <div class="dcfg-featured-banner" style="${f.img ? 'background-image:url(' + esc(f.img) + ')' : ''}">
                  <div class="dcfg-featured-top-tags">
                    <span class="dcfg-featured-tag">${esc(pricing.label)}</span>
                    ${this.cfg.showPrices ? `<span class="dcfg-featured-price">${esc(formatMoney(pricing.price, this.cfg.currency))}</span>` : ''}
                  </div>
                </div>
                <div class="dcfg-featured-body">
                  <div class="dcfg-featured-title">${esc(f.makeName)} ${esc(f.rec.model)} ${esc(f.rec.engine)}</div>
                  <div class="dcfg-featured-gen">${esc(f.rec.gen)}${f.rec.ecu ? ' • ' + esc(f.rec.ecu.split('/')[0].trim()) : ''}</div>
                  <div class="dcfg-featured-metrics">
                    <span>${pStd} → <strong>${pTun} ${u}</strong></span>
                    <span class="dcfg-featured-delta">+${pTun - pStd} ${u} / +${f.rec.tDif || (f.rec.tTun - f.rec.tStd)} Nm</span>
                  </div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      ` : '';

      slot.innerHTML = `${pricingStripHtml}${featuredHtml}`;

      slot.querySelectorAll('[data-feat-slug]').forEach((btn) => {
        btn.addEventListener('click', () => this.jumpToRecord(btn.getAttribute('data-feat-slug'), Number(btn.getAttribute('data-feat-id'))));
      });
    }

    renderModelStep(slot) {
      const models = this.getModels();
      slot.innerHTML = `
        ${this.renderStepperBar(true)}
        <div class="dcfg-section-head">
          <h3 class="dcfg-section-title">${esc(this.state.makeData.name)} — ${esc(this.t('pickModelTitle'))} (${models.length})</h3>
        </div>
        <div class="dcfg-tile-grid dcfg-anim" data-step-grid="true"></div>
      `;

      const paintGrid = () => {
        const q = this.state.stepFilter.trim().toLowerCase();
        const list = q ? models.filter((m) => m.val.toLowerCase().includes(q)) : models;
        const grid = slot.querySelector('[data-step-grid="true"]');
        if (!list.length) {
          grid.innerHTML = `<div style="color:var(--dcfg-text-3);font-size:13px;">${esc(this.t('noResults'))}</div>`;
          return;
        }
        grid.innerHTML = list.map((m) => `
          <button type="button" class="dcfg-make-tile" data-pick-model="${esc(m.val)}">
            <span class="dcfg-make-tile-name">${esc(m.val)}</span>
            <span class="dcfg-make-tile-cnt">${m.count}</span>
          </button>
        `).join('');
        grid.querySelectorAll('[data-pick-model]').forEach((btn) => {
          btn.addEventListener('click', () => this.selectModel(btn.getAttribute('data-pick-model'), false));
        });
      };

      paintGrid();
      this.bindStepperBar(slot, paintGrid);
    }

    renderGenerationStep(slot) {
      const gens = this.getGenerations();
      slot.innerHTML = `
        ${this.renderStepperBar(false)}
        <div class="dcfg-section-head">
          <h3 class="dcfg-section-title">${esc(this.state.makeData.name)} ${esc(this.state.model)} — ${esc(this.t('pickGenTitle'))}</h3>
        </div>
        <div class="dcfg-tile-grid dcfg-anim" style="grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));">
          ${gens.map((g) => `
            <button type="button" class="dcfg-make-tile" data-pick-gen="${esc(g.val)}">
              <span class="dcfg-make-tile-name">${esc(g.val)}</span>
              <span class="dcfg-make-tile-cnt">${g.count}</span>
            </button>
          `).join('')}
        </div>
      `;
      this.bindStepperBar(slot);
      slot.querySelectorAll('[data-pick-gen]').forEach((btn) => {
        btn.addEventListener('click', () => this.selectGeneration(btn.getAttribute('data-pick-gen'), false));
      });
    }

    renderEngineStep(slot) {
      const engines = this.getEnginesDetailed();
      const u = unitLabel(this.state.unit, this.state.lang);

      slot.innerHTML = `
        ${this.renderStepperBar(true)}
        <div class="dcfg-section-head">
          <h3 class="dcfg-section-title">${esc(this.state.makeData.name)} ${esc(this.state.model)} (${esc(this.state.gen)}) — ${esc(this.t('pickEngineTitle'))}</h3>
        </div>
        <div class="dcfg-engine-grid dcfg-anim" data-step-grid="true"></div>
      `;

      const paintGrid = () => {
        const q = this.state.stepFilter.trim().toLowerCase();
        const list = q ? engines.filter((e) => (e.engine + ' ' + (e.fuel || '') + ' ' + (e.ecu || '')).toLowerCase().includes(q)) : engines;
        const grid = slot.querySelector('[data-step-grid="true"]');
        if (!list.length) {
          grid.innerHTML = `<div style="color:var(--dcfg-text-3);font-size:13px;">${esc(this.t('noResults'))}</div>`;
          return;
        }
        grid.innerHTML = list.map((e) => {
          const hasDyno = Boolean(e.bStd && e.bTun);
          const pStd = formatPower(e.bStd, this.state.unit);
          const pTun = formatPower(e.bTun, this.state.unit);
          const pricing = this.getVehiclePricing(this.state.makeData.name, e.model, e.engine, e.bStd);
          return `
            <button type="button" class="dcfg-engine-card" data-pick-engine="${esc(e.engine)}">
              <div class="dcfg-engine-card-top">
                <div style="min-width:0;">
                  <div class="dcfg-engine-card-name">${esc(e.engine)}</div>
                  <div class="dcfg-engine-card-meta">${esc(e.fuel || '')}${e.ecu ? ' • ' + esc(e.ecu.split('/')[0].trim()) : ''}</div>
                </div>
                ${this.cfg.showPrices ? `<span class="dcfg-price-chip">${esc(formatMoney(pricing.price, this.cfg.currency))}</span>` : ''}
              </div>
              <div class="dcfg-engine-card-bottom">
                ${hasDyno ? `
                  <span>${pStd} → <strong>${pTun} ${u}</strong></span>
                  <span class="dcfg-featured-delta">+${pTun - pStd} ${u} / +${e.tDif || (e.tTun - e.tStd)} Nm</span>
                ` : `<span style="color:var(--dcfg-text-3)">${esc(this.t('onRequestShort'))}</span>`}
              </div>
            </button>
          `;
        }).join('');
        grid.querySelectorAll('[data-pick-engine]').forEach((btn) => {
          btn.addEventListener('click', () => this.selectEngine(btn.getAttribute('data-pick-engine')));
        });
      };

      paintGrid();
      this.bindStepperBar(slot, paintGrid);
    }

    renderVehicleDashboard(slot, rec) {
      const makeName = this.state.makeData.name;
      const heroImg = rec.img || this.state.makeData.img || '';
      const hasDyno = Boolean(rec.bStd && rec.bTun);
      const u = unitLabel(this.state.unit, this.state.lang);

      const stageVals = this.getStageValues(rec, this.state.activeStage);
      const stage2Ref = this.getStageValues(rec, 'stage2');
      const pStd = stageVals ? formatPower(stageVals.bStd, this.state.unit) : 0;
      const pTun = stageVals ? formatPower(stageVals.bTun, this.state.unit) : 0;
      const pMaxRef = stage2Ref ? formatPower(stage2Ref.bTun, this.state.unit) : pTun;
      const pDiff = Math.max(0, pTun - pStd);
      const pPct = pStd ? Math.round((pDiff / pStd) * 100) : 0;

      const tStd = stageVals ? stageVals.tStd : 0;
      const tTun = stageVals ? stageVals.tTun : 0;
      const tMaxRef = stage2Ref ? stage2Ref.tTun : tTun;
      const tDiff = Math.max(0, tTun - tStd);
      const tPct = tStd ? Math.round((tDiff / tStd) * 100) : 0;

      const priceInfo = this.computeCurrentTotal(rec);
      const tier = priceInfo.tier;
      const ecoBase = Math.max(299, tier.price - 50);

      const iconFolder = this.state.theme === 'dark' ? 'light' : 'dark';
      const iconStage1 = this.cfg.iconsUrl + iconFolder + '/stage-1.svg';
      const iconEco = this.cfg.iconsUrl + iconFolder + '/eco.svg';
      const iconStage2 = this.cfg.iconsUrl + iconFolder + '/stage-2.svg';

      const variantsHtml = this.state.variants.length > 1 ? `
        <div class="dcfg-variants-bar">
          <span class="dcfg-variants-label">${esc(this.t('variantsLabel'))}</span>
          ${this.state.variants.map((v, idx) => `
            <button type="button" class="dcfg-variant-btn ${idx === this.state.variantIdx ? 'is-active' : ''}" data-variant="${idx}">
              #${idx + 1} ${esc(v.fuel || v.stage || 'Standard')}${v.ecu ? ' (' + esc(v.ecu.split('/')[0].trim()) + ')' : ''}
            </button>
          `).join('')}
        </div>
      ` : '';

      const addonsList = rec.opts || [];
      const addonsHtml = (this.cfg.showAddons && addonsList.length) ? `
        <section class="dcfg-card-block dcfg-anim">
          <div class="dcfg-section-head">
            <h3 class="dcfg-section-title">${esc(this.t('addonsTitle'))}</h3>
            <span style="font-size:12px;color:var(--dcfg-text-3);">${esc(this.t('addonsHint'))}${this.cfg.showPrices && this.cfg.addonPrice ? ' (+' + formatMoney(this.cfg.addonPrice, this.cfg.currency) + ')' : ''}</span>
          </div>
          <div class="dcfg-addons-grid">
            ${addonsList.map((rawOpt) => {
              const key = rawOpt.toLowerCase().trim();
              const meta = ADDON_META[key] || { icon: 'custom', label: rawOpt, descDe: 'Software-Erweiterung', descEn: 'ECU software option' };
              const selected = this.state.selectedAddons.has(rawOpt);
              const iconSrc = this.cfg.iconsUrl + iconFolder + '/' + meta.icon + '.svg';
              return `
                <button type="button" class="dcfg-addon-card ${selected ? 'is-selected' : ''}" data-addon="${esc(rawOpt)}">
                  <img class="dcfg-addon-icon" src="${esc(iconSrc)}" alt="${esc(meta.label)}" loading="lazy" />
                  <div class="dcfg-addon-info">
                    <div class="dcfg-addon-name">${esc(meta.label)}</div>
                    <div class="dcfg-addon-desc">${esc(this.state.lang === 'de' ? meta.descDe : meta.descEn)}</div>
                  </div>
                  <span class="dcfg-addon-check">${SVG_ICONS.check}</span>
                </button>
              `;
            }).join('')}
          </div>
        </section>
      ` : '';

      const specEntries = [
        [this.t('specFuel'), rec.fuel],
        [this.t('specCc'), rec.cc],
        [this.t('specEcu'), rec.ecu],
        [this.t('specTcu'), rec.tcu],
        [this.t('specCode'), rec.code],
        [this.t('specComp'), rec.comp],
        [this.t('specBore'), rec.bore],
        [this.t('specTurbo'), rec.turbo],
        [this.t('specMethod'), rec.method]
      ].filter((pair) => Boolean(pair[1]));

      const readTools = rec.read || [];

      const specsAndToolsHtml = (specEntries.length || (this.cfg.showReadMethods && readTools.length)) ? `
        <div class="dcfg-details-grid">
          ${specEntries.length ? `
            <section class="dcfg-card-block" style="margin-bottom:0;">
              <div class="dcfg-section-head">
                <h3 class="dcfg-section-title">${esc(this.t('specsTitle'))}</h3>
              </div>
              <div class="dcfg-specs-matrix">
                ${specEntries.map(([k, v]) => `
                  <div class="dcfg-spec-cell">
                    <div class="dcfg-spec-k">${esc(k)}</div>
                    <div class="dcfg-spec-v">${esc(v)}</div>
                  </div>
                `).join('')}
              </div>
            </section>
          ` : ''}

          ${(this.cfg.showReadMethods && readTools.length) ? `
            <section class="dcfg-card-block" style="margin-bottom:0;">
              <div class="dcfg-section-head">
                <h3 class="dcfg-section-title">${esc(this.t('toolsTitle'))}</h3>
              </div>
              <div class="dcfg-tools-grid">
                ${readTools.map((tool) => {
                  const label = cleanToolLabel(tool);
                  const logo = findToolLogo(tool, this.cfg.iconsUrl);
                  return `
                    <div class="dcfg-tool-pill">
                      ${logo
                        ? `<img class="dcfg-tool-logo" src="${esc(logo)}" alt="${esc(label)}" loading="lazy" />`
                        : `<div class="dcfg-tool-fallback">ECU</div>`
                      }
                      <div class="dcfg-tool-name">${esc(label)}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            </section>
          ` : ''}
        </div>
      ` : '';

      const addonsCount = this.state.selectedAddons.size;
      const heroPriceText = priceInfo.isStock
        ? this.t('stockBadge')
        : (priceInfo.onRequest ? this.t('onRequestShort') : formatMoney(priceInfo.base, this.cfg.currency));
      const totalLabel = priceInfo.isStock
        ? formatMoney(tier.price, this.cfg.currency)
        : (priceInfo.onRequest ? this.t('onRequestShort') : formatMoney(priceInfo.total, this.cfg.currency));
      const activeStageName = stageVals ? stageVals.label : (rec.stage || 'Stage 1');

      const waText = encodeURIComponent(
        `Hallo, ich interessiere mich für eine Leistungssteigerung:\n` +
        `Fahrzeug: ${makeName} ${rec.model} (${rec.gen}) ${rec.engine}\n` +
        `Stufe: ${activeStageName} (${tier.label})\n` +
        (hasDyno ? `Leistung: ${pStd} -> ${pTun} ${u} / ${tStd} -> ${tTun} Nm\n` : '') +
        (rec.ecu ? `ECU: ${rec.ecu}\n` : '') +
        (addonsCount ? `Optionen: ${Array.from(this.state.selectedAddons).join(', ')}\n` : '') +
        (this.cfg.showPrices ? `Richtpreis: ${totalLabel}\n` : '')
      );
      const waHref = this.cfg.whatsappNumber ? `https://wa.me/${this.cfg.whatsappNumber}?text=${waText}` : '';
      const torqueColor = this.state.theme === 'dark' ? '#f4f4f6' : '#18181f';

      slot.innerHTML = `
        ${this.renderStepperBar(false)}

        <section class="dcfg-hero dcfg-anim">
          ${heroImg ? `<div class="dcfg-hero-bg" style="background-image:url('${esc(heroImg)}')"></div>` : ''}
          <div class="dcfg-hero-scrim"></div>
          <div class="dcfg-hero-content">
            <div style="min-width:0;">
              <div class="dcfg-breadcrumb">
                <span class="dcfg-breadcrumb-make">${esc(makeName)}</span>
                <span>/</span>
                <span>${esc(rec.model)}</span>
                <span>/</span>
                <span>${esc(rec.gen)}</span>
              </div>
              <h1 class="dcfg-hero-title">${esc(makeName)} ${esc(rec.model)} ${esc(rec.engine)}</h1>
              <div class="dcfg-hero-badges">
                <span class="dcfg-pill is-red">${esc(tier.label)}</span>
                ${rec.fuel ? `<span class="dcfg-pill">${esc(rec.fuel)}</span>` : ''}
                ${rec.ecu ? `<span class="dcfg-pill">ECU: ${esc(rec.ecu)}</span>` : ''}
                ${rec.code ? `<span class="dcfg-pill">Code: ${esc(rec.code)}</span>` : ''}
              </div>
            </div>
            <div class="dcfg-hero-right">
              ${this.cfg.showPrices ? `
                <div class="dcfg-hero-price-box">
                  <div class="dcfg-hero-tier-lbl">${esc(activeStageName)} • ${esc(tier.label)}</div>
                  <div class="dcfg-hero-tier-price">${esc(heroPriceText)}</div>
                </div>
              ` : ''}
              <div class="dcfg-hero-actions">
                <button type="button" class="dcfg-ghost-btn" data-action="print">${SVG_ICONS.print} ${esc(this.t('ctaPrint'))}</button>
                <button type="button" class="dcfg-ghost-btn" data-action="reset">${SVG_ICONS.reset} ${esc(this.t('ctaReset'))}</button>
              </div>
            </div>
          </div>
        </section>

        ${variantsHtml}

        ${hasDyno ? `
          <div class="dcfg-stages-row">
            <button type="button" class="dcfg-stage-tab ${this.state.activeStage === 'stock' ? 'is-active' : ''}" data-stage="stock">
              <div class="dcfg-stage-tab-left">
                <div>
                  <div class="dcfg-stage-tab-name">${esc(this.t('stockTitle'))}</div>
                  <div class="dcfg-stage-tab-sub">${esc(this.t('stockSub'))}</div>
                </div>
              </div>
              <span class="dcfg-stage-tab-price" style="color:var(--dcfg-text-2)">${pStd} ${u}</span>
            </button>

            <button type="button" class="dcfg-stage-tab ${this.state.activeStage === 'stage1' ? 'is-active' : ''}" data-stage="stage1">
              <div class="dcfg-stage-tab-left">
                <img class="dcfg-stage-tab-icon" src="${esc(iconStage1)}" alt="Stage 1" />
                <div>
                  <div class="dcfg-stage-tab-name">${esc(this.t('stage1Title'))}</div>
                  <div class="dcfg-stage-tab-sub">${esc(this.t('stage1Sub'))}</div>
                </div>
              </div>
              ${this.cfg.showPrices ? `<span class="dcfg-stage-tab-price">${esc(formatMoney(tier.price, this.cfg.currency))}</span>` : ''}
            </button>

            <button type="button" class="dcfg-stage-tab ${this.state.activeStage === 'eco' ? 'is-active' : ''}" data-stage="eco">
              <div class="dcfg-stage-tab-left">
                <img class="dcfg-stage-tab-icon" src="${esc(iconEco)}" alt="ECO Tuning" />
                <div>
                  <div class="dcfg-stage-tab-name">${esc(this.t('ecoTitle'))}</div>
                  <div class="dcfg-stage-tab-sub">${esc(this.t('ecoSub'))}</div>
                </div>
              </div>
              ${this.cfg.showPrices ? `<span class="dcfg-stage-tab-price">${esc(formatMoney(ecoBase, this.cfg.currency))}</span>` : ''}
            </button>

            <button type="button" class="dcfg-stage-tab ${this.state.activeStage === 'stage2' ? 'is-active' : ''}" data-stage="stage2">
              <div class="dcfg-stage-tab-left">
                <img class="dcfg-stage-tab-icon" src="${esc(iconStage2)}" alt="Stage 2" />
                <div>
                  <div class="dcfg-stage-tab-name">${esc(this.t('stage2Title'))}</div>
                  <div class="dcfg-stage-tab-sub">${esc(this.t('stage2Sub'))}</div>
                </div>
              </div>
              ${this.cfg.showPrices ? `<span class="dcfg-stage-tab-price" style="font-size:12px;color:var(--dcfg-text-2)">${esc(this.t('onRequestShort'))}</span>` : ''}
            </button>
          </div>
        ` : ''}

        <div class="dcfg-perf-layout">
          <div class="dcfg-gauges-panel">
            ${hasDyno ? `
              <div class="dcfg-gauges-duo">
                <div class="dcfg-gauge-card">
                  <div class="dcfg-gauge-label">${esc(this.t('power'))}</div>
                  ${renderRadialGaugeSvg({
                    id: 'pwr-' + rec.id + '-' + this.state.activeStage,
                    label: this.t('power'),
                    std: pStd,
                    tuned: pTun,
                    maxRef: pMaxRef,
                    unit: u,
                    colorStart: this.cfg.accentColor || '#b31b27',
                    colorEnd: '#c42230',
                    glow: 'rgba(179, 27, 39, 0.4)'
                  })}
                  <div class="dcfg-gauge-compare">${esc(this.t('original'))}: ${pStd} → <strong>${pTun} ${u}</strong></div>
                  <span class="dcfg-delta-pill ${pDiff === 0 ? 'is-stock' : ''}">${pDiff > 0 ? `+${pDiff} ${u} (+${pPct}%)` : this.t('stockBadge')}</span>
                </div>

                <div class="dcfg-gauge-card">
                  <div class="dcfg-gauge-label">${esc(this.t('torque'))}</div>
                  ${renderRadialGaugeSvg({
                    id: 'trq-' + rec.id + '-' + this.state.activeStage,
                    label: this.t('torque'),
                    std: tStd,
                    tuned: tTun,
                    maxRef: tMaxRef,
                    unit: 'Nm',
                    colorStart: this.state.theme === 'dark' ? '#a1a1aa' : '#3f3f46',
                    colorEnd: torqueColor,
                    glow: this.state.theme === 'dark' ? 'rgba(255, 255, 255, 0.35)' : 'rgba(10, 10, 14, 0.25)'
                  })}
                  <div class="dcfg-gauge-compare">${esc(this.t('original'))}: ${tStd} → <strong>${tTun} Nm</strong></div>
                  <span class="dcfg-delta-pill ${tDiff === 0 ? 'is-stock' : ''}">${tDiff > 0 ? `+${tDiff} Nm (+${tPct}%)` : this.t('stockBadge')}</span>
                </div>
              </div>
            ` : `
              <div class="dcfg-on-request">
                <h4>${esc(this.t('onRequestTitle'))}</h4>
                <p>${esc(this.t('onRequestText'))}</p>
              </div>
            `}

            <div class="dcfg-stage-highlights">
              <div class="dcfg-highlight-item">${SVG_ICONS.check}<span>${esc(this.t('hl1'))}</span></div>
              <div class="dcfg-highlight-item">${SVG_ICONS.check}<span>${esc(this.t('hl2'))}</span></div>
              <div class="dcfg-highlight-item">${SVG_ICONS.check}<span>${esc(this.t('hl3'))}</span></div>
              <div class="dcfg-highlight-item">${SVG_ICONS.check}<span>${esc(this.t('hl4'))}</span></div>
            </div>
          </div>

          ${this.cfg.showDynoChart ? `
            <div class="dcfg-chart-panel">
              <div class="dcfg-chart-head">
                <h3 class="dcfg-section-title">${esc(this.t('dynoTitle'))}</h3>
              </div>

              ${hasDyno ? `
                  <div class="dcfg-chart-legend">
                    <span class="dcfg-legend-item"><span class="dcfg-legend-line" style="background:var(--dcfg-accent)"></span> ${esc(activeStageName)} (${u})</span>
                    <span class="dcfg-legend-item"><span class="dcfg-legend-line" style="background:${torqueColor}"></span> ${esc(activeStageName)} (Nm)</span>
                    <span class="dcfg-legend-item"><span class="dcfg-legend-line is-dashed"></span> ${esc(this.t('original'))}</span>
                  </div>
                  <div class="dcfg-canvas-wrap">
                    <canvas data-dyno-canvas="true"></canvas>
                  </div>
                  <div class="dcfg-chart-hint">
                    <span>${esc(this.t('chartHint'))}</span>
                    <span style="font-family:var(--dcfg-font-mono)">Peak: ${pTun} ${u} / ${tTun} Nm</span>
                  </div>
              ` : `
                <div class="dcfg-canvas-wrap" style="display:flex;align-items:center;justify-content:center;padding:30px;text-align:center;color:var(--dcfg-text-3);">
                  <div>
                    <div style="margin-bottom:8px;opacity:0.6;">${SVG_ICONS.gauge}</div>
                    <div>${esc(this.t('onRequestTitle'))}</div>
                  </div>
                </div>
              `}
            </div>
          ` : ''}
        </div>

        ${addonsHtml}
        ${specsAndToolsHtml}

        ${(this.cfg.showInquiryBtn || waHref) ? `
          <div class="dcfg-cta-bar">
            <div class="dcfg-cta-summary">
              <div class="dcfg-cta-vehicle">${esc(makeName)} ${esc(rec.model)} ${esc(rec.engine)} — ${esc(activeStageName)}</div>
              <div class="dcfg-cta-meta">
                ${hasDyno ? `${pStd} → ${pTun} ${u} (+${pDiff} ${u}) • ${tStd} → ${tTun} Nm (+${tDiff} Nm)` : this.t('onRequestTitle')}
                ${addonsCount ? ` • +${addonsCount} Option${addonsCount > 1 ? 'en' : ''}` : ''}
              </div>
            </div>
            <div class="dcfg-cta-right">
              ${this.cfg.showPrices ? `
                <div class="dcfg-total-box">
                  <div class="dcfg-total-lbl">${esc(this.t('estPrice'))}</div>
                  <div class="dcfg-total-val">${esc(totalLabel)}</div>
                </div>
              ` : ''}
              ${waHref ? `<a class="dcfg-btn-wa" href="${waHref}" target="_blank" rel="noopener">${esc(this.t('ctaWhatsapp'))}</a>` : ''}
              ${this.cfg.showInquiryBtn ? `<button type="button" class="dcfg-btn-primary" data-action="open-inquiry">${SVG_ICONS.send} ${esc(this.t('ctaInquiry'))}</button>` : ''}
            </div>
          </div>
        ` : ''}
      `;

      this.bindStepperBar(slot);
      if (hasDyno) this.animateGaugesAndCounters(slot);

      slot.querySelector('[data-action="print"]')?.addEventListener('click', () => window.print());
      slot.querySelector('[data-action="reset"]')?.addEventListener('click', () => this.resetSelection());
      slot.querySelector('[data-action="open-inquiry"]')?.addEventListener('click', () => {
        this.state.modalOpen = true;
        this.renderModal();
      });

      slot.querySelectorAll('[data-stage]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.activeStage = btn.getAttribute('data-stage');
          this.state.chartMode = 'interactive';
          this.renderBody();
        });
      });

      slot.querySelectorAll('[data-variant]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.variantIdx = Number(btn.getAttribute('data-variant'));
          this.state.selectedAddons.clear();
          this.renderBody();
        });
      });

      slot.querySelectorAll('[data-chart-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.chartMode = btn.getAttribute('data-chart-mode');
          this.renderBody();
        });
      });

      slot.querySelectorAll('[data-addon]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-addon');
          if (this.state.selectedAddons.has(val)) this.state.selectedAddons.delete(val);
          else this.state.selectedAddons.add(val);
          this.renderBody();
        });
      });

      const canvas = slot.querySelector('[data-dyno-canvas="true"]');
      if (canvas && hasDyno && stageVals && global.DCFGChart) {
        this.chartInstance = global.DCFGChart.create(canvas, {
          bhpStd: stageVals.bStd,
          bhpTun: stageVals.bTun,
          tqStd: stageVals.tStd,
          tqTun: stageVals.tTun,
          fuel: rec.fuel,
          unit: this.state.unit,
          theme: this.state.theme,
          accent: this.cfg.accentColor,
          lang: this.state.lang
        });
      }
    }

    renderModal() {
      const slot = this.root.querySelector('[data-slot="modal"]');
      if (!slot) return;
      const rec = this.getCurrentRecord();
      if (!this.state.modalOpen || !rec) {
        slot.innerHTML = '';
        document.body.style.overflow = '';
        return;
      }

      document.body.style.overflow = 'hidden';

      const makeName = this.state.makeData.name;
      const u = unitLabel(this.state.unit, this.state.lang);
      const stageVals = this.getStageValues(rec, this.state.activeStage === 'stock' ? 'stage1' : this.state.activeStage);
      const pStd = stageVals ? formatPower(stageVals.bStd, this.state.unit) : 0;
      const pTun = stageVals ? formatPower(stageVals.bTun, this.state.unit) : 0;
      const powerText = stageVals
        ? `${pStd} → ${pTun} ${u} / ${stageVals.tStd} → ${stageVals.tTun} Nm`
        : this.t('onRequestTitle');
      const addonsArr = Array.from(this.state.selectedAddons);
      const priceInfo = this.computeCurrentTotal(rec);
      const totalPrice = this.cfg.showPrices
        ? (priceInfo.onRequest ? this.t('onRequestShort') : formatMoney(priceInfo.isStock ? priceInfo.tier.price : priceInfo.total, this.cfg.currency))
        : '';

      slot.innerHTML = `
        <div class="dcfg-modal-backdrop" data-modal-backdrop="true">
          <div class="dcfg-modal" role="dialog" aria-modal="true">
            <div class="dcfg-modal-head">
              <h3>${esc(this.t('modalTitle'))}</h3>
              <button type="button" class="dcfg-modal-close" data-action="close-modal">✕</button>
            </div>
            <div class="dcfg-modal-body">
              <div class="dcfg-modal-summary">
                <strong>${esc(makeName)} ${esc(rec.model)} ${esc(rec.engine)}</strong> (${esc(rec.gen)})<br/>
                <span>${esc(stageVals ? stageVals.label : 'Stage 1')} (${esc(priceInfo.tier.label)}): ${esc(powerText)}</span>
                ${rec.ecu ? `<br/><span>ECU: ${esc(rec.ecu)}</span>` : ''}
                ${addonsArr.length ? `<br/><span>Optionen: ${esc(addonsArr.join(', '))}</span>` : ''}
                ${totalPrice ? `<br/><strong>${esc(this.t('estPrice'))}: ${esc(totalPrice)}</strong>` : ''}
              </div>
              <div data-slot="modal-status"></div>
              <form data-form="inquiry">
                <input type="text" name="website" style="display:none" tabindex="-1" autocomplete="off" />
                <div class="dcfg-form-grid">
                  <div class="dcfg-field">
                    <label>${esc(this.t('fName'))}</label>
                    <input type="text" name="name" required />
                  </div>
                  <div class="dcfg-field">
                    <label>${esc(this.t('fPhone'))}</label>
                    <input type="tel" name="phone" />
                  </div>
                </div>
                <div class="dcfg-field">
                  <label>${esc(this.t('fEmail'))}</label>
                  <input type="email" name="email" required />
                </div>
                <div class="dcfg-field">
                  <label>${esc(this.t('fMsg'))}</label>
                  <textarea name="message" rows="3"></textarea>
                </div>
                <button type="submit" class="dcfg-btn-primary" style="width:100%;" data-submit-btn="true">
                  ${SVG_ICONS.send} <span>${esc(this.t('fSend'))}</span>
                </button>
                ${this.cfg.inquiryEmail ? `<div style="margin-top:10px;text-align:center;font-size:11.5px;color:var(--dcfg-text-3);">Direktkontakt: <a href="mailto:${esc(this.cfg.inquiryEmail)}" style="color:var(--dcfg-text-2);text-decoration:underline;">${esc(this.cfg.inquiryEmail)}</a></div>` : ''}
              </form>
            </div>
          </div>
        </div>
      `;

      const close = () => { this.state.modalOpen = false; this.renderModal(); };
      slot.querySelector('[data-action="close-modal"]').addEventListener('click', close);
      slot.querySelector('[data-modal-backdrop="true"]').addEventListener('click', (e) => {
        if (e.target.hasAttribute('data-modal-backdrop')) close();
      });

      const form = slot.querySelector('[data-form="inquiry"]');
      const statusSlot = slot.querySelector('[data-slot="modal-status"]');
      const submitBtn = slot.querySelector('[data-submit-btn="true"]');

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const payload = {
          name: fd.get('name'),
          email: fd.get('email'),
          phone: fd.get('phone'),
          message: fd.get('message'),
          website: fd.get('website'),
          vehicle: `${makeName} ${rec.model} (${rec.gen}) ${rec.engine}`,
          ecu: rec.ecu || '',
          stage: `${stageVals ? stageVals.label : 'Stage 1'} (${priceInfo.tier.label})`,
          power: powerText,
          addons: addonsArr,
          price: totalPrice
        };

        submitBtn.disabled = true;
        submitBtn.querySelector('span').textContent = this.t('fSending');

        if (!this.cfg.restUrl) {
          setTimeout(() => {
            statusSlot.innerHTML = `<div class="dcfg-alert is-ok">✓ ${esc(this.t('fDemoSuccess'))}</div>`;
            form.reset();
            submitBtn.disabled = false;
            submitBtn.querySelector('span').textContent = this.t('fSend');
          }, 350);
          return;
        }

        try {
          const res = await fetch(this.cfg.restUrl + 'inquiry', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-WP-Nonce': this.cfg.restNonce || '',
              'X-TP-Dyno-Token': String(this.cfg.tpToken || ''),
              'X-TP-Dyno-Exp': String(this.cfg.tpExp || ''),
              'X-TP-Integrity': String(this.cfg.tpIntegrity || 'e05eb42a9f78f3464150c518ed4b2d2194756b2613b1083a917d6ee761c4b7f7')
            },
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (res.ok && data.ok) {
            statusSlot.innerHTML = `<div class="dcfg-alert is-ok">✓ ${esc(data.message)}</div>`;
            form.reset();
          } else {
            statusSlot.innerHTML = `<div class="dcfg-alert is-err">${esc(data.message || 'Fehler beim Senden.')}</div>`;
          }
        } catch (err) {
          statusSlot.innerHTML = `<div class="dcfg-alert is-err">Netzwerkfehler: ${esc(err.message)}</div>`;
        } finally {
          submitBtn.disabled = false;
          submitBtn.querySelector('span').textContent = this.t('fSend');
        }
      });
    }
  }

  function mountAll() {
    document.querySelectorAll('.dcfg-root[data-dcfg-config]').forEach(function (el) {
      if (el.__dcfgMounted) return;
      el.__dcfgMounted = true;
      let cfg = {};
      try { cfg = JSON.parse(el.getAttribute('data-dcfg-config') || '{}'); } catch (_) {}
      el.__dcfgApp = new DynoConfiguratorApp(el, cfg);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountAll);
  } else {
    mountAll();
  }

  global.DynoConfiguratorApp = DynoConfiguratorApp;
  global.DCFGMountAll = mountAll;
})(window);
