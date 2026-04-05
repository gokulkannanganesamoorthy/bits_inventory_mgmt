'use client';

import React, { useState } from 'react';
import { 
  Plus, 
  Search,
  X,
  CreditCard
} from 'lucide-react';
import { useStore, PurchaseOrder, OrderItem } from '@/store/useStore';
import { formatCurrency, getStatusColor, cn } from '@/lib/utils';

const statusStages = ['Quotation', 'Unpaid', 'Paid', 'History'];

export default function PurchasesPage() {
  const { purchases, createPurchaseOrder, updatePurchaseOrderStatus } = useStore();
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(purchases[0] || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All');

  const [isAdding, setIsAdding] = useState(false);
  const [newOrder, setNewOrder] = useState({ supplierName: '', supplierId: '', status: 'Quotation' as PurchaseOrder['status'] });
  const [cart, setCart] = useState<{name: string, code: string, price: number, qty: number}[]>([]);
  const [newItem, setNewItem] = useState({ name: '', code: '', price: 0, qty: 1 });

  const filteredOrders = purchases.filter(o => 
    (activeTab === 'All' || o.status === activeTab) &&
    (o.supplierName.toLowerCase().includes(searchQuery.toLowerCase()) || o.id.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrder.supplierName || cart.length === 0) return;
    
    const items: OrderItem[] = cart;
    const total = items.reduce((acc, i) => acc + (i.price * i.qty), 0);
    
    createPurchaseOrder({
      supplierName: newOrder.supplierName,
      supplierId: newOrder.supplierId || `SUPP-${Math.floor(Math.random() * 900 + 100)}`,
      total,
      status: newOrder.status,
      items
    });
    
    setIsAdding(false);
    setNewOrder({ supplierName: '', supplierId: '', status: 'Quotation' });
    setCart([]);
  };

  const getNextStage = (current: string) => {
    if (current === 'Quotation') return 'Unpaid';
    if (current === 'Unpaid') return 'Paid';
    if (current === 'Paid') return 'History';
    return null;
  };

  return (
    <div className="flex flex-1 h-screen overflow-hidden animate-in bg-white text-black">
      {/* Left Panel: List Section */}
      <div className="w-[360px] border-r border-black bg-white flex flex-col relative z-20">
        <div className="p-8 pb-4 border-b border-black">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-[40px] font-bold tracking-tighter leading-none uppercase">Purchases</h2>
            <button onClick={() => setIsAdding(true)} className="w-10 h-10 bg-black text-white flex items-center justify-center hover:scale-110 transition-transform">
              <Plus className="w-6 h-6" strokeWidth={3} />
            </button>
          </div>
          
          <div className="relative group mb-6">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-black" strokeWidth={2.5} />
            <input 
              type="text" 
              placeholder="SEARCH SUPPLIERS..." 
              className="w-full bg-white border-2 border-black py-3 pl-10 pr-4 text-[13px] font-bold uppercase focus:outline-none focus:bg-black focus:text-white transition-all placeholder:text-black/50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar pb-2">
            {['All', ...statusStages].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-3 py-1.5 border-2 border-black text-[11px] font-black uppercase tracking-widest transition-all",
                  activeTab === tab ? "bg-black text-white" : "bg-white text-black hover:bg-black/5"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredOrders.map((order) => (
            <button
              key={order.id}
              onClick={() => setSelectedOrder(order)}
              className={cn(
                "w-full px-8 py-6 text-left border-b border-black transition-all uppercase",
                selectedOrder?.id === order.id ? "bg-black text-white" : "hover:bg-black/5"
              )}
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-[18px] tracking-tighter truncate pr-4">{order.supplierName}</h4>
                <span className="font-mono text-[11px] mt-1">{order.id}</span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <p className="text-[15px] font-bold">{formatCurrency(order.total)}</p>
                <span className="text-[10px] font-black tracking-widest border border-current px-2 py-0.5">
                  {order.status}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Panel: Detail Section */}
      <div className="flex-1 flex flex-col relative z-0 bg-white">
        {selectedOrder ? (
          <div className="p-14 max-w-5xl max-h-screen overflow-y-auto w-full">
             <div className="mb-14 border-b-4 border-black pb-10 flex justify-between items-start">
                <div>
                   <p className="font-mono text-[16px] font-bold text-black mb-4 uppercase">{selectedOrder.id} • {selectedOrder.date}</p>
                   <h1 className="text-[72px] font-bold text-black tracking-tighter leading-none mb-4 uppercase">
                     {selectedOrder.supplierName}
                   </h1>
                   <div className="flex gap-2">
                      <span className="text-[12px] font-black tracking-widest border-2 border-black px-4 py-1 uppercase">
                        {selectedOrder.status}
                      </span>
                   </div>
                </div>
                <div className="text-right">
                  <p className="text-[14px] font-bold text-black uppercase tracking-widest mb-2">Order Value</p>
                  <p className="text-[60px] font-bold tracking-tighter text-black leading-none">{formatCurrency(selectedOrder.total)}</p>
                </div>
             </div>

             <div className="flex gap-6 mb-14">
               {selectedOrder.status === 'Unpaid' && (
                 <button 
                   onClick={() => {
                     updatePurchaseOrderStatus(selectedOrder.id, 'Paid');
                     setSelectedOrder({ ...selectedOrder, status: 'Paid' });
                   }}
                   className="flex-1 py-5 bg-black text-white font-bold text-[20px] uppercase tracking-widest hover:invert transition-all flex justify-center items-center gap-4"
                 >
                   <CreditCard className="w-8 h-8" strokeWidth={3} /> Mark as Paid
                 </button>
               )}
               {getNextStage(selectedOrder.status) && selectedOrder.status !== 'Unpaid' && (
                 <button 
                   onClick={() => {
                     updatePurchaseOrderStatus(selectedOrder.id, getNextStage(selectedOrder.status)!);
                     setSelectedOrder({ ...selectedOrder, status: getNextStage(selectedOrder.status)! });
                   }}
                   className="flex-1 py-5 border-4 border-black bg-white text-black font-bold text-[20px] uppercase tracking-widest hover:bg-black hover:text-white transition-all"
                 >
                   Next Stage: {getNextStage(selectedOrder.status)}
                 </button>
               )}
             </div>

             <div>
                <h3 className="text-[24px] font-bold mb-8 tracking-widest uppercase border-b-2 border-black pb-4">Raw Inventory Log</h3>
                <div className="border border-black overflow-hidden bg-white">
                   <table className="w-full text-left uppercase text-[13px] font-bold bg-white">
                     <thead className="bg-black text-white border-b border-black">
                       <tr>
                         <th className="px-6 py-4 tracking-widest">SKU</th>
                         <th className="px-6 py-4 tracking-widest">Name</th>
                         <th className="px-6 py-4 tracking-widest text-right">Qty</th>
                         <th className="px-6 py-4 tracking-widest text-right">U-Cost</th>
                         <th className="px-6 py-4 tracking-widest text-right">Subtotal</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-black">
                        {selectedOrder.items.map((item, i) => (
                           <tr key={i} className="hover:bg-black hover:text-white transition-colors cursor-default">
                              <td className="px-6 py-5 font-mono opacity-70">{item.code}</td>
                              <td className="px-6 py-5 font-bold">{item.name}</td>
                              <td className="px-6 py-5 text-right font-mono">{item.qty}</td>
                              <td className="px-6 py-5 text-right font-mono">{formatCurrency(item.price)}</td>
                              <td className="px-6 py-5 text-right font-black">{formatCurrency(item.price * item.qty)}</td>
                           </tr>
                        ))}
                     </tbody>
                   </table>
                </div>
             </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8 uppercase font-bold tracking-widest">
             SELECT A PURCHASE ORDER
          </div>
        )}

        {/* Add Modal */}
        {isAdding && (
          <div className="absolute inset-0 bg-white/95 flex items-center justify-center z-50 animate-in">
             <div className="border-4 border-black w-full max-w-2xl max-h-[90vh] overflow-y-auto p-10 bg-white relative animate-in text-black">
                <button onClick={() => setIsAdding(false)} className="absolute top-6 right-6 p-2 bg-black text-white hover:scale-110 transition-transform">
                  <X className="w-6 h-6" strokeWidth={3} />
                </button>
                <h3 className="text-[32px] font-bold tracking-tighter mb-10 uppercase">Procurement Log</h3>
                
                <form onSubmit={handleAdd} className="space-y-10 uppercase">
                   <div className="grid grid-cols-2 gap-8">
                     <div>
                       <label className="block text-[12px] font-bold tracking-widest mb-2">Supplier</label>
                       <input required value={newOrder.supplierName} onChange={e => setNewOrder({...newOrder, supplierName: e.target.value})} type="text" className="w-full border-b-2 border-black bg-transparent py-2 text-[20px] font-bold focus:outline-none focus:bg-black focus:text-white px-2 transition-all" />
                     </div>
                     <div>
                       <label className="block text-[12px] font-bold tracking-widest mb-2">Stage</label>
                       <select value={newOrder.status} onChange={e => setNewOrder({...newOrder, status: e.target.value as any})} className="w-full border-b-2 border-black bg-white py-2 text-[18px] font-bold focus:outline-none focus:bg-black focus:text-white px-2 transition-all appearance-none cursor-pointer">
                          <option value="Quotation">Quotation</option>
                          <option value="Unpaid">Unpaid</option>
                          <option value="Paid">Paid</option>
                       </select>
                     </div>
                   </div>
                   
                   <div>
                      <h4 className="text-[20px] font-bold mb-6 tracking-widest border-b-2 border-black pb-4">Raw Items</h4>
                      <div className="flex gap-4 mb-8 items-end">
                         <div className="flex-1">
                            <label className="block text-[11px] font-bold mb-1">Name</label>
                            <input value={newItem.name} onChange={e=>setNewItem({...newItem, name: e.target.value})} className="w-full border-b border-black py-2 focus:bg-black focus:text-white px-2 transition-all uppercase text-[13px] font-bold" />
                         </div>
                         <div className="w-24">
                            <label className="block text-[11px] font-bold mb-1">SKU</label>
                            <input value={newItem.code} onChange={e=>setNewItem({...newItem, code: e.target.value})} className="w-full border-b border-black py-2 focus:bg-black focus:text-white px-2 transition-all uppercase text-[13px] font-bold" />
                         </div>
                         <div className="w-24">
                            <label className="block text-[11px] font-bold mb-1">Price</label>
                            <input type="number" value={newItem.price || ''} onChange={e=>setNewItem({...newItem, price: Number(e.target.value)})} className="w-full border-b border-black py-2 focus:bg-black focus:text-white px-2 transition-all uppercase text-[13px] font-bold" />
                         </div>
                         <button type="button" onClick={() => {
                            if (newItem.name && newItem.price > 0 && newItem.qty > 0) {
                               setCart([...cart, newItem]);
                               setNewItem({ name: '', code: '', price: 0, qty: 1 });
                            }
                         }} className="px-6 py-2 bg-black text-white hover:invert border border-black font-bold text-[12px] uppercase">ADD ITEM</button>
                      </div>

                      <div className="space-y-0 border-t border-black">
                         {cart.map((item, i) => (
                            <div key={i} className="flex justify-between items-center border-b border-black p-4 bg-white hover:bg-black hover:text-white transition-all group">
                               <div>
                                 <p className="font-bold text-[16px]">{item.name}</p>
                                 <p className="text-[12px] font-mono opacity-100 group-hover:text-white">{formatCurrency(item.price)} each • Qty: {item.qty}</p>
                               </div>
                               <button type="button" onClick={() => setCart(cart.filter((_, idx) => idx !== i))} className="bg-black text-white p-2 hover:bg-white hover:text-black border border-black group-hover:bg-white group-hover:text-black transition-all">
                                 <X className="w-5 h-5" strokeWidth={3} />
                               </button>
                            </div>
                         ))}
                      </div>
                   </div>

                   <div className="pt-10 border-t-2 border-black flex justify-between items-center">
                     <p className="text-[32px] font-bold tracking-tighter uppercase">Total: {formatCurrency(cart.reduce((acc, c) => acc + (c.price * c.qty), 0))}</p>
                     <button type="submit" disabled={cart.length === 0} className="px-12 py-5 bg-black text-white font-bold text-[20px] uppercase tracking-widest hover:invert disabled:opacity-30 transition-all">
                       Save Procurement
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
