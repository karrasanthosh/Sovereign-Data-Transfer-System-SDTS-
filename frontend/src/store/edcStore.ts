import { create } from 'zustand';
import type { CatalogItem } from '../api/edcApi';

export interface EdcState {
  // Configuration
  providerEdcUrl: string;
  consumerConnectorUrl: string;
  setProviderEdcUrl: (url: string) => void;
  setConsumerConnectorUrl: (url: string) => void;

  // Catalog
  catalogItems: CatalogItem[];
  setCatalogItems: (items: CatalogItem[]) => void;
  selectedCatalogItem: CatalogItem | null;
  setSelectedCatalogItem: (item: CatalogItem | null) => void;

  // Negotiation
  negotiationId: string | null;
  negotiationStatus: Record<string, unknown> | null;
  setNegotiationId: (id: string | null) => void;
  setNegotiationStatus: (status: Record<string, unknown> | null) => void;

  // Transfer
  transferId: string | null;
  transferStatus: Record<string, unknown> | null;
  contractId: string | null;
  setTransferId: (id: string | null) => void;
  setTransferStatus: (status: Record<string, unknown> | null) => void;
  setContractId: (id: string | null) => void;

  // UI State
  currentStep: 'config' | 'catalog' | 'negotiate' | 'transfer' | 'complete';
  setCurrentStep: (step: EdcState['currentStep']) => void;

  // Loading and errors
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;

  // Reset
  reset: () => void;
}

const initialState = {
  providerEdcUrl: 'http://localhost:8181',
  consumerConnectorUrl: 'http://localhost:9191',
  catalogItems: [],
  selectedCatalogItem: null,
  negotiationId: null,
  negotiationStatus: null,
  transferId: null,
  transferStatus: null,
  contractId: null,
  currentStep: 'config' as const,
  isLoading: false,
  error: null,
};

export const useEdcStore = create<EdcState>((set) => ({
  ...initialState,

  setProviderEdcUrl: (url) => set({ providerEdcUrl: url }),
  setConsumerConnectorUrl: (url) => set({ consumerConnectorUrl: url }),

  setCatalogItems: (items) => set({ catalogItems: items }),
  setSelectedCatalogItem: (item) => set({ selectedCatalogItem: item }),

  setNegotiationId: (id) => set({ negotiationId: id }),
  setNegotiationStatus: (status) => set({ negotiationStatus: status }),

  setTransferId: (id) => set({ transferId: id }),
  setTransferStatus: (status) => set({ transferStatus: status }),
  setContractId: (id) => set({ contractId: id }),

  setCurrentStep: (step) => set({ currentStep: step }),

  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  reset: () => set(initialState),
}));
