import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AgGridReact } from 'ag-grid-react';
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { 
  FileText, Plus, Search, Filter, 
  Download, RefreshCcw, MoreHorizontal,
  ChevronRight, Calendar, ArrowUpRight, ArrowDownLeft,
  Activity, BookOpen, Eye, Edit2, Trash2
} from 'lucide-react';
import { voucherAPI } from '../../services/api';

const VoucherListView = ({ onCreateNew, onEdit, onView, onDelete }) => {
  const [rowData, setRowData] = useState([]);
  const [loading, setLoading] = useState(true);
  const companyId = localStorage.getItem('companyId');

  const fetchVouchers = useCallback(async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      const res = await voucherAPI.getByCompany(companyId);
      setRowData(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  }, [companyId]);

  useEffect(() => { fetchVouchers(); }, [fetchVouchers]);

  const columnDefs = useMemo(() => [
    { 
      headerName: 'VOUCHER NO', 
      field: 'voucherNumber', 
      width: 160,
      cellRenderer: p => <span className="font-black text-slate-900 tracking-tight">{p.value}</span>
    },
    { 
      headerName: 'TIMESTREAM', 
      field: 'date', 
      width: 150,
      valueFormatter: p => p.value ? new Date(p.value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : ''
    },
    { 
      headerName: 'TYPE CLUSTER', 
      field: 'type', 
      width: 160,
      cellRenderer: p => {
        const type = p.value || 'Journal';
        const colorClass = 
          type === 'Receipt' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
          type === 'Payment' ? 'bg-red-50 text-red-700 border-red-100' : 
          'bg-blue-50 text-blue-700 border-blue-100';

        return (
          <div className="flex items-center h-full">
            <span className={`inline-flex items-center justify-center px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.1em] border min-w-[90px] ${colorClass}`}>
              {type}
            </span>
          </div>
        );
      }
    },
    { 
      headerName: 'NARRATION TRAJECTORY', 
      field: 'narration', 
      flex: 1,
      minWidth: 300,
      cellClass: 'text-slate-500 font-bold text-[13px] tracking-tight',
      cellRenderer: p => p.value || <span className="text-slate-300 italic font-medium">No recorded narration</span>
    },
    { 
      headerName: 'SETTLEMENT (₹)', 
      width: 200,
      type: 'numericColumn',
      cellRenderer: p => {
        const total = p.data.Transactions?.reduce((acc, t) => acc + (parseFloat(t.debit) || 0), 0);
        return (
          <div className="text-right pr-6 font-black text-slate-900 text-[15px] tracking-tighter">
            ₹{total?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
        );
      }
    },
    { 
      headerName: 'OPERATIONS', 
      width: 150,
      pinned: 'right',
      cellRenderer: (p) => (
        <div className="flex items-center gap-2 h-full justify-center">
           <button 
             onClick={() => onView ? onView(p.data) : onEdit(p.data)}
             title="View Transaction"
             className="w-8 h-8 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-blue-500 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all shadow-sm group">
              <Eye size={14} className="group-hover:scale-110 transition-transform"/>
           </button>
           <button 
             onClick={() => onEdit(p.data)}
             title="Edit Transaction"
             className="w-8 h-8 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-amber-500 hover:bg-amber-500 hover:text-white hover:border-amber-500 transition-all shadow-sm group">
              <Edit2 size={14} className="group-hover:scale-110 transition-transform"/>
           </button>
           <button 
             onClick={() => { if(window.confirm('Are you sure you want to permanently delete this transaction?')) onDelete(p.data.id) }}
             title="Delete Transaction"
             className="w-8 h-8 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-rose-500 hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-all shadow-sm group">
              <Trash2 size={14} className="group-hover:scale-110 transition-transform"/>
           </button>
        </div>
      )
    }
  ], [onEdit, onView, onDelete]);

  return (
    <div className="p-8 max-w-[1600px] mx-auto space-y-10 animate-fade-in">
      
      {/* ══ HEADER HUB ══════════════════════════════════════════ */}
      <div className="flex justify-between items-end border-b border-slate-100 pb-8">
        <div>
           <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-xl shadow-slate-900/10"><BookOpen size={18}/></div>
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Operational Journal Log</span>
           </div>
           <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Transaction Ledger</h1>
        </div>
        <div className="flex gap-3">
           <button onClick={fetchVouchers} className="p-2.5 border border-slate-100 rounded-xl bg-white hover:bg-slate-50 text-slate-400 shadow-sm"><RefreshCcw size={16}/></button>
           <button 
              onClick={onCreateNew}
              className="bg-slate-900 text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-900/10 flex items-center gap-2 hover:-translate-y-0.5 transition-all"
           >
              <Plus size={16}/> New Journal Entry
           </button>
        </div>
      </div>

      {/* ══ GRID ENGINE ═════════════════════════════════════════ */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/20 overflow-hidden flex flex-col">
          <div className="h-14 px-10 bg-slate-50/20 border-b border-slate-50 flex items-center justify-between">
             <div className="flex items-center gap-6">
                <div className="relative group">
                   <Search size={14} className="absolute left-0 top-1/2 -translate-y-1/2 text-slate-300" />
                   <input 
                     type="text" 
                     placeholder="QUERY VOUCHER..." 
                     className="pl-6 bg-transparent border-none font-black text-[10px] uppercase tracking-widest text-slate-900 outline-none w-64"
                   />
                </div>
             </div>
             <div className="flex items-center gap-4">
                <div className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Global Audit Ready</div>
                <Download size={14} className="text-slate-300 cursor-pointer hover:text-slate-900" />
             </div>
          </div>
          
          <div className="ag-theme-alpine w-full" style={{ height: 600 }}>
             <AgGridReact
                rowData={rowData}
                columnDefs={columnDefs}
                defaultColDef={{ resizable: true, sortable: true, filter: true }}
                rowHeight={64}
                headerHeight={50}
                pagination={true}
                paginationPageSize={20}
                animateRows={true}
             />
          </div>
      </div>
    </div>
  );
};

export default VoucherListView;
