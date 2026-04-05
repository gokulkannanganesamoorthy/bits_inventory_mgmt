'use client';

import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Clock,
  X
} from 'lucide-react';
import { useStore, Batch } from '@/store/useStore';
import { cn } from '@/lib/utils';

export default function ManufacturingPage() {
  const { batches, products, createBatch, updateBatchStatus } = useStore();
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(batches[0] || null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isAdding, setIsAdding] = useState(false);
  const [newBatch, setNewBatch] = useState({ name: '' });
  const [targetProdId, setTargetProdId] = useState('');
  const [targetQty, setTargetQty] = useState(100);

  const filteredBatches = batches.filter(b => 
    b.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    b.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBatch.name || !targetProdId) return;
    
    const targetProd = products.find(p => p.id === targetProdId);
    if (!targetProd) return;

    createBatch({
      name: newBatch.name,
      rawMaterials: [
        { code: 'RAW-M1', name: 'Base Plates', qty: targetQty * 2 },
        { code: 'RAW-M2', name: 'Fastener Packs', qty: targetQty }
      ],
      output: [
        { code: targetProd.id, name: targetProd.name, targetQty: targetQty, currentQty: 0 }
      ]
    });
    
    setIsAdding(false);
    setNewBatch({ name: '' });
  };

  return (
    <div className="flex flex-1 h-screen overflow-hidden animate-in bg-white text-black font-bold uppercase">
      {/* Left Panel: List Section */}
      <div className="w-[360px] border-r border-black bg-white flex flex-col relative z-20">
        <div className="p-8 pb-4 border-b border-black">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-[40px] font-bold tracking-tighter leading-none uppercase">WIP LOG</h2>
            <button onClick={() => setIsAdding(true)} className="w-10 h-10 bg-black text-white flex items-center justify-center hover:scale-110 transition-transform">
              <Plus className="w-6 h-6" strokeWidth={3} />
            </button>
          </div>
          <div className="relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-black" strokeWidth={3} />
            <input 
              type="text" 
              placeholder="SEARCH BATCHES..." 
              className="w-full bg-white border-2 border-black py-3 pl-10 pr-4 text-[13px] font-bold uppercase focus:outline-none focus:bg-black focus:text-white transition-all placeholder:text-black/50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredBatches.map((batch) => (
            <button
              key={batch.id}
              onClick={() => setSelectedBatch(batch)}
              className={cn(
                "w-full px-8 py-6 text-left border-b border-black transition-all uppercase",
                selectedBatch?.id === batch.id ? "bg-black text-white" : "hover:bg-black/5"
              )}
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-[18px] tracking-tighter truncate pr-4">{batch.name}</h4>
                <span className="text-[10px] font-black tracking-widest border border-current px-2 py-0.5">
                  {batch.status}
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                 <p className="text-[13px] font-mono text-black group-hover:text-white">{batch.id} • {batch.startDate}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Panel: Detail Section */}
      <div className="flex-1 flex flex-col relative z-10 bg-white">
        {selectedBatch ? (
          <div className="p-14 max-w-5xl max-h-screen overflow-y-auto w-full">
             <div className="mb-14 border-b-4 border-black pb-10 flex justify-between items-start">
                <div>
                   <p className="font-mono text-[16px] font-bold mb-4 uppercase">{selectedBatch.id} • COMMENCED: {selectedBatch.startDate}</p>
                   <h1 className="text-[72px] font-bold tracking-tighter leading-none mb-4 uppercase">
                     {selectedBatch.name}
                   </h1>
                </div>
                <div className="flex gap-3">
                  {selectedBatch.status === 'WIP' && (
                    <button 
                      onClick={() => {
                        updateBatchStatus(selectedBatch.id, 'Completed');
                        setSelectedBatch({ ...selectedBatch, status: 'Completed' });
                      }}
                      className="px-10 py-5 bg-black text-white font-bold text-[20px] uppercase tracking-widest hover:invert transition-all"
                    >
                      COMPLETE PRODUCTION
                    </button>
                  )}
                </div>
             </div>

             <div className="grid grid-cols-2 gap-10 mb-14 underline-offset-8">
                 <div className="space-y-8">
                    <h5 className="text-[16px] font-bold uppercase tracking-widest border-b-2 border-black pb-2">
                       Production Output
                    </h5>
                    {selectedBatch.output.map(out => (
                      <div key={out.code} className="border-2 border-black p-6">
                        <div className="flex justify-between items-end mb-6">
                           <p className="font-bold text-[20px] tracking-tight">{out.name}</p>
                           <p className="text-[16px] font-black">
                              YIELD: {selectedBatch.status === 'Completed' ? out.targetQty : out.currentQty} / {out.targetQty}
                           </p>
                        </div>
                        <div className="h-4 w-full border-2 border-black bg-white overflow-hidden">
                           <div className="h-full bg-black transition-all duration-1000" style={{ width: selectedBatch.status === 'Completed' ? '100%' : `${(out.currentQty/out.targetQty)*100}%` }} />
                        </div>
                      </div>
                    ))}
                 </div>
                 <div className="border-4 border-black p-8 flex flex-col justify-center">
                    <div className="flex items-center gap-4 mb-6">
                       <Clock className="w-10 h-10" strokeWidth={3} />
                       <h5 className="font-bold tracking-tighter text-[32px] uppercase">Operational Efficiency</h5>
                    </div>
                    <p className="text-[18px] font-bold leading-tight uppercase underline">
                       OPTIMAL PRODUCTION IN PROGRESS. SYSTEM AUTO-VERIFIED.
                    </p>
                 </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-14">
                  <section>
                    <h3 className="text-[24px] font-bold border-b-2 border-black pb-4 mb-6 uppercase tracking-widest">
                       Inventory Consumed
                    </h3>
                    <div className="border border-black overflow-hidden bg-white">
                       <table className="w-full text-left font-bold uppercase">
                          <tbody className="divide-y divide-black">
                             {selectedBatch.rawMaterials.map(mat => (
                               <tr key={mat.code} className="hover:bg-black hover:text-white transition-colors">
                                  <td className="px-6 py-5">
                                     <p className="text-[16px]">{mat.name}</p>
                                     <p className="text-[12px] font-mono opacity-70">{mat.code}</p>
                                  </td>
                                  <td className="px-6 py-5 text-right font-mono text-[20px] tracking-tighter">
                                     -{mat.qty} UNITS
                                  </td>
                               </tr>
                             ))}
                          </tbody>
                       </table>
                    </div>
                  </section>

                  <section>
                    <h3 className="text-[24px] font-bold border-b-2 border-black pb-4 mb-6 uppercase tracking-widest">
                       Process Log
                    </h3>
                    <div className="space-y-4 font-bold uppercase">
                       <div className="flex gap-6">
                           <div className="flex flex-col items-center">
                              <div className="w-4 h-4 bg-black" />
                              <div className="w-1 h-full bg-black" />
                           </div>
                           <div className="pb-10">
                              <p className="text-[18px] border-b border-black inline-block">PRODUCTION INITIALIZED</p>
                              <p className="text-[13px] opacity-70 mt-1">{selectedBatch.startDate}</p>
                           </div>
                         </div>
                         {selectedBatch.status === 'Completed' && (
                           <div className="flex gap-6">
                             <div className="flex flex-col items-center">
                                <div className="w-4 h-4 bg-black" />
                             </div>
                             <div className="pb-10">
                                <p className="text-[18px] border-b border-black inline-block text-green-700">STOCKS DEPOSITED</p>
                                <p className="text-[13px] opacity-70 mt-1">COMPLETED ON {selectedBatch.endDate}</p>
                             </div>
                           </div>
                         )}
                    </div>
                  </section>
               </div>
          </div>
        ) : (
           <div className="flex-1 flex items-center justify-center p-8 uppercase font-bold tracking-widest">
             SELECT ACTIVE BATCH
          </div>
        )}

        {/* Add Modal */}
        {isAdding && (
          <div className="absolute inset-0 bg-white/95 flex items-center justify-center z-50 animate-in">
             <div className="border-4 border-black w-full max-w-lg p-10 bg-white relative animate-in text-black">
                <button onClick={() => setIsAdding(false)} className="absolute top-6 right-6 p-2 bg-black text-white hover:scale-110 transition-transform">
                  <X className="w-6 h-6" strokeWidth={3} />
                </button>
                <h3 className="text-[32px] font-bold tracking-tighter mb-10 uppercase">Manufacturing Entry</h3>
                
                <form onSubmit={handleAdd} className="space-y-10 uppercase">
                   <div>
                     <label className="block text-[12px] font-bold tracking-widest mb-2">Process Name</label>
                     <input required value={newBatch.name} onChange={e => setNewBatch({name: e.target.value})} type="text" className="w-full border-b-4 border-black bg-transparent py-2 text-[24px] font-bold focus:outline-none focus:bg-black focus:text-white px-2 transition-all" />
                   </div>
                   
                   <div>
                      <label className="block text-[12px] font-bold tracking-widest mb-2 mt-4">Target Product SKU</label>
                      <select required value={targetProdId} onChange={e => setTargetProdId(e.target.value)} className="w-full border-4 border-black bg-white px-4 py-4 text-[16px] font-bold uppercase focus:invert outline-none mb-4 cursor-pointer">
                         <option value="">SELECT OUTPUT SKU...</option>
                         {products.map(p => (
                            <option key={p.id} value={p.id}>{p.id} - {p.name}</option>
                         ))}
                      </select>
                   </div>

                   <div>
                      <label className="block text-[12px] font-bold tracking-widest mb-2">Yield Target</label>
                      <input required type="number" min="1" value={targetQty} onChange={e => setTargetQty(Number(e.target.value))} className="w-full border-b-4 border-black bg-transparent py-2 text-[24px] font-bold focus:outline-none focus:bg-black focus:text-white px-2 transition-all" />
                   </div>

                   <div className="pt-6">
                     <button type="submit" className="w-full py-5 bg-black text-white font-bold text-[20px] tracking-widest uppercase hover:invert transition-all">
                       Log Commencement
                     </button>
                   </div>
                </form>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
