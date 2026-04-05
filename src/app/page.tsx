'use client';

import React from 'react';
import { 
  TrendingUp, 
  Package, 
  ArrowRight,
  Activity,
  ShoppingCart
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { formatCurrency, getStatusColor } from '@/lib/utils';
import Link from 'next/link';

export default function Home() {
  const { products, sales, batches, history } = useStore();

  const totalValue = products.reduce((acc, p) => acc + (p.price * p.quantity), 0);
  const pendingSales = sales.filter(s => ['Quotation', 'Packing'].includes(s.status)).length;
  const activeWIP = batches.filter(b => b.status === 'WIP').length;
  const lowStock = products.filter(p => p.quantity <= 100).length;

  const stats = [
    { label: 'Inventory Value', value: formatCurrency(totalValue) },
    { label: 'Pending Sales', value: pendingSales.toString() },
    { label: 'Active WIP', value: activeWIP.toString() },
    { label: 'Low Stock', value: lowStock.toString() }
  ];

  const recentHistory = history.slice(0, 5);

  return (
    <div className="flex-1 p-10 md:p-14 overflow-y-auto animate-in max-w-7xl mx-auto w-full bg-white">
      <header className="mb-14 border-b-4 border-black pb-8">
        <h2 className="text-[60px] font-bold text-black tracking-tighter leading-none uppercase">Overview</h2>
        <p className="text-[18px] text-black mt-4 font-bold uppercase tracking-widest">Real-time Dashboard</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 mb-16 border-l border-t border-black">
        {stats.map((stat) => (
          <div key={stat.label} className="p-8 border-r border-b border-black">
            <p className="text-[14px] font-bold text-black uppercase tracking-widest mb-6">{stat.label}</p>
            <h3 className="text-4xl font-bold tracking-tighter text-black">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-14">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 flex flex-col">
          <div className="flex justify-between items-end mb-8 border-b-2 border-black pb-4">
            <h4 className="font-bold text-3xl tracking-tighter text-black uppercase">Recent Activity</h4>
            <Link href="/history" className="text-[16px] font-bold text-black hover:underline flex items-center gap-1 uppercase tracking-widest">
              See all <ArrowRight className="w-4 h-4" strokeWidth={3} />
            </Link>
          </div>
          <div className="border border-black overflow-hidden">
            <table className="w-full text-left uppercase text-[13px] font-bold">
               <thead className="border-b border-black bg-black text-white">
                <tr>
                  <th className="px-6 py-4 tracking-widest">Ref</th>
                  <th className="px-6 py-4 tracking-widest">Type & Party</th>
                  <th className="px-6 py-4 tracking-widest text-right">Value</th>
                  <th className="px-6 py-4 tracking-widest text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {recentHistory.map((record) => (
                  <tr key={record.id} className="hover:bg-black hover:text-white transition-colors cursor-default">
                    <td className="px-6 py-5 font-mono">{record.id}</td>
                    <td className="px-6 py-5">
                      <p className="font-bold">{record.party}</p>
                      <p className="text-[11px] opacity-70">{record.type} • {record.date}</p>
                    </td>
                    <td className="px-6 py-5 text-right">
                      {record.type === 'Manufacturing' ? `${record.total} U` : formatCurrency(record.total)}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <span className="inline-block border border-current px-2 py-1 text-[10px] whitespace-nowrap">
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-col">
          <h4 className="font-bold text-3xl tracking-tighter text-black uppercase mb-8 border-b-2 border-black pb-4">Quick Actions</h4>
          <div className="space-y-4">
            <Link href="/products" className="block border border-black p-6 hover:bg-black hover:text-white transition-all group">
              <div className="flex items-center gap-4">
                <Package className="w-8 h-8 group-hover:text-white" strokeWidth={2.5} />
                <p className="font-bold text-[18px] uppercase tracking-tighter">Add Product</p>
              </div>
            </Link>
            <Link href="/sales" className="block border border-black p-6 hover:bg-black hover:text-white transition-all group">
              <div className="flex items-center gap-4">
                <ShoppingCart className="w-8 h-8 group-hover:text-white" strokeWidth={2.5} />
                <p className="font-bold text-[18px] uppercase tracking-tighter">Create Sale</p>
              </div>
            </Link>
             <Link href="/manufacturing" className="block border border-black p-6 hover:bg-black hover:text-white transition-all group">
              <div className="flex items-center gap-4">
                <Activity className="w-8 h-8 group-hover:text-white" strokeWidth={2.5} />
                <p className="font-bold text-[18px] uppercase tracking-tighter">Start Batch</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
