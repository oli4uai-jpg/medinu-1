import { Download, ExternalLink, Plus, Printer, RefreshCw, Trash2 } from 'lucide-react';
import type { CountryCategory, FeeSyncStatusResponse, University } from '../types/csc';

interface UniversityCompareProps {
  allUniversities: University[];
  compareIds: string[];
  feeSyncStatus: FeeSyncStatusResponse | null;
  syncingFees: boolean;
  onSyncFees: (country?: CountryCategory | 'All') => Promise<void>;
  onToggleCompare: (uniId: string) => void;
  onBrowseDirectory: () => void;
  onApplyUniversity: (uni: University) => void;
}

export function UniversityCompare({
  allUniversities,
  compareIds,
  feeSyncStatus,
  syncingFees,
  onSyncFees,
  onToggleCompare,
  onBrowseDirectory,
  onApplyUniversity,
}: UniversityCompareProps) {
  const selected = allUniversities.filter((u) => compareIds.includes(u.id)).slice(0, 5);

  const handleDownloadCSVReport = () => {
    if (selected.length === 0) return;
    const headers = [
      'Parameter',
      ...selected.map((u) => `"${u.name} (${u.country})"`),
    ];
    const rows = [
      ['Fee Transparency Notice', ...selected.map(() => '"Tuition = Confirmed Institutional | Hostel/Living = Estimated"')],
      ['Location', ...selected.map((u) => `"${u.city}, ${u.country}"`)],
      ['Established Year', ...selected.map((u) => `"${u.establishedYear || 'N/A'}"`)],
      ['Total Estimated Course Cost (INR)', ...selected.map((u) => `"₹${u.totalEstimatedCourseCostINR.toLocaleString('en-IN')}"`)],
      ['Annual Tuition Fee (CONFIRMED)', ...selected.map((u) => `"${u.tuitionFeeLabel}"`)],
      ['Official Fee Structure Link', ...selected.map((u) => `"${u.officialFeePageUrl || u.officialWebsite}"`)],
      ['Annual Hostel Fee (ESTIMATED)', ...selected.map((u) => `"~₹${u.hostelFeeAnnualINR.toLocaleString('en-IN')}"`)],
      ['Annual Living Expense (ESTIMATED)', ...selected.map((u) => `"~₹${u.estimatedLivingAnnualINR.toLocaleString('en-IN')}"`)],
      ['Course Duration', ...selected.map((u) => `"${u.courseDuration}"`)],
      ['Admission Eligibility', ...selected.map((u) => `"${u.eligibility}"`)],
      ['Medium of Instruction', ...selected.map((u) => `"${u.mediumOfInstruction}"`)],
      ['Facilities', ...selected.map((u) => `"${u.facilities.join('; ')}"`)],
      ['Clinical Training', ...selected.map((u) => `"${u.clinicalTrainingInfo}"`)],
      ['Official Recognition & Verification Date', ...selected.map((u) => `"${u.recognitions.map((r) => `${r.authority} (${r.lastVerifiedDate})`).join('; ')}"`)],
      ['Application Deadline', ...selected.map((u) => `"${u.applicationDeadline}"`)],
    ];
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CSC_GlobalPath_University_Comparison_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-teal-700">Module 03 · Side-by-Side Decision Matrix (3–5 Universities)</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] mt-1">
            Advanced University Comparison
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Compare 3 to 5 institutions across confirmed institutional tuition vs. estimated living expenses, clinical exposure, and verified recognitions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            disabled={syncingFees}
            onClick={() => onSyncFees('All')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 disabled:opacity-40 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncingFees ? 'animate-spin' : ''}`} />
            {syncingFees ? 'Syncing Fees...' : 'Sync Live Fees'}
          </button>
          <button
            type="button"
            onClick={handleDownloadCSVReport}
            disabled={selected.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Report (CSV)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            disabled={selected.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Quick Selector Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div className="text-xs text-slate-600">
          Selected: <strong className="text-slate-900">{selected.length} / 5</strong> universities
          {selected.length < 3 && (
            <span className="text-amber-700 ml-2">
              (Select at least 3 universities for optimal comparison)
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Add university to comparison"
            value=""
            onChange={(e) => {
              if (e.target.value) onToggleCompare(e.target.value);
            }}
            disabled={selected.length >= 5}
            className="px-3 py-1.5 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg"
          >
            <option value="">+ Add University to Matrix...</option>
            {allUniversities
              .filter((u) => !compareIds.includes(u.id))
              .map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.country})
                </option>
              ))}
          </select>
          <button
            type="button"
            onClick={onBrowseDirectory}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Directory
          </button>
        </div>
      </div>

      {selected.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-xl space-y-3">
          <p className="font-display font-semibold text-slate-900">No universities selected for comparison.</p>
          <p className="text-sm text-slate-600">
            Select 3 to 5 institutions from the dropdown above or the University Directory.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="p-4 text-xs font-semibold text-slate-600 w-56 align-top">
                  Comparison Attribute
                </th>
                {selected.map((u) => (
                  <th key={u.id} className="p-4 align-top min-w-[210px] border-l border-slate-200">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs text-teal-700 font-medium">{u.country}</div>
                        <div className="font-display text-sm font-bold text-[#0F294A] mt-0.5">
                          {u.name}
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${u.name}`}
                        onClick={() => onToggleCompare(u.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer no-print"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              <tr>
                <td className="p-4 font-semibold text-slate-800 bg-slate-50/60">
                  Total Estimated Course Cost
                  <div className="font-normal text-slate-500 mt-0.5">Full duration incl. living</div>
                </td>
                {selected.map((u) => (
                  <td key={u.id} className="p-4 border-l border-slate-200 font-mono font-semibold text-sm text-[#0F294A] tabular-nums">
                    ~₹{(u.totalEstimatedCourseCostINR / 100000).toFixed(2)} Lakhs
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-800 bg-slate-50/60">
                  Annual Tuition Fee
                  <div className="font-normal text-teal-700 mt-0.5">
                    Confirmed Fee · Auto FX Sync
                    {feeSyncStatus?.config.lastRunAt
                      ? ` (${feeSyncStatus.config.lastRunAt.slice(0, 10)})`
                      : ''}
                  </div>
                </td>
                {selected.map((u) => (
                  <td key={u.id} className="p-4 border-l border-slate-200 tabular-nums">
                    <div className="font-semibold text-slate-900">
                      ₹{(u.tuitionFeeAnnualINR / 100000).toFixed(2)} Lakhs / yr
                    </div>
                    <div className="text-slate-500 mt-0.5">{u.tuitionFeeLabel}</div>
                    <a
                      href={u.officialFeePageUrl || u.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:underline mt-1 no-print"
                    >
                      Official Fee Link
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-800 bg-slate-50/60">
                  Hostel &amp; Living Costs
                  <div className="font-normal text-amber-700 mt-0.5">Estimated Student Expense</div>
                </td>
                {selected.map((u) => (
                  <td key={u.id} className="p-4 border-l border-slate-200 tabular-nums text-slate-700">
                    <div>Hostel: ~₹{(u.hostelFeeAnnualINR / 1000).toFixed(0)}k / yr</div>
                    <div>Living: ~₹{(u.estimatedLivingAnnualINR / 1000).toFixed(0)}k / yr</div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-800 bg-slate-50/60">Course Duration</td>
                {selected.map((u) => (
                  <td key={u.id} className="p-4 border-l border-slate-200 text-slate-700">
                    {u.courseDuration}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-800 bg-slate-50/60">Eligibility</td>
                {selected.map((u) => (
                  <td key={u.id} className="p-4 border-l border-slate-200 text-slate-700">
                    {u.eligibility}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-800 bg-slate-50/60">Language / Medium</td>
                {selected.map((u) => (
                  <td key={u.id} className="p-4 border-l border-slate-200 text-slate-700">
                    {u.mediumOfInstruction}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-800 bg-slate-50/60">Location &amp; Established</td>
                {selected.map((u) => (
                  <td key={u.id} className="p-4 border-l border-slate-200 text-slate-700">
                    <div>{u.city}, {u.country}</div>
                    {u.establishedYear ? (
                      <div className="text-slate-500 mt-0.5">Est. {u.establishedYear}</div>
                    ) : null}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-800 bg-slate-50/60">Facilities</td>
                {selected.map((u) => (
                  <td key={u.id} className="p-4 border-l border-slate-200 text-slate-700">
                    {u.facilities.join(' · ')}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-800 bg-slate-50/60">Clinical Training</td>
                {selected.map((u) => (
                  <td key={u.id} className="p-4 border-l border-slate-200 text-slate-700">
                    {u.clinicalTrainingInfo}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-800 bg-slate-50/60">
                  Official Recognition &amp; Verified Date
                </td>
                {selected.map((u) => (
                  <td key={u.id} className="p-4 border-l border-slate-200 text-slate-700 space-y-1">
                    {u.recognitions.map((r, idx) => (
                      <div key={idx}>
                        <span className="font-medium text-slate-900">{r.authority}</span>
                        <div className="text-slate-500">
                          {r.sourceName} · Verified {r.lastVerifiedDate}
                        </div>
                      </div>
                    ))}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-800 bg-slate-50/60">Application Deadline</td>
                {selected.map((u) => (
                  <td key={u.id} className="p-4 border-l border-slate-200 font-mono font-medium text-teal-800 tabular-nums">
                    {u.applicationDeadline}
                  </td>
                ))}
              </tr>

              <tr className="no-print">
                <td className="p-4 font-semibold text-slate-800 bg-slate-50/60">Next Step</td>
                {selected.map((u) => (
                  <td key={u.id} className="p-4 border-l border-slate-200">
                    <button
                      type="button"
                      onClick={() => onApplyUniversity(u)}
                      className="w-full py-2 px-3 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 cursor-pointer"
                    >
                      Apply Now
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
