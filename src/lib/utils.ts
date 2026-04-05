import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility to merge tailwind classes with clsx
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a number as Indian Rupee (INR)
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
}

/**
 * Returns a color-coded status badge class
 */
export function getStatusColor(status: string): string {
  const s = status.toLowerCase();
  if (['dispatched', 'completed', 'received', 'paid'].includes(s)) {
    return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200';
  }
  if (['wip', 'packing', 'processing'].includes(s)) {
    return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200';
  }
  if (['quotation', 'unpaid', 'pending'].includes(s)) {
    return 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 border-zinc-200';
  }
  if (['cancelled', 'error', 'low stock'].includes(s)) {
    return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200';
  }
  return 'bg-muted text-muted-foreground border-border';
}
