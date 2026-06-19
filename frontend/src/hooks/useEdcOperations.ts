import { useApi } from './useApi';

interface CatalogResponse {
  items: Array<{
    id: string;
    name: string;
    description: string;
    policyId?: string;
  }>;
}

export function useEdcOperations() {
  const { get, post } = useApi();

  const health = async () => get<{ status: string }>('/health');

  const discoverCatalog = async (providerEdcUrl: string) =>
    post<CatalogResponse>('/catalog', {
      'provider-edc-url': providerEdcUrl,
    });

  const initiateNegotiation = async (payload: {
    assetId: string;
    policyId: string;
    providerEdcUrl: string;
    consumerConnectorUrl: string;
  }) =>
    post<{ 'negotiation-id': string }>('/negotiate', {
      'asset-id': payload.assetId,
      'policy-id': payload.policyId,
      'provider-edc-url': payload.providerEdcUrl,
      'consumer-connector-url': payload.consumerConnectorUrl,
    });

  const getNegotiationStatus = async (negotiationId: string, consumerConnectorUrl: string) =>
    get<Record<string, unknown>>(`/negotiate/${negotiationId}`, {
      consumerConnectorUrl,
    });

  const initiateTransfer = async (payload: {
    assetId: string;
    contractId: string;
    providerEdcUrl: string;
    consumerConnectorUrl: string;
    destinationPath: string;
  }) =>
    post<{ 'transfer-id': string }>('/transfer', {
      'asset-id': payload.assetId,
      'contract-id': payload.contractId,
      'provider-edc-url': payload.providerEdcUrl,
      'consumer-connector-url': payload.consumerConnectorUrl,
      'destination-path': payload.destinationPath,
    });

  const getTransferStatus = async (transferId: string, consumerConnectorUrl: string) =>
    get<Record<string, unknown>>(`/transfer/${transferId}`, {
      consumerConnectorUrl,
    });

  return {
    health,
    discoverCatalog,
    initiateNegotiation,
    getNegotiationStatus,
    initiateTransfer,
    getTransferStatus,
  };
}
