/**
 * Audit Logs Page
 */
import { useState, useEffect } from 'react';
import api from '../../api/axios';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/audit-logs', { params: { limit: 50, action: search || undefined } }).then(({ data }) => setLogs(data.data || [])).catch(console.error).finally(() => setLoading(false));
  }, [search]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-dark-100">Audit Logs</h1>
          <p className="text-dark-400 text-sm mt-1">System activity trail for compliance</p>
        </div>
        <input value={search} onChange={(e) => setSearch(e.target.value)} className="input-field w-64" placeholder="Filter by action..." />
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(10)].map((_, i) => <div key={i} className="skeleton h-14 rounded-lg" />)}</div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700/50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-dark-400 uppercase">Timestamp</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-dark-400 uppercase">User</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-dark-400 uppercase">Action</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-dark-400 uppercase">Resource</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-dark-400 uppercase">Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, i) => (
                  <tr key={log._id} className="border-b border-dark-800/50 hover:bg-dark-800/30 transition-colors animate-fade-in" style={{ animationDelay: `${i * 0.03}s` }}>
                    <td className="px-4 py-3 text-sm text-dark-400 whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-dark-200">{log.user?.name || 'System'}</td>
                    <td className="px-4 py-3"><span className="badge-info text-xs">{log.action}</span></td>
                    <td className="px-4 py-3 text-sm text-dark-400">{log.resource}</td>
                    <td className="px-4 py-3 text-sm text-dark-500 max-w-xs truncate">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {logs.length === 0 && <p className="text-center text-dark-500 py-8">No audit logs found.</p>}
        </div>
      )}
    </div>
  );
};

export default AuditLogs;
