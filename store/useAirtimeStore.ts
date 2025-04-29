
import { create } from "zustand";

interface AirtimePinStore {
  response: any | null;
  setResponse: (data: any) => void;
  clearResponse: () => void;
}

export const useAirtimePinStore = create<AirtimePinStore>((set) => ({
  response: null,
  setResponse: (data) => set({ response: data }),
  clearResponse: () => set({ response: null }),
}));
