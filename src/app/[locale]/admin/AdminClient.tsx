'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import {
  Users,
  Mail,
  Settings,
  Trash2,
  MessageSquare,
  Ticket as TicketIcon,
  LogOut,
  Loader2,
  Search,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Globe,
  LayoutDashboard,
  Menu,
  X,
  Activity,
  Zap,
  Phone,
  ArrowUpRight,
  Send,
  AlertTriangle,
  Clock,
  Server,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import Image from 'next/image';
import { twMerge } from 'tailwind-merge';

type UserFilter = 'all' | 'domains' | 'portals' | 'errors';

export default function AdminClient({ users, tickets, chats, settings }: any) {
  const t = useTranslations('AdminPanel');
  const router = useRouter();
  const [tab, setTab] = useState<'dashboard' | 'users' | 'tickets' | 'chats' | 'settings'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Settings Form
  const [smtpForm, setSmtpForm] = useState({
    smtpHost: settings?.smtpHost || '',
    smtpPort: settings?.smtpPort || 587,
    smtpUser: settings?.smtpUser || '',
    smtpPass: settings?.smtpPass || '',
    smtpSecure: settings?.smtpSecure ?? true,
  });
  const [msg, setMsg] = useState('');
  const [savingSmtp, setSavingSmtp] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [testing, setTesting] = useState(false);
  const [testMsg, setTestMsg] = useState('');

  // Selections & CRM Filters
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [replyMsg, setReplyMsg] = useState<{ [key: string]: string }>({});
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState<UserFilter>('all');

  // Email Compose State
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);

  // Hydration state
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const selectedTicket = tickets.find((tk: any) => tk.id === selectedTicketId);
  const selectedChat = chats.find((c: any) => c.id === selectedChatId);

  const stats = useMemo(() => {
    const portalsConfigured = users.filter((u: any) => u.adminDomain || u.customerDomain).length;
    const activePortals = users.filter((u: any) => u.memberships?.[0]?.tenant?.status === 'active').length;
    const pendingPortals = users.filter(
      (u: any) =>
        u.memberships?.[0]?.tenant?.status === 'pending' ||
        (u.tenantRegistrationSubmittedAt && !u.tenantRegistrationError && !u.memberships?.[0]?.tenant)
    ).length;
    const errorPortals = users.filter((u: any) => Boolean(u.tenantRegistrationError)).length;
    const openTickets = tickets.filter((tk: any) => tk.status === 'OPEN').length;
    const activeChats = chats.filter((c: any) => c.status === 'ACTIVE').length;
    return {
      customers: users.length,
      portalsConfigured,
      activePortals,
      pendingPortals,
      errorPortals,
      openTickets,
      activeChats,
    };
  }, [users, tickets, chats]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u: any) => {
      if (userFilter === 'domains' && !u.adminDomain && !u.customerDomain) return false;
      if (
        userFilter === 'portals' &&
        !u.tenantRegistrationSubmittedAt &&
        !u.memberships?.[0]?.tenant
      ) {
        return false;
      }
      if (userFilter === 'errors' && !u.tenantRegistrationError) return false;

      if (!q) return true;
      return (
        (u.email || '').toLowerCase().includes(q) ||
        (u.companyName || '').toLowerCase().includes(q) ||
        (u.firstName || '').toLowerCase().includes(q) ||
        (u.lastName || '').toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q) ||
        (u.adminDomain || '').toLowerCase().includes(q) ||
        (u.customerDomain || '').toLowerCase().includes(q)
      );
    });
  }, [users, userSearch, userFilter]);

  const handleReplyChange = (id: string, val: string) => {
    setReplyMsg((prev) => ({ ...prev, [id]: val }));
  };

  const sendChatReply = async (chatId: string) => {
    if (!replyMsg[chatId]?.trim()) return;
    await fetch('/api/chat/message', {
      method: 'POST',
      body: JSON.stringify({ chatId, message: replyMsg[chatId], isAdmin: true }),
    });
    setReplyMsg((prev) => ({ ...prev, [chatId]: '' }));
    router.refresh();
  };

  const sendTicketReply = async (ticketId: string) => {
    if (!replyMsg[ticketId]?.trim()) return;
    await fetch('/api/tickets', {
      method: 'PUT',
      body: JSON.stringify({ ticketId, message: replyMsg[ticketId] }),
    });
    setReplyMsg((prev) => ({ ...prev, [ticketId]: '' }));
    router.refresh();
  };

  const closeTicket = async (ticketId: string) => {
    if (!confirm(t('ticketsCloseConfirm'))) return;
    await fetch('/api/tickets', {
      method: 'PATCH',
      body: JSON.stringify({ ticketId, status: 'CLOSED' }),
    });
    router.refresh();
    setSelectedTicketId(null);
  };

  const updateSmtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSmtp(true);
    setMsg('');
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        body: JSON.stringify(smtpForm),
      });
      if (res.ok) {
        setMsg(t('settingsSaveSuccess'));
        router.refresh();
      } else {
        setMsg(t('settingsSaveError'));
      }
    } finally {
      setSavingSmtp(false);
    }
  };

  const sendTestEmail = async () => {
    if (!testEmail.trim() || testing) return;
    setTesting(true);
    setTestMsg('');
    try {
      const res = await fetch('/api/admin/settings/test', {
        method: 'POST',
        body: JSON.stringify({ to: testEmail.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setTestMsg(t('settingsTestSuccess', { email: testEmail.trim() }));
      } else {
        setTestMsg(t('settingsTestError', { error: data.error || t('settingsTestFailedGeneric') }));
      }
    } catch {
      setTestMsg(t('settingsTestTimeout'));
    } finally {
      setTesting(false);
    }
  };

  const deleteUser = async (id: string) => {
    if (!confirm(t('usersDeleteConfirm'))) return;
    await fetch(`/api/admin/users?id=${id}`, { method: 'DELETE' });
    router.refresh();
  };

  const sendEmailToCustomer = async () => {
    if (!emailTo || !emailSubject || !emailBody) return;
    setSendingEmail(true);
    try {
      const res = await fetch('/api/admin/users/email', {
        method: 'POST',
        body: JSON.stringify({ to: emailTo, subject: emailSubject, message: emailBody }),
      });
      if (res.ok) {
        alert(t('emailModalSentSuccess'));
        setEmailModalOpen(false);
        setEmailSubject('');
        setEmailBody('');
      } else {
        const err = await res.json();
        alert(t('emailModalSendFailed', { error: err.error || t('emailModalUnknownError') }));
      }
    } catch {
      alert(t('emailModalSendError'));
    } finally {
      setSendingEmail(false);
    }
  };

  if (!mounted) return <div className="min-h-screen bg-[#07070a]" />;

  const navItems: {
    id: 'dashboard' | 'users' | 'tickets' | 'chats' | 'settings';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: t('navDashboard'), icon: LayoutDashboard },
    { id: 'users', label: t('navUsers'), icon: Users, badge: stats.customers },
    { id: 'tickets', label: t('navTickets'), icon: TicketIcon, badge: stats.openTickets || undefined },
    { id: 'chats', label: t('navChats'), icon: MessageSquare, badge: stats.activeChats || undefined },
    { id: 'settings', label: t('navSettings'), icon: Settings },
  ];

  const getUserStatusBadge = (u: any) => {
    const tenant = u.memberships?.[0]?.tenant;
    if (u.tenantRegistrationError) {
      return {
        label: t('usersRegistrationError'),
        cls: 'bg-red-500/15 text-red-400 border-red-500/30',
      };
    }
    if (tenant?.status === 'active') {
      return {
        label: 'Active',
        cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      };
    }
    if (tenant?.status === 'pending' || u.tenantRegistrationSubmittedAt) {
      return {
        label: tenant?.status ? tenant.status : t('usersRegistrationSubmitted'),
        cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      };
    }
    return null;
  };

  return (
    <div className="fixed inset-0 bg-[#07070a] text-zinc-200 flex z-[100] h-screen w-screen overflow-hidden font-sans selection:bg-red-600/30">
      {/* Subtle Carbon Telemetry Grid + Top Crimson Depth Glow */}
      <div className="fixed inset-0 carbon-grid opacity-30 pointer-events-none" />
      <div className="fixed -top-48 left-1/3 w-[720px] h-[360px] bg-red-600/[0.08] rounded-full blur-[150px] pointer-events-none" />

      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sleek Floating Command Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-[264px] bg-[#0c0c11]/95 backdrop-blur-2xl border-r border-white/[0.08] flex flex-col transition-transform duration-300 ease-out lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-white/[0.07] flex items-center justify-between">
          <Image
            src="/logo.png"
            alt="TunerPortal"
            width={136}
            height={32}
            style={{ width: 'auto', height: '28px' }}
            className="object-contain"
            priority
          />
          <button
            type="button"
            className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role Identity Card */}
        <div className="p-4">
          <div className="rounded-xl bg-gradient-to-br from-white/[0.06] to-white/[0.02] border border-white/10 p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-red-600/15 border border-red-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-red-500" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">{t('sidebarSystemAdmin')}</div>
              <div className="text-[10px] text-zinc-400 font-mono truncate">{t('sidebarWorkspaceOwner')}</div>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setIsSidebarOpen(false);
                }}
                className={twMerge(
                  'relative w-full flex items-center px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                  active
                    ? 'bg-white/[0.09] text-white border border-white/10 shadow-sm'
                    : 'text-zinc-400 hover:bg-white/[0.04] hover:text-white border border-transparent'
                )}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-red-600" />
                )}
                <Icon className={twMerge('w-4 h-4 mr-3 shrink-0', active ? 'text-red-500' : 'text-zinc-500')} />
                <span className="truncate">{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={twMerge(
                      'ml-auto text-[10px] font-mono font-bold px-2 py-0.5 rounded-full',
                      item.id === 'tickets' || item.id === 'chats'
                        ? 'bg-red-600/20 text-red-400 border border-red-500/25'
                        : 'bg-white/10 text-zinc-300'
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Sign Out */}
        <div className="p-4 border-t border-white/[0.07]">
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/' })}
            className="w-full flex items-center text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 px-3.5 py-2.5 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4 mr-3" />
            {t('signOut')}
          </button>
        </div>
      </aside>

      {/* Main Command Area */}
      <div className="flex-1 flex flex-col relative z-10 h-full overflow-hidden">
        {/* Glass Top Header */}
        <header className="h-16 border-b border-white/[0.07] flex items-center justify-between px-4 md:px-8 bg-[#0b0b10]/80 backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
              <span>{t('headerWorkspace')}</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-white font-semibold uppercase tracking-wider">{tab}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-[11px] font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {t('headerSystemOperational')}
            </div>
          </div>
        </header>

        {/* Viewport */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          {/* DASHBOARD TAB */}
          {tab === 'dashboard' && (
            <div className="max-w-[1400px] mx-auto space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-red-500 font-semibold mb-1">
                    CONTROL PLANE
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    {t('dashOverview')}
                  </h1>
                  <p className="text-sm text-zinc-400 mt-0.5">{t('dashSubtitle')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('users')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-bold transition-colors self-start sm:self-auto"
                >
                  <Users className="w-3.5 h-3.5" />
                  {t('navUsers')}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 4 Live Telemetry KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setTab('users')}
                  className="text-start p-5 rounded-2xl bg-gradient-to-br from-[#13131b] to-[#0e0e14] border border-white/10 hover:border-white/25 transition-all group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="p-2.5 rounded-xl bg-white/[0.06] text-zinc-200 group-hover:bg-red-600 group-hover:text-white transition-colors">
                      <Users className="w-4 h-4" />
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-zinc-600 group-hover:text-white transition-colors" />
                  </div>
                  <p className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                    {t('dashActiveCustomers')}
                  </p>
                  <p className="font-display text-3xl font-bold text-white tabular-nums mt-1">
                    {stats.customers}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setUserFilter('domains');
                    setTab('users');
                  }}
                  className="text-start p-5 rounded-2xl bg-gradient-to-br from-[#13131b] to-[#0e0e14] border border-white/10 hover:border-emerald-500/40 transition-all group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400">
                      <Globe className="w-4 h-4" />
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {stats.activePortals} Active · {stats.pendingPortals} Pending
                    </span>
                  </div>
                  <p className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Configured Domains
                  </p>
                  <p className="font-display text-3xl font-bold text-white tabular-nums mt-1">
                    {stats.portalsConfigured}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('tickets')}
                  className="text-start p-5 rounded-2xl bg-gradient-to-br from-[#13131b] to-[#0e0e14] border border-white/10 hover:border-red-500/40 transition-all group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="p-2.5 rounded-xl bg-red-500/15 text-red-400">
                      <TicketIcon className="w-4 h-4" />
                    </span>
                    {stats.openTickets > 0 && (
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                        {t('dashActionReq')}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                    {t('dashOpenTickets')}
                  </p>
                  <p className="font-display text-3xl font-bold text-white tabular-nums mt-1">
                    {stats.openTickets}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('chats')}
                  className="text-start p-5 rounded-2xl bg-gradient-to-br from-[#13131b] to-[#0e0e14] border border-white/10 hover:border-white/25 transition-all group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="p-2.5 rounded-xl bg-blue-500/15 text-blue-400">
                      <MessageSquare className="w-4 h-4" />
                    </span>
                    {stats.activeChats > 0 && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    )}
                  </div>
                  <p className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                    {t('navChats')}
                  </p>
                  <p className="font-display text-3xl font-bold text-white tabular-nums mt-1">
                    {stats.activeChats}
                  </p>
                </button>
              </div>

              {/* 2-Column Live Operations Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Recent Accounts & Portals Feed */}
                <div className="lg:col-span-8 rounded-2xl bg-[#0f0f15] border border-white/10 overflow-hidden">
                  <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-red-500" />
                      <h2 className="text-sm font-bold text-white">{t('usersTitle')}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab('users')}
                      className="text-xs font-mono text-red-400 hover:text-red-300"
                    >
                      View all ({stats.customers}) →
                    </button>
                  </div>
                  <div className="divide-y divide-white/[0.06]">
                    {users.slice(0, 6).map((u: any) => {
                      const badge = getUserStatusBadge(u);
                      const initials = ((u.firstName?.[0] || '') + (u.lastName?.[0] || u.email?.[0] || 'U')).toUpperCase();
                      return (
                        <div
                          key={u.id}
                          className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.02] transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-xl bg-white/[0.07] border border-white/10 flex items-center justify-center font-mono text-xs font-bold text-white shrink-0">
                              {initials}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-white truncate">
                                {u.companyName || `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email}
                              </p>
                              <p className="text-xs text-zinc-400 truncate">
                                {u.email} {u.phone ? `· ${u.phone}` : ''}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            {u.customerDomain && (
                              <span className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-zinc-300">
                                {u.customerDomain}
                              </span>
                            )}
                            {badge && (
                              <span
                                className={twMerge(
                                  'font-mono text-[10px] uppercase font-bold px-2.5 py-1 rounded-lg border',
                                  badge.cls
                                )}
                              >
                                {badge.label}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEmailTo(u.email);
                                setEmailModalOpen(true);
                              }}
                              title={t('usersSendEmailTitle')}
                              className="p-2 rounded-lg bg-white/[0.05] hover:bg-red-600 text-zinc-300 hover:text-white transition-colors"
                            >
                              <Mail className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {users.length === 0 && (
                      <div className="py-12 text-center text-sm text-zinc-500">{t('usersNoneFound')}</div>
                    )}
                  </div>
                </div>

                {/* Right Operational Quick Panel */}
                <div className="lg:col-span-4 space-y-4">
                  {/* Open Tickets Snapshot */}
                  <div className="rounded-2xl bg-[#0f0f15] border border-white/10 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-white flex items-center gap-2">
                        <TicketIcon className="w-4 h-4 text-red-500" />
                        {t('navTickets')}
                      </h2>
                      <button
                        type="button"
                        onClick={() => setTab('tickets')}
                        className="text-xs font-mono text-zinc-400 hover:text-white"
                      >
                        Open →
                      </button>
                    </div>
                    {tickets.filter((tk: any) => tk.status === 'OPEN').slice(0, 3).map((tk: any) => (
                      <button
                        key={tk.id}
                        type="button"
                        onClick={() => {
                          setSelectedTicketId(tk.id);
                          setTab('tickets');
                        }}
                        className="w-full text-start p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] transition-colors"
                      >
                        <p className="text-xs font-semibold text-white truncate">{tk.subject}</p>
                        <p className="text-[11px] text-zinc-500 truncate mt-0.5">{tk.user?.email}</p>
                      </button>
                    ))}
                    {stats.openTickets === 0 && (
                      <div className="p-4 rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20 text-xs text-emerald-400 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        {t('ticketsAllCaughtUp')}
                      </div>
                    )}
                  </div>

                  {/* Quick System Links */}
                  <div className="rounded-2xl bg-[#0f0f15] border border-white/10 p-5 space-y-3">
                    <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-400 font-semibold">
                      System & Diagnostics
                    </h2>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                        <span className="flex items-center gap-2 text-zinc-300">
                          <Server className="w-3.5 h-3.5 text-emerald-400" />
                          SMTP Transport
                        </span>
                        <span className="font-mono text-[11px] text-zinc-400 truncate max-w-[140px]">
                          {smtpForm.smtpHost || 'Not set'}
                        </span>
                      </div>
                      {stats.errorPortals > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setUserFilter('errors');
                            setTab('users');
                          }}
                          className="w-full flex items-center justify-between p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 hover:bg-red-500/15 transition-colors"
                        >
                          <span className="flex items-center gap-2 font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Registration Errors
                          </span>
                          <span className="font-mono font-bold">{stats.errorPortals}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setTab('settings')}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] text-zinc-200 transition-colors"
                      >
                        <span className="flex items-center gap-2 font-medium">
                          <Settings className="w-3.5 h-3.5 text-zinc-400" />
                          {t('navSettings')}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* USERS CRM TAB */}
          {tab === 'users' && (
            <div className="max-w-[1400px] mx-auto h-full flex flex-col gap-5">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4 shrink-0">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white mb-1">{t('usersTitle')}</h2>
                  <p className="text-sm text-zinc-400">{t('usersSubtitle')}</p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                  {/* Filter Pills */}
                  <div className="inline-flex p-1 rounded-xl bg-[#0f0f15] border border-white/10">
                    {(
                      [
                        { id: 'all', label: `All (${users.length})` },
                        { id: 'domains', label: `Domains (${stats.portalsConfigured})` },
                        { id: 'portals', label: `Portals (${stats.activePortals + stats.pendingPortals})` },
                        { id: 'errors', label: `Errors (${stats.errorPortals})` },
                      ] as { id: UserFilter; label: string }[]
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setUserFilter(f.id)}
                        className={twMerge(
                          'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap',
                          userFilter === f.id
                            ? 'bg-white text-zinc-950'
                            : 'text-zinc-400 hover:text-white'
                        )}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* Search */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder={t('usersSearchPlaceholder')}
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="w-full sm:w-[260px] bg-[#0f0f15] border border-white/10 pl-10 pr-4 py-2 rounded-xl text-sm text-white focus:outline-none focus:border-red-500/60 transition-colors placeholder:text-zinc-600"
                    />
                  </div>
                </div>
              </div>

              <div className="flex-1 bg-[#0f0f15] border border-white/10 rounded-2xl overflow-hidden flex flex-col shadow-xl">
                <div className="overflow-x-auto flex-1">
                  <table className="w-full text-left whitespace-nowrap">
                    <thead className="bg-[#0b0b10] text-zinc-400 text-[11px] font-mono uppercase tracking-wider border-b border-white/[0.08] sticky top-0 z-10">
                      <tr>
                        <th className="px-6 py-4">{t('usersColTenant')}</th>
                        <th className="px-6 py-4">{t('usersColContact')}</th>
                        <th className="px-6 py-4">{t('usersColSecurity')}</th>
                        <th className="px-6 py-4 text-right">{t('usersColActions')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="text-center py-20 text-zinc-500">
                            <Users className="w-10 h-10 opacity-20 mx-auto mb-3" />
                            <p className="text-sm">{t('usersNoneFound')}</p>
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u: any) => {
                          const badge = getUserStatusBadge(u);
                          const initials = ((u.firstName?.[0] || '') + (u.lastName?.[0] || u.email?.[0] || 'U')).toUpperCase();
                          return (
                            <tr key={u.id} className="hover:bg-white/[0.025] transition-colors group">
                              <td className="px-6 py-4 align-top">
                                <div className="flex items-start gap-3">
                                  <span className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center font-mono text-xs font-bold text-white shrink-0 mt-0.5">
                                    {initials}
                                  </span>
                                  <div>
                                    <div className="font-semibold text-white text-sm flex items-center gap-2">
                                      <span>{u.companyName || t('usersIndependentClient')}</span>
                                      {badge && (
                                        <span
                                          title={u.tenantRegistrationError || undefined}
                                          className={twMerge(
                                            'font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded-md border',
                                            badge.cls
                                          )}
                                        >
                                          {badge.label}
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] text-zinc-500 font-mono mt-1">
                                      {t('usersVat', { value: u.euVat || t('usersNA') })}
                                    </div>
                                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                                      {u.adminDomain && (
                                        <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md bg-red-500/10 text-red-400 border border-red-500/20">
                                          <Globe className="w-3 h-3" />
                                          {u.adminDomain}
                                        </span>
                                      )}
                                      {u.customerDomain && (
                                        <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                          <Globe className="w-3 h-3" />
                                          {u.customerDomain}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 align-top">
                                <div className="text-zinc-100 text-sm font-medium">
                                  {u.firstName} {u.lastName}
                                </div>
                                <div className="text-xs text-zinc-400 mt-1 flex items-center gap-2">
                                  <span>{u.email}</span>
                                </div>
                                <div className="text-xs text-zinc-300 font-mono mt-1 flex items-center gap-1.5">
                                  <Phone className="w-3 h-3 text-zinc-500" />
                                  {u.phone || t('usersNoPhone')}
                                </div>
                                {(u.address || u.zip || u.country) && (
                                  <div className="text-[11px] text-zinc-500 mt-1.5">
                                    {u.address} {u.zip} {u.country}
                                  </div>
                                )}
                              </td>
                              <td className="px-6 py-4 align-top">
                                {u.hasPortalPassword && (
                                  <div className="text-xs text-zinc-400 mb-1">
                                    <span className="text-zinc-500">{t('usersPortalPass')}</span>{' '}
                                    <span className="font-mono text-white">{t('usersSecretSet')}</span>
                                  </div>
                                )}
                                {u.hasPassword && (
                                  <div className="text-xs text-zinc-400">
                                    <span className="text-zinc-500">{t('usersPass')}</span>{' '}
                                    <span className="font-mono text-white">{t('usersSecretSet')}</span>
                                  </div>
                                )}
                                {!u.hasPassword && !u.hasPortalPassword && (
                                  <span className="text-xs text-zinc-600">-</span>
                                )}
                              </td>
                              <td className="px-6 py-4 text-right align-top">
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEmailTo(u.email);
                                      setEmailModalOpen(true);
                                    }}
                                    title={t('usersSendEmailTitle')}
                                    className="p-2 rounded-lg bg-white/[0.05] hover:bg-white text-zinc-300 hover:text-zinc-950 transition-colors"
                                  >
                                    <Mail className="w-3.5 h-3.5" />
                                  </button>
                                  {u.isPlatformAdmin ? (
                                    <span className="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-white/[0.05] text-zinc-400 text-[10px] font-mono font-bold uppercase border border-white/10">
                                      {t('usersProtected')}
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => deleteUser(u.id)}
                                      className="p-2 rounded-lg bg-white/[0.04] hover:bg-red-600/20 text-zinc-400 hover:text-red-400 border border-transparent hover:border-red-500/30 transition-colors"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TICKETS TAB */}
          {tab === 'tickets' && (
            <div className="max-w-[1400px] mx-auto h-full flex flex-col gap-5">
              <div className="shrink-0">
                <h2 className="font-display text-2xl font-bold text-white mb-1">{t('ticketsTitle')}</h2>
                <p className="text-sm text-zinc-400">{t('ticketsSubtitle')}</p>
              </div>

              <div className="flex-1 flex flex-col md:flex-row gap-5 min-h-0">
                <div className="w-full md:w-[340px] flex flex-col bg-[#0f0f15] border border-white/10 rounded-2xl overflow-hidden shrink-0">
                  <div className="p-4 border-b border-white/[0.08] bg-[#0b0b10]">
                    <h3 className="font-mono text-zinc-300 text-xs uppercase tracking-wider font-semibold">
                      {t('ticketsInbox', { count: stats.openTickets })}
                    </h3>
                  </div>
                  <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {tickets.length === 0 && (
                      <div className="text-center py-12 text-zinc-500 flex flex-col items-center">
                        <CheckCircle2 className="w-8 h-8 opacity-25 mb-2" />
                        <span className="text-xs">{t('ticketsAllCaughtUp')}</span>
                      </div>
                    )}
                    {tickets.map((tk: any) => (
                      <button
                        key={tk.id}
                        type="button"
                        onClick={() => setSelectedTicketId(tk.id)}
                        className={twMerge(
                          'w-full text-left p-3.5 rounded-xl transition-all border',
                          selectedTicketId === tk.id
                            ? 'bg-red-600/15 border-red-500/35'
                            : 'bg-transparent border-transparent hover:bg-white/[0.04]'
                        )}
                      >
                        <div className="flex justify-between items-start mb-1.5">
                          <span className="font-mono text-[10px] text-zinc-500">
                            #{tk.id.substring(tk.id.length - 6).toUpperCase()}
                          </span>
                          <span
                            className={twMerge(
                              'text-[9px] font-mono px-2 py-0.5 rounded-md font-bold uppercase',
                              tk.status === 'OPEN'
                                ? 'bg-red-500/20 text-red-400'
                                : 'bg-white/10 text-zinc-400'
                            )}
                          >
                            {tk.status}
                          </span>
                        </div>
                        <h4 className="text-sm font-semibold text-white truncate mb-0.5">{tk.subject}</h4>
                        <p className="text-zinc-500 text-xs truncate">
                          {tk.user?.email || t('ticketsUnknownUser')}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex-1 bg-[#0f0f15] border border-white/10 rounded-2xl flex flex-col shadow-xl min-w-0 overflow-hidden">
                  {selectedTicket ? (
                    <>
                      <div className="p-5 border-b border-white/[0.08] bg-[#0b0b10] flex justify-between items-center shrink-0">
                        <div>
                          <h3 className="text-base font-bold text-white mb-0.5">{selectedTicket.subject}</h3>
                          <div className="flex items-center gap-2 text-[11px] text-zinc-400 font-mono">
                            <span>{selectedTicket.user?.email}</span>
                            <span>•</span>
                            <span className={selectedTicket.status === 'OPEN' ? 'text-red-400' : ''}>
                              {selectedTicket.status}
                            </span>
                          </div>
                        </div>
                        {selectedTicket.status === 'OPEN' && (
                          <button
                            type="button"
                            onClick={() => closeTicket(selectedTicket.id)}
                            className="flex items-center gap-2 px-3.5 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 rounded-xl text-xs font-semibold transition-colors border border-emerald-500/25"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> {t('ticketsResolve')}
                          </button>
                        )}
                      </div>

                      <div className="flex-1 overflow-y-auto p-6 space-y-5">
                        <div className="flex gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0 text-xs font-mono font-bold text-white">
                            {selectedTicket.user?.email?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <div className="bg-white/[0.05] border border-white/10 rounded-2xl rounded-tl-sm p-4 text-zinc-200 text-sm leading-relaxed max-w-2xl">
                            <span className="block font-mono text-[10px] text-zinc-500 uppercase tracking-wider mb-2 border-b border-white/10 pb-1.5">
                              {t('ticketsOriginalRequest')}
                            </span>
                            {selectedTicket.message}
                          </div>
                        </div>

                        {selectedTicket.replies?.map((r: any) => (
                          <div key={r.id} className={`flex gap-3 ${r.isAdmin ? 'flex-row-reverse' : ''}`}>
                            <div
                              className={twMerge(
                                'w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-mono font-bold text-white',
                                r.isAdmin ? 'bg-red-600' : 'bg-white/10'
                              )}
                            >
                              {r.isAdmin ? 'A' : selectedTicket.user?.email?.charAt(0).toUpperCase()}
                            </div>
                            <div
                              className={twMerge(
                                'rounded-2xl p-4 text-sm leading-relaxed max-w-[80%]',
                                r.isAdmin
                                  ? 'bg-red-600/15 border border-red-500/30 text-white rounded-tr-sm'
                                  : 'bg-white/[0.05] border border-white/10 text-zinc-200 rounded-tl-sm'
                              )}
                            >
                              {r.message}
                            </div>
                          </div>
                        ))}
                      </div>

                      {selectedTicket.status === 'OPEN' ? (
                        <div className="p-4 border-t border-white/[0.08] bg-[#0b0b10] shrink-0">
                          <div className="flex gap-2 bg-black/50 p-1.5 rounded-xl border border-white/10 focus-within:border-red-500/50 transition-colors">
                            <input
                              type="text"
                              value={replyMsg[selectedTicket.id] || ''}
                              onChange={(e) => handleReplyChange(selectedTicket.id, e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && sendTicketReply(selectedTicket.id)}
                              placeholder={t('ticketsReplyPlaceholder')}
                              className="flex-1 bg-transparent px-3 py-2 text-white text-sm focus:outline-none placeholder:text-zinc-600"
                            />
                            <button
                              type="button"
                              onClick={() => sendTicketReply(selectedTicket.id)}
                              className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors"
                            >
                              <Send className="w-3.5 h-3.5" />
                              {t('ticketsSend')}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 border-t border-white/[0.08] bg-[#0b0b10] text-center shrink-0">
                          <p className="text-zinc-500 text-xs inline-flex items-center gap-1.5">
                            <XCircle className="w-3.5 h-3.5" /> {t('ticketsResolved')}
                          </p>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-zinc-500">
                      <TicketIcon className="w-10 h-10 opacity-20 mb-3" />
                      <p className="text-sm">{t('ticketsSelectPrompt')}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* LIVE CHATS TAB */}
          {tab === 'chats' && (
            <div className="max-w-[1400px] mx-auto h-full flex flex-col gap-5">
              <div className="shrink-0">
                <h2 className="font-display text-2xl font-bold text-white mb-1">{t('chatsTitle')}</h2>
                <p className="text-sm text-zinc-400">{t('chatsSubtitle')}</p>
              </div>

              <div className="flex-1 flex flex-col md:flex-row gap-5 min-h-0">
                <div className="w-full md:w-[340px] flex flex-col bg-[#0f0f15] border border-white/10 rounded-2xl overflow-hidden shrink-0">
                  <div className="p-4 border-b border-white/[0.08] bg-[#0b0b10] flex justify-between items-center">
                    <h3 className="font-mono text-zinc-300 text-xs uppercase tracking-wider font-semibold">
                      {t('chatsActiveSessions')}
                    </h3>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                  <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {chats.length === 0 && (
                      <div className="text-center py-12 text-zinc-500 text-xs">{t('chatsNoneActive')}</div>
                    )}
                    {chats.map((c: any) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedChatId(c.id)}
                        className={twMerge(
                          'w-full text-left p-3.5 rounded-xl transition-all border',
                          selectedChatId === c.id
                            ? 'bg-red-600/15 border-red-500/35'
                            : 'bg-transparent border-transparent hover:bg-white/[0.04]'
                        )}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="text-white text-sm font-semibold truncate">{c.name}</h4>
                          <span
                            className={`w-2 h-2 rounded-full ${
                              c.status === 'ACTIVE' ? 'bg-emerald-400' : 'bg-zinc-600'
                            }`}
                          />
                        </div>
                        <p className="text-zinc-500 text-xs truncate">{c.email}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex-1 bg-[#0f0f15] border border-white/10 rounded-2xl flex flex-col shadow-xl min-w-0 overflow-hidden">
                  {selectedChat ? (
                    <>
                      <div className="p-5 border-b border-white/[0.08] bg-[#0b0b10] flex items-center gap-3 shrink-0">
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/10 font-mono font-bold text-white text-sm">
                          {selectedChat.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white">{selectedChat.name}</h3>
                          <p className="text-[11px] text-zinc-400 font-mono">{selectedChat.email}</p>
                        </div>
                      </div>

                      <div className="flex-1 overflow-y-auto p-6 space-y-3.5">
                        {selectedChat.messages.map((m: any) => (
                          <div key={m.id} className={`flex ${m.isAdmin ? 'justify-end' : 'justify-start'}`}>
                            <div
                              className={twMerge(
                                'px-4 py-2.5 rounded-2xl max-w-[75%] text-sm',
                                m.isAdmin
                                  ? 'bg-red-600 text-white rounded-br-sm'
                                  : 'bg-white/[0.07] text-zinc-100 rounded-bl-sm border border-white/10'
                              )}
                            >
                              {m.message}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="p-4 border-t border-white/[0.08] bg-[#0b0b10] shrink-0">
                        <div className="flex gap-2 bg-black/50 p-1.5 rounded-xl border border-white/10 focus-within:border-red-500/50 transition-colors">
                          <input
                            type="text"
                            value={replyMsg[selectedChat.id] || ''}
                            onChange={(e) => handleReplyChange(selectedChat.id, e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && sendChatReply(selectedChat.id)}
                            placeholder={t('chatsMessagePlaceholder')}
                            className="flex-1 bg-transparent px-3 py-2 text-white text-sm focus:outline-none placeholder:text-zinc-600"
                          />
                          <button
                            type="button"
                            onClick={() => sendChatReply(selectedChat.id)}
                            className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors"
                          >
                            <Send className="w-3.5 h-3.5" />
                            {t('ticketsSend')}
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-zinc-500">
                      <MessageSquare className="w-10 h-10 opacity-20 mb-3" />
                      <p className="text-sm">{t('chatsSelectPrompt')}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS TAB */}
          {tab === 'settings' && (
            <div className="max-w-3xl mx-auto pb-20 space-y-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-red-500 font-semibold mb-1">
                  MAIL TRANSPORT
                </p>
                <h2 className="font-display text-2xl font-bold text-white">{t('settingsTitle')}</h2>
              </div>

              <form
                onSubmit={updateSmtp}
                className="bg-[#0f0f15] border border-white/10 rounded-2xl overflow-hidden shadow-xl"
              >
                <div className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="p-2 rounded-xl bg-red-600/15 text-red-500">
                      <Mail className="w-4 h-4" />
                    </span>
                    <h3 className="text-base font-bold text-white">{t('settingsSmtpTitle')}</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="md:col-span-2">
                      <label className="block font-mono text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
                        {t('settingsHostProvider')}
                      </label>
                      <input
                        type="text"
                        value={smtpForm.smtpHost}
                        onChange={(e) => setSmtpForm({ ...smtpForm, smtpHost: e.target.value })}
                        placeholder="mail.tunerportal.com"
                        className="w-full bg-black/50 border border-white/10 p-3 rounded-xl text-sm text-white focus:border-red-500/60 outline-none transition-all placeholder:text-zinc-700"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
                        {t('settingsAuthKey')}
                      </label>
                      <input
                        type="email"
                        value={smtpForm.smtpUser}
                        onChange={(e) => setSmtpForm({ ...smtpForm, smtpUser: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 p-3 rounded-xl text-sm text-white focus:border-red-500/60 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
                        {t('settingsSecret')}
                      </label>
                      <input
                        type="password"
                        value={smtpForm.smtpPass}
                        onChange={(e) => setSmtpForm({ ...smtpForm, smtpPass: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 p-3 rounded-xl text-sm text-white focus:border-red-500/60 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
                        {t('settingsPort')}
                      </label>
                      <input
                        type="number"
                        value={smtpForm.smtpPort}
                        onChange={(e) =>
                          setSmtpForm({ ...smtpForm, smtpPort: parseInt(e.target.value, 10) || 587 })
                        }
                        className="w-full bg-black/50 border border-white/10 p-3 rounded-xl text-sm text-white focus:border-red-500/60 outline-none transition-all font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
                        {t('settingsEncryption')}
                      </label>
                      <button
                        type="button"
                        onClick={() => setSmtpForm({ ...smtpForm, smtpSecure: !smtpForm.smtpSecure })}
                        className={`w-full flex items-center justify-between border p-3 rounded-xl text-white transition-all h-[46px] ${
                          smtpForm.smtpSecure
                            ? 'bg-red-600/10 border-red-500/35'
                            : 'bg-black/50 border-white/10'
                        }`}
                      >
                        <span className="text-xs font-semibold">
                          {smtpForm.smtpSecure ? t('settingsSslTls') : t('settingsStartTls')}
                        </span>
                        <span
                          className={`w-10 h-5 rounded-full relative shrink-0 transition-colors ${
                            smtpForm.smtpSecure ? 'bg-red-600' : 'bg-white/15'
                          }`}
                        >
                          <span
                            className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${
                              smtpForm.smtpSecure ? 'left-6' : 'left-1'
                            }`}
                          />
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-[#0b0b10] border-t border-white/[0.08] p-4 px-6 md:px-8 flex items-center justify-between">
                  <p className={`text-xs font-medium ${msg.includes('✓') ? 'text-emerald-400' : 'text-red-400'}`}>
                    {msg}
                  </p>
                  <button
                    type="submit"
                    disabled={savingSmtp}
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    {savingSmtp && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    {t('settingsSavePolicy')}
                  </button>
                </div>
              </form>

              <div className="bg-[#0f0f15] border border-white/10 rounded-2xl p-6 md:p-8 shadow-xl">
                <h3 className="text-sm font-bold text-white mb-1">{t('settingsDiagnosticTitle')}</h3>
                <p className="text-xs text-zinc-400 mb-5">{t('settingsDiagnosticDesc')}</p>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    placeholder="test@domain.com"
                    className="flex-1 bg-black/50 border border-white/10 p-3 rounded-xl text-sm text-white focus:border-white/30 outline-none transition-all placeholder:text-zinc-700"
                  />
                  <button
                    type="button"
                    onClick={sendTestEmail}
                    disabled={testing || !testEmail.trim()}
                    className="flex items-center justify-center gap-2 bg-white text-zinc-950 hover:bg-zinc-200 px-5 py-3 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                    {t('settingsRunTest')}
                  </button>
                </div>

                {testMsg && (
                  <div
                    className={`mt-4 p-3.5 rounded-xl border text-xs font-medium ${
                      testMsg.startsWith('✓')
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                        : 'bg-red-500/10 border-red-500/25 text-red-400'
                    }`}
                  >
                    {testMsg}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Email Customer Modal */}
      {emailModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-[#0f0f15] border border-white/15 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden">
            <div className="p-4 px-5 border-b border-white/10 flex justify-between items-center bg-[#0b0b10]">
              <h3 className="text-white font-bold flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-red-500" />
                {t('emailModalTitle')}
              </h3>
              <button
                type="button"
                onClick={() => setEmailModalOpen(false)}
                className="text-zinc-500 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block font-mono text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
                  {t('emailModalTo')}
                </label>
                <input
                  type="text"
                  value={emailTo}
                  disabled
                  className="w-full bg-black/50 border border-white/10 p-2.5 rounded-xl text-sm text-zinc-400 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
                  {t('emailModalSubject')}
                </label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder={t('emailModalSubjectPlaceholder')}
                  className="w-full bg-black/50 border border-white/10 p-2.5 rounded-xl text-sm text-white focus:border-red-500/60 outline-none transition-all placeholder:text-zinc-600"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
                  {t('emailModalMessage')}
                </label>
                <textarea
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  rows={6}
                  placeholder={t('emailModalMessagePlaceholder')}
                  className="w-full bg-black/50 border border-white/10 p-3 rounded-xl text-sm text-white focus:border-red-500/60 outline-none transition-all placeholder:text-zinc-600 resize-none"
                />
              </div>
            </div>
            <div className="p-4 px-5 border-t border-white/10 bg-[#0b0b10] flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEmailModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
              >
                {t('emailModalCancel')}
              </button>
              <button
                type="button"
                onClick={sendEmailToCustomer}
                disabled={sendingEmail || !emailSubject.trim() || !emailBody.trim()}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-5 py-2 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
              >
                {sendingEmail ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                {t('emailModalSend')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
