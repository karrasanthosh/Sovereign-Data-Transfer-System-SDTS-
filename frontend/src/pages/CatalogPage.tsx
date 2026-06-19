import { useMemo, useState } from 'react';
import { ArrowRight, Loader2, Search } from 'lucide-react';
import { useEdcSystemStore } from '../store/edcSystemStore';
import type { EdcConnector } from '../types/edc';
import { useEdcOperations } from '../hooks/useEdcOperations';

export function CatalogPage() {
  const connectors = useEdcSystemStore((state) => state.connectors);
  const assets = useEdcSystemStore((state) => state.assets);
  const addTransfer = useEdcSystemStore((state) => state.addTransfer);
  const upsertAssets = useEdcSystemStore((state) => state.upsertAssets);
  const activeDiscovery = useEdcSystemStore((state) => state.activeDiscovery);
  const setDiscoveryContext = useEdcSystemStore((state) => state.setDiscoveryContext);
  const isDiscovering = useEdcSystemStore((state) => state.isDiscovering);
  const setDiscovering = useEdcSystemStore((state) => state.setDiscovering);
  const lastDiscoveryMessage = useEdcSystemStore((state) => state.lastDiscoveryMessage);
  const setLastDiscoveryMessage = useEdcSystemStore((state) => state.setLastDiscoveryMessage);

  const { discoverCatalog, initiateNegotiation, getNegotiationStatus, initiateTransfer, getTransferStatus } = useEdcOperations();

  const providers = useMemo(() => connectors.filter((item) => item.type === 'provider'), [connectors]);
  const consumers = useMemo(() => connectors.filter((item) => item.type === 'consumer'), [connectors]);

  const [showSelector, setShowSelector] = useState(false);
  const [providerId, setProviderId] = useState<string | null>(providers[0]?.id ?? null);
  const [consumerId, setConsumerId] = useState<string | null>(consumers[0]?.id ?? null);
  const [error, setError] = useState('');

  const selectedProvider = connectors.find((item) => item.id === (activeDiscovery?.providerId || providerId));
  const selectedConsumer = connectors.find((item) => item.id === (activeDiscovery?.consumerId || consumerId));

  const handleSelectPair = () => {
    if (!providerId || !consumerId) {
      setError('Select one Provider and one Consumer before continuing.');
      return;
    }

    setError('');
    setDiscoveryContext({ providerId, consumerId, discoveredAt: new Date().toISOString() });
    setLastDiscoveryMessage('Connector pair selected. Click Discover to initialize catalog discovery.');
    setShowSelector(false);
  };

  const handleDiscover = async () => {
    if (!selectedProvider || !selectedConsumer) {
      setError('Please select provider and consumer connectors first.');
      setShowSelector(true);
      return;
    }

    setError('');
    setDiscovering(true);
    setLastDiscoveryMessage('Calling provider catalog endpoint...');

    try {
      const response = await discoverCatalog(selectedProvider.baseUrl);
      upsertAssets(selectedProvider.id, response.items);
      setLastDiscoveryMessage(`Catalog discovery complete. ${response.items.length} assets loaded.`);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Catalog discovery failed');
      setLastDiscoveryMessage('Catalog discovery failed. Review provider availability and logs.');
    } finally {
      setDiscovering(false);
    }
  };

  const handleTransfer = async (assetId: string, assetName: string, policyId: string) => {
    if (!selectedProvider || !selectedConsumer) {
      setError('Provider/Consumer connector pair missing.');
      return;
    }

    setError('');
    setDiscovering(true);
    setLastDiscoveryMessage(`Negotiating contract for asset ${assetName}...`);

    try {
      const negotiation = await initiateNegotiation({
        assetId,
        policyId,
        providerEdcUrl: selectedProvider.baseUrl,
        consumerConnectorUrl: selectedConsumer.baseUrl,
      });

      const negotiationStatus = await getNegotiationStatus(negotiation['negotiation-id'], selectedConsumer.baseUrl);
      const contractId =
        (negotiationStatus.contractAgreement as Record<string, unknown> | undefined)?.id?.toString() ||
        `contract-${assetId}`;

      setLastDiscoveryMessage(`Negotiation completed for ${assetName}. Initiating transfer...`);

      const transfer = await initiateTransfer({
        assetId,
        contractId,
        providerEdcUrl: selectedProvider.baseUrl,
        consumerConnectorUrl: selectedConsumer.baseUrl,
        destinationPath: 'http://localhost:8000/data',
      });

      const transferStatus = await getTransferStatus(transfer['transfer-id'], selectedConsumer.baseUrl);
      const finalState = (transferStatus.state as string | undefined) ?? 'COMPLETED';

      addTransfer({
        id: transfer['transfer-id'],
        assetId,
        assetName,
        providerConnectorId: selectedProvider.id,
        consumerConnectorId: selectedConsumer.id,
        state: finalState,
      });
      setLastDiscoveryMessage(`Transfer completed for ${assetName} with state ${finalState}.`);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Transfer workflow failed');
      setLastDiscoveryMessage('Transfer workflow failed. Verify connector services and try again.');
    } finally {
      setDiscovering(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Catalog</h2>
          <p className="text-sm text-slate-400">Select provider and consumer, run discovery, and continue workflow initialization.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSelector(true)}
            className="rounded-lg border border-slate-600 px-3 py-2 text-sm hover:border-cyan-300"
          >
            Select Connectors
          </button>
          <button
            onClick={() => void handleDiscover()}
            disabled={isDiscovering}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-cyan-300 disabled:opacity-60"
          >
            {isDiscovering ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Discover
          </button>
        </div>
      </section>

      {(selectedProvider || selectedConsumer) && (
        <section className="rounded-xl border border-slate-700/70 bg-slate-950/50 p-4">
          <h3 className="mb-2 text-lg font-semibold">Discovery Initialization</h3>
          <p className="text-sm text-slate-300">{lastDiscoveryMessage}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <Tag label={`Provider: ${selectedProvider?.name || 'Not selected'}`} />
            <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
            <Tag label={`Consumer: ${selectedConsumer?.name || 'Not selected'}`} />
          </div>
        </section>
      )}

      {error && <p className="rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{error}</p>}

      <section className="rounded-xl border border-slate-700/70 bg-slate-950/50 p-4">
        <h3 className="mb-3 text-lg font-semibold">Discovered Assets</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-slate-400">
              <tr>
                <th className="px-3 py-2 text-left">Asset</th>
                <th className="px-3 py-2 text-left">Description</th>
                <th className="px-3 py-2 text-left">Policy</th>
                <th className="px-3 py-2 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((asset) => (
                <tr key={asset.id} className="border-t border-slate-800">
                  <td className="px-3 py-3">
                    <p className="font-medium">{asset.name}</p>
                    <p className="font-mono text-xs text-slate-400">{asset.id}</p>
                  </td>
                  <td className="px-3 py-3">{asset.description}</td>
                  <td className="px-3 py-3">{asset.policyId}</td>
                  <td className="px-3 py-3">
                    <button
                      onClick={() => void handleTransfer(asset.id, asset.name, asset.policyId)}
                      disabled={isDiscovering}
                      className="rounded-lg border border-cyan-300/50 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-400/10 disabled:opacity-50"
                    >
                      Run Transfer Flow
                    </button>
                  </td>
                </tr>
              ))}
              {assets.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-8 text-center text-slate-400">
                    No assets in catalog yet. Click Discover after selecting provider and consumer.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showSelector && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-4">
          <div className="w-full max-w-5xl rounded-2xl border border-slate-600 bg-slate-900 p-4 sm:p-6">
            <h3 className="mb-4 text-xl font-semibold">Select Connector Pair</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <ConnectorSelectorTable
                title="Provider EDCs"
                items={providers}
                selectedId={providerId}
                onSelect={setProviderId}
              />
              <ConnectorSelectorTable
                title="Consumer EDCs"
                items={consumers}
                selectedId={consumerId}
                onSelect={setConsumerId}
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setShowSelector(false)}
                className="rounded-lg border border-slate-600 px-3 py-2 text-sm hover:border-slate-400"
              >
                Cancel
              </button>
              <button
                onClick={handleSelectPair}
                className="rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-cyan-300"
              >
                Select
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Tag({ label }: { label: string }) {
  return <span className="rounded-full border border-slate-600 bg-slate-800 px-2 py-1">{label}</span>;
}

function ConnectorSelectorTable({
  title,
  items,
  selectedId,
  onSelect,
}: {
  title: string;
  items: EdcConnector[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="rounded-xl border border-slate-700/70 bg-slate-950/50 p-3">
      <h4 className="mb-2 font-semibold">{title}</h4>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-slate-400">
            <tr>
              <th className="px-3 py-2 text-left">Select</th>
              <th className="px-3 py-2 text-left">Name</th>
              <th className="px-3 py-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-t border-slate-800">
                <td className="px-3 py-2">
                  <input
                    type="radio"
                    checked={selectedId === item.id}
                    onChange={() => onSelect(item.id)}
                    name={title}
                  />
                </td>
                <td className="px-3 py-2">
                  <p>{item.name}</p>
                  <p className="text-xs text-slate-400">{item.baseUrl}</p>
                </td>
                <td className="px-3 py-2">
                  <span className={item.status === 'running' ? 'text-emerald-300' : 'text-amber-300'}>
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={3} className="px-3 py-6 text-center text-slate-400">
                  No connectors found. Create EDC in Home module.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
