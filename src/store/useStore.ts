import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export type Product = {
  id: string;
  name: string;
  description: string;
  weight: string;
  price: number;
  quantity: number;
  lastUpdated: string;
};

export type OrderItem = {
  code: string;
  name: string;
  qty: number;
  price: number;
};

export type SalesOrder = {
  id: string;
  customerId: string;
  customerName: string;
  date: string;
  total: number;
  status: 'Quotation' | 'Packing' | 'Dispatch' | 'History';
  items: OrderItem[];
};

export type PurchaseOrder = {
  id: string;
  supplierId: string;
  supplierName: string;
  date: string;
  total: number;
  status: 'Quotation' | 'Paid' | 'Unpaid' | 'History';
  items: OrderItem[];
};

export type Batch = {
  id: string;
  name: string;
  status: 'WIP' | 'Completed';
  startDate: string;
  endDate: string;
  rawMaterials: { code: string; name: string; qty: number }[];
  output: { code: string; name: string; targetQty: number; currentQty: number }[];
};

export type HistoryRecord = {
  id: string;
  type: 'Sale' | 'Purchase' | 'Manufacturing';
  party: string;
  date: string;
  total: number;
  status: string;
};

interface StoreState {
  products: Product[];
  sales: SalesOrder[];
  purchases: PurchaseOrder[];
  batches: Batch[];
  history: HistoryRecord[];

  addProduct: (product: Omit<Product, 'id' | 'lastUpdated'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  createSalesOrder: (order: Omit<SalesOrder, 'id' | 'date'>) => void;
  updateSalesOrderStatus: (id: string, status: SalesOrder['status']) => void;

  createPurchaseOrder: (order: Omit<PurchaseOrder, 'id' | 'date'>) => void;
  updatePurchaseOrderStatus: (id: string, status: PurchaseOrder['status']) => void;

  createBatch: (batch: Omit<Batch, 'id' | 'startDate' | 'endDate' | 'status'>) => void;
  updateBatchStatus: (id: string, status: Batch['status']) => void;
}

const getToday = () => {
    return new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const useStore = create<StoreState>((set) => ({
  products: [
    { id: 'PRD-001', name: 'Standard Solar Mount', description: 'Universal mounting kit for standard solar panels (250W-450W). Zinc-coated steel.', weight: '12.5 kg', price: 4200.00, quantity: 450, lastUpdated: '4 Apr 2026' },
    { id: 'PRD-002', name: 'Heavy Duty Rail (4m)', description: 'Reinforced 4-meter aluminum alloy rail.', weight: '8.2 kg', price: 1850.00, quantity: 1200, lastUpdated: '4 Apr 2026' },
  ],
  sales: [
    { id: 'SO-1024', customerId: 'CUST-001', customerName: 'Aditya Solar Systems', date: '5 Apr 2026', total: 100800.00, status: 'Dispatch', items: [
      { code: 'PRD-001', name: 'Standard Solar Mount', qty: 24, price: 4200.00 },
    ]},
  ],
  purchases: [
    { id: 'PO-582', supplierId: 'SUPP-001', supplierName: 'Tata Steel Ltd', date: '4 Apr 2026', total: 890000.00, status: 'Paid', items: [
      { code: 'RAW-001', name: 'Aluminium Alloy Rail (Raw)', qty: 500, price: 1500.00 },
    ]},
  ],
  batches: [
    { 
        id: 'BATCH-42', 
        name: 'Solar Panel Mounts (6kW)', 
        status: 'WIP', 
        startDate: '3 Apr 2026', 
        endDate: '-', 
        rawMaterials: [
            { code: 'RAW-001', name: 'Aluminium Alloy Rail (Raw)', qty: 200 },
        ],
        output: [
            { code: 'PRD-001', name: 'Standard Solar Mount', targetQty: 100, currentQty: 65 },
        ]
    }
  ],
  history: [
    { id: 'SO-1022', type: 'Sale', party: 'Aditya Solar Systems', date: '1 Apr 2026', total: 85000.00, status: 'Completed' },
  ],

  addProduct: (productData) => set((state) => {
    const id = `PRD-${Math.floor(Math.random() * 900 + 100)}`;
    return {
      products: [...state.products, { ...productData, id, lastUpdated: getToday() }]
    };
  }),

  updateProduct: (id, updates) => set((state) => ({
    products: state.products.map(p => p.id === id ? { ...p, ...updates, lastUpdated: getToday() } : p)
  })),

  deleteProduct: (id) => set((state) => ({
    products: state.products.filter(p => p.id !== id)
  })),

  createSalesOrder: (orderData) => set((state) => {
    const id = `SO-${Math.floor(Math.random() * 9000 + 1000)}`;
    const newOrder: SalesOrder = { ...orderData, id, date: getToday() };
    
    // Deduct stock immediately if not just a quotation
    let updatedProducts = [...state.products];
    if (newOrder.status !== 'Quotation') {
        orderData.items.forEach(item => {
            updatedProducts = updatedProducts.map(p => 
                p.id === item.code ? { ...p, quantity: Math.max(0, p.quantity - item.qty), lastUpdated: getToday() } : p
            );
        });
    }

    return {
      sales: [newOrder, ...state.sales],
      products: updatedProducts,
      history: [{ id: newOrder.id, type: 'Sale', party: newOrder.customerName, date: newOrder.date, total: newOrder.total, status: newOrder.status }, ...state.history]
    };
  }),

  updateSalesOrderStatus: (id, status) => set((state) => {
    return {
        sales: state.sales.map(s => s.id === id ? { ...s, status } : s),
        history: state.history.map(h => h.id === id ? { ...h, status } : h)
    };
  }),

  createPurchaseOrder: (orderData) => set((state) => {
    const id = `PO-${Math.floor(Math.random() * 900 + 100)}`;
    const newOrder: PurchaseOrder = { ...orderData, id, date: getToday() };
    return {
      purchases: [newOrder, ...state.purchases],
      history: [{ id: newOrder.id, type: 'Purchase', party: newOrder.supplierName, date: newOrder.date, total: newOrder.total, status: newOrder.status }, ...state.history]
    };
  }),

  updatePurchaseOrderStatus: (id, status) => set((state) => {
    return {
        purchases: state.purchases.map(s => s.id === id ? { ...s, status } : s),
        history: state.history.map(h => h.id === id ? { ...h, status } : h)
    };
  }),

  createBatch: (batchData) => set((state) => {
    const id = `BATCH-${Math.floor(Math.random() * 90 + 10)}`;
    const newBatch: Batch = { ...batchData, id, status: 'WIP', startDate: getToday(), endDate: '-' };
    return {
        batches: [newBatch, ...state.batches],
        history: [{ id: newBatch.id, type: 'Manufacturing', party: newBatch.name, date: newBatch.startDate, total: newBatch.output.reduce((acc, out) => acc + out.targetQty, 0), status: 'WIP' }, ...state.history]
    };
  }),

  updateBatchStatus: (id, status) => set((state) => {
    let updatedProducts = [...state.products];
    const batch = state.batches.find(b => b.id === id);

    if (status === 'Completed' && batch) {
        batch.output.forEach(item => {
            updatedProducts = updatedProducts.map(p => 
                p.id === item.code ? { ...p, quantity: p.quantity + item.targetQty, lastUpdated: getToday() } : p
            );
        });
    }

    return {
        batches: state.batches.map(b => b.id === id ? { ...b, status, endDate: status === 'Completed' ? getToday() : b.endDate } : b),
        products: updatedProducts,
        history: state.history.map(h => h.id === id ? { ...h, status } : h)
    };
  }),
}));
