import React from 'react';
import { Settings, AlertCircle } from 'lucide-react';
import { useEdcStore } from '../store/edcStore';

export const ConfigurationStep: React.FC<{
  onNext: () => void;
}> = ({ onNext }) => {
  const {
    providerEdcUrl,
    consumerConnectorUrl,
    setProviderEdcUrl,
    setConsumerConnectorUrl,
    error,
    setError,
  } = useEdcStore();

  const handleNext = () => {
    if (!providerEdcUrl.trim()) {
      setError('Provider EDC URL is required');
      return;
    }
    if (!consumerConnectorUrl.trim()) {
      setError('Consumer Connector URL is required');
      return;
    }
    setError(null);
    onNext();
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Settings className="w-6 h-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-800">Configuration</h2>
      </div>

      <p className="text-gray-600 mb-6">
        Enter the URLs for the EDC connectors to establish the data exchange flow.
      </p>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Provider EDC URL
          </label>
          <input
            type="text"
            value={providerEdcUrl}
            onChange={(e) => setProviderEdcUrl(e.target.value)}
            placeholder="http://localhost:8181"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <p className="text-xs text-gray-500 mt-1">
            The URL where the Provider EDC is running
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Consumer Connector URL
          </label>
          <input
            type="text"
            value={consumerConnectorUrl}
            onChange={(e) => setConsumerConnectorUrl(e.target.value)}
            placeholder="http://localhost:9191"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <p className="text-xs text-gray-500 mt-1">
            The URL where the Consumer EDC is running
          </p>
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={handleNext}
          className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition active:scale-95"
        >
          Next: Discover Catalog
        </button>
      </div>
    </div>
  );
};
