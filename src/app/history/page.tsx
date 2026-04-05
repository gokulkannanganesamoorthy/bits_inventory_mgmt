'use client';

import React, { useState } from 'react';
import { 
  Search, 
  Download,
  Calendar,
  History as HistoryIcon
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { formatCurrency, getStatusColor, cn } from '@/lib/utils';

export default function HistoryPage() {
  const { history } = useStore();
  const [activeType, setActiveType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredHistory = history.filter(h => 
    (activeType === 'All' || h.type === activeType) &&
    (h.party.toLowerCase().includes(searchQuery.toLowerCase()) || h.id.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex-1 p-10 md:p-14 overflow-y-auto animate-in max-w-7xl mx-auto w-full bg-white text-black font-bold uppercase tracking-tight">
      <header className="mb-14 border-b-4 border-black pb-10 flex justify-between items-end">
        <div>
          <h2 className="text-[60px] font-bold tracking-tighter leading-none uppercase">Archive</h2>
          <p className="text-[18px] mt-4 font-bold tracking-widest uppercase underline">Transaction Logs</p>
        </div>
        <div className="flex gap-4">
           <button className="flex items-center gap-2 px-8 py-3 border-4 border-black bg-white hover:bg-black hover:text-white transition-all font-black text-[14px] uppercase tracking-widest">
             <Calendar className="w-5 h-5" strokeWidth={3} />
             RANGE
           </button>
           <button className="flex items-center gap-2 px-8 py-3 bg-black text-white hover:invert transition-all font-black text-[14px] uppercase tracking-widest">
             <Download className="w-5 h-5" strokeWidth={3} />
             EXPORT
           </button>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="mb-14 flex flex-col md:flex-row gap-8 justify-between items-center border-b-2 border-black pb-10">
         <div className="flex border-4 border-black p-1 bg-black gap-1 w-full md:w-auto">
            {['All', 'Sale', 'Purchase', 'Manufacturing'].map(type => (
              <button
                key={type}
                onClick={() => setActiveType(type)}
                className={cn(
                  "px-6 py-3 text-[12px] font-black tracking-widest uppercase transition-all flex-1 md:flex-none",
                  activeType === type ? "bg-white text-black" : "text-white hover:bg-white/10"
                )}
              >
                {type}
              </button>
            ))}
         </div>
         <div className="relative group w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[22px] h-[22px] text-black" strokeWidth={3} />
            <input 
              type="text" 
              placeholder="SEARCH LOGS..." 
              className="w-full bg-white border-4 border-black py-4 pl-12 pr-6 text-[15px] font-black uppercase focus:outline-none focus:bg-black focus:text-white transition-all placeholder:text-black/50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
      </div>

      <div className="border border-black overflow-hidden bg-white shadow-[10px_10px_0px_#000000]">
        <table className="w-full text-left uppercase text-[13px] font-bold bg-white">
          <thead className="bg-black text-white border-b-2 border-black">
            <tr>
              <th className="px-6 py-5 tracking-widest">TYPE & REF</th>
              <th className="px-6 py-5 tracking-widest">ENTITY</th>
              <th className="px-6 py-5 tracking-widest">DATE</th>
              <th className="px-6 py-5 tracking-widest text-right">VALUE</th>
              <th className="px-6 py-5 tracking-widest text-right">STATUS</th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-black">
            {filteredHistory.map((h) => (
               <tr key={h.id} className="hover:bg-black hover:text-white transition-colors group cursor-default">
                  <td className="px-6 py-6 ring-inset">
                    <p className="text-[16px]">{h.type}</p>
                    <p className="font-mono text-[12px] opacity-70 mt-1">{h.id}</p>
                  </td>
                  <td className="px-6 py-6 text-[16px]">{h.party}</td>
                  <td className="px-6 py-6 text-[14px] opacity-70">{h.date}</td>
                  <td className="px-6 py-6 text-right text-[18px] tracking-tighter">
                     {h.type === 'Manufacturing' ? `${h.total} U` : formatCurrency(h.total)}
                  </td>
                  <td className="px-6 py-6 text-right">
                    <span className="inline-block border-2 border-current px-3 py-1 text-[11px] font-black uppercase tracking-widest">
                      {h.status}
                    </span>
                  </td>
               </tr>
            ))}
          </tbody>
        </table>
        {filteredHistory.length === 0 && (
          <div className="p-32 text-center bg-white">
            <HistoryIcon className="w-16 h-16 text-black mx-auto mb-10" strokeWidth={3} />
            <h3 className="text-[28px] font-bold tracking-tighter uppercase underline mb-4">NO MATCH FOUND</h3>
            <p className="text-black font-black text-[15px] tracking-widest">RE-INPUT SEARCH SCHEMA OR ADJUST FILTERS.</p>
          </div>
        )}
      </div>

      <div className="mt-14 border-t-4 border-black pt-8 flex justify-between items-center bg-white px-4">
         <p className="text-[14px] font-black tracking-widest uppercase underline">TOTAL LOGS: {filteredHistory.length}</p>
         <p className="text-[14px] font-black tracking-widest uppercase">SYD: OFF-NET VERIFIED</p>
      </div>
    </div>
  );
}
