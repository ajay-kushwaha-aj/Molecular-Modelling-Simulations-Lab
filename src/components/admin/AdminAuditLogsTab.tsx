import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Search, ShieldAlert } from 'lucide-react';
import { fetchAuditLogs, type AdminUser } from '../../lib/cmsApi';
import { AuditLogTable } from '../../pages/admin/AdminMediaAndSettings';

interface AdminAuditLogsTabProps {
  user: AdminUser;
  onNotify: (msg: string, variant?: 'success' | 'error') => void;
}

const ACTION_FILTERS = [
  'All',
  'LOGIN',
  'CREATE',
  'UPDATE',
  'PUBLISH',
  'UNPUBLISH',
  'DELETE',
] as const;

export const AdminAuditLogsTab: React.FC<AdminAuditLogsTabProps> = ({ user, onNotify }) => {
  const [logs, setLogs] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('All');

  const loadLogs = useCallback(
    async (isManual = false) => {
      if (user.role !== 'ADMIN') {
        setLoading(false);
        return;
      }
      if (isManual) setRefreshing(true);
      try {
        const res = await fetchAuditLogs();
        setLogs(res.items);
        if (isManual) onNotify('Audit logs refreshed.');
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to load audit logs.', 'error');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user.role, onNotify]
  );

  useEffect(() => {
    void loadLogs(false);
  }, [loadLogs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((log) => {
      const action = String(log.action || '').toUpperCase();
      if (actionFilter !== 'All' && action !== actionFilter) return false;
      if (q) {
        const hay = `${log.action || ''} ${log.entity_type || ''} ${log.entity_id || ''} ${
          log.actor_email || ''
        } ${log.details_json || ''} ${log.created_at || ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [logs, search, actionFilter]);

  const summary = useMemo(() => {
    let logins = 0;
    let mutations = 0;
    let deletes = 0;
    for (const log of logs) {
      const a = String(log.action || '').toUpperCase();
      if (a === 'LOGIN') logins += 1;
      else if (a === 'DELETE') deletes += 1;
      else mutations += 1;
    }
    return { total: logs.length, logins, mutations, deletes };
  }, [logs]);

  if (user.role !== 'ADMIN') {
    return (
      <div className="rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-10 text-center space-y-2">
        <ShieldAlert className="mx-auto h-8 w-8 text-[var(--admin-amber)]" />
        <h2 className="font-display text-lg font-bold text-[var(--admin-text)]">
          Admin Access Required
        </h2>
        <p className="text-xs text-[var(--admin-text-muted)]">
          Administrative Audit Logs are restricted to users with the ADMIN role.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--admin-text)]">
            Administrative Audit Logs
          </h2>
          <p className="mt-0.5 text-[13.5px] text-[var(--admin-text-muted)]">
            Complete security &amp; change trail: logins, content edits, IP addresses, and IST timestamps.
          </p>
        </div>

        <button
          type="button"
          disabled={refreshing}
          onClick={() => void loadLogs(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--admin-text)] transition-colors hover:border-[var(--admin-secondary)] hover:bg-[var(--admin-hover)] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Refreshing…' : 'Refresh Logs'}</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Total Recorded Events', value: summary.total },
          { label: 'Sign-In Events', value: summary.logins },
          { label: 'Creates & Updates', value: summary.mutations },
          { label: 'Deletions', value: summary.deletes },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[12px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-4"
          >
            <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--admin-text-muted)]">
              {stat.label}
            </div>
            <div className="mt-1 font-display text-xl font-bold text-[var(--admin-text)]">
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--admin-text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user email, IP address, target, or action..."
            className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] py-2 pl-9 pr-3 text-[13.5px] text-[var(--admin-text)] placeholder:text-[var(--admin-text-muted)] focus:border-[var(--admin-secondary)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ACTION_FILTERS.map((act) => {
            const active = actionFilter === act;
            return (
              <button
                key={act}
                type="button"
                onClick={() => setActionFilter(act)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-[var(--admin-secondary)] text-[var(--admin-primary)]'
                    : 'border-[var(--admin-border)] bg-[var(--admin-surface)] text-[var(--admin-text-secondary)] hover:bg-[var(--admin-hover)]'
                }`}
                style={active ? { backgroundColor: 'var(--admin-secondary-soft)' } : undefined}
              >
                {act}
              </button>
            );
          })}
        </div>
      </div>

      {/* Full Audit Table */}
      <div className="rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-4 sm:p-5">
        {loading ? (
          <div className="h-64 animate-pulse rounded-xl bg-[var(--admin-canvas)]" />
        ) : (
          <AuditLogTable logs={filtered} maxHeightClass="max-h-[60vh]" />
        )}
      </div>
    </div>
  );
};
