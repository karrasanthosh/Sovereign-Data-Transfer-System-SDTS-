import { useMemo, useState } from 'react';
import { useEdcSystemStore } from '../store/edcSystemStore';
import type { AuditLevel } from '../types/edc';

const levelStyles: Record<AuditLevel, string> = {
  info: 'bg-sky-400/15 text-sky-200 border-sky-400/30',
  success: 'bg-emerald-400/15 text-emerald-200 border-emerald-400/30',
  warning: 'bg-amber-400/15 text-amber-200 border-amber-400/30',
  error: 'bg-rose-400/15 text-rose-200 border-rose-400/30',
};

export function AuditPage() {
  const auditLogs = useEdcSystemStore((state) => state.auditLogs);
  const [level, setLevel] = useState<AuditLevel | 'all'>('all');
  const [query, setQuery] = useState('');

  const filteredLogs = useMemo(() => {
    const search = query.trim().toLowerCase();
    return auditLogs.filter((log) => {
      const matchesLevel = level === 'all' || log.level === level;
      const matchesQuery =
        !search ||
        log.module.toLowerCase().includes(search) ||
        log.event.toLowerCase().includes(search) ||
        log.description.toLowerCase().includes(search) ||
        (log.connectorName || '').toLowerCase().includes(search);
      return matchesLevel && matchesQuery;
    });
  }, [auditLogs, level, query]);

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-2xl font-semibold">Audit</h2>
        <p className="text-sm text-slate-400">All system events, connector changes, discovery runs, and transfer activity.</p>
      </section>

      <section className="grid gap-4 md:grid-cols-[180px_1fr]">
        <select
          value={level}
          onChange={(event) => setLevel(event.target.value as AuditLevel | 'all')}
          className="rounded-lg border border-slate-600 bg-slate-950/50 px-3 py-2 text-sm outline-none focus:border-cyan-300"
        >
          <option value="all">All levels</option>
          <option value="info">Info</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="error">Error</option>
        </select>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by module, event, description, or connector"
          className="rounded-lg border border-slate-600 bg-slate-950/50 px-3 py-2 text-sm outline-none focus:border-cyan-300"
        />
      </section>

      <section className="rounded-xl border border-slate-700/70 bg-slate-950/50 p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">Audit Log Table</h3>
          <span className="rounded-full border border-slate-600 bg-slate-800 px-3 py-1 text-xs text-slate-300">
            {filteredLogs.length} entries
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-sm">
            <thead className="text-slate-400">
              <tr className="border-b border-slate-800">
                <th className="px-3 py-3 text-left font-medium">Time</th>
                <th className="px-3 py-3 text-left font-medium">Module</th>
                <th className="px-3 py-3 text-left font-medium">Level</th>
                <th className="px-3 py-3 text-left font-medium">Event</th>
                <th className="px-3 py-3 text-left font-medium">Description</th>
                <th className="px-3 py-3 text-left font-medium">Connector</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id} className="border-b border-slate-800/80 align-top hover:bg-slate-900/60">
                  <td className="px-3 py-3 font-mono text-xs text-slate-300">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-3 py-3 font-semibold text-slate-100">{log.module}</td>
                  <td className="px-3 py-3">
                    <span className={[
                      'inline-flex rounded-full border px-2 py-1 text-xs font-semibold uppercase tracking-wide',
                      levelStyles[log.level],
                    ].join(' ')}>
                      {log.level}
                    </span>
                  </td>
                  <td className="px-3 py-3 font-medium text-cyan-100">{log.event}</td>
                  <td className="px-3 py-3 font-sans leading-6 text-slate-200">{log.description}</td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-400">{log.connectorName || '-'}</td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-10 text-center text-slate-400">
                    No audit logs match the current filters.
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
