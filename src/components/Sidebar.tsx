'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Truck, 
  Factory, 
  History,
  Mountain,
  UserCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { name: 'Products', icon: Package, path: '/products' },
  { name: 'Sales Orders', icon: ShoppingCart, path: '/sales' },
  { name: 'Purchases', icon: Truck, path: '/purchases' },
  { name: 'Manufacturing', icon: Factory, path: '/manufacturing' },
  { name: 'History', icon: History, path: '/history' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[260px] h-screen border-r border-black bg-white flex flex-col sticky top-0 z-50">
      <div className="p-8 pt-10">
        <div className="flex items-center gap-2 mb-1">
          <Mountain className="w-6 h-6 text-black" strokeWidth={2.5} />
          <h1 className="font-bold text-2xl tracking-tighter text-black leading-none">
            Sunmount
          </h1>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.name}
              href={item.path}
              className={cn(
                "group flex items-center gap-3 px-4 py-2.5 transition-all duration-200 text-sm font-bold",
                isActive 
                  ? "bg-black text-white" 
                  : "text-black hover:bg-black/5"
              )}
            >
              <item.icon className={cn("w-[20px] h-[20px]", isActive ? "text-white" : "text-black")} strokeWidth={isActive ? 2.5 : 2} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-6 mt-auto border-t border-black">
        <div className="flex items-center gap-3">
          <UserCircle className="w-10 h-10 text-black" strokeWidth={1} />
          <div>
            <p className="text-sm font-bold tracking-tight text-black">Admin</p>
            <p className="text-[11px] text-black uppercase tracking-wider font-bold">PRO</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
