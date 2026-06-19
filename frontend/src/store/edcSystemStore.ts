import { create } from 'zustand';
import type { AssetRecord, AuditLogEntry, EdcConnector, TransferRecord } from '../types/edc';

const nowIso = () => new Date().toISOString();

const createAuditId = () => `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const initialConnectors: EdcConnector[] = [
  {
    id: 'provider-local',
    name: 'Provider Local',
    type: 'provider',
    baseUrl: 'http://localhost:8181',
    description: 'Local mock provider connector',
    status: 'running',
    createdAt: nowIso(),
  },
  {
    id: 'consumer-local',
    name: 'Consumer Local',
    type: 'consumer',
    baseUrl: 'http://localhost:9191',
    description: 'Local mock consumer connector',
    status: 'running',
    createdAt: nowIso(),
  },
];

const initialAuditLogs: AuditLogEntry[] = [
  {
    id: createAuditId(),
    level: 'info',
    module: 'System',
    event: 'Boot',
    description: 'Data Space OS initialized with local provider and consumer connectors.',
    createdAt: nowIso(),
  },
];

interface DiscoveryContext {
  providerId: string;
  consumerId: string;
  discoveredAt: string;
}

interface EdcSystemState {
  connectors: EdcConnector[];
  assets: AssetRecord[];
  transfers: TransferRecord[];
  auditLogs: AuditLogEntry[];
  activeDiscovery: DiscoveryContext | null;
  isDiscovering: boolean;
  lastDiscoveryMessage: string;
  addConnector: (connector: Omit<EdcConnector, 'id' | 'createdAt' | 'status'>) => void;
  markConnectorRunning: (id: string) => void;
  markConnectorStopped: (id: string) => void;
  setDiscoveryContext: (context: DiscoveryContext | null) => void;
  setDiscovering: (value: boolean) => void;
  setLastDiscoveryMessage: (message: string) => void;
  addAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'createdAt'>) => void;
  upsertAssets: (providerId: string, incoming: Array<{ id: string; name: string; description: string; policyId?: string }>) => void;
  addTransfer: (transfer: Omit<TransferRecord, 'createdAt'>) => void;
}

export const useEdcSystemStore = create<EdcSystemState>((set) => ({
  connectors: initialConnectors,
  assets: [],
  transfers: [],
  auditLogs: initialAuditLogs,
  activeDiscovery: null,
  isDiscovering: false,
  lastDiscoveryMessage: 'Select Provider and Consumer to initialize discovery.',

  addConnector: (connector) =>
    set((state) => {
      const idBase = connector.name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      const id = `${idBase || 'connector'}-${state.connectors.length + 1}`;
      const connectorName = connector.name.trim();

      return {
        connectors: [
          ...state.connectors,
          {
            ...connector,
            id,
            status: 'stopped',
            createdAt: nowIso(),
          },
        ],
        auditLogs: [
          {
            id: createAuditId(),
            level: 'success',
            module: 'Home',
            event: 'Connector Created',
            description: `Created ${connector.type} connector ${connectorName} with base URL ${connector.baseUrl}.`,
            connectorName,
            createdAt: nowIso(),
          },
          ...state.auditLogs,
        ],
      };
    }),

  markConnectorRunning: (id) =>
    set((state) => {
      const connector = state.connectors.find((item) => item.id === id);
      return {
        connectors: state.connectors.map((item) =>
          item.id === id ? { ...item, status: 'running' } : item
        ),
        auditLogs: [
          {
            id: createAuditId(),
            level: 'info',
            module: 'Home',
            event: 'Connector Started',
            description: `Connector ${connector?.name ?? id} was started.`,
            connectorName: connector?.name,
            createdAt: nowIso(),
          },
          ...state.auditLogs,
        ],
      };
    }),

  markConnectorStopped: (id) =>
    set((state) => {
      const connector = state.connectors.find((item) => item.id === id);
      return {
        connectors: state.connectors.map((item) =>
          item.id === id ? { ...item, status: 'stopped' } : item
        ),
        auditLogs: [
          {
            id: createAuditId(),
            level: 'warning',
            module: 'Home',
            event: 'Connector Stopped',
            description: `Connector ${connector?.name ?? id} was stopped.`,
            connectorName: connector?.name,
            createdAt: nowIso(),
          },
          ...state.auditLogs,
        ],
      };
    }),

  setDiscoveryContext: (context) => set({ activeDiscovery: context }),
  setDiscovering: (value) => set({ isDiscovering: value }),
  setLastDiscoveryMessage: (message) => set({ lastDiscoveryMessage: message }),

  addAuditLog: (entry) =>
    set((state) => ({
      auditLogs: [
        {
          ...entry,
          id: createAuditId(),
          createdAt: nowIso(),
        },
        ...state.auditLogs,
      ],
    })),

  upsertAssets: (providerId, incoming) =>
    set((state) => {
      const indexed = new Map(state.assets.map((asset) => [asset.id, asset]));
      incoming.forEach((item) => {
        indexed.set(item.id, {
          id: item.id,
          name: item.name,
          description: item.description,
          policyId: item.policyId ?? 'urn:policy:default',
          sourceConnectorId: providerId,
          discoveredAt: nowIso(),
          transferred: indexed.get(item.id)?.transferred ?? false,
        });
      });

      return {
        assets: Array.from(indexed.values()),
        auditLogs: [
          {
            id: createAuditId(),
            level: 'success',
            module: 'Catalog',
            event: 'Catalog Discovered',
            description: `Loaded ${incoming.length} assets from provider connector ${providerId}.`,
            connectorName: providerId,
            createdAt: nowIso(),
          },
          ...state.auditLogs,
        ],
      };
    }),

  addTransfer: (transfer) =>
    set((state) => {
      const updatedAssets = state.assets.map((asset) =>
        asset.id === transfer.assetId ? { ...asset, transferred: true } : asset
      );
      return {
        transfers: [...state.transfers, { ...transfer, createdAt: nowIso() }],
        assets: updatedAssets,
        auditLogs: [
          {
            id: createAuditId(),
            level: 'success',
            module: 'Catalog',
            event: 'Transfer Completed',
            description: `Transfer ${transfer.id} completed for ${transfer.assetName} using state ${transfer.state}.`,
            connectorName: transfer.providerConnectorId,
            createdAt: nowIso(),
          },
          ...state.auditLogs,
        ],
      };
    }),
}));
