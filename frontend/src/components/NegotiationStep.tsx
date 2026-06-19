import React, { useEffect } from 'react';
import { Loader, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { useEdcStore } from '../store/edcStore';
import { edcApi } from '../api/edcApi';
import clsx from 'clsx';

let pollIntervalId: ReturnType<typeof setInterval> | null = null;

export const NegotiationStep: React.FC<{
  onNext: () => void;
  onBack: () => void;
}> = ({ onNext, onBack }) => {
  const {
    providerEdcUrl,
    consumerConnectorUrl,
    selectedCatalogItem,
    negotiationId,
    negotiationStatus,
    setNegotiationId,
    setNegotiationStatus,
    setContractId,
    isLoading,
    setIsLoading,
    error,
    setError,
  } = useEdcStore();

  useEffect(() => {
    return () => {
      if (pollIntervalId) clearInterval(pollIntervalId);
    };
  }, []);

  const handleInitiateNegotiation = async () => {
    if (!selectedCatalogItem) {
      setError('No catalog item selected');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await edcApi.initiateNegotiation({
        'asset-id': selectedCatalogItem.id,
        'policy-id': selectedCatalogItem.policyId || 'urn:policy:default',
        'provider-edc-url': providerEdcUrl,
        'consumer-connector-url': consumerConnectorUrl,
      });

      const nId = response.data['negotiation-id'];
      setNegotiationId(nId);

      const interval = setInterval(() => {
        pollNegotiationStatus(nId);
      }, 2000);
      pollIntervalId = interval;
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to initiate negotiation');
    } finally {
      setIsLoading(false);
    }
  };

  const pollNegotiationStatus = async (nId: string) => {
    try {
      const response = await edcApi.getNegotiationStatus(nId, consumerConnectorUrl);
      setNegotiationStatus(response.data);

      // Check if negotiation is finalized
      const state = response.data?.state as string | undefined;
      if (state === 'AGREED') {
        if (pollIntervalId) clearInterval(pollIntervalId);
        pollIntervalId = null;
        // Extract contract ID
        if (response.data?.['contractAgreement']?.['id']) {
          setContractId(response.data['contractAgreement']['id']);
        }
      } else if (state === 'DECLINED' || state === 'FAILED' || state === 'ERROR') {
        if (pollIntervalId) clearInterval(pollIntervalId);
        pollIntervalId = null;
        setError(`Negotiation failed: ${state}`);
      }
    } catch (err) {
      console.error('Error polling negotiation status:', err);
    }
  };

  const handleNext = () => {
    if (negotiationStatus?.state !== 'AGREED') {
      setError('Negotiation must be in AGREED state to proceed');
      return;
    }
    onNext();
  };

  const getStatusColor = (state?: string) => {
    switch (state) {
      case 'AGREED':
        return 'text-green-600 bg-green-50';
      case 'PENDING':
      case 'PROCESSING':
        return 'text-blue-600 bg-blue-50';
      case 'DECLINED':
      case 'FAILED':
      case 'ERROR':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (state?: string) => {
    switch (state) {
      case 'AGREED':
        return <CheckCircle className="w-5 h-5" />;
      case 'PENDING':
      case 'PROCESSING':
        return <Loader className="w-5 h-5 animate-spin" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Contract Negotiation</h2>
        <p className="text-gray-600">
          Negotiate access terms with the Provider for asset: {selectedCatalogItem?.name}
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      <div className="mb-6">
        <button
          onClick={handleInitiateNegotiation}
          disabled={isLoading || !!negotiationId}
          className="px-6 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:bg-gray-400 transition active:scale-95 flex items-center gap-2"
        >
          {isLoading && <Loader className="w-4 h-4 animate-spin" />}
          {negotiationId ? 'Negotiation initiated' : 'Initiate Negotiation'}
        </button>
      </div>

      {negotiationId && (
        <div className="mb-6 space-y-4">
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <p className="text-sm text-gray-600">
              <strong>Negotiation ID:</strong> {negotiationId.substring(0, 40)}...
            </p>
          </div>

          {negotiationStatus && (
            <div className={clsx('p-4 border-2 rounded-lg', getStatusColor(negotiationStatus?.state as string | undefined))}>
              <div className="flex items-center gap-3">
                {getStatusIcon(negotiationStatus?.state as string | undefined)}
                <div>
                  <p className="font-semibold">
                    State: {String(negotiationStatus?.state) || 'Unknown'}
                  </p>
                  {(negotiationStatus as any)?.['contractAgreement']?.['id'] && (
                    <p className="text-sm mt-1">
                      Contract ID: {String((negotiationStatus as any)['contractAgreement']['id']).substring(0, 35)}...
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex justify-between pt-6 border-t border-gray-200">
        <button
          onClick={onBack}
          className="px-6 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition"
        >
          Back
        </button>
        <button
          onClick={handleNext}
          disabled={negotiationStatus?.state !== 'AGREED'}
          className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition active:scale-95"
        >
          Next: Transfer Data
        </button>
      </div>
    </div>
  );
};
