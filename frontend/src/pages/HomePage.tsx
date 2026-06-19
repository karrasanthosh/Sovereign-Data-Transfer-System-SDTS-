import { useMemo, useState } from 'react';
import { Play, Power, PlusCircle } from 'lucide-react';
import { useEdcSystemStore } from '../store/edcSystemStore';
import type { ConnectorType } from '../types/edc';

export function HomePage() {
  const connectors = useEdcSystemStore((state) => state.connectors);
  const assets = useEdcSystemStore((state) => state.assets);
  const transfers = useEdcSystemStore((state) => state.transfers);
  const addConnector = useEdcSystemStore((state) => state.addConnector);
  const markConnectorRunning = useEdcSystemStore((state) => state.markConnectorRunning);
  const markConnectorStopped = useEdcSystemStore((state) => state.markConnectorStopped);

  const [name, setName] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<ConnectorType>('provider');

  const counts = useMemo(
    () => ({
      connectors: connectors.length,
      running: connectors.filter((item) => item.status === 'running').length,
      assets: assets.length,
      transfers: transfers.length,
    }),
    [connectors, assets, transfers]
  );

  const onAddConnector = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !baseUrl.trim()) return;

    addConnector({
      name: name.trim(),
      baseUrl: baseUrl.trim(),
      description: description.trim() || 'Custom connector created from Home module',
      type,
    });

    setName('');
    setBaseUrl('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card title="Total EDCs" value={counts.connectors} />
        <Card title="Running EDCs" value={counts.running} />
        <Card title="Known Assets" value={counts.assets} />
        <Card title="Transfers" value={counts.transfers} />
      </section>

      <section className="rounded-xl border border-slate-700/70 bg-slate-950/50 p-4">
        <h2 className="mb-3 text-xl font-semibold">Create EDC</h2>
        <form className="grid gap-3 md:grid-cols-2 xl:grid-cols-4" onSubmit={onAddConnector}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Connector Name"
            className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-cyan-300"
          />
          <input
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="Base URL (http://host:port)"
            className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-cyan-300"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as ConnectorType)}
            className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-cyan-300"
          >
            <option value="provider">Provider</option>
            <option value="consumer">Consumer</option>
          </select>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-cyan-300"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-400 px-3 py-2 font-semibold text-slate-900 hover:bg-cyan-300 md:col-span-2 xl:col-span-4"
          >
            <PlusCircle className="h-4 w-4" />
            Add EDC
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-700/70 bg-slate-950/50 p-4">
        <h2 className="mb-3 text-xl font-semibold">EDC Runtime Table</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-400">
              <tr>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">URL</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {connectors.map((connector) => (
                <tr key={connector.id} className="border-t border-slate-800">
                  <td className="px-3 py-3 font-medium">{connector.name}</td>
                  <td className="px-3 py-3 capitalize">{connector.type}</td>
                  <td className="px-3 py-3 text-slate-300">{connector.baseUrl}</td>
                  <td className="px-3 py-3">
                    <span
                      className={[
                        'rounded-full px-2 py-1 text-xs font-semibold',
                        connector.status === 'running'
                          ? 'bg-emerald-400/20 text-emerald-200'
                          : 'bg-amber-400/20 text-amber-200',
                      ].join(' ')}
                    >
                      {connector.status}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    {connector.status === 'stopped' ? (
                      <button
                        onClick={() => markConnectorRunning(connector.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-emerald-300/50 px-2 py-1 text-xs text-emerald-200 hover:bg-emerald-400/10"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Start
                      </button>
                    ) : (
                      <button
                        onClick={() => markConnectorStopped(connector.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-rose-300/50 px-2 py-1 text-xs text-rose-200 hover:bg-rose-400/10"
                      >
                        <Power className="h-3.5 w-3.5" />
                        Stop
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Card({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-700/70 bg-slate-950/50 p-4">
      <p className="text-sm uppercase tracking-wide text-slate-400">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-cyan-200">{value}</p>
    </div>
  );
}
