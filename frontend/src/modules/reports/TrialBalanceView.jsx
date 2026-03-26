import React, { useState, useEffect } from 'react';
import { 
  BarChart2, Download, RefreshCcw, 
  ChevronRight, ArrowRight, Shield, Activity,
  Search, Filter
} from 'lucide-react';
import { reportsAPI } from '../../services/api';

const TrialBalanceView = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const companyId = localStorage.getItem('companyId');

  const fetchReport = async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const res = await reportsAPI.trialBalance(companyId);
      setData(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { fetchReport(); }, [companyId]);

  const totalDebit = data.reduce((acc, row) => acc + (parseFloat(row.debit) || 0), 0);
  const totalCredit = data.reduce((acc, row) => acc + (parseFloat(row.credit) || 0), 0);

  return (
    <div className="p-8 max-w-[1600px] mx-auto space-y-10 animate-fade-in">
      
      {/* ══ HEADER HUB ══════════════════════════════════════════ */}
      <div className="flex justify-between items-end border-b border-slate-100 pb-8">
        <div>
           <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white"><BarChart2 size={18}/></div>
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Final Accounts Audit</span>
           </div>
           <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Trial Balance Master</h1>
        </div>
        <div className="flex gap-3">
           <button onClick={fetchReport} className="p-2.5 border border-slate-100 rounded-xl bg-white hover:bg-slate-50 text-slate-400 shadow-sm"><RefreshCcw size={16}/></button>
           <button className="bg-slate-900 text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-900/10 flex items-center gap-2">
             <Download size={16}/> Export Statement
           </button>
        </div>
      </div>

      {/* ══ SUMMARY CARDS ═════════════════════════════════════════ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <MetricCell label="Total Debit Assets" value={`₹${totalDebit.toLocaleString('en-IN')}`} color="blue" />
         <MetricCell label="Total Credit Liabilities" value={`₹${totalCredit.toLocaleString('en-IN')}`} color="slate" />
      </div>

      {/* ══ REPORT ENGINE ═════════════════════════════════════════ */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/20 overflow-hidden">
          <div className="h-14 px-10 bg-slate-50/20 border-b border-slate-50 flex items-center justify-between">
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Balanced Audit Ledger</span>
             <Filter size={14} className="text-slate-300" />
          </div>
          
          <table className="w-full text-left">
            <thead className="bg-[#fcfdfe] text-[10px] font-black uppercase tracking-[0.15em] text-slate-400 border-b border-slate-50">
              <tr>
                <th className="px-10 py-5">Accounting Head / Cluster</th>
                <th className="px-10 py-5 text-right">Debit (₹)</th>
                <th className="px-10 py-5 text-right">Credit (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-[13px] font-semibold text-slate-600">
              {data.map((row) => (
                <tr key={row.id} className="hover:bg-blue-50/20 transition-all cursor-default">
                  <td className="px-10 py-4 font-black text-slate-900">{row.name}</td>
                  <td className="px-10 py-4 text-right font-black text-blue-600">
                    {row.debit > 0 ? `₹${parseFloat(row.debit).toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td className="px-10 py-4 text-right font-black text-red-500">
                    {row.credit > 0 ? `₹${parseFloat(row.credit).toLocaleString('en-IN')}` : '—'}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-900 text-white font-black">
                <td className="px-10 py-6 text-sm uppercase tracking-widest">Balanced Totals</td>
                <td className="px-10 py-6 text-right text-lg tracking-tighter font-black">₹{totalDebit.toLocaleString('en-IN')}</td>
                <td className="px-10 py-6 text-right text-lg tracking-tighter font-black">₹{totalCredit.toLocaleString('en-IN')}</td>
              </tr>
            </tbody>
          </table>
      </div>
    </div>
  );
};

const MetricCell = ({ label, value, color }) => (
  <div className={`p-8 rounded-[2.5rem] border border-slate-100 shadow-lg shadow-slate-200/10 flex justify-between items-center group
     ${color === 'blue' ? 'bg-blue-50/30' : 'bg-slate-50/30'}`}>
     <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
        <h3 className={`text-2xl font-black tracking-tighter ${color === 'blue' ? 'text-blue-600' : 'text-slate-900'}`}>{value}</h3>
     </div>
     <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110
        ${color === 'blue' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-white'}`}>
        <Activity size={18}/>
     </div>
  </div>
);

export default TrialBalanceView;
