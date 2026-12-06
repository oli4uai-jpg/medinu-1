import { Calendar, CheckCircle2, Clock, MapPin, Phone, Star, UserCheck, Video, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import advisorCardOneImage from '../assets/images/regenerated_image_1795960746689.png';
import advisorCardTwoImage from '../assets/images/regenerated_image_1795960748029.png';
import type { Appointment, Counsellor, UserProfile } from '../types/csc';

const RESOLVED_ADVISOR_PHOTOS: Record<string, string> = {
  '/src/assets/images/regenerated_image_1795960746689.png': advisorCardOneImage,
  '/src/assets/images/regenerated_image_1795960748029.png': advisorCardTwoImage,
};

interface CounsellorMarketplaceProps {
  counsellors: Counsellor[];
  currentUser: UserProfile | null;
  onAppointmentBooked: (apt: Appointment) => void;
  defaultOpenBookingForFirst?: boolean;
  onConsumedDefaultBooking?: () => void;
}

export function CounsellorMarketplace({
  counsellors,
  currentUser,
  onAppointmentBooked,
  defaultOpenBookingForFirst,
  onConsumedDefaultBooking,
}: CounsellorMarketplaceProps) {
  const [typeFilter, setTypeFilter] = useState<'all' | 'counsellor' | 'agent'>('all');
  const [bookingTarget, setBookingTarget] = useState<Counsellor | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('2026-12-03');
  const [slots, setSlots] = useState<{ slotIST: string; available: boolean }[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [selectedMode, setSelectedMode] = useState<'Video Meeting' | 'Office Meeting' | 'Telephone'>('Video Meeting');

  const [studentName, setStudentName] = useState(currentUser?.fullName || '');
  const [studentEmail, setStudentEmail] = useState(currentUser?.email || '');
  const [studentMobile, setStudentMobile] = useState(currentUser?.mobile || '');
  const [notes, setNotes] = useState('');

  const [bookingResult, setBookingResult] = useState<{
    appointment: Appointment;
    message: string;
  } | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [callbackSentId, setCallbackSentId] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      setStudentName(currentUser.fullName);
      setStudentEmail(currentUser.email);
      setStudentMobile(currentUser.mobile);
    }
  }, [currentUser]);

  useEffect(() => {
    if (defaultOpenBookingForFirst && counsellors.length > 0) {
      setBookingTarget(counsellors[0]);
      onConsumedDefaultBooking?.();
    }
  }, [defaultOpenBookingForFirst, counsellors, onConsumedDefaultBooking]);

  useEffect(() => {
    if (!bookingTarget) return;
    setLoadingSlots(true);
    setSelectedSlot('');
    fetch(`/api/appointments/availability?counsellorId=${encodeURIComponent(bookingTarget.id)}&date=${encodeURIComponent(selectedDate)}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.slots)) {
          setSlots(data.slots);
          const firstOpen = data.slots.find((s: { slotIST: string; available: boolean }) => s.available);
          if (firstOpen) setSelectedSlot(firstOpen.slotIST);
        }
      })
      .finally(() => setLoadingSlots(false));
  }, [bookingTarget, selectedDate]);

  const filtered = counsellors.filter((c) => {
    if (c.status !== 'Approved') return false;
    if (typeFilter === 'all') return true;
    return c.type === typeFilter;
  });

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTarget || !selectedSlot) return;
    setSubmitting(true);
    setBookingError(null);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          counsellorId: bookingTarget.id,
          date: selectedDate,
          slotIST: selectedSlot,
          mode: selectedMode,
          studentName,
          studentEmail,
          studentMobile,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || 'Could not confirm slot.');
      } else {
        setBookingResult({
          appointment: data.appointment,
          message: data.notifications?.message || 'Appointment confirmed.',
        });
        onAppointmentBooked(data.appointment);
        setSlots((prev) =>
          prev.map((s) => (s.slotIST === selectedSlot ? { ...s, available: false } : s))
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestCallback = async (c: Counsellor) => {
    await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: currentUser?.fullName || 'Prospective Student',
        mobile: currentUser?.mobile || '+91 98000 00000',
        email: currentUser?.email || 'enquiry@cscglobalpath.in',
        preferredCountry: c.countriesHandled[0] || 'Undecided',
        source: 'Website Hero',
        whatsappOptIn: true,
        notes: `Callback requested specifically with ${c.name} (${c.officeCity})`,
      }),
    });
    setCallbackSentId(c.id);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-teal-700">Modules 05 &amp; 06 · Live IST Scheduling</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] mt-1">
            Counsellor &amp; Authorized CSC Agent Marketplace
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Only active, CSC-approved counsellors and authorized regional associates appear here. Book video, office, or telephone sessions in Indian Standard Time (IST) with live conflict prevention.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          {(['all', 'counsellor', 'agent'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                typeFilter === t
                  ? 'bg-white text-[#0F294A] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t === 'all' ? 'All Advisors' : t === 'counsellor' ? 'CSC Counsellors' : 'Approved Agents'}
            </button>
          ))}
        </div>
      </div>

      {/* Counsellor Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                  {c.photoUrl ? (
                    <img
                      src={RESOLVED_ADVISOR_PHOTOS[c.photoUrl] || c.photoUrl}
                      alt={c.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#0F294A] text-white flex items-center justify-center font-display font-bold text-lg">
                      {c.name
                        .split(' ')
                        .map((w) => w[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-xs text-teal-700 font-medium">
                    {c.type === 'agent' ? `Authorized Agent · ${c.agentCode}` : 'CSC Senior Counsellor'} · {c.experienceYears} Yrs Exp
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900 truncate">{c.name}</h2>
                  <div className="text-xs text-slate-600">{c.designation} · {c.qualification}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100">
                <div>
                  <span className="text-slate-500 block">Specialization</span>
                  <span className="font-medium text-slate-900">{c.specialization}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Countries Handled</span>
                  <span className="font-medium text-slate-900">{c.countriesHandled.join(', ')}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Languages</span>
                  <span className="text-slate-700">{c.languages.join(', ')}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Office City &amp; Modes</span>
                  <span className="text-slate-700">{c.officeCity} · {c.modes.join(' / ')}</span>
                </div>
              </div>

              {c.reviews.length > 0 && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      Verified Student Review ({c.reviews[0].rating}.0/5)
                    </span>
                    <span>{c.reviews[0].verifiedDate}</span>
                  </div>
                  <p className="text-slate-700">&ldquo;{c.reviews[0].comment}&rdquo;</p>
                  <div className="text-slate-500">
                    {c.reviews[0].studentName}, {c.reviews[0].city}
                    {c.reviews[0].admittedUniversity ? ` · ${c.reviews[0].admittedUniversity}` : ''}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setBookingTarget(c);
                  setSelectedMode(c.modes[0] || 'Video Meeting');
                  setBookingResult(null);
                  setBookingError(null);
                }}
                className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                Book Video / Office / Phone Slot
              </button>
              <button
                type="button"
                onClick={() => handleRequestCallback(c)}
                className="py-2.5 px-4 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors whitespace-nowrap cursor-pointer"
              >
                {callbackSentId === c.id ? 'Callback Logged' : 'Request Callback'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Live IST Appointment Booking Modal */}
      {bookingTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 overflow-hidden max-h-[92vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-xs text-teal-700 font-medium">
                  Live Appointment Calendar · Indian Standard Time (IST)
                </div>
                <h2 className="font-display text-lg font-bold text-[#0F294A]">
                  Schedule Session with {bookingTarget.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close booking dialog"
                onClick={() => setBookingTarget(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingResult ? (
              <div className="p-6 space-y-5">
                <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                  <div className="space-y-1 text-sm">
                    <div className="font-display font-bold text-slate-900">
                      Appointment Confirmed ({bookingResult.appointment.id})
                    </div>
                    <p className="text-xs text-slate-700">{bookingResult.message}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-slate-500 block">Advisor</span>
                    <span className="font-semibold text-slate-900">{bookingResult.appointment.counsellorName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Date &amp; Time (IST)</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {bookingResult.appointment.date} · {bookingResult.appointment.slotIST}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Counselling Mode</span>
                    <span className="font-semibold text-slate-900">{bookingResult.appointment.mode}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Access Link / Venue</span>
                    <span className="font-mono text-teal-800 break-all">
                      {bookingResult.appointment.meetingLink ||
                        bookingResult.appointment.officeAddress ||
                        'Advisor will call your registered mobile'}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setBookingTarget(null)}
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="apt-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Select Date
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="apt-date"
                        type="date"
                        required
                        min="2026-11-28"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                      Counselling Mode
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['Video Meeting', 'Office Meeting', 'Telephone'] as const).map((m) => {
                        const supported = bookingTarget.modes.includes(m);
                        return (
                          <button
                            key={m}
                            type="button"
                            disabled={!supported}
                            onClick={() => setSelectedMode(m)}
                            className={`py-2 px-2 text-xs font-medium rounded-lg border flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40 ${
                              selectedMode === m
                                ? 'bg-[#0F294A] text-white border-[#0F294A]'
                                : 'bg-white text-slate-700 border-slate-300'
                            }`}
                          >
                            {m === 'Video Meeting' && <Video className="w-3.5 h-3.5" />}
                            {m === 'Office Meeting' && <MapPin className="w-3.5 h-3.5" />}
                            {m === 'Telephone' && <Phone className="w-3.5 h-3.5" />}
                            <span>{m.split(' ')[0]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-700 inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-teal-700" />
                      Available Slots (Indian Standard Time)
                    </span>
                    <span className="text-xs text-slate-500">Double bookings blocked automatically</span>
                  </div>

                  {loadingSlots ? (
                    <div className="text-xs text-slate-500 py-3">Checking live IST availability...</div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {slots.map((s) => (
                        <button
                          key={s.slotIST}
                          type="button"
                          disabled={!s.available}
                          onClick={() => setSelectedSlot(s.slotIST)}
                          className={`py-2 px-3 text-xs font-mono rounded-lg border tabular-nums transition-colors cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed ${
                            selectedSlot === s.slotIST
                              ? 'bg-teal-700 text-white border-teal-700 font-semibold'
                              : 'bg-white text-slate-800 border-slate-300 hover:border-teal-600'
                          }`}
                        >
                          {s.slotIST}
                          {!s.available && ' (Booked)'}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Student Name</label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                      placeholder="student@email.com"
                      className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Mobile / WhatsApp</label>
                    <input
                      type="tel"
                      required
                      value={studentMobile}
                      onChange={(e) => setStudentMobile(e.target.value)}
                      placeholder="+91 98..."
                      className="w-full px-3 py-2 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Discussion Topic (NEET Score / Preferred Country / Budget)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optional notes for your counsellor"
                    className="w-full px-3 py-2 text-sm bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-lg"
                  />
                </div>

                {bookingError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                    {bookingError}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-teal-700" />
                    Synced with CSC CRM
                  </span>
                  <button
                    type="submit"
                    disabled={submitting || !selectedSlot}
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? 'Confirming...' : 'Confirm Appointment'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
