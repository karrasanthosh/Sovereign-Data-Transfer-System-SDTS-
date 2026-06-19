import React from 'react';
import { Loader, AlertCircle, CheckCircle } from 'lucide-react';
import { useEdcStore } from '../store/edcStore';
import { edcApi } from '../api/edcApi';
import type { CatalogItem } from '../api/edcApi';
import clsx from 'clsx';

export const CatalogDiscoveryStep: React.FC<{
  onNext: () => void;
  onBack: () => void;
}> = ({ onNext, onBack }) => {
  const {
    providerEdcUrl,
    catalogItems,
    selectedCatalogItem,
    setCatalogItems,
    setSelectedCatalogItem,
    isLoading,
    setIsLoading,
    error,
    setError,
  } = useEdcStore();

  const handleDiscoverCatalog = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await edcApi.getCatalog(providerEdcUrl);
      setCatalogItems(response.data.items);
      setError(null);
    } catch (err: any) {
      setError(
        err.response?.data?.error || 'Failed to fetch catalog. Please check the Provider URL.'
      );
      setCatalogItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectItem = (item: CatalogItem) => {
    setSelectedCatalogItem(item);
  };

  const handleNext = () => {
    if (!selectedCatalogItem) {
      setError('Please select a catalog item to continue');
      return;
    }
    onNext();
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Catalog Discovery</h2>
        <p className="text-gray-600">
          Discover available datasets from the Provider EDC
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
          onClick={handleDiscoverCatalog}
          disabled={isLoading}
          className="px-6 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition active:scale-95 flex items-center gap-2"
        >
          {isLoading && <Loader className="w-4 h-4 animate-spin" />}
          {isLoading ? 'Discovering...' : 'Discover Catalog'}
        </button>
      </div>

      {catalogItems.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Available Assets</h3>
          <div className="space-y-3">
            {catalogItems.map((item) => (
              <div
                key={item.id}
                onClick={() => handleSelectItem(item)}
                className={clsx(
                  'p-4 border-2 rounded-lg cursor-pointer transition',
                  selectedCatalogItem?.id === item.id
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 bg-white hover:border-blue-300'
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800">{item.name}</h4>
                    <p className="text-sm text-gray-600">{item.description}</p>
                    <div className="mt-2 flex gap-2">
                      <span className="inline-block px-2 py-1 bg-gray-100 rounded text-xs text-gray-700">
                        ID: {item.id.substring(0, 20)}...
                      </span>
                      {item.policyId && (
                        <span className="inline-block px-2 py-1 bg-blue-100 rounded text-xs text-blue-700">
                          Policy: {item.policyId.substring(0, 15)}...
                        </span>
                      )}
                    </div>
                  </div>
                  {selectedCatalogItem?.id === item.id && (
                    <CheckCircle className="w-6 h-6 text-blue-600 flex-shrink-0" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {catalogItems.length === 0 && !isLoading && (
        <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg text-center text-gray-600">
          Click "Discover Catalog" to fetch available datasets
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
          disabled={!selectedCatalogItem}
          className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition active:scale-95"
        >
          Next: Negotiate Contract
        </button>
      </div>
    </div>
  );
};
