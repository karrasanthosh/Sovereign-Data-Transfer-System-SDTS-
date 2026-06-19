import apiClient from './client';

export interface CatalogItem {
  id: string;
  name: string;
  description: string;
  policyId?: string;
  properties?: Record<string, unknown>;
  assetTypes?: string[];
}

export interface CatalogResponse {
  items: CatalogItem[];
}

export interface NegotiationRequest {
  'asset-id': string;
  'policy-id': string;
  'provider-edc-url': string;
  'consumer-connector-url': string;
}

export interface NegotiationResponse {
  'negotiation-id': string;
}

export interface TransferRequest {
  'asset-id': string;
  'contract-id': string;
  'provider-edc-url': string;
  'consumer-connector-url': string;
  'destination-path': string;
}

export interface TransferResponse {
  'transfer-id': string;
}

export const edcApi = {
  // Health check
  health: () => apiClient.get('/health'),

  // Catalog operations
  getCatalog: (providerUrl: string) =>
    apiClient.post<CatalogResponse>('/catalog', {
      'provider-edc-url': providerUrl,
    }),

  // Negotiation operations
  initiateNegotiation: (data: NegotiationRequest) =>
    apiClient.post<NegotiationResponse>('/negotiate', data),

  getNegotiationStatus: (negotiationId: string, consumerUrl: string) =>
    apiClient.get(`/negotiate/${negotiationId}`, {
      params: { consumerConnectorUrl: consumerUrl },
    }),

  // Transfer operations
  initiateTransfer: (data: TransferRequest) =>
    apiClient.post<TransferResponse>('/transfer', data),

  getTransferStatus: (transferId: string, consumerUrl: string) =>
    apiClient.get(`/transfer/${transferId}`, {
      params: { consumerConnectorUrl: consumerUrl },
    }),
};
