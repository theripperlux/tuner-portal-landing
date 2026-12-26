'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ANONYMOUS_BUSINESS_CATEGORIES,
  ANONYMOUS_USER_SIZE_RANGES,
  BROAD_REGIONS,
  DOMAIN_STATUSES,
  GENERIC_PREVIEW_ASSETS,
  INTEGRATION_TYPES,
  OWN_PROJECT_BADGES,
  PUBLICATION_MODES,
  VERIFIED_PUBLIC_FEATURES,
  type AdminShowcaseSummary,
  type AnonymousBusinessCategory,
  type AnonymousUserSizeRange,
  type BroadRegion,
  type DomainStatus,
  type GenericPreviewAsset,
  type IntegrationType,
  type OwnProjectBadge,
  type PublicationMode,
  type ShowcaseAuditEntry,
  type ShowcasePrivacySettings,
  type ShowcaseReferenceRecord,
  type VerifiedPublicFeature,
} from '@/lib/showcase/types';
import {
  DEFAULT_PRIVACY_SETTINGS,
  isEligibleForAnonymousDisplay,
  isEligibleForAnyPublicDisplay,
  isEligibleForOwnProjectDisplay,
  isEligibleForPublicPartnerDisplay,
} from '@/lib/showcase/validation';

const FEATURE_LABELS: Record<VerifiedPublicFeature, string> = {
  winols_lua: 'WinOLS LUA',
  evc_integration: 'EVC Integration',
  automated_delivery: 'Automated Delivery',
  intelligent_file_matching: 'Intelligent File Matching',
  api_integration: 'API Integration',
  custom_branding: 'Custom Branding',
  reseller_management: 'Reseller Management',
  payment_integration: 'Payment Integration',
  dyno_configurator: 'Dyno Configurator',
};

const INTEGRATION_LABELS: Record<IntegrationType, string> = {
  FULL_WHITE_LABEL: 'Full White Label',
  API_ONLY: 'API Only',
  HYBRID: 'Hybrid',
  INTERNAL_PROJECT: 'Internal Project',
  UNCLASSIFIED: 'Unclassified',
};

const MODE_LABELS: Record<PublicationMode, string> = {
  PRIVATE: 'Private',
  ANONYMOUS: 'Anonymous',
  PUBLIC_PARTNER: 'Public Partner',
  OWN_PROJECT: 'Own Project',
};

const CATEGORY_LABELS: Record<AnonymousBusinessCategory, string> = {
  performance_tuning_company: 'Performance Tuning Business',
  ecu_file_service_provider: 'ECU File Service Provider',
  tuning_dealer_network: 'Tuning Dealer Network',
  chiptuning_workshop: 'Chiptuning Workshop',
  automotive_software_platform: 'Automotive Software Platform',
};

const SIZE_RANGE_LABELS: Record<AnonymousUserSizeRange, string> = {
  '1_49': '1–49 users',
  '50_99': '50–99 users',
  '100_249': '100–249 users',
  '250_499': '250–499 users',
  '500_999': '500–999 users',
  '1000_2499': '1,000–2,499 users',
  '2500_4999': '2,500–4,999 users',
  '5000_plus': '5,000+ users',
};

type AdminFilter =
  | 'ALL'
  | 'PRIVATE'
  | 'ANONYMOUS'
  | 'PUBLIC_PARTNER'
  | 'OWN_PROJECT'
  | 'LIVE_PUBLIC'
  | 'PENDING_APPROVAL'
  | 'UNCLASSIFIED'
  | 'TEST_ENV'
  | 'UNREACHABLE';

interface Props {
  configured: boolean;
  initialAuthenticated: boolean;
  initialRecords: ShowcaseReferenceRecord[];
  initialSummary: AdminShowcaseSummary | null;
  initialSettings: ShowcasePrivacySettings | null;
}

const EMPTY_DRAFT = {
  companyName: '',
  publicCustomerUrl: 'https://',
  integrationType: 'UNCLASSIFIED' as IntegrationType,
  publicationMode: 'PRIVATE' as PublicationMode,
  countryCode: '',
  companyLogo: '',
  previewImage: '',
  publicDescription: '',
  descriptionDe: '',
  enabledPublicFeatures: [] as VerifiedPublicFeature[],

  anonymousBusinessCategory: 'performance_tuning_company' as AnonymousBusinessCategory,
  anonymousRegion: 'International' as BroadRegion,
  anonymousDescription: '',
  anonymousDescriptionDe: '',
  anonymousPreviewImage: '/screenshots/customer-dashboard.png' as GenericPreviewAsset,
  allowCategoryDisplay: true,
  allowFeaturesDisplay: true,
  allowRegionDisplay: true,
  verifiedUserSizeRange: '' as '' | AnonymousUserSizeRange,
  allowSizeRangeDisplay: false,
  includeInAggregateStats: true,

  isPublished: false,
  isFeatured: false,
  isInternalProject: false,
  isTestEnvironment: false,
  publicationApproved: false,
  namedPublicationApproved: false,
  companyOwnershipVerified: false,
  ownProjectBadge: 'TECHNOLOGY_SHOWCASE' as OwnProjectBadge,

  businessRelationshipConfirmed: false,
  publicInfoApproved: false,
  logoApproved: false,
  screenshotApproved: false,
  domainVerified: false,
  domainStatus: 'PENDING_REVIEW' as DomainStatus,
  displayOrder: 100,
  caseStudySlug: '',
  isSponsored: false,
  reviewNote: '',
  partnerWarningConfirmed: false,
};

export function ShowcaseAdminClient({
  configured,
  initialAuthenticated,
  initialRecords,
  initialSummary,
  initialSettings,
}: Props) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [passphrase, setPassphrase] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [records, setRecords] = useState<ShowcaseReferenceRecord[]>(initialRecords);
  const [summary, setSummary] = useState<AdminShowcaseSummary | null>(initialSummary);
  const [settings, setSettings] = useState<ShowcasePrivacySettings>(
    initialSettings || DEFAULT_PRIVACY_SETTINGS
  );
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);
  const [showAuditPanel, setShowAuditPanel] = useState(false);
  const [auditEntries, setAuditEntries] = useState<ShowcaseAuditEntry[]>([]);
  const [savingSettings, setSavingSettings] = useState(false);

  const [filter, setFilter] = useState<AdminFilter>('ALL');
  const [search, setSearch] = useState('');
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  const [editingId, setEditingId] = useState<string | 'NEW' | null>(null);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [uploadingKind, setUploadingKind] = useState<'logo' | 'screenshot' | null>(null);

  const refreshList = async () => {
    const res = await fetch('/api/admin/showcase', { cache: 'no-store' });
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (res.ok) {
      const data = await res.json();
      setRecords(data.records || []);
      setSummary(data.summary || null);
      if (data.settings) setSettings(data.settings);
    }
  };

  const loadAuditLog = async () => {
    const res = await fetch('/api/admin/showcase/audit', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setAuditEntries(data.entries || []);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/showcase/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: passphrase }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
      } else {
        setAuthenticated(true);
        setPassphrase('');
        await refreshList();
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/showcase/auth', { method: 'DELETE' });
    setAuthenticated(false);
    setRecords([]);
    setSummary(null);
  };

  const handleImport32 = async () => {
    setImporting(true);
    setBanner(null);
    try {
      const res = await fetch('/api/admin/showcase/import', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: 'err', text: data.error || 'Import failed.' });
      } else {
        setBanner({
          type: 'ok',
          text: `Idempotent import complete: ${data.addedCount} added as PRIVATE, ${data.skippedCount} already present (${data.totalCount} total).`,
        });
        await refreshList();
      }
    } finally {
      setImporting(false);
    }
  };

  const handleVerifyDomain = async (id: string) => {
    setBusyId(id);
    setBanner(null);
    try {
      const res = await fetch(`/api/admin/showcase/${id}/verify-domain`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: 'err', text: data.error || 'Domain check failed.' });
      } else {
        setBanner({
          type: data.result?.domainVerified ? 'ok' : 'err',
          text: `Domain check: ${data.result?.domainStatus} - ${data.result?.note}`,
        });
        await refreshList();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleMakePrivateImmediately = async (record: { id: string; companyName: string }) => {
    setBusyId(record.id);
    setBanner(null);
    try {
      const res = await fetch(`/api/admin/showcase/${record.id}/make-private`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: 'err', text: data.error || 'Failed to revoke publication.' });
      } else {
        setBanner({
          type: 'ok',
          text: `MAKE PRIVATE IMMEDIATELY completed for "${record.companyName}". All public caches invalidated.`,
        });
        if (editingId === record.id) setEditingId(null);
        await refreshList();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (record: ShowcaseReferenceRecord) => {
    if (!window.confirm(`Permanently remove "${record.companyName}" from showcase management?`)) {
      return;
    }
    setBusyId(record.id);
    try {
      const res = await fetch(`/api/admin/showcase/${record.id}`, { method: 'DELETE' });
      if (res.ok) {
        setBanner({ type: 'ok', text: `Removed ${record.companyName}.` });
        await refreshList();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setBanner(null);
    try {
      const res = await fetch('/api/admin/showcase/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          minAggregationThreshold: Math.max(5, Number(settings.minAggregationThreshold) || 5),
          roundDownStep: Math.max(1, Number(settings.roundDownStep) || 5),
          showActiveIntegrationsStat: settings.showActiveIntegrationsStat,
          showWhiteLabelStat: settings.showWhiteLabelStat,
          showApiStat: settings.showApiStat,
          showHybridStat: settings.showHybridStat,
          showRegionsStat: settings.showRegionsStat,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: 'err', text: data.error || 'Could not update privacy settings.' });
      } else {
        setSettings(data.settings);
        setBanner({ type: 'ok', text: 'Privacy aggregation settings saved and public caches revalidated.' });
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const openCreateModal = () => {
    setEditingId('NEW');
    setDraft(EMPTY_DRAFT);
  };

  const openEditModal = (rec: ShowcaseReferenceRecord) => {
    setEditingId(rec.id);
    setDraft({
      companyName: rec.companyName,
      publicCustomerUrl: rec.publicCustomerUrl,
      integrationType: rec.integrationType,
      publicationMode: rec.publicationMode,
      countryCode: rec.countryCode || '',
      companyLogo: rec.companyLogo || '',
      previewImage: rec.previewImage || '',
      publicDescription: rec.publicDescription || '',
      descriptionDe: rec.localizedDescriptions?.de || '',
      enabledPublicFeatures: [...rec.enabledPublicFeatures],

      anonymousBusinessCategory: rec.anonymousBusinessCategory || 'performance_tuning_company',
      anonymousRegion: rec.anonymousRegion || 'International',
      anonymousDescription: rec.anonymousDescription || '',
      anonymousDescriptionDe: rec.anonymousLocalizedDescriptions?.de || '',
      anonymousPreviewImage: rec.anonymousPreviewImage || '/screenshots/customer-dashboard.png',
      allowCategoryDisplay: rec.allowCategoryDisplay,
      allowFeaturesDisplay: rec.allowFeaturesDisplay,
      allowRegionDisplay: rec.allowRegionDisplay,
      verifiedUserSizeRange: rec.verifiedUserSizeRange || '',
      allowSizeRangeDisplay: rec.allowSizeRangeDisplay,
      includeInAggregateStats: rec.includeInAggregateStats,

      isPublished: rec.isPublished,
      isFeatured: rec.isFeatured,
      isInternalProject: rec.isInternalProject,
      isTestEnvironment: rec.isTestEnvironment,
      publicationApproved: rec.publicationApproved,
      namedPublicationApproved: rec.namedPublicationApproved,
      companyOwnershipVerified: rec.companyOwnershipVerified,
      ownProjectBadge: rec.ownProjectBadge || 'TECHNOLOGY_SHOWCASE',

      businessRelationshipConfirmed: rec.businessRelationshipConfirmed,
      publicInfoApproved: rec.publicInfoApproved,
      logoApproved: rec.logoApproved,
      screenshotApproved: rec.screenshotApproved,
      domainVerified: rec.domainVerified,
      domainStatus: rec.domainStatus,
      displayOrder: rec.displayOrder,
      caseStudySlug: rec.caseStudySlug || '',
      isSponsored: rec.isSponsored,
      reviewNote: rec.reviewNote || '',
      partnerWarningConfirmed: rec.publicationMode === 'PUBLIC_PARTNER' && rec.namedPublicationApproved,
    });
  };

  const handleUpload = async (kind: 'logo' | 'screenshot', file: File) => {
    setUploadingKind(kind);
    try {
      const fd = new FormData();
      fd.set('kind', kind);
      fd.set('file', file);
      const res = await fetch('/api/admin/showcase/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: 'err', text: data.error || 'Upload failed.' });
      } else if (kind === 'logo') {
        setDraft((d) => ({ ...d, companyLogo: data.path }));
      } else {
        setDraft((d) => ({ ...d, previewImage: data.path }));
      }
    } finally {
      setUploadingKind(null);
    }
  };

  const handleSaveDraft = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      draft.publicationMode === 'PUBLIC_PARTNER' &&
      draft.isPublished &&
      (!draft.namedPublicationApproved || !draft.partnerWarningConfirmed)
    ) {
      setBanner({
        type: 'err',
        text: 'Deliberate privacy confirmation and explicit named publication authorization are required before publishing a PUBLIC_PARTNER.',
      });
      return;
    }

    setSaving(true);
    setBanner(null);

    const approvalReviewStatus =
      draft.publicationMode === 'PRIVATE'
        ? 'PENDING_REVIEW'
        : draft.publicationMode === 'ANONYMOUS'
          ? 'ANONYMOUS_APPROVED'
          : draft.publicationMode === 'PUBLIC_PARTNER'
            ? 'PARTNER_AUTHORIZED'
            : 'OWNERSHIP_VERIFIED';

    const payload = {
      companyName: draft.companyName.trim(),
      publicCustomerUrl: draft.publicCustomerUrl.trim(),
      integrationType: draft.integrationType,
      publicationMode: draft.publicationMode,
      countryCode: draft.countryCode.trim() ? draft.countryCode.trim().toUpperCase() : null,
      companyLogo: draft.companyLogo.trim() || null,
      previewImage: draft.previewImage.trim() || null,
      publicDescription: draft.publicDescription.trim(),
      localizedDescriptions: draft.descriptionDe.trim() ? { de: draft.descriptionDe.trim() } : {},
      enabledPublicFeatures: draft.enabledPublicFeatures,

      anonymousBusinessCategory: draft.anonymousBusinessCategory,
      anonymousRegion: draft.anonymousRegion,
      anonymousDescription: draft.anonymousDescription.trim(),
      anonymousLocalizedDescriptions: draft.anonymousDescriptionDe.trim()
        ? { de: draft.anonymousDescriptionDe.trim() }
        : {},
      anonymousPreviewImage: draft.anonymousPreviewImage,
      allowCategoryDisplay: draft.allowCategoryDisplay,
      allowFeaturesDisplay: draft.allowFeaturesDisplay,
      allowRegionDisplay: draft.allowRegionDisplay,
      verifiedUserSizeRange: draft.verifiedUserSizeRange || null,
      allowSizeRangeDisplay: draft.allowSizeRangeDisplay,
      includeInAggregateStats: draft.includeInAggregateStats,

      isPublished: draft.publicationMode === 'PRIVATE' ? false : draft.isPublished,
      isFeatured: draft.publicationMode === 'PRIVATE' ? false : draft.isFeatured,
      isInternalProject: draft.isInternalProject || draft.publicationMode === 'OWN_PROJECT',
      isTestEnvironment: draft.isTestEnvironment,
      publicationApproved: draft.publicationApproved,
      namedPublicationApproved:
        draft.publicationMode === 'PUBLIC_PARTNER' ? draft.namedPublicationApproved : false,
      companyOwnershipVerified:
        draft.publicationMode === 'OWN_PROJECT' ? draft.companyOwnershipVerified : false,
      ownProjectBadge: draft.ownProjectBadge,
      approvalReviewStatus,

      businessRelationshipConfirmed: draft.businessRelationshipConfirmed,
      publicInfoApproved: draft.publicInfoApproved,
      logoApproved: draft.logoApproved,
      screenshotApproved: draft.screenshotApproved,
      domainVerified: draft.domainVerified,
      domainStatus: draft.domainStatus,
      displayOrder: Number(draft.displayOrder) || 100,
      caseStudySlug: draft.caseStudySlug.trim() || null,
      isSponsored: draft.isSponsored,
      reviewNote: draft.reviewNote.trim() || null,
    };

    try {
      const url = editingId === 'NEW' ? '/api/admin/showcase' : `/api/admin/showcase/${editingId}`;
      const method = editingId === 'NEW' ? 'POST' : 'PATCH';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: 'err', text: data.error || 'Could not save reference.' });
      } else {
        setEditingId(null);
        setBanner({
          type: 'ok',
          text: `Saved "${payload.companyName}" in mode ${payload.publicationMode}. Public caches revalidated.`,
        });
        await refreshList();
      }
    } finally {
      setSaving(false);
    }
  };

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (q) {
        const hit =
          r.companyName.toLowerCase().includes(q) ||
          r.publicCustomerUrl.toLowerCase().includes(q) ||
          (r.countryCode || '').toLowerCase().includes(q);
        if (!hit) return false;
      }

      switch (filter) {
        case 'PRIVATE':
          return r.publicationMode === 'PRIVATE';
        case 'ANONYMOUS':
          return r.publicationMode === 'ANONYMOUS';
        case 'PUBLIC_PARTNER':
          return r.publicationMode === 'PUBLIC_PARTNER';
        case 'OWN_PROJECT':
          return r.publicationMode === 'OWN_PROJECT' || r.isInternalProject;
        case 'LIVE_PUBLIC':
          return isEligibleForAnyPublicDisplay(r);
        case 'PENDING_APPROVAL':
          return !r.publicationApproved;
        case 'UNCLASSIFIED':
          return r.integrationType === 'UNCLASSIFIED';
        case 'TEST_ENV':
          return r.isTestEnvironment;
        case 'UNREACHABLE':
          return r.domainStatus === 'TEMPORARILY_UNAVAILABLE' || r.domainStatus === 'INVALID_URL';
        default:
          return true;
      }
    });
  }, [records, filter, search]);

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#07070a] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-[#111116] border border-white/10 p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-red-600/15 border border-red-500/30 flex items-center justify-center text-red-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold">Showcase Privacy Governance</h1>
              <p className="text-xs text-zinc-400">Protected reference & confidentiality console</p>
            </div>
          </div>

          {!configured ? (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 leading-relaxed">
              Set <code className="font-mono text-white">SHOWCASE_ADMIN_TOKEN</code> (min. 16 characters) in your server{' '}
              <code className="font-mono text-white">.env</code> to unlock Showcase Privacy Management.
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                  Administrator Token
                </label>
                <input
                  type="password"
                  required
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Enter SHOWCASE_ADMIN_TOKEN"
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-red-500"
                />
              </div>
              {authError && <p className="text-xs text-red-400">{authError}</p>}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {authLoading ? 'Verifying...' : 'Sign In to Privacy Governance Console'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07070a] text-zinc-100 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400 mb-1">
              <ShieldCheck className="w-4 h-4" />
              Powered by TunerPortal · Privacy-First Governance Console
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Customer Privacy &amp; Reference Publication Control
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              All independent customer identities remain <strong className="text-white">PRIVATE by default</strong>.
              Use <code className="font-mono text-emerald-300">ANONYMOUS</code> for confidential showcase cards or{' '}
              <code className="font-mono text-red-300">MAKE PRIVATE IMMEDIATELY</code> to revoke public exposure instantly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSettingsPanel((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-white transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
              Aggregate Stats
            </button>
            <button
              type="button"
              onClick={async () => {
                const next = !showAuditPanel;
                setShowAuditPanel(next);
                if (next) await loadAuditLog();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-white transition-colors"
            >
              <Clock className="w-3.5 h-3.5" />
              Audit Trail
            </button>
            <button
              type="button"
              onClick={handleImport32}
              disabled={importing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-white transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              {importing ? 'Importing...' : 'Import Candidates'}
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-semibold text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              New Reference
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-white/10 text-xs text-zinc-400 hover:text-white transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        {summary && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Total Records', val: summary.totalCandidates, accent: 'text-white' },
              { label: 'Private / Hidden', val: summary.privateCount, accent: 'text-zinc-300' },
              { label: 'Live Anonymous', val: summary.anonymousPublished, accent: 'text-emerald-400' },
              { label: 'Authorized Partners', val: summary.publicPartnerPublished, accent: 'text-sky-400' },
              { label: 'Verified Own Projects', val: summary.ownProjectPublished, accent: 'text-amber-400' },
              { label: 'Unverified Domains', val: summary.unverifiedDomains, accent: 'text-orange-400' },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-xl bg-[#111116] border border-white/10 px-4 py-3"
              >
                <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  {kpi.label}
                </p>
                <p className={`font-display text-2xl font-bold mt-1 ${kpi.accent}`}>{kpi.val}</p>
              </div>
            ))}
          </div>
        )}

        {/* Collapsible Privacy Aggregation Settings Panel */}
        {showSettingsPanel && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl border border-white/15 bg-[#111116] p-5 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-white">
                Public Aggregate Statistics &amp; Suppression Threshold
              </h2>
              <button type="button" onClick={() => setShowSettingsPanel(false)}>
                <X className="w-4 h-4 text-zinc-400" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-400 mb-1">
                  Minimum Aggregation Threshold (min. 5 independent businesses per segment)
                </label>
                <input
                  type="number"
                  min={5}
                  max={50}
                  value={settings.minAggregationThreshold}
                  onChange={(e) =>
                    setSettings({ ...settings, minAggregationThreshold: Number(e.target.value) })
                  }
                  className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">
                  Round-Down Display Step (e.g. 5 rounds 8 down to &quot;5+&quot;)
                </label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={settings.roundDownStep}
                  onChange={(e) =>
                    setSettings({ ...settings, roundDownStep: Number(e.target.value) })
                  }
                  className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white font-mono"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              {(
                [
                  ['showActiveIntegrationsStat', 'Show Active Integrations'],
                  ['showWhiteLabelStat', 'Show White Label Portals'],
                  ['showApiStat', 'Show API Integrations'],
                  ['showHybridStat', 'Show Hybrid Solutions'],
                  ['showRegionsStat', 'Show Broad Regions'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="inline-flex items-center gap-2 text-zinc-300">
                  <input
                    type="checkbox"
                    checked={settings[key]}
                    onChange={(e) => setSettings({ ...settings, [key]: e.target.checked })}
                    className="accent-red-600"
                  />
                  {label}
                </label>
              ))}
            </div>
            <button
              type="submit"
              disabled={savingSettings}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold"
            >
              {savingSettings ? 'Saving...' : 'Save Aggregation Settings'}
            </button>
          </form>
        )}

        {/* Collapsible Internal Audit Trail Panel (Never Published) */}
        {showAuditPanel && (
          <div className="rounded-2xl border border-white/15 bg-[#111116] p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-white">
                Internal Publication Audit Trail (Private · Never Published)
              </h2>
              <button type="button" onClick={() => setShowAuditPanel(false)}>
                <X className="w-4 h-4 text-zinc-400" />
              </button>
            </div>
            <div className="max-h-60 overflow-y-auto divide-y divide-white/5 font-mono text-[11px]">
              {auditEntries.length === 0 ? (
                <p className="text-zinc-500 py-3">No audit events recorded yet.</p>
              ) : (
                auditEntries.map((ev) => (
                  <div key={ev.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-emerald-400 font-bold">{ev.action}</span>
                    <span className="text-zinc-300 flex-1">{ev.note}</span>
                    <span className="text-zinc-500">{ev.timestamp}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {banner && (
          <div
            className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
              banner.type === 'ok'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                : 'bg-red-500/10 border-red-500/30 text-red-200'
            }`}
          >
            <span>{banner.text}</span>
            <button type="button" onClick={() => setBanner(null)} aria-label="Dismiss">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Filter Bar + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['ALL', 'All'],
                ['PRIVATE', 'Private'],
                ['ANONYMOUS', 'Anonymous'],
                ['PUBLIC_PARTNER', 'Public Partner'],
                ['OWN_PROJECT', 'Own Project'],
                ['LIVE_PUBLIC', 'Live Public'],
                ['PENDING_APPROVAL', 'Pending Approval'],
                ['UNCLASSIFIED', 'Unclassified'],
                ['TEST_ENV', 'Test Env'],
                ['UNREACHABLE', 'Unreachable'],
              ] as [AdminFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                  filter === key
                    ? 'bg-red-600 border-red-500 text-white'
                    : 'bg-[#111116] border-white/10 text-zinc-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-zinc-500 absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Internal search (admin only)..."
              className="w-full rounded-xl bg-[#111116] border border-white/10 ps-9 pe-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl border border-white/10 bg-[#111116] overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                <th className="p-3.5 text-start">Internal Customer Record (Confidential)</th>
                <th className="p-3.5 text-start">Privacy Mode</th>
                <th className="p-3.5 text-start">Classification</th>
                <th className="p-3.5 text-start">Public Status</th>
                <th className="p-3.5 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredRecords.map((rec) => {
                const liveAnon = isEligibleForAnonymousDisplay(rec);
                const livePartner = isEligibleForPublicPartnerDisplay(rec);
                const liveOwn = isEligibleForOwnProjectDisplay(rec);
                const isLive = liveAnon || livePartner || liveOwn;
                const busy = busyId === rec.id;

                return (
                  <tr key={rec.id} className="hover:bg-white/[0.02]">
                    <td className="p-3.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-white">{rec.companyName}</span>
                        {rec.anonymousRegion && (
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-zinc-300">
                            {rec.anonymousRegion}
                          </span>
                        )}
                        {rec.isFeatured && (
                          <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300">
                            <Star className="w-2.5 h-2.5" /> Featured
                          </span>
                        )}
                        {rec.isTestEnvironment && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/15 text-red-300">
                            TEST ENV
                          </span>
                        )}
                      </div>
                      <a
                        href={rec.publicCustomerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400 hover:text-white mt-0.5"
                      >
                        {rec.publicCustomerUrl}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`inline-block font-mono text-[10px] font-bold px-2 py-1 rounded-md border ${
                          rec.publicationMode === 'PRIVATE'
                            ? 'bg-zinc-800 border-white/10 text-zinc-300'
                            : rec.publicationMode === 'ANONYMOUS'
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                              : rec.publicationMode === 'PUBLIC_PARTNER'
                                ? 'bg-sky-500/15 border-sky-500/30 text-sky-300'
                                : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                        }`}
                      >
                        {MODE_LABELS[rec.publicationMode]}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className="font-mono text-[10px] text-zinc-300">
                        {INTEGRATION_LABELS[rec.integrationType]}
                      </span>
                      <div className="flex items-center gap-1 mt-1 text-[10px] text-zinc-500">
                        {rec.domainVerified && rec.domainStatus === 'VERIFIED' ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <AlertTriangle className="w-3 h-3 text-amber-400" />
                        )}
                        <span>{rec.domainStatus}</span>
                      </div>
                    </td>
                    <td className="p-3.5">
                      {liveAnon ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                          <Eye className="w-3.5 h-3.5" /> Live Anonymous
                        </span>
                      ) : livePartner ? (
                        <span className="inline-flex items-center gap-1 text-sky-400 font-semibold">
                          <Eye className="w-3.5 h-3.5" /> Named Partner
                        </span>
                      ) : liveOwn ? (
                        <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
                          <Eye className="w-3.5 h-3.5" /> Own Project
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-zinc-500">
                          <EyeOff className="w-3.5 h-3.5" /> Strictly Private
                        </span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {isLive && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleMakePrivateImmediately(rec)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600 border border-red-500/40 text-[10px] font-mono font-bold text-red-200 hover:text-white transition-colors"
                            title="MAKE PRIVATE IMMEDIATELY"
                          >
                            MAKE PRIVATE
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleVerifyDomain(rec.id)}
                          title="Verify public domain"
                          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 transition-colors disabled:opacity-40"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(rec)}
                          title="Edit privacy mode & settings"
                          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDelete(rec)}
                          title="Delete record"
                          className="p-2 rounded-lg bg-white/5 hover:bg-red-600/20 text-zinc-400 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-zinc-500">
                    No records match the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Privacy Governance Modal */}
      {editingId !== null && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl bg-[#111116] border border-white/15 p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10 gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  {editingId === 'NEW'
                    ? 'Add Internal Customer Reference'
                    : `Privacy Controls: ${draft.companyName}`}
                </h2>
                <p className="text-[11px] text-zinc-400">
                  Confidential fields never leave the server unless explicitly authorized.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {editingId !== 'NEW' && (
                  <button
                    type="button"
                    onClick={() =>
                      handleMakePrivateImmediately({ id: editingId, companyName: draft.companyName })
                    }
                    className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-[11px] font-mono font-bold text-white transition-colors"
                  >
                    MAKE PRIVATE IMMEDIATELY
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveDraft} className="space-y-5 text-xs">
              {/* PHASE 21 — 4 Publication Mode Selector Buttons */}
              <div className="space-y-2">
                <label className="block font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  Publication Privacy Mode
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PUBLICATION_MODES.map((mode) => {
                    const active = draft.publicationMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            publicationMode: mode,
                            partnerWarningConfirmed:
                              mode === 'PUBLIC_PARTNER' ? d.partnerWarningConfirmed : false,
                          }))
                        }
                        className={`px-3 py-2.5 rounded-xl border font-semibold transition-all ${
                          active
                            ? mode === 'PRIVATE'
                              ? 'bg-zinc-700 border-zinc-400 text-white'
                              : mode === 'ANONYMOUS'
                                ? 'bg-emerald-600 border-emerald-400 text-white'
                                : mode === 'PUBLIC_PARTNER'
                                  ? 'bg-sky-600 border-sky-400 text-white'
                                  : 'bg-amber-600 border-amber-400 text-white'
                            : 'bg-black/40 border-white/10 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {MODE_LABELS[mode]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Deliberate Privacy Warning when switching to PUBLIC_PARTNER */}
              {draft.publicationMode === 'PUBLIC_PARTNER' && (
                <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/40 space-y-2.5 text-red-200">
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong>Privacy Warning:</strong> This publication mode will publicly identify
                      the customer as a TunerPortal business partner. Confirm that explicit
                      authorization has been recorded before saving.
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-white font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.partnerWarningConfirmed}
                      onChange={(e) =>
                        setDraft({ ...draft, partnerWarningConfirmed: e.target.checked })
                      }
                      className="accent-red-600"
                    />
                    I confirm explicit written partner authorization has been recorded.
                  </label>
                </div>
              )}

              {/* Live Public Preview Panel */}
              <div className="rounded-xl border border-white/15 bg-black/50 p-4 space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-400">
                  Exact Public Output Preview
                </p>
                {draft.publicationMode === 'PRIVATE' || !draft.isPublished ? (
                  <p className="text-zinc-400">
                    Hidden — Zero public HTML, JSON, or JSON-LD output for this record.
                  </p>
                ) : draft.publicationMode === 'ANONYMOUS' ? (
                  <div className="space-y-1 text-zinc-200">
                    <p className="font-bold">
                      {CATEGORY_LABELS[draft.anonymousBusinessCategory]}
                      {draft.allowRegionDisplay && draft.anonymousRegion
                        ? ` · ${draft.anonymousRegion}`
                        : ''}
                      {draft.allowSizeRangeDisplay && draft.verifiedUserSizeRange
                        ? ` · ${SIZE_RANGE_LABELS[draft.verifiedUserSizeRange]}`
                        : ''}
                    </p>
                    <p className="text-zinc-400">
                      {draft.anonymousDescription || '(Uses generic localized description)'}
                    </p>
                    <p className="font-mono text-[10px] text-emerald-400">
                      Preview image: {draft.anonymousPreviewImage} · Company name &amp; domain strictly excluded
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1 text-zinc-200">
                    <p className="font-bold">
                      {draft.companyName} ({draft.publicCustomerUrl})
                    </p>
                    <p className="text-zinc-400">{draft.publicDescription || '(No description)'}</p>
                    <p className="font-mono text-[10px] text-sky-400">
                      Mode: {draft.publicationMode} · Logo approved: {String(draft.logoApproved)} ·
                      Screenshot approved: {String(draft.screenshotApproved)}
                    </p>
                  </div>
                )}
              </div>

              {/* Core Internal Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Internal Company Name *</label>
                  <input
                    type="text"
                    required
                    value={draft.companyName}
                    onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">
                    Public Customer-Facing HTTPS URL * (Never admin.*)
                  </label>
                  <input
                    type="url"
                    required
                    value={draft.publicCustomerUrl}
                    onChange={(e) => setDraft({ ...draft, publicCustomerUrl: e.target.value })}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Integration Type</label>
                  <select
                    value={draft.integrationType}
                    onChange={(e) =>
                      setDraft({ ...draft, integrationType: e.target.value as IntegrationType })
                    }
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white"
                  >
                    {INTEGRATION_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {INTEGRATION_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Broad Geographic Region</label>
                  <select
                    value={draft.anonymousRegion}
                    onChange={(e) =>
                      setDraft({ ...draft, anonymousRegion: e.target.value as BroadRegion })
                    }
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white"
                  >
                    {BROAD_REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Anonymous Business Category</label>
                  <select
                    value={draft.anonymousBusinessCategory}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        anonymousBusinessCategory: e.target.value as AnonymousBusinessCategory,
                      })
                    }
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white"
                  >
                    {ANONYMOUS_BUSINESS_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {CATEGORY_LABELS[c]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Generic Preview, Size Bracket & Domain Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">
                    Generic Anonymous Preview Asset (TunerPortal-Owned)
                  </label>
                  <select
                    value={draft.anonymousPreviewImage}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        anonymousPreviewImage: e.target.value as GenericPreviewAsset,
                      })
                    }
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white font-mono"
                  >
                    {GENERIC_PREVIEW_ASSETS.map((asset) => (
                      <option key={asset} value={asset}>
                        {asset}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">
                    Anonymized User Size Range (Verified Only)
                  </label>
                  <select
                    value={draft.verifiedUserSizeRange}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        verifiedUserSizeRange: e.target.value as '' | AnonymousUserSizeRange,
                      })
                    }
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white"
                  >
                    <option value="">Hidden / Not set</option>
                    {ANONYMOUS_USER_SIZE_RANGES.map((rng) => (
                      <option key={rng} value={rng}>
                        {SIZE_RANGE_LABELS[rng]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Domain Status</label>
                  <select
                    value={draft.domainStatus}
                    onChange={(e) =>
                      setDraft({ ...draft, domainStatus: e.target.value as DomainStatus })
                    }
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white font-mono"
                  >
                    {DOMAIN_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">
                    Anonymous Description (EN — zero names/domains)
                  </label>
                  <textarea
                    rows={3}
                    value={draft.anonymousDescription}
                    onChange={(e) => setDraft({ ...draft, anonymousDescription: e.target.value })}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">
                    Anonymous Description (DE — zero names/domains)
                  </label>
                  <textarea
                    rows={3}
                    value={draft.anonymousDescriptionDe}
                    onChange={(e) => setDraft({ ...draft, anonymousDescriptionDe: e.target.value })}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white"
                  />
                </div>
              </div>

              {/* Verified Technology Feature Checkboxes */}
              <div>
                <label className="block text-zinc-400 mb-1.5">
                  Verified Public Technology Badges
                </label>
                <div className="flex flex-wrap gap-2">
                  {VERIFIED_PUBLIC_FEATURES.map((feat) => {
                    const checked = draft.enabledPublicFeatures.includes(feat);
                    return (
                      <label
                        key={feat}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border cursor-pointer ${
                          checked
                            ? 'bg-red-600/20 border-red-500/50 text-white'
                            : 'bg-black/30 border-white/10 text-zinc-400'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...draft.enabledPublicFeatures, feat]
                              : draft.enabledPublicFeatures.filter((f) => f !== feat);
                            setDraft({ ...draft, enabledPublicFeatures: next });
                          }}
                          className="accent-red-600"
                        />
                        {FEATURE_LABELS[feat]}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Privacy Governance Checkboxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-4 rounded-xl bg-black/40 border border-white/10">
                {(
                  [
                    ['isPublished', 'Publish in selected privacy mode'],
                    ['publicationApproved', 'Publication reviewed & approved'],
                    ['businessRelationshipConfirmed', 'Business relationship confirmed'],
                    ['domainVerified', 'Public domain verified'],
                    ['allowCategoryDisplay', 'Display approved integration category'],
                    ['allowFeaturesDisplay', 'Display approved technology features'],
                    ['allowRegionDisplay', 'Display broad geographic region'],
                    ['allowSizeRangeDisplay', 'Display anonymized user size range'],
                    ['includeInAggregateStats', 'Include in approved aggregate statistics'],
                    ['isFeatured', 'Feature on homepage'],
                    ['isTestEnvironment', 'Flag as test environment (always blocked)'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="inline-flex items-center gap-2 text-zinc-300">
                    <input
                      type="checkbox"
                      checked={draft[key]}
                      onChange={(e) => setDraft({ ...draft, [key]: e.target.checked })}
                      className="accent-red-600"
                    />
                    {label}
                  </label>
                ))}

                {draft.publicationMode === 'PUBLIC_PARTNER' && (
                  <>
                    <label className="inline-flex items-center gap-2 text-sky-300 font-semibold">
                      <input
                        type="checkbox"
                        checked={draft.namedPublicationApproved}
                        onChange={(e) =>
                          setDraft({ ...draft, namedPublicationApproved: e.target.checked })
                        }
                        className="accent-sky-500"
                      />
                      Authorized named publication
                    </label>
                    <label className="inline-flex items-center gap-2 text-sky-300">
                      <input
                        type="checkbox"
                        checked={draft.publicInfoApproved}
                        onChange={(e) =>
                          setDraft({ ...draft, publicInfoApproved: e.target.checked })
                        }
                        className="accent-sky-500"
                      />
                      Public partner info approved
                    </label>
                    <label className="inline-flex items-center gap-2 text-sky-300">
                      <input
                        type="checkbox"
                        checked={draft.logoApproved}
                        onChange={(e) => setDraft({ ...draft, logoApproved: e.target.checked })}
                        className="accent-sky-500"
                      />
                      Authorized company logo
                    </label>
                    <label className="inline-flex items-center gap-2 text-sky-300">
                      <input
                        type="checkbox"
                        checked={draft.screenshotApproved}
                        onChange={(e) =>
                          setDraft({ ...draft, screenshotApproved: e.target.checked })
                        }
                        className="accent-sky-500"
                      />
                      Authorized screenshot
                    </label>
                  </>
                )}

                {draft.publicationMode === 'OWN_PROJECT' && (
                  <>
                    <label className="inline-flex items-center gap-2 text-amber-300 font-semibold">
                      <input
                        type="checkbox"
                        checked={draft.companyOwnershipVerified}
                        onChange={(e) =>
                          setDraft({ ...draft, companyOwnershipVerified: e.target.checked })
                        }
                        className="accent-amber-500"
                      />
                      Company ownership verified (DEEPXCLUSIVE)
                    </label>
                    <div>
                      <select
                        value={draft.ownProjectBadge}
                        onChange={(e) =>
                          setDraft({ ...draft, ownProjectBadge: e.target.value as OwnProjectBadge })
                        }
                        className="w-full rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-white font-mono"
                      >
                        {OWN_PROJECT_BADGES.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
              </div>

              {/* Optional Asset Upload ONLY for PUBLIC_PARTNER or OWN_PROJECT */}
              {(draft.publicationMode === 'PUBLIC_PARTNER' ||
                draft.publicationMode === 'OWN_PROJECT') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-400 mb-1">Approved Logo Asset</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={draft.companyLogo}
                        onChange={(e) => setDraft({ ...draft, companyLogo: e.target.value })}
                        placeholder="/uploads/showcase/..."
                        className="flex-1 rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white font-mono"
                      />
                      <label className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingKind === 'logo' ? '...' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUpload('logo', f);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Approved Screenshot Asset</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={draft.previewImage}
                        onChange={(e) => setDraft({ ...draft, previewImage: e.target.value })}
                        placeholder="/screenshots/..."
                        className="flex-1 rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white font-mono"
                      />
                      <label className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingKind === 'screenshot' ? '...' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUpload('screenshot', f);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="px-4 py-2 rounded-xl border border-white/15 text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Privacy Configuration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
