import { ArrowRight, Search } from 'lucide-react';
import { useState } from 'react';
import type { CountryCategory } from '../types/csc';
import { GlobalRoutesWorldMap } from './GlobalRoutesWorldMap';

interface HeroSectionProps {
  countries: CountryCategory[];
  onExploreUniversities: (country?: CountryCategory | 'All', query?: string, course?: string) => void;
  onCompareColleges: () => void;
  onBookCounselling: () => void;
  onQuickRegister: () => void;
  onOpenNeetPredictor: () => void;
}

export function HeroSection({
  countries,
  onExploreUniversities,
  onCompareColleges,
  onBookCounselling,
  onQuickRegister,
  onOpenNeetPredictor,
}: HeroSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<CountryCategory | 'All'>('All');
  const [selectedCourse, setSelectedCourse] = useState('All Courses');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onExploreUniversities(selectedCountry, searchQuery, selectedCourse);
  };

  return (
    <section className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        {/* Balanced 2-Column Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <div className="text-xs sm:text-sm font-medium text-teal-700 tracking-wide">
                Candidates Screening Cell (CU)_ Advisory Collaboration with MHARC (MediNu) <span aria-hidden="true">·</span> Last 25 Years Trusted Brand – G. Prasad
              </div>

              <h1
                className="font-display font-bold text-[#0F294A] tracking-tight leading-[1.1]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
              >
                Your Global Education Journey Starts Here
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Discover International Universities, Compare Courses, Connect with Expert Counsellors and Apply with Confidence.
              </p>

              <p className="text-sm font-medium text-slate-500">
                Discover. Compare. Connect. Apply.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onExploreUniversities('All', '')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Universities
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onCompareColleges}
                  className="inline-flex items-center px-5 py-3 text-sm font-semibold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Compare Colleges
                </button>
                <button
                  type="button"
                  onClick={onBookCounselling}
                  className="inline-flex items-center px-5 py-3 text-sm font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Book Counselling
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 pt-1">
                <span>NMC / WDOMS Verified Listings</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenNeetPredictor}
                  className="text-[#0F294A] font-semibold hover:text-teal-700 hover:underline cursor-pointer"
                >
                  NEET Seat Allotment Predictor
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onQuickRegister}
                  className="text-teal-700 font-semibold hover:underline cursor-pointer"
                >
                  Student Registration (Get CSC ID)
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: AI-Generated Animated World Map with Routes from India to All Countries */}
          <GlobalRoutesWorldMap
            onSelectCountry={(country) => onExploreUniversities(country, '')}
          />
        </div>

        {/* Full-Width Search Engine Strip Below Hero Split */}
        <form
          onSubmit={handleSearchSubmit}
          className="mt-10 p-4 sm:p-5 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
        >
          <div className="lg:col-span-4">
            <label htmlFor="hero-search-q" className="block text-xs font-medium text-slate-700 mb-1.5">
              University or City
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="hero-search-q"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Kazan, Tbilisi, Manipal, MBBS..."
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
              />
            </div>
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="hero-country" className="block text-xs font-medium text-slate-700 mb-1.5">
              Destination Country
            </label>
            <select
              id="hero-country"
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value as CountryCategory | 'All')}
              className="w-full px-3 py-2.5 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
            >
              <option value="All">All 15 Country Categories</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="hero-course" className="block text-xs font-medium text-slate-700 mb-1.5">
              Course Track
            </label>
            <select
              id="hero-course"
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
            >
              <option value="All Courses">All Courses (MBBS / MD / STEM)</option>
              <option value="MBBS">MBBS / General Medicine</option>
              <option value="Dentistry">Dentistry / Dental Medicine</option>
              <option value="Biomedical">Biomedical &amp; STEM Tracks</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors cursor-pointer"
            >
              Search Directory
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
