export type ConnectorType = 'provider' | 'consumer';

export type ConnectorStatus = 'running' | 'stopped';

export type AuditLevel = 'info' | 'success' | 'warning' | 'error';

export interface EdcConnector {
  id: string;
  name: string;
  type: ConnectorType;
  baseUrl: string;
  description: string;
  status: ConnectorStatus;
  createdAt: string;
}

export interface AssetRecord {
  id: string;
  name: string;
  description: string;
  policyId: string;
  sourceConnectorId: string;
  discoveredAt: string;
  transferred: boolean;
}

export interface TransferRecord {
  id: string;
  assetId: string;
  assetName: string;
  providerConnectorId: string;
  consumerConnectorId: string;
  state: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  level: AuditLevel;
  module: string;
  event: string;
  description: string;
  connectorName?: string;
  createdAt: string;
}
