import React from 'react';
import { CheckCircle, RefreshCw } from 'lucide-react';
import { useEdcStore } from '../store/edcStore';

export const CompletionStep: React.FC<{
  onReset: () => void;
}> = ({ onReset }) => {
  const {
    selectedCatalogItem,
    negotiationId,
    transferId,
    transferStatus,
  } = useEdcStore();

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Transfer Complete!</h2>
        <p className="text-gray-600">
          Data has been successfully transferred from Provider to Consumer
        </p>
      </div>

      <div className="bg-gray-50 rounded-lg p-6 mb-6">
        <h3 className="font-semibold text-gray-800 mb-4">Summary</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center pb-3 border-b border-gray-200">
            <span className="text-gray-600">Asset Name</span>
            <span className="font-semibold text-gray-800">{selectedCatalogItem?.name}</span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-gray-200">
            <span className="text-gray-600">Asset ID</span>
            <span className="font-mono text-sm text-gray-800 truncate">
              {selectedCatalogItem?.id}
            </span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-gray-200">
            <span className="text-gray-600">Negotiation ID</span>
            <span className="font-mono text-sm text-gray-800 truncate">
              {negotiationId}
            </span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-gray-200">
            <span className="text-gray-600">Transfer ID</span>
            <span className="font-mono text-sm text-gray-800 truncate">
              {transferId}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Transfer Status</span>
            <span className="inline-block px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
              {String(transferStatus?.state ?? 'COMPLETED')}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-blue-700">
          <strong>Next Steps:</strong> The data is now available at your configured destination. You can start using the transferred asset in your applications.
        </p>
      </div>

      <div className="flex justify-center">
        <button
          onClick={onReset}
          className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition active:scale-95 flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Start New Transfer
        </button>
      </div>
    </div>
  );
};
