import React from 'react';
import { 
  ArrowUpRight, ArrowDownRight, Activity, 
  CreditCard, Wallet, Users, LayoutDashboard,
  ChevronRight, Calendar, AlertCircle, TrendingUp
} from 'lucide-react';

const DashboardView = ({ stats, vouchers }) => {
  const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

  return (
    <div className="p-8 max-w-[1600px] mx-auto space-y-10 animate-fade-in">
      
      {/* ══ HEADER HUB ══════════════════════════════════════════ */}
      <div className="flex justify-between items-end">
        <div>
           <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Operational Status: Live</span>
           </div>
           <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Enterprise Overview</h1>
        </div>
        <div className="p-1 px-4 bg-white rounded-full border border-slate-100 shadow-sm flex items-center gap-3">
           <Calendar size={14} className="text-slate-400"/>
           <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">{new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</span>
        </div>
      </div>

      {/* ══ METRIC GRID ══════════════════════════════════════════ */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <MetricCard 
           label="Net Profitability" 
           value={formatCurrency(stats?.netProfit)} 
           trend="+12.5%" 
           positive={true} 
           icon={<TrendingUp size={20}/>} 
           color="blue"
         />
         <MetricCard 
           label="Total Revenue" 
           value={formatCurrency(stats?.totalIncome)} 
           trend="+8.2%" 
           positive={true} 
           icon={<Activity size={20}/>} 
           color="emerald"
         />
         <MetricCard 
           label="Total Receivables" 
           value={formatCurrency(stats?.assets)} 
           trend="-2.4%" 
           positive={false} 
           icon={<Users size={20}/>} 
           color="indigo"
         />
         <MetricCard 
           label="Liquid Capital" 
           value={formatCurrency(stats?.liabilities)} 
           trend="+0.5%" 
           positive={true} 
           icon={<Wallet size={20}/>} 
           color="slate"
         />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
         
         {/* ══ OPERATIONS FEED ══════════════════════════════════════ */}
         <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-100 shadow-lg shadow-slate-200/20 overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white"><Activity size={18}/></div>
                  <h3 className="font-black text-slate-900 text-lg tracking-tight">Real-time Journal</h3>
               </div>
               <button className="text-[10px] font-black uppercase tracking-widest text-blue-600 hover:text-blue-700">Audit All Logs</button>
            </div>
            
            <div className="divide-y divide-slate-50">
               {vouchers.length === 0 ? (
                 <div className="py-20 text-center opacity-30">
                    <AlertCircle size={32} className="mx-auto mb-3"/>
                    <p className="text-sm font-bold uppercase tracking-wider">No active trajectories detected</p>
                 </div>
               ) : (
                 vouchers.map(v => (
                   <div key={v.id} className="px-8 py-5 flex items-center justify-between hover:bg-slate-50/50 transition-all group cursor-pointer">
                      <div className="flex items-center gap-5">
                         <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 border-white shadow-md
                            ${v.type === 'Receipt' ? 'bg-emerald-50 text-emerald-600' : 
                              v.type === 'Payment' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                            {v.type === 'Receipt' ? <ArrowDownRight size={20}/> : <ArrowUpRight size={20}/>}
                         </div>
                         <div>
                            <div className="font-black text-slate-900 text-[14px]">{v.narration || 'Journal Transaction'}</div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{v.voucherNumber} · {v.type}</div>
                         </div>
                      </div>
                      <div className="text-right flex items-center gap-6">
                         <div>
                            <div className="font-black text-slate-900 text-[15px]">₹{v.Transactions?.reduce((a,t) => a + (parseFloat(t.debit) || 0), 0).toLocaleString('en-IN')}</div>
                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Settlement Amt</div>
                         </div>
                         <div className="w-8 h-8 rounded-full border border-slate-100 flex items-center justify-center text-slate-300 group-hover:bg-slate-900 group-hover:text-white transition-all shadow-sm">
                            <ChevronRight size={14}/>
                         </div>
                      </div>
                   </div>
                 ))
               )}
            </div>
         </div>

         {/* ══ SYSTEM VITALS ════════════════════════════════════════ */}
         <div className="space-y-6">
            <div className="bg-slate-900 rounded-[2rem] p-8 text-white relative overflow-hidden group shadow-2xl shadow-slate-900/30">
               <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700"></div>
               <div className="relative z-10">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Cloud Infrastructure</p>
                  <h4 className="text-3xl font-black tracking-tighter mb-2">99.9%</h4>
                  <p className="text-xs font-bold text-slate-400 leading-relaxed">System integrity is optimal. All ledger clusters are synchronized across nodes.</p>
                  <div className="mt-8 flex gap-2">
                     {[1,2,3,4,5].map(i => <div key={i} className="h-8 flex-1 bg-white/10 rounded-md animate-pulse" style={{ animationDelay: `${i*150}ms` }}></div>)}
                  </div>
               </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-100 p-8 shadow-lg shadow-slate-200/10">
               <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center"><AlertCircle size={16}/></div>
                  <h4 className="font-black text-slate-900 tracking-tight">Active Advisories</h4>
               </div>
               <div className="space-y-4">
                  <div className="p-4 bg-orange-50 border border-orange-100 rounded-2xl flex items-start gap-3">
                     <AlertCircle size={16} className="text-orange-500 shrink-0 mt-0.5"/>
                     <p className="text-[11px] font-bold text-orange-700 leading-tight">3 Tax Invoices are awaiting customer realization.</p>
                  </div>
                  <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-start gap-3">
                     <Users size={16} className="text-blue-500 shrink-0 mt-0.5"/>
                     <p className="text-[11px] font-bold text-blue-700 leading-tight">New customer entity 'Acme Corp' added to the cluster.</p>
                  </div>
               </div>
            </div>
         </div>

      </div>
    </div>
  );
};

const MetricCard = ({ label, value, trend, positive, icon, color }) => (
  <div className="bg-white p-7 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/20 group hover:-translate-y-1 transition-all duration-300">
     <div className="flex justify-between items-start mb-6">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 border-white shadow-lg
           ${color === 'blue' ? 'bg-blue-600 text-white shadow-blue-200' : 
             color === 'emerald' ? 'bg-emerald-600 text-white shadow-emerald-200' : 
             color === 'indigo' ? 'bg-indigo-600 text-white shadow-indigo-200' : 'bg-slate-900 text-white shadow-slate-200'}`}>
           {icon}
        </div>
        <div className={`px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-wider flex items-center gap-1
           ${positive ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
           {positive ? <ArrowUpRight size={10}/> : <ArrowDownRight size={10}/>}
           {trend}
        </div>
     </div>
     <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-1">{label}</p>
     <h3 className="text-2xl font-black text-slate-900 tracking-tighter">{value}</h3>
  </div>
);

export default DashboardView;
