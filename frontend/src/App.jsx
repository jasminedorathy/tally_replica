import React, { useState, useEffect, useCallback } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { reportsAPI, voucherAPI } from './services/api';
import {
  LayoutDashboard,
  BookOpen,
  Receipt,
  BarChart3,
  Settings,
  PlusCircle,
  TrendingUp,
  Package,
  Wallet,
  Search,
  Download,
  Sparkles,
  Shield,
  Bell,
  X,
  Zap,
  Clock,
  LogOut,
  Users,
  FileText,
  ShoppingBag,
  CreditCard,
  Truck,
  MinusCircle,
  ChevronRight,
} from 'lucide-react';

import { SidebarItem } from './components/Shared';
import { CommandPalette, CalculatorModule } from './components/System';
import AuthPage from './modules/auth/AuthPage';
import DashboardView from './modules/dashboard/DashboardView';
import VoucherEntryView from './modules/accounting/VoucherEntryView';
import ChartOfAccountsView from './modules/accounting/ChartOfAccountsView';
import AIScannerView from './modules/accounting/AIScannerView';
import GSTInvoiceView from './modules/tax/GSTInvoiceView';
import CompanyInfoView from './modules/company/CompanyInfoView';
import TrialBalanceView from './modules/reports/TrialBalanceView';
import ProfitLossView from './modules/reports/ProfitLossView';
import BalanceSheetView from './modules/reports/BalanceSheetView';
import DaybookView from './modules/reports/DaybookView';
import CreateLedgerModal from './modules/accounting/CreateLedgerModal';
import InventoryView from './modules/inventory/InventoryView';
import BankReconciliationView from './modules/reconciliation/BankReconciliationView';
import CustomersView from './modules/sales/CustomersView';
import SalesOrdersView from './modules/sales/SalesOrdersView';
import PaymentsReceivedView from './modules/sales/PaymentsReceivedView';
import DeliveryChallansView from './modules/sales/DeliveryChallansView';
import CreditNotesView from './modules/sales/CreditNotesView';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [showNotification, setShowNotification] = useState(true);
  const [showCalculator, setShowCalculator] = useState(false);
  const [showCreateLedger, setShowCreateLedger] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [recentVouchers, setRecentVouchers] = useState([]);
  const companyId = localStorage.getItem('companyId');

  const [onboardingTasks] = useState([
    { id: 1, text: 'Complete Company Profile', done: true },
    { id: 2, text: 'Link Bank Account', done: false },
    { id: 3, text: 'Create First Ledger', done: false },
    { id: 4, text: 'Set GST Defaults', done: false },
  ]);

  const fetchDashboard = useCallback(async () => {
    if (!companyId) return;
    try {
      const [statsRes, vouchersRes] = await Promise.all([
        reportsAPI.dashboard(companyId),
        voucherAPI.getByCompany(companyId),
      ]);
      setDashboardStats(statsRes.data);
      setRecentVouchers(Array.isArray(vouchersRes.data) ? vouchersRes.data.slice(0, 5) : []);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    }
  }, [companyId]);

  useEffect(() => {
    if (isAuthenticated && activeTab === 'Dashboard') fetchDashboard();
  }, [isAuthenticated, activeTab, fetchDashboard]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'k') { e.preventDefault(); setShowCommandPalette((p) => !p); }
      if (e.ctrlKey && e.key.toLowerCase() === 'n') { e.preventDefault(); setShowCalculator((p) => !p); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!isAuthenticated) return <AuthPage onLogin={() => setIsAuthenticated(true)} />;

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Global Overlays */}
      <CommandPalette isOpen={showCommandPalette} onClose={() => setShowCommandPalette(false)} setActiveTab={setActiveTab} />
      <CalculatorModule isOpen={showCalculator} />
      <CreateLedgerModal isOpen={showCreateLedger} onClose={() => setShowCreateLedger(false)} />

      {showNotification && (
        <div className="fixed bottom-8 right-8 bg-ink-900 text-white p-5 pr-12 rounded-3xl shadow-float z-[100] animate-slide-right">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-primary-600 rounded-2xl flex items-center justify-center shadow-glow animate-pulse">
              <Sparkles size={20} />
            </div>
            <div>
              <p className="font-bold text-sm">Smart Insight</p>
              <p className="text-xs text-ink-400">Your GSTR-1 filing is due soon.</p>
            </div>
          </div>
          <button onClick={() => setShowNotification(false)} className="absolute top-4 right-4 text-ink-500 hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-[260px] bg-white border-r border-gray-200 py-6 flex flex-col fixed h-full z-50">
        <div className="flex items-center gap-3 mb-8 px-6">
          <div className="w-8 h-8 rounded shrink-0 flex items-center justify-center border border-gray-200 relative overflow-hidden">
            <div className="absolute top-0 w-full h-1/2 bg-[#1e3a8a]" />
            <div className="absolute bottom-0 w-full h-1/2 bg-red-600" />
            <div className="absolute bg-white rounded-full w-4 h-4" />
          </div>
          <div className="leading-tight">
             <h1 className="text-sm font-black text-[#1e3a8a] tracking-tight">TALLY REPLICA</h1>
             <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">PLANT ENG.</p>
          </div>
        </div>

        <div className="px-6 mb-4">
            <button onClick={() => setShowCommandPalette(true)} className="w-full flex items-center gap-3 px-4 py-2 rounded border border-gray-200 bg-surface-50 text-ink-400 text-xs font-bold transition-all">
            <Search size={14} /> <span>Search…</span> <kbd className="ml-auto text-[9px] bg-white px-1.5 py-0.5 rounded shadow-sm">⌘K</kbd>
            </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto w-full pb-4 scrollbar-thin">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-6 mb-2 mt-4">General</p>
          <div className="px-2">
             <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'Dashboard'} onClick={() => setActiveTab('Dashboard')} />
             <SidebarItem icon={Sparkles} label="Smart AI Scanner" active={activeTab === 'AI Scanner'} onClick={() => setActiveTab('AI Scanner')} />
             <SidebarItem icon={PlusCircle} label="Manual Journal" active={activeTab === 'Vouchers'} onClick={() => setActiveTab('Vouchers')} />
             <SidebarItem icon={BookOpen} label="Chart of Accounts" active={activeTab === 'Chart of Accounts'} onClick={() => setActiveTab('Chart of Accounts')} />
          </div>

          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-6 mb-2 pt-4">Sales Cycle</p>
          <div className="px-2">
             <SidebarItem icon={Users} label="Customers" active={activeTab === 'Customers'} onClick={() => setActiveTab('Customers')} />
             <SidebarItem icon={FileText} label="Quotes" active={activeTab === 'Quotes'} onClick={() => setActiveTab('Quotes')} />
             <SidebarItem icon={ShoppingBag} label="Sales Orders" active={activeTab === 'Sales Orders'} onClick={() => setActiveTab('Sales Orders')} />
             <SidebarItem icon={Receipt} label="Invoices" active={activeTab === 'GST Invoices'} onClick={() => setActiveTab('GST Invoices')} />
             <SidebarItem icon={Package} label="Recurring Invoices" active={activeTab === 'Recurring'} onClick={() => setActiveTab('Recurring')} />
             <SidebarItem icon={Truck} label="Delivery Challans" active={activeTab === 'Challans'} onClick={() => setActiveTab('Challans')} />
             <SidebarItem icon={Wallet} label="Payments Received" active={activeTab === 'Payments Received'} onClick={() => setActiveTab('Payments Received')} />
             <SidebarItem icon={MinusCircle} label="Credit Notes" active={activeTab === 'Credit Notes'} onClick={() => setActiveTab('Credit Notes')} />
          </div>

          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-6 mb-2 pt-4">Inventory</p>
          <div className="px-2">
             <SidebarItem icon={Package} label="Inventory Stock" active={activeTab === 'Inventory'} onClick={() => setActiveTab('Inventory')} />
          </div>

          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-6 mb-2 pt-4">Banking</p>
          <div className="px-2">
             <SidebarItem icon={Wallet} label="Bank Reconciliation" active={activeTab === 'Reconciliation'} onClick={() => setActiveTab('Reconciliation')} />
          </div>

          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-6 mb-2 pt-4">Reports</p>
          <div className="px-2">
             <SidebarItem icon={BarChart3} label="Trial Balance" active={activeTab === 'Trial Balance'} onClick={() => setActiveTab('Trial Balance')} />
             <SidebarItem icon={TrendingUp} label="Profit & Loss" active={activeTab === 'Profit & Loss'} onClick={() => setActiveTab('Profit & Loss')} />
             <SidebarItem icon={Shield} label="Balance Sheet" active={activeTab === 'Balance Sheet'} onClick={() => setActiveTab('Balance Sheet')} />
             <SidebarItem icon={BookOpen} label="Daybook" active={activeTab === 'Daybook'} onClick={() => setActiveTab('Daybook')} />
          </div>

          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-6 mb-2 pt-4">Configuration</p>
          <div className="px-2">
             <SidebarItem icon={Settings} label="Company Master" active={activeTab === 'Company Info'} onClick={() => setActiveTab('Company Info')} />
          </div>
        </nav>

        <div className="pt-4 px-6 mt-auto">
          <div className="flex justify-between items-center group cursor-pointer hover:bg-gray-50 p-2 rounded-xl transition-all">
             <div className="flex gap-3 items-center">
                 <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center font-bold text-xs text-[#1e3a8a]">J</div>
                 <div className="leading-tight">
                    <p className="text-xs font-bold text-ink-900">Jasmine dorathy</p>
                    <p className="text-[9px] font-black text-ink-400 uppercase">ADMIN</p>
                 </div>
             </div>
             <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('companyId'); window.location.reload(); }} className="text-gray-400 hover:text-red-500 transition-colors">
               <LogOut size={14} />
             </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-[260px] p-8 min-h-screen bg-[#F8FAFC]">
        <header className="flex justify-between items-center mb-8 border-b border-gray-200 pb-4">
          <div className="flex items-center text-sm">
             <span className="text-gray-500 font-semibold">Dashboard &nbsp;/&nbsp;</span>
             <span className="text-ink-900 font-bold ml-1">{activeTab}</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right leading-tight">
               <p className="text-[11px] font-bold text-ink-900 border-b border-gray-200 pb-0.5 mb-0.5">{new Date().toLocaleTimeString('en-US')}</p>
               <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">{new Date().toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'})}</p>
            </div>
            
            <div className="relative cursor-pointer text-gray-400 hover:text-primary-600 transition-colors">
               <Bell size={18} />
               <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-white"></div>
            </div>

            <div className="flex gap-3 items-center ml-2 border-l border-gray-200 pl-6 cursor-pointer">
                 <div className="leading-tight text-right">
                    <p className="text-xs font-bold text-ink-900">Jasmine dorathy</p>
                    <p className="text-[9px] font-black text-ink-400 uppercase">ADMIN</p>
                 </div>
                 <div className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center font-bold text-sm text-[#1e3a8a]">JD</div>
                 <ChevronRight size={14} className="text-gray-400 rotate-90" />
            </div>
          </div>
        </header>

        {/* Content Router */}
        {activeTab === 'Dashboard' && <DashboardView stats={dashboardStats} vouchers={recentVouchers} setActiveTab={setActiveTab} onboardingTasks={onboardingTasks} />}
        {activeTab === 'Vouchers' && <VoucherEntryView onSaveSuccess={fetchDashboard} />}
        {activeTab === 'Chart of Accounts' && <ChartOfAccountsView onCreateLedger={() => setShowCreateLedger(true)} />}
        {activeTab === 'AI Scanner' && <AIScannerView />}
        {activeTab === 'GST Invoices' && <GSTInvoiceView />}
        {activeTab === 'Company Info' && <CompanyInfoView setActiveTab={setActiveTab} />}
        {activeTab === 'Trial Balance' && <TrialBalanceView />}
        {activeTab === 'Profit & Loss' && <ProfitLossView />}
        {activeTab === 'Balance Sheet' && <BalanceSheetView />}
        {activeTab === 'Daybook' && <DaybookView />}
        {activeTab === 'Inventory' && <InventoryView />}
        {activeTab === 'Reconciliation' && <BankReconciliationView />}
        {activeTab === 'Customers' && <CustomersView onCreateLedger={() => setShowCreateLedger(true)} />}
        {activeTab === 'Sales Orders' && <SalesOrdersView />}
        {activeTab === 'Payments Received' && <PaymentsReceivedView />}
        {activeTab === 'Quotes' && <SalesOrdersView />}
        {activeTab === 'Challans' && <DeliveryChallansView />}
        {activeTab === 'Credit Notes' && <CreditNotesView />}
        {activeTab === 'Recurring' && <GSTInvoiceView />}
      </main>
    </div>
  );
}

export default App;
