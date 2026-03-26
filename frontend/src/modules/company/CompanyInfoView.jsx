import React, { useState } from 'react';
import { 
  Building2, Globe, Landmark, ShieldCheck, 
  Save, ArrowLeft, Calendar, FileText, 
  MapPin, Phone, Mail, Hash
} from 'lucide-react';

const CompanyInfoView = ({ setActiveTab }) => {
  const [loading, setLoading] = useState(false);

  return (
    <div className="w-full h-full bg-[#f8fafc] flex flex-col font-sans text-slate-900 overflow-hidden min-h-[calc(100vh-2rem)]">
       
       {/* INDUSTRIAL HEADER */}
       <header className="h-16 border-b border-slate-200 px-8 flex items-center justify-between bg-white shrink-0 z-40">
          <div className="flex items-center gap-6">
             <button onClick={() => setActiveTab('Dashboard')} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-black transition-all">
                <ArrowLeft size={18} /> <span className="text-[10px] uppercase tracking-widest">Dashboard</span>
             </button>
             <div className="h-4 w-px bg-slate-200" />
             <h1 className="text-sm font-black text-[#0f172a] uppercase tracking-[0.2em]">Company Master Configuration</h1>
          </div>

          <div className="flex items-center gap-4">
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Revision: 1.0.4</span>
             <div className="h-6 w-px bg-slate-200" />
             <button className="h-10 px-8 bg-[#0f172a] text-white rounded font-black text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center gap-2 shadow-lg shadow-slate-900/10 active:scale-95">
                <Save size={16} /> Save Company Settings
             </button>
          </div>
       </header>

       {/* MAIN CONFIG WORKSPACE */}
       <main className="flex-1 overflow-y-auto p-10 bg-[#f8fafc]">
          <div className="max-w-[1200px] mx-auto grid grid-cols-12 gap-10">
             
             {/* LEFT COLUMN: IDENTITY & CONTACT */}
             <div className="col-span-12 lg:col-span-8 space-y-10">
                
                {/* BASIC IDENTITY */}
                <section className="bg-white border border-slate-200 p-8 rounded shadow-sm">
                   <div className="flex items-center gap-3 mb-8 border-b border-slate-100 pb-5">
                      <Building2 size={20} className="text-[#0f172a]" />
                      <h3 className="text-xs font-black text-[#0f172a] uppercase tracking-widest">Business Identity</h3>
                   </div>
                   <div className="grid grid-cols-2 gap-8">
                      <div className="col-span-2">
                         <label className="block text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2">Legal Company Name</label>
                         <input type="text" className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded text-sm font-bold text-slate-800 focus:bg-white focus:border-[#0f172a] outline-none transition-all" defaultValue="Indus Enterprises Private Limited" />
                      </div>
                      <div>
                         <label className="block text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2">Mailing Address</label>
                         <textarea className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded text-sm font-bold text-slate-800 focus:bg-white focus:border-[#0f172a] outline-none transition-all min-h-[100px]" defaultValue="Sector 12, HSR Layout, Bengaluru, KA - 560102" />
                      </div>
                      <div className="space-y-6">
                         <div>
                            <label className="block text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2">Phone / Contact</label>
                            <div className="relative">
                               <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                               <input type="text" className="w-full bg-slate-50 border border-slate-200 pl-10 pr-4 py-3 rounded text-sm font-bold text-slate-800 focus:bg-white focus:border-[#0f172a] outline-none transition-all" defaultValue="+91 80 4422 9900" />
                            </div>
                         </div>
                         <div>
                            <label className="block text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2">Corporate Email</label>
                            <div className="relative">
                               <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                               <input type="email" className="w-full bg-slate-50 border border-slate-200 pl-10 pr-4 py-3 rounded text-sm font-bold text-slate-800 focus:bg-white focus:border-[#0f172a] outline-none transition-all" defaultValue="admin@indus-ent.com" />
                            </div>
                         </div>
                      </div>
                   </div>
                </section>

                {/* STATUTORY COMPLIANCE */}
                <section className="bg-white border border-slate-200 p-8 rounded shadow-sm">
                   <div className="flex items-center gap-3 mb-8 border-b border-slate-100 pb-5">
                      <Hash size={20} className="text-[#0f172a]" />
                      <h3 className="text-xs font-black text-[#0f172a] uppercase tracking-widest">Tax & Statutory Data</h3>
                   </div>
                   <div className="grid grid-cols-2 gap-8">
                      <div>
                         <label className="block text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2">GSTIN / Tax ID</label>
                         <input type="text" className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded text-sm font-bold text-slate-800 focus:bg-white focus:border-[#0f172a] outline-none transition-all" defaultValue="29AAAAA0000A1Z5" />
                      </div>
                      <div>
                         <label className="block text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2">Permanent Account No (PAN)</label>
                         <input type="text" className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded text-sm font-bold text-slate-800 focus:bg-white focus:border-[#0f172a] outline-none transition-all" defaultValue="ABCDE1234F" />
                      </div>
                      <div>
                         <label className="block text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2">State / Jurisdiction</label>
                         <select className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded text-sm font-bold text-slate-800 focus:bg-white focus:border-[#0f172a] outline-none transition-all">
                            <option>Karnataka (29)</option>
                            <option>Tamil Nadu (33)</option>
                            <option>Maharashtra (27)</option>
                         </select>
                      </div>
                      <div>
                         <label className="block text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2">Company Type</label>
                         <select className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded text-sm font-bold text-slate-800 focus:bg-white focus:border-[#0f172a] outline-none transition-all">
                            <option>Private Limited</option>
                            <option>Proprietorship</option>
                            <option>Partnership</option>
                         </select>
                      </div>
                   </div>
                </section>
             </div>

             {/* RIGHT COLUMN: FISCAL & INVENTORY */}
             <div className="col-span-12 lg:col-span-4 space-y-10">
                
                {/* FISCAL SETTINGS */}
                <section className="bg-slate-900 text-white p-8 rounded shadow-2xl relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 -rotate-45 translate-x-12 -translate-y-12" />
                   <div className="flex items-center gap-3 mb-8 border-b border-white/10 pb-5">
                      <Calendar size={20} className="text-white opacity-40" />
                      <h3 className="text-xs font-black uppercase tracking-widest opacity-60">Fiscal Protocol</h3>
                   </div>
                   <div className="space-y-8 relative z-10">
                      <div>
                         <label className="block text-[9px] font-black uppercase text-white/30 tracking-widest mb-2">Financial Year Begins From</label>
                         <input type="date" className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded text-sm font-bold text-white outline-none focus:bg-white/10 focus:border-white/20 transition-all font-mono" defaultValue="2024-04-01" />
                      </div>
                      <div>
                         <label className="block text-[9px] font-black uppercase text-white/30 tracking-widest mb-2">Books Beginning From</label>
                         <input type="date" className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded text-sm font-bold text-white outline-none focus:bg-white/10 focus:border-white/20 transition-all font-mono" defaultValue="2024-04-01" />
                      </div>
                      <div className="pt-4 flex items-center gap-4">
                         <div className="p-3 bg-white/5 rounded border border-white/10 flex-1">
                            <span className="block text-[8px] font-black uppercase opacity-20 mb-1">Currency</span>
                            <span className="font-black text-xs">INR (₹)</span>
                         </div>
                         <div className="p-3 bg-white/5 rounded border border-white/10 flex-1">
                            <span className="block text-[8px] font-black uppercase opacity-20 mb-1">Decimal Places</span>
                            <span className="font-black text-xs">2</span>
                         </div>
                      </div>
                   </div>
                </section>

                {/* INVENTORY & TAX CONFIG */}
                <section className="bg-white border border-slate-200 p-8 rounded shadow-sm">
                   <div className="flex items-center gap-3 mb-8 border-b border-slate-100 pb-5">
                      <ShieldCheck size={20} className="text-emerald-500" />
                      <h3 className="text-xs font-black text-[#0f172a] uppercase tracking-widest">Core Configuration</h3>
                   </div>
                   <div className="space-y-8">
                      <div className="flex items-center justify-between group cursor-pointer p-1">
                         <div>
                            <span className="block text-[9px] font-black uppercase text-slate-400 mb-1">GST Integration</span>
                            <span className="text-[10px] font-black uppercase text-emerald-600 tracking-wider">Enabled</span>
                         </div>
                         <div className="w-10 h-5 bg-emerald-500 rounded-full flex items-center px-1 transition-all">
                            <div className="w-3 h-3 bg-white rounded-full ml-auto" />
                         </div>
                      </div>
                      <div className="flex items-center justify-between group cursor-pointer p-1">
                         <div>
                            <span className="block text-[9px] font-black uppercase text-slate-400 mb-1">Inventory Management</span>
                            <span className="text-[10px] font-black uppercase text-emerald-600 tracking-wider">Active</span>
                         </div>
                         <div className="w-10 h-5 bg-emerald-500 rounded-full flex items-center px-1 transition-all">
                            <div className="w-3 h-3 bg-white rounded-full ml-auto" />
                         </div>
                      </div>
                      <div className="pt-4">
                         <label className="block text-[9px] font-black uppercase text-slate-400 tracking-widest mb-3">Valuation Method</label>
                         <div className="grid grid-cols-3 gap-2">
                            {['FIFO', 'LIFO', 'AVG'].map(m => (
                               <button key={m} className={`py-2 text-[10px] font-black rounded border transition-all ${m === 'FIFO' ? 'bg-[#0f172a] text-white border-[#0f172a]' : 'bg-slate-50 text-slate-400 border-slate-200 hover:border-slate-400'}`}>
                                  {m}
                               </button>
                            ))}
                         </div>
                      </div>
                   </div>
                </section>

                <div className="bg-blue-50 border border-blue-100 p-6 rounded flex items-start gap-4">
                   <FileText size={20} className="text-blue-500 shrink-0" />
                   <div>
                      <h4 className="text-[10px] font-black uppercase text-blue-900 mb-1">Configuration Lock</h4>
                      <p className="text-[9px] font-bold text-blue-700 leading-relaxed uppercase tracking-widest">Fiscal settings are cryptographically locked for the current session to ensure ledger integrity.</p>
                   </div>
                </div>

             </div>
          </div>
       </main>

       {/* SUCCESS TOAST OVERLAY */}
       {loading && (
          <div className="fixed inset-0 bg-slate-900/10 backdrop-blur-[1px] z-50 flex items-center justify-center animate-fade-in text-white">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white" />
          </div>
       )}
    </div>
  );
};

export default CompanyInfoView;
