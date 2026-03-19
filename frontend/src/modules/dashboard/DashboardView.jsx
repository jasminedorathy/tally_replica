import React from 'react';
import { Zap, TrendingUp, ArrowUpRight, Package, ChevronRight } from 'lucide-react';
import { StatCard } from '../../components/Shared';

const DashboardView = ({ stats, vouchers, setActiveTab }) => (
  <div className="space-y-8 animate-fade-up">
    {/* Financial Snapshot */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
       <StatCard title="Total Receivables" amount={stats?.receivables?.toLocaleString('en-IN') || '0'} trend="90% Current" trendType="up" />
       <StatCard title="Total Payables" amount={stats?.payables?.toLocaleString('en-IN') || '0'} trend="100% On-time" trendType="up" />
       <StatCard title="Cash on Hand" amount={stats?.cashBalance?.toLocaleString('en-IN') || '0'} trend="-2% vs LW" trendType="down" />
       <StatCard title="Net Profit" amount={stats?.netProfit?.toLocaleString('en-IN') || '0'} trend="+12% YoY" trendType="up" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
       {/* High-Impact Insight Card */}
       <div className="lg:col-span-2 space-y-8">
          <div className="bg-gradient-to-br from-ink-900 via-ink-800 to-primary-900 p-10 rounded-4xl text-white relative overflow-hidden group shadow-float">
             <div className="absolute top-0 right-0 w-80 h-80 bg-primary-500/10 rounded-full -mr-40 -mt-40 blur-3xl group-hover:bg-primary-500/20 transition-all duration-1000" />
             <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                   <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-md border border-white/10">
                      <Zap size={20} className="text-primary-400" />
                   </div>
                   <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-400">Business Forecast</span>
                </div>
                <h3 className="text-3xl font-black mb-2 tracking-tight">Financial Health: <span className="text-emerald-400">Strong</span></h3>
                <p className="opacity-60 max-w-lg font-medium text-sm leading-relaxed">Based on your receivables, you have a projected inflow of ₹{stats?.receivables?.toLocaleString('en-IN')} this month.</p>
                <div className="flex gap-3 mt-8">
                   <button onClick={() => setActiveTab('Vouchers')} className="bg-primary-600 text-white px-7 py-3 rounded-xl font-bold text-sm hover:bg-primary-500 transition-all shadow-glow">Record Payment</button>
                   <button onClick={() => setActiveTab('GST Invoices')} className="bg-white/10 text-white px-7 py-3 rounded-xl font-bold text-sm hover:bg-white/20 transition-all border border-white/10">Tax Summary</button>
                </div>
             </div>
          </div>

          <div className="bg-white p-10 rounded-4xl border border-gray-100 shadow-sm">
             <div className="flex justify-between items-center mb-8">
                <h3 className="font-black text-xl">Liquidity Overview</h3>
                <div className="bg-surface-50 px-3 py-1.5 rounded-lg text-[10px] font-black text-ink-400 uppercase tracking-widest">Last 12 Months</div>
             </div>
             <div className="h-64 bg-surface-50/50 rounded-3xl flex items-center justify-center text-ink-200 font-bold italic border border-dashed border-ink-100">
                Cash Flow Chart Integration
             </div>
          </div>
       </div>

       <div className="space-y-8">
          <div className="bg-white p-10 rounded-4xl border border-gray-100 shadow-sm">
             <h3 className="font-black text-xl mb-8 flex justify-between items-center">Recent Activity</h3>
             <div className="space-y-6">
                {vouchers.length === 0 ? <p className="text-sm font-bold text-ink-300 italic text-center py-10">No recent transactions</p> : 
                 vouchers.map((v, i) => (
                   <div key={i} className="flex justify-between items-center group cursor-pointer">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 bg-surface-50 rounded-xl flex items-center justify-center text-ink-400 group-hover:text-primary-600 group-hover:bg-primary-50 transition-all">
                            <Package size={18} />
                         </div>
                         <div>
                            <p className="text-sm font-bold text-ink-800 group-hover:text-ink-900">{v.voucherType} #{v.voucherNumber}</p>
                            <p className="text-[10px] text-ink-400 font-black uppercase">{new Date(v.date).toLocaleDateString()}</p>
                         </div>
                      </div>
                      <p className="font-black text-ink-900">₹{v.Transactions.reduce((s,t)=>s+(t.debit||t.credit),0).toLocaleString('en-IN')}</p>
                   </div>
                 ))
                }
             </div>
             <button onClick={() => setActiveTab('Daybook')} className="w-full mt-10 py-4 bg-surface-50 text-ink-600 rounded-2xl font-black text-xs hover:bg-surface-100 transition-all">View Full Daybook</button>
          </div>
          
          <div className="bg-gradient-to-br from-primary-50 to-indigo-50 p-8 rounded-4xl border border-primary-100">
             <h4 className="text-primary-900 font-black text-sm mb-2">Smart Recommendation</h4>
             <p className="text-primary-700 text-xs font-medium leading-relaxed">It seems you have several aged receivables. Setting up automatic delivery reminders could improve cash flow by 15%.</p>
             <button className="mt-4 text-[10px] font-black uppercase text-primary-600 hover:text-primary-800">Learn More →</button>
          </div>
       </div>
    </div>
  </div>
);

export default DashboardView;
