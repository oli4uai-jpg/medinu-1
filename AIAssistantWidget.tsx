import {
  Bot,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Phone,
  RotateCcw,
  Send,
  Video,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Appointment, Counsellor, UserProfile } from '../types/csc';

interface AIAssistantWidgetProps {
  counsellors: Counsellor[];
  currentUser: UserProfile | null;
  token: string | null;
  onSuggestCounsellor: () => void;
  onAppointmentBooked?: (appointment: Appointment) => void;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  bookedAppointment?: Appointment | null;
  suggestedCounsellorId?: string | null;
}

interface SlotAvailability {
  slotIST: string;
  available: boolean;
}

function getTodayDateIST(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function getTomorrowDateIST(): string {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(tomorrow);
}

const INITIAL_WELCOME: ChatMessage = {
  role: 'assistant',
  text: 'Welcome to the CSC GlobalPath AI Advisor & Counsellor Scheduler. Ask me about university fee structures across 15 countries, NEET-UG/PG counselling, JR/SR ship residency options, or NMC FMGL 2021 checklists — or tell me when you would like to schedule a 1-on-1 call with a verified CSC counsellor.',
};

const QUICK_PROMPTS = [
  'Compare Russia vs Georgia MBBS',
  'USA & Germany tuition fees',
  'JR/SR ship & NEET-PG guidance',
  'Schedule a counselling call',
];

export function AIAssistantWidget({
  counsellors,
  currentUser,
  token,
  onSuggestCounsellor,
  onAppointmentBooked,
}: AIAssistantWidgetProps) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'schedule'>('chat');

  // Chat state
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_WELCOME]);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  // Built-in Counsellor Scheduler state
  const approvedCounsellors = useMemo(
    () => counsellors.filter((c) => c.status === 'Approved'),
    [counsellors]
  );
  const todayIST = useMemo(() => getTodayDateIST(), []);
  const [selectedCounsellorId, setSelectedCounsellorId] = useState<string>('');
  const [scheduleDate, setScheduleDate] = useState<string>(() => getTomorrowDateIST());
  const [slots, setSlots] = useState<SlotAvailability[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [selectedMode, setSelectedMode] = useState<
    'Video Meeting' | 'Office Meeting' | 'Telephone'
  >('Video Meeting');
  const [studentName, setStudentName] = useState(currentUser?.fullName || '');
  const [studentEmail, setStudentEmail] = useState(currentUser?.email || '');
  const [studentMobile, setStudentMobile] = useState(currentUser?.mobile || '');
  const [notes, setNotes] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const selectedCounsellor = useMemo(
    () => approvedCounsellors.find((c) => c.id === selectedCounsellorId) || approvedCounsellors[0] || null,
    [approvedCounsellors, selectedCounsellorId]
  );

  // Sync default counsellor once catalog loads
  useEffect(() => {
    if (!selectedCounsellorId && approvedCounsellors.length > 0) {
      setSelectedCounsellorId(approvedCounsellors[0].id);
    }
  }, [approvedCounsellors, selectedCounsellorId]);

  // Sync mode when selected counsellor changes
  useEffect(() => {
    if (selectedCounsellor && !selectedCounsellor.modes.includes(selectedMode)) {
      setSelectedMode(selectedCounsellor.modes[0] || 'Video Meeting');
    }
  }, [selectedCounsellor, selectedMode]);

  // Prefill contact fields when user signs in
  useEffect(() => {
    if (currentUser) {
      setStudentName((prev) => prev || currentUser.fullName || '');
      setStudentEmail((prev) => prev || currentUser.email || '');
      setStudentMobile((prev) => prev || currentUser.mobile || '');
    }
  }, [currentUser]);

  // Auto-scroll chat feed when messages or loading state changes
  useEffect(() => {
    if (activeTab === 'chat' && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, loading, error, activeTab, open]);

  // Fetch live IST slot availability whenever Schedule tab is active or counsellor/date changes
  useEffect(() => {
    if (!open || activeTab !== 'schedule' || !selectedCounsellor || !scheduleDate) return;
    let cancelled = false;
    setLoadingSlots(true);
    setBookingError(null);

    fetch(
      `/api/appointments/availability?counsellorId=${encodeURIComponent(
        selectedCounsellor.id
      )}&date=${encodeURIComponent(scheduleDate)}`
    )
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const fetchedSlots: SlotAvailability[] = Array.isArray(data.slots) ? data.slots : [];
        setSlots(fetchedSlots);
        const firstOpen = fetchedSlots.find((s) => s.available);
        setSelectedSlot((prev) =>
          fetchedSlots.some((s) => s.slotIST === prev && s.available)
            ? prev
            : firstOpen?.slotIST || ''
        );
      })
      .catch(() => {
        if (!cancelled) {
          setSlots([]);
          setBookingError('Unable to check live counsellor slots right now. Please try again.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, activeTab, selectedCounsellor, scheduleDate]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const priorHistory = messages.map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: trimmed,
          history: priorHistory,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Assistant service could not respond.');
      } else {
        const booked: Appointment | null = data.bookedAppointment || null;
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: data.reply,
            bookedAppointment: booked,
            suggestedCounsellorId: data.suggestedCounsellorId || null,
          },
        ]);
        if (booked) {
          onAppointmentBooked?.(booked);
        }
      }
    } catch {
      setError('Network error while contacting CSC AI Advisor.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSchedulerForCounsellor = (counsellorId?: string | null) => {
    if (counsellorId && approvedCounsellors.some((c) => c.id === counsellorId)) {
      setSelectedCounsellorId(counsellorId);
    }
    setActiveTab('schedule');
  };

  const handleConfirmSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCounsellor) {
      setBookingError('Please select a CSC counsellor.');
      return;
    }
    if (!scheduleDate || !selectedSlot) {
      setBookingError('Please select an available date and IST time slot.');
      return;
    }
    if (!studentName.trim() || !studentEmail.includes('@') || studentMobile.replace(/\D/g, '').length < 10) {
      setBookingError('Please enter your full name, a valid email, and a 10-digit mobile number.');
      return;
    }

    setBookingLoading(true);
    setBookingError(null);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          counsellorId: selectedCounsellor.id,
          date: scheduleDate,
          slotIST: selectedSlot,
          mode: selectedMode,
          studentName: studentName.trim(),
          studentEmail: studentEmail.trim(),
          studentMobile: studentMobile.trim(),
          notes: notes.trim() || 'Scheduled via CSC AI Advisor Chatbot',
          source: 'AI Assistant',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || 'Could not confirm your counselling slot.');
        return;
      }

      const booked: Appointment = data.appointment;
      onAppointmentBooked?.(booked);
      setNotes('');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Your ${booked.mode} with ${booked.counsellorName} has been scheduled for ${booked.date} at ${booked.slotIST}. Confirmation details have been logged for ${booked.studentEmail} and ${booked.studentMobile}.`,
          bookedAppointment: booked,
        },
      ]);
      setActiveTab('chat');
    } catch {
      setBookingError('Network error while scheduling your appointment.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages([INITIAL_WELCOME]);
    setError(null);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 no-print">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2.5 px-4 py-3 text-xs sm:text-sm font-semibold text-white bg-[#0F294A] rounded-xl shadow-lg border border-white/10 hover:bg-teal-700 transition-colors cursor-pointer"
        >
          <Bot className="w-4 h-4 text-teal-300 shrink-0" />
          <span>AI Chat &amp; Schedule Counsellor</span>
        </button>
      ) : (
        <div className="w-[348px] sm:w-[430px] bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[600px]">
          {/* Header */}
          <div className="px-4 py-3 bg-[#0F294A] text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-teal-300" />
              </div>
              <div className="min-w-0">
                <div className="font-display font-bold text-sm text-white truncate">
                  CSC AI Advisor &amp; Scheduler
                </div>
                <div className="text-[11px] text-teal-200 truncate">
                  Study info, live fees &amp; counsellor booking
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 1 && activeTab === 'chat' && (
                <button
                  type="button"
                  title="Start new conversation"
                  aria-label="Reset conversation"
                  onClick={handleResetChat}
                  className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                aria-label="Close AI Chatbot"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mode Tabs: AI Chat | Schedule Counsellor */}
          <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`py-2.5 px-3 inline-flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'chat'
                  ? 'border-[#0F294A] bg-white text-[#0F294A]'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>AI Chat</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('schedule')}
              className={`py-2.5 px-3 inline-flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'schedule'
                  ? 'border-teal-700 bg-white text-teal-800'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarCheck2 className="w-3.5 h-3.5" />
              <span>Schedule Counsellor</span>
            </button>
          </div>

          {activeTab === 'chat' ? (
            <>
              {/* Quick Suggested Prompts */}
              <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={loading}
                    onClick={() => sendMessage(q)}
                    className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:border-teal-600 hover:text-teal-800 disabled:opacity-50 cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Conversation Thread */}
              <div
                ref={chatScrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-3 text-xs bg-white"
              >
                {messages.map((m, idx) => {
                  const suggested =
                    m.suggestedCounsellorId && !m.bookedAppointment
                      ? approvedCounsellors.find((c) => c.id === m.suggestedCounsellorId)
                      : null;

                  return (
                    <div key={idx} className="space-y-2">
                      <div
                        className={`p-3 rounded-xl whitespace-pre-wrap leading-relaxed ${
                          m.role === 'user'
                            ? 'bg-[#0F294A] text-white ml-8'
                            : 'bg-slate-100 text-slate-800 mr-4'
                        }`}
                      >
                        {m.text}
                      </div>

                      {/* Confirmed Appointment Receipt Card inside chat */}
                      {m.bookedAppointment && (
                        <div className="mr-4 p-3.5 rounded-xl bg-teal-50/80 border border-teal-200 text-slate-800 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-1.5 font-display font-bold text-teal-900 text-xs">
                              <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
                              <span>Counselling Schedule Confirmed</span>
                            </div>
                            <span className="text-[10px] font-mono text-teal-800 bg-white px-1.5 py-0.5 rounded border border-teal-200">
                              {m.bookedAppointment.id}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                            <div>
                              <span className="text-slate-500 block">Counsellor</span>
                              <span className="font-semibold text-slate-900">
                                {m.bookedAppointment.counsellorName}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">Consultation Mode</span>
                              <span className="font-semibold text-slate-900">
                                {m.bookedAppointment.mode}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">Date</span>
                              <span className="font-semibold text-slate-900 tabular-nums">
                                {m.bookedAppointment.date}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">Time (IST)</span>
                              <span className="font-semibold text-slate-900 tabular-nums">
                                {m.bookedAppointment.slotIST}
                              </span>
                            </div>
                          </div>
                          {m.bookedAppointment.meetingLink && (
                            <div className="pt-1.5 border-t border-teal-200/80 text-[11px] flex items-center gap-1.5 text-teal-900 break-all">
                              <Video className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                              <span>{m.bookedAppointment.meetingLink}</span>
                            </div>
                          )}
                          {m.bookedAppointment.officeAddress && (
                            <div className="pt-1.5 border-t border-teal-200/80 text-[11px] flex items-center gap-1.5 text-teal-900">
                              <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                              <span>{m.bookedAppointment.officeAddress}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Inline Quick-Book CTA when AI recommends a specific counsellor */}
                      {suggested && (
                        <div className="mr-4">
                          <button
                            type="button"
                            onClick={() => handleOpenSchedulerForCounsellor(suggested.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors cursor-pointer"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Pick IST slot with {suggested.name}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

                {loading && (
                  <div className="p-3 rounded-xl bg-slate-100 text-slate-500 mr-6">
                    Checking verified CSC university &amp; counsellor schedules...
                  </div>
                )}

                {error && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 space-y-1.5">
                    <div>{error}</div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('schedule')}
                      className="text-[11px] font-semibold text-teal-800 underline cursor-pointer"
                    >
                      Use the instant Counsellor Scheduler tab instead →
                    </button>
                  </div>
                )}
              </div>

              {/* Footer Action Strip */}
              <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 text-[11px] text-slate-600">
                <button
                  type="button"
                  onClick={() => setActiveTab('schedule')}
                  className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
                >
                  <CalendarCheck2 className="w-3.5 h-3.5" />
                  <span>Instant Slot Picker</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onSuggestCounsellor();
                  }}
                  className="font-medium text-slate-600 hover:text-[#0F294A] hover:underline cursor-pointer"
                >
                  View All Counsellors
                </button>
              </div>

              {/* Message Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(input);
                }}
                className="p-3 border-t border-slate-200 flex gap-2 bg-white"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask info or say 'Book a counsellor for Russia'..."
                  className="flex-1 px-3 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="px-3 py-2 bg-teal-700 text-white rounded-lg hover:bg-teal-800 disabled:opacity-40 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </>
          ) : (
            /* Tab 2: Built-In Counsellor Scheduler */
            <form
              onSubmit={handleConfirmSchedule}
              className="flex-1 overflow-y-auto p-4 space-y-3 text-xs bg-white"
            >
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
                Pick a verified CSC GlobalPath counsellor and a live IST time slot. Your confirmation receipt will appear directly in the chat.
              </div>

              {/* Counsellor Selector */}
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">
                  CSC Counsellor / Senior Advisor
                </label>
                <select
                  value={selectedCounsellor?.id || ''}
                  onChange={(e) => setSelectedCounsellorId(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {approvedCounsellors.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.officeCity} ({c.countriesHandled.slice(0, 3).join(', ')})
                    </option>
                  ))}
                </select>
                {selectedCounsellor && (
                  <div className="text-[11px] text-slate-500">
                    {selectedCounsellor.designation} · {selectedCounsellor.experienceYears} yrs exp ·{' '}
                    {selectedCounsellor.specialization}
                  </div>
                )}
              </div>

              {/* Date & Consultation Mode */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Date (IST)</label>
                  <input
                    type="date"
                    min={todayIST}
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    required
                    className="w-full px-2.5 py-1.5 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Mode</label>
                  <select
                    value={selectedMode}
                    onChange={(e) =>
                      setSelectedMode(
                        e.target.value as 'Video Meeting' | 'Office Meeting' | 'Telephone'
                      )
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    {(selectedCounsellor?.modes || ['Video Meeting', 'Telephone']).map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Live Available IST Slots */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-700 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-teal-700" />
                    <span>Available IST Slots</span>
                  </label>
                  {loadingSlots && (
                    <span className="text-[11px] text-slate-500">Checking live slots...</span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {slots.map((slot) => {
                    const active = selectedSlot === slot.slotIST && slot.available;
                    return (
                      <button
                        key={slot.slotIST}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => setSelectedSlot(slot.slotIST)}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium tabular-nums transition-colors ${
                          !slot.available
                            ? 'bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed'
                            : active
                              ? 'bg-[#0F294A] border-[#0F294A] text-white cursor-pointer'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-teal-600 hover:text-teal-800 cursor-pointer'
                        }`}
                      >
                        {slot.slotIST}
                        {!slot.available ? ' (Booked)' : ''}
                      </button>
                    );
                  })}
                  {!loadingSlots && slots.length === 0 && (
                    <div className="col-span-2 text-[11px] text-slate-500 py-1">
                      Select a counsellor and date to view open IST slots.
                    </div>
                  )}
                </div>
              </div>

              {/* Candidate Contact Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Full Name</label>
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Candidate / Parent Name"
                    className="w-full px-2.5 py-1.5 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Mobile / WhatsApp</label>
                  <input
                    type="tel"
                    required
                    value={studentMobile}
                    onChange={(e) => setStudentMobile(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full px-2.5 py-1.5 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Email Address</label>
                <input
                  type="email"
                  required
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  placeholder="candidate@email.com"
                  className="w-full px-2.5 py-1.5 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">
                  Discussion Topic <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Russia/USA MBBS fees, NEET 540, JR/SR ship..."
                  className="w-full px-2.5 py-1.5 text-xs bg-white text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              {bookingError && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-[11px]">
                  {bookingError}
                </div>
              )}

              <div className="pt-1 flex items-center gap-2">
                <button
                  type="submit"
                  disabled={bookingLoading || !selectedSlot}
                  className="flex-1 py-2.5 px-3 bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {selectedMode === 'Video Meeting' ? (
                    <Video className="w-3.5 h-3.5" />
                  ) : selectedMode === 'Office Meeting' ? (
                    <MapPin className="w-3.5 h-3.5" />
                  ) : (
                    <Phone className="w-3.5 h-3.5" />
                  )}
                  <span>{bookingLoading ? 'Scheduling...' : 'Confirm Counsellor Schedule'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
