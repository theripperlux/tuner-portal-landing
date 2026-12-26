'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  DOMAIN_STATUSES,
  INTEGRATION_TYPES,
  VERIFIED_PUBLIC_FEATURES,
  type AdminShowcaseSummary,
  type DomainStatus,
  type IntegrationType,
  type ShowcaseReferenceRecord,
  type VerifiedPublicFeature,
} from '@/lib/showcase/types';
import { isEligibleForPublicDisplay } from '@/lib/showcase/validation';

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

type AdminFilter =
  | 'ALL'
  | 'PUBLISHED'
  | 'UNPUBLISHED'
  | 'PENDING_APPROVAL'
  | 'UNCLASSIFIED'
  | 'FULL_WHITE_LABEL'
  | 'API_ONLY'
  | 'HYBRID'
  | 'INTERNAL_PROJECT'
  | 'TEST_ENV'
  | 'UNREACHABLE';

interface Props {
  configured: boolean;
  initialAuthenticated: boolean;
  initialRecords: ShowcaseReferenceRecord[];
  initialSummary: AdminShowcaseSummary | null;
}

const EMPTY_DRAFT = {
  companyName: '',
  publicCustomerUrl: 'https://',
  integrationType: 'UNCLASSIFIED' as IntegrationType,
  countryCode: '',
  companyLogo: '',
  previewImage: '',
  publicDescription: '',
  descriptionDe: '',
  enabledPublicFeatures: [] as VerifiedPublicFeature[],
  isPublished: false,
  isFeatured: false,
  isInternalProject: false,
  isTestEnvironment: false,
  publicationApproved: false,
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
};

export function ShowcaseAdminClient({
  configured,
  initialAuthenticated,
  initialRecords,
  initialSummary,
}: Props) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [passphrase, setPassphrase] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [records, setRecords] = useState<ShowcaseReferenceRecord[]>(initialRecords);
  const [summary, setSummary] = useState<AdminShowcaseSummary | null>(initialSummary);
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
          text: `Idempotent import complete: ${data.addedCount} added, ${data.skippedCount} already present (${data.totalCount} total).`,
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
          text: `Domain check: ${data.result?.domainStatus} — ${data.result?.note}`,
        });
        await refreshList();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleQuickToggle = async (
    record: ShowcaseReferenceRecord,
    patch: Partial<ShowcaseReferenceRecord>
  ) => {
    setBusyId(record.id);
    setBanner(null);
    try {
      const res = await fetch(`/api/admin/showcase/${record.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: 'err', text: data.error || 'Update failed.' });
      } else {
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
      countryCode: rec.countryCode || '',
      companyLogo: rec.companyLogo || '',
      previewImage: rec.previewImage || '',
      publicDescription: rec.publicDescription || '',
      descriptionDe: rec.localizedDescriptions?.de || '',
      enabledPublicFeatures: [...rec.enabledPublicFeatures],
      isPublished: rec.isPublished,
      isFeatured: rec.isFeatured,
      isInternalProject: rec.isInternalProject,
      isTestEnvironment: rec.isTestEnvironment,
      publicationApproved: rec.publicationApproved,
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
    setSaving(true);
    setBanner(null);

    const payload = {
      companyName: draft.companyName.trim(),
      publicCustomerUrl: draft.publicCustomerUrl.trim(),
      integrationType: draft.integrationType,
      countryCode: draft.countryCode.trim() ? draft.countryCode.trim().toUpperCase() : null,
      companyLogo: draft.companyLogo.trim() || null,
      previewImage: draft.previewImage.trim() || null,
      publicDescription: draft.publicDescription.trim(),
      localizedDescriptions: draft.descriptionDe.trim() ? { de: draft.descriptionDe.trim() } : {},
      enabledPublicFeatures: draft.enabledPublicFeatures,
      isPublished: draft.isPublished,
      isFeatured: draft.isFeatured,
      isInternalProject: draft.isInternalProject || draft.integrationType === 'INTERNAL_PROJECT',
      isTestEnvironment: draft.isTestEnvironment,
      publicationApproved: draft.publicationApproved,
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
        setBanner({ type: 'ok', text: `Saved "${payload.companyName}". Public cache revalidated.` });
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
        case 'PUBLISHED':
          return isEligibleForPublicDisplay(r);
        case 'UNPUBLISHED':
          return !isEligibleForPublicDisplay(r);
        case 'PENDING_APPROVAL':
          return !r.publicationApproved;
        case 'UNCLASSIFIED':
          return r.integrationType === 'UNCLASSIFIED';
        case 'FULL_WHITE_LABEL':
          return r.integrationType === 'FULL_WHITE_LABEL';
        case 'API_ONLY':
          return r.integrationType === 'API_ONLY';
        case 'HYBRID':
          return r.integrationType === 'HYBRID';
        case 'INTERNAL_PROJECT':
          return r.isInternalProject || r.integrationType === 'INTERNAL_PROJECT';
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
              <h1 className="font-display text-xl font-bold">Showcase Reference Admin</h1>
              <p className="text-xs text-zinc-400">Protected reference & publication governance</p>
            </div>
          </div>

          {!configured ? (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 leading-relaxed">
              Set <code className="font-mono text-white">SHOWCASE_ADMIN_TOKEN</code> (min. 16 characters) in your server{' '}
              <code className="font-mono text-white">.env</code> to unlock Showcase Reference Management.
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
                {authLoading ? 'Verifying...' : 'Sign In to Reference Manager'}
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
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-red-400 mb-1">
              <ShieldCheck className="w-4 h-4" />
              Powered by TunerPortal · Governance Console
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Customer Reference & API Showcase Management
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Only approved, classified, domain-verified, non-test references with public customer URLs appear on{' '}
              <code className="font-mono text-zinc-200">/powered-by-tunerportal</code>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleImport32}
              disabled={importing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-white transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              {importing ? 'Importing...' : 'Import 32 Candidates'}
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-semibold text-white transition-colors"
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
              { label: 'Total Candidates', val: summary.totalCandidates, accent: 'text-white' },
              { label: 'Live Published', val: summary.published, accent: 'text-emerald-400' },
              { label: 'Pending Approval', val: summary.pendingApproval, accent: 'text-amber-400' },
              { label: 'Unclassified', val: summary.unclassified, accent: 'text-zinc-300' },
              { label: 'Unverified Domains', val: summary.unverifiedDomains, accent: 'text-orange-400' },
              { label: 'Internal / Test', val: summary.internalProjects + summary.testEnvironments, accent: 'text-sky-400' },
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
                ['PUBLISHED', 'Published'],
                ['UNPUBLISHED', 'Unpublished'],
                ['PENDING_APPROVAL', 'Pending Approval'],
                ['UNCLASSIFIED', 'Unclassified'],
                ['FULL_WHITE_LABEL', 'Full White Label'],
                ['API_ONLY', 'API Only'],
                ['HYBRID', 'Hybrid'],
                ['INTERNAL_PROJECT', 'Internal Projects'],
                ['TEST_ENV', 'Test Environments'],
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
              placeholder="Search company or URL..."
              className="w-full rounded-xl bg-[#111116] border border-white/10 ps-9 pe-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl border border-white/10 bg-[#111116] overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                <th className="p-3.5 text-start">Company & Public URL</th>
                <th className="p-3.5 text-start">Classification</th>
                <th className="p-3.5 text-start">Domain Check</th>
                <th className="p-3.5 text-start">Visibility</th>
                <th className="p-3.5 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredRecords.map((rec) => {
                const live = isEligibleForPublicDisplay(rec);
                const busy = busyId === rec.id;
                return (
                  <tr key={rec.id} className="hover:bg-white/[0.02]">
                    <td className="p-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">{rec.companyName}</span>
                        {rec.countryCode && (
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-zinc-300">
                            {rec.countryCode}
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
                        {rec.isInternalProject && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300">
                            INTERNAL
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
                      {rec.reviewNote && (
                        <p className="text-[11px] text-amber-300/80 mt-1">{rec.reviewNote}</p>
                      )}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`inline-block font-mono text-[10px] font-bold px-2 py-1 rounded-md border ${
                          rec.integrationType === 'UNCLASSIFIED'
                            ? 'bg-zinc-800 border-white/10 text-zinc-400'
                            : rec.integrationType === 'API_ONLY'
                            ? 'bg-sky-500/15 border-sky-500/30 text-sky-300'
                            : rec.integrationType === 'HYBRID'
                            ? 'bg-purple-500/15 border-purple-500/30 text-purple-300'
                            : rec.integrationType === 'INTERNAL_PROJECT'
                            ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                            : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                        }`}
                      >
                        {INTEGRATION_LABELS[rec.integrationType]}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-1.5">
                        {rec.domainVerified && rec.domainStatus === 'VERIFIED' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        )}
                        <span className="font-mono text-[10px] text-zinc-300">
                          {rec.domainStatus}
                        </span>
                      </div>
                      {rec.lastDomainNote && (
                        <p className="text-[10px] text-zinc-500 mt-0.5 max-w-[220px] truncate" title={rec.lastDomainNote}>
                          {rec.lastDomainNote}
                        </p>
                      )}
                    </td>
                    <td className="p-3.5">
                      {live ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                          <Eye className="w-3.5 h-3.5" /> Live Public
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-zinc-500">
                          <EyeOff className="w-3.5 h-3.5" /> Hidden
                        </span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleVerifyDomain(rec.id)}
                          title="Refresh domain availability"
                          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 transition-colors disabled:opacity-40"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleQuickToggle(rec, { isPublished: !rec.isPublished })}
                          title={rec.isPublished ? 'Unpublish immediately' : 'Mark published'}
                          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 transition-colors disabled:opacity-40"
                        >
                          {rec.isPublished ? <EyeOff className="w-3.5 h-3.5 text-amber-400" /> : <Eye className="w-3.5 h-3.5 text-emerald-400" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(rec)}
                          title="Edit classification, approval, assets"
                          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDelete(rec)}
                          title="Remove reference"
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
                    No references match the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Reference Modal */}
      {editingId !== null && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-[#111116] border border-white/15 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
              <h2 className="font-display text-lg font-bold text-white">
                {editingId === 'NEW' ? 'Add New Showcase Reference' : `Edit Reference: ${draft.companyName}`}
              </h2>
              <button type="button" onClick={() => setEditingId(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDraft} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={draft.companyName}
                    onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Public Customer-Facing HTTPS URL *</label>
                  <input
                    type="url"
                    required
                    value={draft.publicCustomerUrl}
                    onChange={(e) => setDraft({ ...draft, publicCustomerUrl: e.target.value })}
                    placeholder="https://portal.example.com"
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
                  <label className="block text-zinc-400 mb-1">Verified Country (ISO-2)</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={draft.countryCode}
                    onChange={(e) => setDraft({ ...draft, countryCode: e.target.value.toUpperCase() })}
                    placeholder="DE, AT, LU, FR..."
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={draft.displayOrder}
                    onChange={(e) => setDraft({ ...draft, displayOrder: Number(e.target.value) })}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Public Description (English)</label>
                  <textarea
                    rows={3}
                    value={draft.publicDescription}
                    onChange={(e) => setDraft({ ...draft, publicDescription: e.target.value })}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Public Description (German / DE)</label>
                  <textarea
                    rows={3}
                    value={draft.descriptionDe}
                    onChange={(e) => setDraft({ ...draft, descriptionDe: e.target.value })}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white"
                  />
                </div>
              </div>

              {/* Logo & Screenshot Uploads */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-300 font-semibold">Company Logo</span>
                    <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/15 cursor-pointer text-white">
                      <Upload className="w-3 h-3" />
                      {uploadingKind === 'logo' ? 'Uploading...' : 'Upload'}
                      <input
                        type="file"
                        accept="image/webp,image/png,image/jpeg,image/svg+xml,image/avif"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUpload('logo', f);
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={draft.companyLogo}
                    onChange={(e) => setDraft({ ...draft, companyLogo: e.target.value })}
                    placeholder="/uploads/showcase/logo-..."
                    className="w-full rounded-lg bg-black/50 border border-white/10 px-2.5 py-1.5 text-[11px] font-mono text-zinc-300"
                  />
                  <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.logoApproved}
                      onChange={(e) => setDraft({ ...draft, logoApproved: e.target.checked })}
                    />
                    Logo approved for public display
                  </label>
                </div>

                <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-300 font-semibold">Screenshot (1440×900 WebP/AVIF)</span>
                    <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/15 cursor-pointer text-white">
                      <Upload className="w-3 h-3" />
                      {uploadingKind === 'screenshot' ? 'Uploading...' : 'Upload'}
                      <input
                        type="file"
                        accept="image/webp,image/png,image/jpeg,image/avif"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUpload('screenshot', f);
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={draft.previewImage}
                    onChange={(e) => setDraft({ ...draft, previewImage: e.target.value })}
                    placeholder="/uploads/showcase/screenshot-..."
                    className="w-full rounded-lg bg-black/50 border border-white/10 px-2.5 py-1.5 text-[11px] font-mono text-zinc-300"
                  />
                  <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.screenshotApproved}
                      onChange={(e) => setDraft({ ...draft, screenshotApproved: e.target.checked })}
                    />
                    Screenshot approved (public page only)
                  </label>
                </div>
              </div>

              {/* Verified Public Features */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/10">
                <p className="font-semibold text-zinc-200 mb-2">
                  Verified Public Technology Badges (select ONLY confirmed features)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {VERIFIED_PUBLIC_FEATURES.map((feat) => {
                    const checked = draft.enabledPublicFeatures.includes(feat);
                    return (
                      <label key={feat} className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...draft.enabledPublicFeatures, feat]
                              : draft.enabledPublicFeatures.filter((x) => x !== feat);
                            setDraft({ ...draft, enabledPublicFeatures: next });
                          }}
                        />
                        {FEATURE_LABELS[feat]}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Strict Publication Governance Checkboxes */}
              <div className="p-3.5 rounded-xl bg-red-500/5 border border-red-500/20 space-y-2">
                <p className="font-semibold text-white flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-red-400" />
                  Publication Validation & Governance (all required before public visibility)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="flex items-center gap-2 text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.publicationApproved}
                      onChange={(e) => setDraft({ ...draft, publicationApproved: e.target.checked })}
                    />
                    Explicit publication permission approved
                  </label>
                  <label className="flex items-center gap-2 text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.businessRelationshipConfirmed}
                      onChange={(e) =>
                        setDraft({ ...draft, businessRelationshipConfirmed: e.target.checked })
                      }
                    />
                    Business relationship confirmed
                  </label>
                  <label className="flex items-center gap-2 text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.publicInfoApproved}
                      onChange={(e) => setDraft({ ...draft, publicInfoApproved: e.target.checked })}
                    />
                    Public information reviewed & approved
                  </label>
                  <label className="flex items-center gap-2 text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.domainVerified}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          domainVerified: e.target.checked,
                          domainStatus: e.target.checked ? 'VERIFIED' : 'PENDING_REVIEW',
                        })
                      }
                    />
                    Customer-facing domain verified
                  </label>
                  <label className="flex items-center gap-2 text-emerald-300 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.isPublished}
                      onChange={(e) => setDraft({ ...draft, isPublished: e.target.checked })}
                    />
                    Published (visible publicly if all checks pass)
                  </label>
                  <label className="flex items-center gap-2 text-amber-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.isFeatured}
                      onChange={(e) => setDraft({ ...draft, isFeatured: e.target.checked })}
                    />
                    Feature on Homepage
                  </label>
                  <label className="flex items-center gap-2 text-sky-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.isInternalProject}
                      onChange={(e) => setDraft({ ...draft, isInternalProject: e.target.checked })}
                    />
                    Internal Project (Technology Showcase only)
                  </label>
                  <label className="flex items-center gap-2 text-red-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.isTestEnvironment}
                      onChange={(e) => setDraft({ ...draft, isTestEnvironment: e.target.checked })}
                    />
                    Test Environment (always hidden publicly)
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-zinc-400 mb-1">Domain Status</label>
                    <select
                      value={draft.domainStatus}
                      onChange={(e) =>
                        setDraft({ ...draft, domainStatus: e.target.value as DomainStatus })
                      }
                      className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-1.5 text-white font-mono text-[11px]"
                    >
                      {DOMAIN_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Optional Case Study Slug (e.g. ecufile)</label>
                    <input
                      type="text"
                      value={draft.caseStudySlug}
                      onChange={(e) => setDraft({ ...draft, caseStudySlug: e.target.value })}
                      placeholder="ecufile"
                      className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-1.5 text-white font-mono text-[11px]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Internal Review Note (never exposed publicly)</label>
                <input
                  type="text"
                  value={draft.reviewNote}
                  onChange={(e) => setDraft({ ...draft, reviewNote: e.target.value })}
                  className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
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
                  {saving ? 'Saving...' : 'Save Reference'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
