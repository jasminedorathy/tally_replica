import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';

// ── Components ───────────────────────────────────────────────────
import AuthPage from './modules/auth/AuthPage';
import DashboardView from './modules/dashboard/DashboardView';
import ChartOfAccountsView from './modules/accounting/ChartOfAccountsView';
import VoucherListView from './modules/accounting/VoucherListView';
import VoucherEntryView from './modules/accounting/VoucherEntryView';
import GSTInvoiceView from './modules/tax/GSTInvoiceView';
import CompanyInfoView from './modules/company/CompanyInfoView';
import TrialBalanceView from './modules/reports/TrialBalanceView';
import ProfitLossView from './modules/reports/ProfitLossView';
import BalanceSheetView from './modules/reports/BalanceSheetView';
import DaybookView from './modules/reports/DaybookView';
import InventoryView from './modules/inventory/InventoryView';
import BankReconciliationView from './modules/reconciliation/BankReconciliationView';
import CustomersView from './modules/sales/CustomersView';
import SalesOrdersView from './modules/sales/SalesOrdersView';
import PaymentsReceivedView from './modules/sales/PaymentsReceivedView';

// ── APIs ─────────────────────────────────────────────────────────
import { reportsAPI, voucherAPI } from './services/api';

// ── Icons ─────────────────────────────────────────────────────────
import {
  LayoutDashboard, FileText, BookOpen, BarChart2,
  Package, ArrowLeftRight, Settings, Users, ShoppingBag,
  Receipt, Wallet, TrendingUp, Shield, LogOut,
  Bell, ChevronRight, ChevronsLeft, ChevronsRight,
  Building2, Activity
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════════════
// NAV STRUCTURE
// ═══════════════════════════════════════════════════════════════════
const NAV = [
  {
    group: 'Overview',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard',        path: '/dashboard' },
    ]
  },
  {
    group: 'Accounting',
    items: [
      { icon: FileText,        label: 'Journal Entries',  path: '/vouchers' },
      { icon: BookOpen,        label: 'Chart of Accounts',path: '/ledgers' },
    ]
  },
  {
    group: 'Sales',
    items: [
      { icon: Users,           label: 'Customers',        path: '/customers' },
      { icon: ShoppingBag,     label: 'Sales Orders',     path: '/sales-orders' },
      { icon: Receipt,         label: 'GST Invoices',     path: '/tax-invoices' },
      { icon: Wallet,          label: 'Payments',         path: '/payments' },
    ]
  },
  {
    group: 'Operations',
    items: [
      { icon: Package,         label: 'Inventory',        path: '/inventory' },
      { icon: ArrowLeftRight,  label: 'Reconciliation',   path: '/reconciliation' },
    ]
  },
  {
    group: 'Reports',
    items: [
      { icon: BarChart2,       label: 'Trial Balance',    path: '/reports/trial-balance' },
      { icon: TrendingUp,      label: 'Profit & Loss',    path: '/reports/pl' },
      { icon: Shield,          label: 'Balance Sheet',    path: '/reports/bs' },
      { icon: Activity,        label: 'Day Book',         path: '/reports/daybook' },
    ]
  },
  {
    group: 'Setup',
    items: [
      { icon: Settings,        label: 'Company',          path: '/settings/company' },
    ]
  },
];

// ═══════════════════════════════════════════════════════════════════
// SIDEBAR ITEM
// ═══════════════════════════════════════════════════════════════════
const NavItem = ({ icon: Icon, label, active, onClick, collapsed }) => (
  <button
    onClick={onClick}
    data-label={label}
    className={`flex items-center gap-3 w-full transition-all duration-300 group relative
      ${active ? 'bg-slate-900 text-white shadow-xl shadow-slate-900/10' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'}
      ${collapsed 
        ? 'justify-center h-12 w-12 mx-auto rounded-2xl p-0 nav-tooltip' 
        : 'px-4 py-3 rounded-2xl'}`}
  >
    <Icon size={20} strokeWidth={active ? 2.5 : 2} className={`transition-transform duration-300 ${active ? 'scale-110' : 'group-hover:scale-110'}`} />
    {!collapsed && <span className="text-[13px] font-black tracking-tight">{label}</span>}
    {active && !collapsed && <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>}
  </button>
);

// ═══════════════════════════════════════════════════════════════════
// APP SHELL
// ═══════════════════════════════════════════════════════════════════
const AppShell = ({ children, onLogout }) => {
  const navigate   = useNavigate();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const user = useMemo(() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } }, []);

  const sidebarW = collapsed ? 68 : 230;

  // Breadcrumb
  const crumb = useMemo(() => {
    const parts = pathname.split('/').filter(Boolean);
    return parts.map(p => p.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())).join(' › ') || 'Dashboard';
  }, [pathname]);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#f8fafc' }}>

      {/* ─── SIDEBAR ─────────────────────────────────────────── */}
      <aside style={{
        width: sidebarW,
        minWidth: sidebarW,
        background: '#fff',
        borderRight: '1px solid #e5e7eb',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width .2s ease-in-out',
        position: 'relative',
        zIndex: 50,
      }}>

        <div className={`flex items-center h-20 border-b border-slate-50 overflow-hidden transition-all duration-300 ${collapsed ? 'justify-center' : 'px-8 gap-3'}`}>
          <div className="w-10 h-10 rounded-2xl bg-slate-900 flex items-center justify-center shrink-0 shadow-lg shadow-slate-900/10 border-2 border-slate-50">
            <Building2 size={22} color="#fff" strokeWidth={2.5} />
          </div>
          {!collapsed && (
            <div className="leading-tight animate-fade-in">
              <div className="text-[14px] font-black text-slate-900 tracking-tighter">TALLY REPLICA</div>
              <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mt-0.5 whitespace-nowrap">Commercial Hub</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className={`flex-1 overflow-y-auto py-6 space-y-6 ${collapsed ? 'px-1' : 'px-4'}`}>
          {NAV.map(section => (
            <div key={section.group} className="space-y-1">
              {!collapsed && (
                <div className="px-3 mb-2 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
                  {section.group}
                </div>
              )}
              {collapsed && <div className="mx-4 h-px bg-slate-50 mb-3 mt-1"></div>}
              <div className="space-y-1">
                {section.items.map(item => {
                  const active = pathname === item.path || (item.path !== '/dashboard' && pathname.startsWith(item.path));
                  return (
                    <NavItem
                      key={item.path}
                      icon={item.icon}
                      label={item.label}
                      active={active}
                      onClick={() => navigate(item.path)}
                      collapsed={collapsed}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Collapse toggle */}
        <div className="p-3 border-t border-gray-100">
          <button
            onClick={() => setCollapsed(c => !c)}
            className="w-full flex items-center justify-center gap-2 p-2 rounded-md border border-gray-100 bg-gray-50 text-gray-400 hover:text-gray-900 transition-all text-xs font-bold"
          >
            {collapsed ? <ChevronsRight size={15} /> : <><ChevronsLeft size={15} /><span>Collapse Sidebar</span></>}
          </button>
        </div>

        {/* User card */}
        <div className="p-4 border-t border-slate-50">
          <button
            onClick={onLogout}
            className={`flex items-center gap-3 w-full p-2.5 rounded-2xl border border-slate-50 hover:border-red-100 hover:bg-red-50 transition-all group ${collapsed ? 'justify-center' : ''}`}
          >
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white text-[11px] font-black shrink-0 shadow-lg shadow-slate-900/10">
               {user.email?.substring(0, 1).toUpperCase() || 'A'}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0 text-left">
                <div className="text-[13px] font-black text-slate-900 truncate tracking-tight">{user.email || 'Administrator'}</div>
                <div className="text-[9px] font-black text-red-500 uppercase tracking-[0.2em] group-hover:text-red-700">Sign Out Console</div>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* ─── MAIN CONTENT ────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Top Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-10 relative z-40 shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-full border border-slate-100">
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Workspace</span>
               <ChevronRight size={12} className="text-slate-300" />
               <span className="text-[11px] font-black text-slate-900 uppercase tracking-widest">{crumb}</span>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-6">
            <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest border-r border-gray-100 pr-6 mr-1">
               {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </div>
            <div className="flex items-center gap-2">
               <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-100">
                  <Bell size={16} />
               </div>
               <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white text-[10px] font-bold cursor-pointer">
                  {user.email?.substring(0, 1).toUpperCase() || 'A'}
               </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          <div className="animate-fade-up" style={{ animationDuration: '.35s' }}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════
// AUTHENTICATED APP
// ═══════════════════════════════════════════════════════════════════
function AuthenticatedApp() {
  const navigate   = useNavigate();
  const [stats,    setStats]    = useState(null);
  const [vouchers, setVouchers] = useState([]);
  const companyId = useMemo(() => localStorage.getItem('companyId'), []);

  const handleLogout = useCallback(() => {
    ['token', 'companyId', 'user'].forEach(k => localStorage.removeItem(k));
    window.location.reload();
  }, []);

  useEffect(() => {
    if (!companyId) return;
    Promise.allSettled([
      reportsAPI.dashboard(companyId),
      voucherAPI.getByCompany(companyId),
    ]).then(([s, v]) => {
      if (s.status === 'fulfilled') setStats(s.value.data);
      if (v.status === 'fulfilled') setVouchers(Array.isArray(v.value.data) ? v.value.data.slice(0, 5) : []);
    });
  }, [companyId]);

  const shell = (Component, props = {}) => (
    <AppShell onLogout={handleLogout}>
      <Component {...props} />
    </AppShell>
  );

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route path="/dashboard" element={
        <AppShell onLogout={handleLogout}>
          <DashboardView stats={stats} vouchers={vouchers} setActiveTab={() => {}} />
        </AppShell>
      } />

      {/* Accounting */}
      <Route path="/vouchers" element={
        <AppShell onLogout={handleLogout}>
          <VoucherListView 
            onCreateNew={() => navigate('/vouchers/new')} 
            onEdit={(v) => navigate(`/vouchers/edit/${v.id}`)}
            onDelete={async (id) => {
              try {
                await voucherAPI.delete(id);
                window.location.reload();
              } catch (err) { alert('Cluster Purge Failed: Identity Access Denied'); }
            }}
          />
        </AppShell>
      } />
      <Route path="/vouchers/new" element={
        <VoucherEntryView
          onSaveSuccess={() => navigate('/vouchers')}
          onCancel={() => navigate('/vouchers')}
        />
      } />
      <Route path="/vouchers/edit/:id" element={
        <VoucherEntryView
          onSaveSuccess={() => navigate('/vouchers')}
          onCancel={() => navigate('/vouchers')}
        />
      } />
      <Route path="/ledgers"            element={shell(ChartOfAccountsView)} />

      {/* Sales */}
      <Route path="/customers"          element={shell(CustomersView)} />
      <Route path="/sales-orders"       element={shell(SalesOrdersView)} />
      <Route path="/tax-invoices"       element={shell(GSTInvoiceView)} />
      <Route path="/payments"           element={shell(PaymentsReceivedView)} />

      {/* Operations */}
      <Route path="/inventory"          element={shell(InventoryView)} />
      <Route path="/reconciliation"     element={shell(BankReconciliationView)} />

      {/* Reports */}
      <Route path="/reports/trial-balance" element={shell(TrialBalanceView)} />
      <Route path="/reports/pl"            element={shell(ProfitLossView)} />
      <Route path="/reports/bs"            element={shell(BalanceSheetView)} />
      <Route path="/reports/daybook"       element={shell(DaybookView)} />

      {/* Settings */}
      <Route path="/settings/company"   element={shell(CompanyInfoView, { setActiveTab: () => {} })} />

      <Route path="/auth-callback" element={<AuthCallback onLogin={() => setAuthed(true)} />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function AuthCallback({ onLogin }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      localStorage.setItem('token', token);
      onLogin();
      navigate('/dashboard');
    } else {
      navigate('/login?error=auth_failed');
    }
  }, [searchParams, onLogin, navigate]);

  return (
    <div className="h-screen w-full flex items-center justify-center bg-white flex-col gap-4">
       <div className="w-12 h-12 border-4 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Synchronizing Cloud Identity...</p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// ROOT
// ═══════════════════════════════════════════════════════════════════
export default function App() {
  const [authed, setAuthed] = useState(!!localStorage.getItem('token'));

  if (!authed) {
    return (
      <AuthPage
        onLogin={() => setAuthed(true)}
        onAuthSuccess={() => setAuthed(true)}
      />
    );
  }
  return <AuthenticatedApp />;
}
