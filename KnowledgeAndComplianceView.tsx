import { BookOpen, FileCode2, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BLUEPRINT_DOCS, LEGAL_DOCUMENTS } from '../data/blueprintDocs';
import type { KnowledgeArticle } from '../types/csc';

interface KnowledgeAndComplianceViewProps {
  articles: KnowledgeArticle[];
  initialTab?: 'knowledge' | 'legal' | 'blueprint';
  selectedArticle?: KnowledgeArticle | null;
  analyticsConsent: { ga: boolean; metaPixel: boolean };
  onUpdateAnalyticsConsent: (next: { ga: boolean; metaPixel: boolean }) => void;
}

export function KnowledgeAndComplianceView({
  articles,
  initialTab = 'knowledge',
  selectedArticle,
  analyticsConsent,
  onUpdateAnalyticsConsent,
}: KnowledgeAndComplianceViewProps) {
  const [tab, setTab] = useState<'knowledge' | 'legal' | 'blueprint'>(initialTab);
  const [activeArticle, setActiveArticle] = useState<KnowledgeArticle>(
    selectedArticle || articles[0]
  );
  const [activeLegalId, setActiveLegalId] = useState<string>(LEGAL_DOCUMENTS[0].id);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (selectedArticle) setActiveArticle(selectedArticle);
  }, [selectedArticle]);

  const activeLegal = LEGAL_DOCUMENTS.find((d) => d.id === activeLegalId) || LEGAL_DOCUMENTS[0];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-teal-700">
            Modules 12, 15 &amp; 16 · Governance, SEO &amp; Technical Documentation
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] mt-1">
            Knowledge Centre, Legal Compliance &amp; System Blueprint
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setTab('knowledge')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'knowledge' ? 'bg-white text-[#0F294A] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Knowledge &amp; SEO
          </button>
          <button
            type="button"
            onClick={() => setTab('legal')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'legal' ? 'bg-white text-[#0F294A] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Legal &amp; Consent
          </button>
          <button
            type="button"
            onClick={() => setTab('blueprint')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'blueprint' ? 'bg-white text-[#0F294A] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5" />
            SRS &amp; Architecture
          </button>
        </div>
      </div>

      {tab === 'knowledge' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-2.5">
            {articles.map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => setActiveArticle(art)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  activeArticle?.id === art.id
                    ? 'bg-slate-50 border-teal-600'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="text-xs text-slate-500">
                  {art.category} · {art.readTime}
                </div>
                <div className="font-display font-semibold text-sm text-[#0F294A] mt-1">
                  {art.title}
                </div>
              </button>
            ))}
          </div>

          {activeArticle && (
            <article className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
              <div className="text-xs text-teal-700 font-medium">
                {activeArticle.category} · Published {activeArticle.publishedDate} · {activeArticle.readTime}
              </div>
              <h2 className="font-display text-2xl font-bold text-[#0F294A] leading-snug">
                {activeArticle.title}
              </h2>
              <p className="text-sm font-medium text-slate-700 border-b border-slate-200 pb-4">
                {activeArticle.summary}
              </p>
              <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                {activeArticle.content.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </article>
          )}
        </div>
      )}

      {tab === 'legal' && (
        <div className="space-y-8">
          {/* Consent Management Banner */}
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="font-display font-bold text-sm text-[#0F294A]">
                Analytics &amp; Marketing Attribution Consent (Module 12 &amp; 16)
              </div>
              <p className="text-xs text-slate-600">
                Google Analytics, Search Console diagnostics, and Meta Pixel attribution execute strictly subject to your explicit consent.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={analyticsConsent.ga}
                  onChange={(e) =>
                    onUpdateAnalyticsConsent({ ...analyticsConsent, ga: e.target.checked })
                  }
                  className="accent-teal-700"
                />
                <span>Google Analytics</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={analyticsConsent.metaPixel}
                  onChange={(e) =>
                    onUpdateAnalyticsConsent({ ...analyticsConsent, metaPixel: e.target.checked })
                  }
                  className="accent-teal-700"
                />
                <span>Meta Pixel</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-1.5">
              {LEGAL_DOCUMENTS.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setActiveLegalId(doc.id)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                    activeLegalId === doc.id
                      ? 'bg-[#0F294A] text-white border-[#0F294A]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {doc.title}
                </button>
              ))}
            </div>

            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
              <div className="border-b border-slate-200 pb-4">
                <div className="text-xs text-teal-700 font-medium">
                  Effective {activeLegal.effectiveDate} · Candidates Screening Cell (CU)
                </div>
                <h2 className="font-display text-2xl font-bold text-[#0F294A] mt-1">
                  {activeLegal.title}
                </h2>
              </div>

              <div className="space-y-4">
                {activeLegal.sections.map((s, idx) => (
                  <div key={idx} className="space-y-1">
                    <h3 className="font-display font-semibold text-sm text-[#0F294A]">{s.heading}</h3>
                    <p className="text-sm text-slate-700 leading-relaxed">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'blueprint' && (
        <div className="space-y-4">
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700">
            Complete 10-part Engineering &amp; Governance Blueprint for <strong className="text-[#0F294A]">CSC GlobalPath — Candidates Screening Cell (CU)</strong> covering SRS, Sitemap, Wireframes, Relational Database Schema, Technical Architecture, 4-Phase Timeline, Commercial Allocation, Payment Milestones, QA/Security Plan, and 100% Source-Code IP Ownership.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {BLUEPRINT_DOCS.map((sec) => (
              <div key={sec.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="text-xs font-mono text-teal-700 font-semibold">
                  {sec.number}. Specification
                </div>
                <h3 className="font-display font-bold text-base text-[#0F294A]">{sec.title}</h3>
                <p className="text-xs text-slate-600">{sec.summary}</p>
                <ul className="space-y-1.5 pt-2 border-t border-slate-200 text-xs text-slate-700">
                  {sec.details.map((line, i) => (
                    <li key={i} className="leading-relaxed">
                      • {line}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
