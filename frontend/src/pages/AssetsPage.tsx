import { useEdcSystemStore } from '../store/edcSystemStore';

export function AssetsPage() {
  const assets = useEdcSystemStore((state) => state.assets);
  const transfers = useEdcSystemStore((state) => state.transfers);
  const connectors = useEdcSystemStore((state) => state.connectors);

  const connectorById = new Map(connectors.map((connector) => [connector.id, connector.name]));

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-2xl font-semibold">Assets</h2>
        <p className="text-sm text-slate-400">All discovered assets and transfer lifecycle state.</p>
      </section>

      <section className="rounded-xl border border-slate-700/70 bg-slate-950/50 p-4">
        <h3 className="mb-3 text-lg font-semibold">Discovered Assets</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-slate-400">
              <tr>
                <th className="px-3 py-2 text-left">Asset</th>
                <th className="px-3 py-2 text-left">Policy</th>
                <th className="px-3 py-2 text-left">Source EDC</th>
                <th className="px-3 py-2 text-left">Transferred</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((asset) => (
                <tr key={asset.id} className="border-t border-slate-800">
                  <td className="px-3 py-3">
                    <p className="font-medium">{asset.name}</p>
                    <p className="text-xs text-slate-400">{asset.id}</p>
                  </td>
                  <td className="px-3 py-3">{asset.policyId}</td>
                  <td className="px-3 py-3">{connectorById.get(asset.sourceConnectorId) || asset.sourceConnectorId}</td>
                  <td className="px-3 py-3">
                    <span className={asset.transferred ? 'text-emerald-300' : 'text-slate-400'}>
                      {asset.transferred ? 'Yes' : 'No'}
                    </span>
                  </td>
                </tr>
              ))}
              {assets.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-8 text-center text-slate-400">
                    No assets discovered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-slate-700/70 bg-slate-950/50 p-4">
        <h3 className="mb-3 text-lg font-semibold">Transferred Assets</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-slate-400">
              <tr>
                <th className="px-3 py-2 text-left">Transfer ID</th>
                <th className="px-3 py-2 text-left">Asset</th>
                <th className="px-3 py-2 text-left">Provider</th>
                <th className="px-3 py-2 text-left">Consumer</th>
                <th className="px-3 py-2 text-left">State</th>
              </tr>
            </thead>
            <tbody>
              {transfers.map((transfer) => (
                <tr key={transfer.id} className="border-t border-slate-800">
                  <td className="px-3 py-3 font-mono text-xs">{transfer.id}</td>
                  <td className="px-3 py-3">{transfer.assetName}</td>
                  <td className="px-3 py-3">{connectorById.get(transfer.providerConnectorId) || transfer.providerConnectorId}</td>
                  <td className="px-3 py-3">{connectorById.get(transfer.consumerConnectorId) || transfer.consumerConnectorId}</td>
                  <td className="px-3 py-3 text-emerald-300">{transfer.state}</td>
                </tr>
              ))}
              {transfers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-slate-400">
                    No transfers completed yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
