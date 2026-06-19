import React, { useEffect } from 'react';
import { Download, Loader, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { useEdcStore } from '../store/edcStore';
import { edcApi } from '../api/edcApi';
import clsx from 'clsx';

let pollIntervalId: ReturnType<typeof setInterval> | null = null;

export const DataTransferStep: React.FC<{
  onNext: () => void;
  onBack: () => void;
}> = ({ onNext, onBack }) => {
  const {
    providerEdcUrl,
    consumerConnectorUrl,
    selectedCatalogItem,
    contractId,
    transferId,
    transferStatus,
    setTransferId,
    setTransferStatus,
    isLoading,
    setIsLoading,
    error,
    setError,
  } = useEdcStore();

  const [destinationPath, setDestinationPath] = React.useState('http://localhost:8000/data');

  useEffect(() => {
    return () => {
      if (pollIntervalId) clearInterval(pollIntervalId);
    };
  }, []);

  const handleInitiateTransfer = async () => {
    if (!selectedCatalogItem || !contractId) {
      setError('Missing required data for transfer');
      return;
    }
    if (!destinationPath.trim()) {
      setError('Destination path is required');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const response = await edcApi.initiateTransfer({
        'asset-id': selectedCatalogItem.id,
        'contract-id': contractId,
        'provider-edc-url': providerEdcUrl,
        'consumer-connector-url': consumerConnectorUrl,
        'destination-path': destinationPath,
      });
      const tId = response.data['transfer-id'];
      setTransferId(tId);
      const interval = setInterval(() => pollTransferStatus(tId), 2000);
      pollIntervalId = interval;
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to initiate transfer');
    } finally {
      setIsLoading(false);
    }
  };

  const pollTransferStatus = async (tId: string) => {
    try {
      const response = await edcApi.getTransferStatus(tId, consumerConnectorUrl);
      setTransferStatus(response.data);
      const state = response.data?.state as string | undefined;
      if (state === 'COMPLETED' || state === 'FINISHED') {
        if (pollIntervalId) clearInterval(pollIntervalId);
        pollIntervalId = null;
      } else if (state === 'FAILED' || state === 'ERROR') {
        if (pollIntervalId) clearInterval(pollIntervalId);
        pollIntervalId = null;
        setError(`Transfer failed: ${state}`);
      }
    } catch (err) {
      console.error('Error polling transfer status:', err);
    }
  };

  const handleNext = () => {
    if (transferStatus?.state !== 'COMPLETED' && transferStatus?.state !== 'FINISHED') {
      setError('Transfer must be completed to proceed');
      return;
    }
    onNext();
  };

  const getStatusColor = (state?: string) => {
    switch (state) {
      case 'COMPLETED':
      case 'FINISHED':
        return 'text-green-600 bg-green-50';
      case 'PROCESSING':
      case 'IN_PROGRESS':
        return 'text-blue-600 bg-blue-50';
      case 'FAILED':
      case 'ERROR':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (state?: string) => {
    switch (state) {
      case 'COMPLETED':
      case 'FINISHED':
        return <CheckCircle className="w-5 h-5" />;
      case 'PROCESSING':
      case 'IN_PROGRESS':
        return <Loader className="w-5 h-5 animate-spin" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Data Transfer</h2>
        <p className="text-gray-600">Transfer asset data from Provider to Consumer</p>
      </div>
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-red-700">{error}</p>
        </div>
      )}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Destination Path</label>
        <input
          type="text"
          value={destinationPath}
          onChange={(e) => setDestinationPath(e.target.value)}
          placeholder="http://localhost:8000/data"
          disabled={!!transferId}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:bg-gray-100"
        />
        <p className="text-xs text-gray-500 mt-1">Where the data will be downloaded</p>
      </div>
      <div className="mb-6">
        <button
          onClick={handleInitiateTransfer}
          disabled={isLoading || !!transferId}
          className="px-6 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition active:scale-95 flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          {isLoading && <Loader className="w-4 h-4 animate-spin" />}
          {transferId ? 'Transfer initiated' : 'Initiate Transfer'}
        </button>
      </div>
      {transferId && (
        <div className="mb-6 space-y-4">
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <p className="text-sm text-gray-600"><strong>Transfer ID:</strong> {transferId.substring(0, 40)}...</p>
          </div>
          {transferStatus && (
            <div className={clsx('p-4 border-2 rounded-lg', getStatusColor(transferStatus?.state as string))}>
              <div className="flex items-center gap-3">
                {getStatusIcon(transferStatus?.state as string)}
                <div>
                  <p className="font-semibold">State: {String(transferStatus?.state) || 'Unknown'}</p>
                  {(transferStatus as any)?.['errorDetail'] && (
                    <p className="text-sm mt-1 text-red-700">Error: {String((transferStatus as any)['errorDetail'])}</p>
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
          disabled={transferStatus?.state !== 'COMPLETED' && transferStatus?.state !== 'FINISHED'}
          className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition active:scale-95"
        >
          View Summary
        </button>
      </div>
    </div>
  );
};
