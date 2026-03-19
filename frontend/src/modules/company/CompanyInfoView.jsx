import React from 'react';

const CompanyInfoView = ({ setActiveTab }) => (
  <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
    <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm">
       <div className="flex justify-between items-start mb-10">
          <div>
            <h3 className="text-2xl font-black text-gray-900 tracking-tight">Company Master</h3>
            <p className="text-sm text-gray-400 font-medium">Define your business identity and fiscal settings.</p>
          </div>
       </div>

       <form className="grid grid-cols-2 gap-10">
          <div className="space-y-6">
             <div>
                <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Company Name</label>
                <input type="text" className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-xl font-bold" defaultValue="Indus Enterprises" />
             </div>
             <div>
                <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Mailing Address</label>
                <textarea className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-xl font-bold" rows="3" defaultValue="Sector 12, Business Park, Bengaluru" />
             </div>
          </div>
          <div className="space-y-6">
             <div className="bg-ink-900 p-6 rounded-3xl text-white">
                <h4 className="text-xs font-black uppercase opacity-50 mb-4">Financial Year</h4>
                <div className="space-y-4">
                   <input type="date" defaultValue="2024-04-01" className="w-full bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-sm font-bold" />
                </div>
             </div>
          </div>
       </form>

       <div className="mt-12 flex justify-end gap-10 border-t border-gray-50 pt-10">
          <button 
            onClick={() => setActiveTab('Dashboard')}
            className="px-10 py-3.5 bg-primary-600 text-white rounded-2xl font-black shadow-lg shadow-primary-200 hover:scale-105 transition-all"
          >
            Update Company (Enter)
          </button>
       </div>
    </div>
  </div>
);

export default CompanyInfoView;
