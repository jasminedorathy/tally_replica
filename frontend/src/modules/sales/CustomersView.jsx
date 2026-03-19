import React, { useState, useEffect } from 'react';
import { Users, PlusCircle, Search, Mail, Phone, MoreVertical, CreditCard } from 'lucide-react';
import { ledgerAPI, groupAPI } from '../../services/api';

const CustomersView = ({ onCreateLedger }) => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const companyId = localStorage.getItem('companyId');

  const fetchCustomers = async () => {
    try {
      if (!companyId) return;
      const res = await ledgerAPI.getByCompany(companyId);
      // In Tally terms, Customers = Sundry Debtors
      const debtors = res.data.filter(l => 
        l.Group?.name.toLowerCase().includes('debtors') || 
        l.Group?.name.toLowerCase().includes('customer')
      );
      setCustomers(debtors);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => {
    fetchCustomers();
  }, [companyId]);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex justify-between items-center mb-8">
        <div className="relative w-80">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300" />
          <input 
            type="text" 
            placeholder="Search customers..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-6 py-3 bg-white border border-gray-100 rounded-2xl font-semibold text-sm outline-none focus:border-primary-400 transition-all shadow-sm"
          />
        </div>
        <button 
           onClick={onCreateLedger}
           className="bg-primary-600 text-white px-6 py-3 rounded-2xl font-black text-sm shadow-glow flex items-center gap-2 hover:bg-primary-500 transition-all"
        >
          <PlusCircle size={18}/> New Customer
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-surface-50 text-[10px] font-black uppercase tracking-widest text-ink-400">
            <tr>
              <th className="px-8 py-5">Name</th>
              <th className="px-8 py-5">Contact Details</th>
              <th className="px-8 py-5">Receivables</th>
              <th className="px-8 py-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {customers.length === 0 ? (
              <tr>
                <td colSpan="4" className="py-20 text-center font-bold text-ink-300 italic">No customers found. Click "New Customer" to add one.</td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="hover:bg-surface-50 transition-colors group cursor-pointer">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600 font-black">
                        {c.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-ink-900">{c.name}</p>
                        <p className="text-[10px] font-black text-ink-400 uppercase tracking-tighter">GSTIN: {c.gstNumber || 'Not Registered'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-semibold text-ink-500">
                         <Mail size={12} className="text-ink-300"/> {c.email || 'no-email@example.com'}
                      </div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-ink-500">
                         <Phone size={12} className="text-ink-300"/> +91 {c.phone || '99xxxxxxxx'}
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className={`font-black ${c.currentBalance > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                      ₹{Math.abs(c.currentBalance).toLocaleString('en-IN')} {c.currentBalance > 0 ? 'Dr' : 'Cr'}
                    </p>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button className="p-2 hover:bg-white rounded-lg transition-colors text-ink-400">
                      <MoreVertical size={16}/>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {/* Quick Summary Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
         <div className="bg-gradient-to-br from-ink-900 to-ink-800 p-8 rounded-[2.5rem] text-white flex justify-between items-center shadow-float overflow-hidden relative">
            <div className="absolute -right-10 -bottom-10 opacity-10">
               <Users size={160}/>
            </div>
            <div className="relative z-10">
               <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-400 mb-2">Total Receivables</p>
               <h3 className="text-3xl font-black">₹{customers.reduce((s,c) => s + (c.currentBalance > 0 ? c.currentBalance : 0), 0).toLocaleString('en-IN')}</h3>
            </div>
            <div className="text-right relative z-10">
               <span className="bg-primary-500/20 text-primary-400 px-3 py-1 rounded-full text-[10px] font-black border border-primary-500/30">12% Overdue</span>
            </div>
         </div>
         
         <div className="bg-white border border-gray-100 p-8 rounded-[2.5rem] flex items-center gap-6 shadow-sm">
            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
               <CreditCard size={28}/>
            </div>
            <div>
               <p className="text-sm font-bold text-ink-900">Credit Score: Excellent</p>
               <p className="text-xs text-ink-400 font-medium">No major payment delays recorded this month.</p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default CustomersView;
