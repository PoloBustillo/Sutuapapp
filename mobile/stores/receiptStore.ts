import { Receipt, OCRResult } from '@/types';

interface ReceiptState {
  receipts: Receipt[];
  currentReceipt: Receipt | null;
  ocrResult: OCRResult | null;
  setReceipts: (receipts: Receipt[]) => void;
  addReceipt: (receipt: Receipt) => void;
  setCurrentReceipt: (receipt: Receipt | null) => void;
  setOcrResult: (result: OCRResult | null) => void;
  updateReceipt: (id: string, updates: Partial<Receipt>) => void;
}

export const useReceiptStore = create<ReceiptState>()((set) => ({
  receipts: [],
  currentReceipt: null,
  ocrResult: null,
  setReceipts: (receipts) => set({ receipts }),
  addReceipt: (receipt) => set((state) => ({ receipts: [receipt, ...state.receipts] })),
  setCurrentReceipt: (receipt) => set({ currentReceipt: receipt }),
  setOcrResult: (result) => set({ ocrResult: result }),
  updateReceipt: (id, updates) =>
    set((state) => ({
      receipts: state.receipts.map((r) => (r.id === id ? { ...r, ...updates } : r)),
    })),
}));
