import { ExternalLink, RefreshCw, Save } from 'lucide-react';
import { useState } from 'react';
import type {
  CountryCategory,
  FeeSyncStatusResponse,
  SupportedCurrency,
  University,
} from '../types/csc';

interface AdminFeeSyncPanelProps {
  token: string;
  universities: University[];
  feeSyncStatus: FeeSyncStatusResponse | null;
  syncingFees: boolean;
  onSyncFees: (country?: CountryCategory | 'All') => Promise<void>;
  onDataRefreshed: (universities: University[], status: FeeSyncStatusResponse) => void;
}

const CURRENCIES: SupportedCurrency[] = ['INR', 'USD', 'EUR', 'RUB', 'KZT', 'PHP', 'CNY'];

export function AdminFeeSyncPanel({
  token,
  universities,
  feeSyncStatus,
  syncingFees,
  onSyncFees,
  onDataRefreshed,
}: AdminFeeSyncPanelProps) {
  const [savingConfig, setSavingConfig] = useState(false);
  const [selectedCountryFilter, setSelectedCountryFilter] = useState<CountryCategory | 'All'>('All');
  const [editingUniId, setEditingUniId] = useState<string>(universities[0]?.id || '');
  const editingUni = universities.find((u) => u.id === editingUniId) || universities[0];

  const [nativeCurrency, setNativeCurrency] = useState<SupportedCurrency>(
    editingUni?.nativeCurrency || 'USD'
  );
  const [nativeTuition, setNativeTuition] = useState<string>(
    String(editingUni?.nativeTuitionAnnual || editingUni?.tuitionFeeAnnualINR || '')
  );
  const [hostelINR, setHostelINR] = useState<string>(
    String(editingUni?.hostelFeeAnnualINR || 0)
  );
  const [livingINR, setLivingINR] = useState<string>(
    String(editingUni?.estimatedLivingAnnualINR || 0)
  );
  const [officialFeeUrl, setOfficialFeeUrl] = useState<string>(
    editingUni?.officialFeePageUrl || editingUni?.officialWebsite || ''
  );
  const [savingUni, setSavingUni] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectUniversityForEdit = (uniId: string) => {
    setEditingUniId(uniId);
    const u = universities.find((item) => item.id === uniId);
    if (u) {
      setNativeCurrency(u.nativeCurrency || 'INR');
      setNativeTuition(String(u.nativeTuitionAnnual || u.tuitionFeeAnnualINR));
      setHostelINR(String(u.hostelFeeAnnualINR));
      setLivingINR(String(u.estimatedLivingAnnualINR));
      setOfficialFeeUrl(u.officialFeePageUrl || u.officialWebsite);
      setFeedback(null);
    }
  };

  const handleUpdateConfig = async (autoSyncEnabled: boolean, intervalHours: 1 | 6 | 12 | 24) => {
    setSavingConfig(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/fees/config', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ autoSyncEnabled, intervalHours }),
      });
      const data = await res.json();
      if (res.ok && data.status) {
        onDataRefreshed(universities, data.status);
        setFeedback(
          `Auto-sync schedule saved (${autoSyncEnabled ? `Enabled every ${intervalHours}h` : 'Paused'}).`
        );
      } else {
        setFeedback(data.error || 'Could not update auto-sync configuration.');
      }
    } finally {
      setSavingConfig(false);
    }
  };

  const handleSaveUniversityFee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUni) return;
    setSavingUni(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/universities/${editingUni.id}/fee`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nativeCurrency,
          nativeTuitionAnnual: Number(nativeTuition),
          hostelFeeAnnualINR: Number(hostelINR),
          estimatedLivingAnnualINR: Number(livingINR),
          officialFeePageUrl: officialFeeUrl,
        }),
      });
      const data = await res.json();
      if (res.ok && data.universities && data.status) {
        onDataRefreshed(data.universities, data.status);
        setFeedback(`Updated & recalculated fees for ${editingUni.name} across all pages.`);
      } else {
        setFeedback(data.error || 'Could not update university fee.');
      }
    } finally {
      setSavingUni(false);
    }
  };

  const config = feeSyncStatus?.config;
  const fx = feeSyncStatus?.fxRatesToINR;
  const countryRows = feeSyncStatus?.countrySummary || [];
  const filteredUnis =
    selectedCountryFilter === 'All'
      ? universities
      : universities.filter((u) => u.country === selectedCountryFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-medium text-teal-700">Automated Fee Engine · All 15 Countries</p>
          <h2 className="font-display text-xl font-bold text-[#0F294A]">
            University Fee Structure Auto-Update System
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Automatically converts official native university tuition into INR using live FX rates on a scheduled interval and links every institution to its official fee page.
          </p>
        </div>

        <button
          type="button"
          disabled={syncingFees}
          onClick={() => onSyncFees('All')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncingFees ? 'animate-spin' : ''}`} />
          {syncingFees ? 'Syncing All Countries...' : 'Sync All Countries Now'}
        </button>
      </div>

      {feedback && (
        <div className="p-3 bg-teal-50 border border-teal-200 rounded-lg text-xs font-medium text-teal-900">
          {feedback}
        </div>
      )}

      {/* Auto-Sync Scheduler & Live FX Rates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-sm text-[#0F294A]">
              Automatic Schedule Control
            </h3>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                disabled={savingConfig || !config}
                checked={Boolean(config?.autoSyncEnabled)}
                onChange={(e) =>
                  config && handleUpdateConfig(e.target.checked, config.intervalHours)
                }
                className="rounded border-slate-300 accent-[#0F294A]"
              />
              Auto-Sync {config?.autoSyncEnabled ? 'Enabled' : 'Paused'}
            </label>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="fee-sync-interval" className="block text-xs font-medium text-slate-700">
              Update Cadence Across All Countries
            </label>
            <select
              id="fee-sync-interval"
              disabled={savingConfig || !config}
              value={config?.intervalHours || 6}
              onChange={(e) =>
                config &&
                handleUpdateConfig(
                  config.autoSyncEnabled,
                  Number(e.target.value) as 1 | 6 | 12 | 24
                )
              }
              className="w-full px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg"
            >
              <option value={1}>Every 1 Hour</option>
              <option value={6}>Every 6 Hours (Recommended)</option>
              <option value={12}>Every 12 Hours</option>
              <option value={24}>Daily (Every 24 Hours)</option>
            </select>
          </div>

          <div className="pt-2 border-t border-slate-200 text-xs text-slate-600 space-y-1 tabular-nums">
            <div className="flex justify-between">
              <span>Last Completed Sync</span>
              <span className="font-mono text-slate-900">
                {config?.lastRunAt ? new Date(config.lastRunAt).toLocaleString('en-IN') : 'Pending'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Next Scheduled Run</span>
              <span className="font-mono text-teal-800">
                {config?.nextScheduledAt
                  ? new Date(config.nextScheduledAt).toLocaleString('en-IN')
                  : 'Manual Only'}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-5 bg-white border border-slate-200 rounded-xl space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-semibold text-sm text-[#0F294A]">
              Active Exchange Rates Applied (to INR)
            </h3>
            <span className="text-[11px] text-slate-500">
              {feeSyncStatus?.latestRun?.liveRatesFetched ? 'Live FX Feed' : 'Verified Reference Rates'}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs tabular-nums">
            {(['USD', 'EUR', 'RUB', 'CNY', 'PHP', 'KZT'] as SupportedCurrency[]).map((code) => (
              <div key={code} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-[11px] text-slate-500">1 {code} → INR</div>
                <div className="font-mono font-semibold text-sm text-[#0F294A] mt-0.5">
                  ₹{fx ? fx[code].toFixed(code === 'KZT' || code === 'RUB' ? 3 : 2) : '—'}
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-500">
            Source: {config?.fxProvider || 'Live ExchangeRate-API + Verified Institutional Schedules'}
          </p>
        </div>
      </div>

      {/* Country-Wise Linked Fee Summary Table */}
      <div className="space-y-2.5">
        <h3 className="font-display font-semibold text-sm text-[#0F294A]">
          All-Country Linked Fee Coverage ({countryRows.length} Countries)
        </h3>
        <div className="border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Country</th>
                <th className="py-2.5 px-3 font-semibold">Universities</th>
                <th className="py-2.5 px-3 font-semibold">Native Currency</th>
                <th className="py-2.5 px-3 font-semibold">Annual Tuition Range (INR)</th>
                <th className="py-2.5 px-3 font-semibold">Last Synced</th>
                <th className="py-2.5 px-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {countryRows.map((row) => (
                <tr key={row.country} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{row.country}</td>
                  <td className="py-2.5 px-3 text-slate-700">{row.universityCount}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-600">
                    {row.currencies.join(', ') || 'INR'}
                  </td>
                  <td className="py-2.5 px-3 text-slate-800">
                    {row.universityCount > 0
                      ? row.minTuitionAnnualINR === row.maxTuitionAnnualINR
                        ? `₹${(row.minTuitionAnnualINR / 100000).toFixed(2)}L / yr`
                        : `₹${(row.minTuitionAnnualINR / 100000).toFixed(2)}L – ₹${(row.maxTuitionAnnualINR / 100000).toFixed(2)}L / yr`
                      : '—'}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-500">
                    {row.lastFeeSyncAt ? row.lastFeeSyncAt.slice(0, 10) : 'Pending'}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      disabled={syncingFees}
                      onClick={() => onSyncFees(row.country)}
                      className="text-teal-700 font-semibold hover:underline disabled:opacity-40 cursor-pointer"
                    >
                      Sync {row.country}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* University Native Tuition & Official Fee Link Editor */}
      <form
        onSubmit={handleSaveUniversityFee}
        className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-semibold text-sm text-[#0F294A]">
              Update Official Institutional Tuition &amp; Fee Link
            </h3>
            <p className="text-xs text-slate-600">
              Changes immediately recalculate INR annual &amp; full-course budgets across Directory, Comparison, and AI Assistant.
            </p>
          </div>
          <select
            aria-label="Filter universities by country"
            value={selectedCountryFilter}
            onChange={(e) => {
              const nextCountry = e.target.value as CountryCategory | 'All';
              setSelectedCountryFilter(nextCountry);
              const nextList =
                nextCountry === 'All'
                  ? universities
                  : universities.filter((u) => u.country === nextCountry);
              if (nextList[0]) selectUniversityForEdit(nextList[0].id);
            }}
            className="px-3 py-1.5 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg"
          >
            <option value="All">All 15 Countries</option>
            {countryRows.map((r) => (
              <option key={r.country} value={r.country}>
                {r.country} ({r.universityCount})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
          <div className="md:col-span-6">
            <label htmlFor="edit-fee-uni" className="block font-medium text-slate-700 mb-1">
              University
            </label>
            <select
              id="edit-fee-uni"
              value={editingUni?.id || ''}
              onChange={(e) => selectUniversityForEdit(e.target.value)}
              className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-lg"
            >
              {filteredUnis.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.country})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="edit-fee-curr" className="block font-medium text-slate-700 mb-1">
              Native Currency
            </label>
            <select
              id="edit-fee-curr"
              value={nativeCurrency}
              onChange={(e) => setNativeCurrency(e.target.value as SupportedCurrency)}
              className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-lg"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="edit-fee-tuition" className="block font-medium text-slate-700 mb-1">
              Annual Native Tuition
            </label>
            <input
              id="edit-fee-tuition"
              type="number"
              min={1}
              required
              value={nativeTuition}
              onChange={(e) => setNativeTuition(e.target.value)}
              className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-lg font-mono tabular-nums"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="edit-fee-hostel" className="block font-medium text-slate-700 mb-1">
              Est. Hostel (INR / yr)
            </label>
            <input
              id="edit-fee-hostel"
              type="number"
              min={0}
              required
              value={hostelINR}
              onChange={(e) => setHostelINR(e.target.value)}
              className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-lg font-mono tabular-nums"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="edit-fee-living" className="block font-medium text-slate-700 mb-1">
              Est. Living (INR / yr)
            </label>
            <input
              id="edit-fee-living"
              type="number"
              min={0}
              required
              value={livingINR}
              onChange={(e) => setLivingINR(e.target.value)}
              className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-lg font-mono tabular-nums"
            />
          </div>

          <div className="md:col-span-6">
            <label htmlFor="edit-fee-url" className="block font-medium text-slate-700 mb-1">
              Official University Fee Structure URL
            </label>
            <input
              id="edit-fee-url"
              type="url"
              required
              value={officialFeeUrl}
              onChange={(e) => setOfficialFeeUrl(e.target.value)}
              placeholder="https://university.edu/tuition-fees"
              className="w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {editingUni && (
            <a
              href={editingUni.officialFeePageUrl || editingUni.officialWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline"
            >
              Verify Current Official Fee Link
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <button
            type="submit"
            disabled={savingUni}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] hover:bg-slate-800 rounded-lg disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {savingUni ? 'Saving & Recalculating...' : 'Save Official Fee & Recalculate INR'}
          </button>
        </div>
      </form>

      {/* Recent Automated Sync History */}
      {feeSyncStatus && feeSyncStatus.history.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-display font-semibold text-sm text-[#0F294A]">
            Recent Automated Fee Sync Log
          </h3>
          <div className="border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2 px-3 font-semibold">Completed At</th>
                  <th className="py-2 px-3 font-semibold">Scope</th>
                  <th className="py-2 px-3 font-semibold">Updated</th>
                  <th className="py-2 px-3 font-semibold">USD / EUR / RUB → INR</th>
                  <th className="py-2 px-3 font-semibold">Triggered By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {feeSyncStatus.history.slice(0, 6).map((run) => (
                  <tr key={run.id}>
                    <td className="py-2 px-3 font-mono text-slate-600">
                      {new Date(run.completedAt).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2 px-3 font-medium text-slate-900">{run.scope}</td>
                    <td className="py-2 px-3 text-slate-700">
                      {run.universitiesUpdated} univ ({run.countriesCovered} countries)
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-600">
                      ₹{run.fxRatesToINR.USD.toFixed(2)} · ₹{run.fxRatesToINR.EUR.toFixed(2)} · ₹{run.fxRatesToINR.RUB.toFixed(3)}
                    </td>
                    <td className="py-2 px-3 text-slate-500">{run.triggeredBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
