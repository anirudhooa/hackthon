import { useState, useRef, useEffect } from 'react';

const SOS_REASONS = [
  { value: 'health', label: 'Health Emergency' },
  { value: 'safety', label: 'Safety Threat' },
  { value: 'accident', label: 'Accident' },
  { value: 'fire', label: 'Fire' },
  { value: 'other', label: 'Other' },
];

export default function SOSButton() {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!reason) return;
    setLoading(true);
    try {
      const pos = await new Promise<{ lat: number; lng: number }>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
          reject
        );
      });
      const res = await fetch('/api/sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, additional_details: details || undefined, ...pos }),
      });
      if (res.ok) {
        const data = await res.json();
        alert(`SOS submitted. Tracking ID: ${data.id}`);
        setOpen(false);
        setReason('');
        setDetails('');
      } else {
        alert('Failed to submit SOS. Please try again.');
      }
    } catch (err) {
      alert('Could not get location. Please enable location and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="bg-gradient-to-r from-sos to-sos-light text-white px-5 py-2.5 rounded-xl font-bold hover:shadow-lg hover:shadow-sos/40 hover:-translate-y-0.5 transition-all focus:ring-4 focus:ring-sos/30 focus:outline-none flex items-center gap-2 shadow-md shadow-sos/20 animate-pulse-slow"
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <span className="text-xl leading-none">🚨</span> SOS
      </button>

      {open && (
        <div
          className="absolute right-0 mt-3 w-80 glass-panel shadow-2xl p-6 z-50 animate-fade-in origin-top-right border-slate-200/50"
          role="dialog"
          aria-labelledby="sos-title"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-sos/10 flex items-center justify-center text-sos shadow-inner">
              <span className="text-lg leading-none animate-pulse">🚨</span>
            </div>
            <h3 id="sos-title" className="font-bold text-slate-800 text-lg">
              Report Emergency
            </h3>
          </div>

          <form onSubmit={handleSubmit}>
            <fieldset className="space-y-3 mb-4">
              <legend className="sr-only">Emergency reason</legend>
              {SOS_REASONS.map((r) => (
                <label key={r.value} className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center justify-center">
                    <input
                      type="radio"
                      name="reason"
                      value={r.value}
                      checked={reason === r.value}
                      onChange={(e) => setReason(e.target.value)}
                      className="peer appearance-none w-5 h-5 border-2 border-slate-300 rounded-full checked:border-sos focus:outline-none focus:ring-2 focus:ring-sos/30 transition-all bg-white/50"
                    />
                    <div className="absolute w-2.5 h-2.5 bg-sos rounded-full scale-0 peer-checked:scale-100 transition-transform blur-[1px]"></div>
                  </div>
                  <span className="text-slate-700 font-medium group-hover:text-slate-900 transition-colors">{r.label}</span>
                </label>
              ))}
            </fieldset>

            {reason === 'other' && (
              <textarea
                placeholder="Briefly describe the emergency..."
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="w-full bg-white/60 border border-slate-300 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sos/50 focus:border-sos transition-all placeholder:text-slate-400 mb-4 resize-none"
                rows={2}
              />
            )}

            <div className="bg-slate-50/80 rounded-lg p-3 border border-slate-200/60 mb-5">
              <p className="text-xs text-slate-500 flex items-start gap-2">
                <span className="text-slate-400 mt-0.5">📍</span>
                Your precise location will be shared securely with emergency responders immediately.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!reason || loading}
                className="flex-1 bg-gradient-to-r from-sos to-sos-dark text-white font-bold px-4 py-2.5 rounded-xl hover:shadow-lg hover:shadow-sos/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? 'Sending...' : 'Send SOS'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
