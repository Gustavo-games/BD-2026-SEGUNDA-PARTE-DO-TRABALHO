import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { initialLibraryData } from '@/mocks/library';
import type { Copy, Loan, Transfer, Wait } from '@/types/library';

interface LibraryState {
  loans: Loan[];
  copies: Copy[];
  waits: Wait[];
  transfers: Transfer[];
  alerts: number[];
  returnLoan: (id: number) => void;
  transfer: (id: string, to: string) => void;
  addWait: (wait: Omit<Wait, 'id'>) => void;
  removeWait: (id: number) => void;
  toggleAlert: (id: number) => void;
  reset: () => void;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set) => ({
      ...initialLibraryData,
      returnLoan: (id) =>
        set((state) => {
          const loan = state.loans.find((item) => item.id === id);
          return {
            loans: state.loans.filter((item) => item.id !== id),
            copies: state.copies.map((copy) =>
              copy.id === loan?.code ? { ...copy, free: true } : copy,
            ),
          };
        }),
      transfer: (id, to) =>
        set((state) => {
          const copy = state.copies.find((item) => item.id === id && item.free);
          if (!copy || copy.library === to) return state;
          return {
            copies: state.copies.map((item) => (item.id === id ? { ...item, library: to } : item)),
            transfers: [
              {
                id: Date.now(),
                book: copy.book,
                code: id,
                from: copy.library,
                to,
                date: new Date().toISOString(),
              },
              ...state.transfers,
            ],
          };
        }),
      addWait: (wait) => set((state) => ({ waits: [...state.waits, { ...wait, id: Date.now() }] })),
      removeWait: (id) => set((state) => ({ waits: state.waits.filter((item) => item.id !== id) })),
      toggleAlert: (id) =>
        set((state) => ({
          alerts: state.alerts.includes(id)
            ? state.alerts.filter((item) => item !== id)
            : [...state.alerts, id],
        })),
      reset: () => set(initialLibraryData),
    }),
    { name: 'biblioteca-demo-v1' },
  ),
);
