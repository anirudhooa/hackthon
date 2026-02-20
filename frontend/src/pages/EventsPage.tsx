import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface Event {
  id: string;
  title: string;
  desc: string;
  date: string;
  host: string;
  attendees: number;
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState<string | null>(null);

  useEffect(() => {
    fetch('http://localhost:5000/api/events')
      .then(res => res.json())
      .then(data => {
        setEvents(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleJoin = async (id: string) => {
    if (!user) return;
    setJoining(id);
    try {
      const res = await fetch(`http://localhost:5000/api/events/${id}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(user as any).token || 'mock-token'}`
        }
      });
      if (!res.ok) throw new Error('Join failed');

      const updatedEvent = await res.json();
      setEvents(prev => prev.map(e => e.id === id ? updatedEvent : e));
    } catch (err) {
      console.error(err);
      alert('Failed to join event.');
    } finally {
      setJoining(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 animate-fade-in-up">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">
          Community Events
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Share and discover local gatherings, festivals, cleanups, and community meetings.
        </p>
      </div>

      <div className="flex justify-center mb-12">
        {user ? (
          <Link
            to="/events/new"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-semibold shadow-lg transition-all duration-300 bg-gradient-to-r from-success to-emerald-500 text-white shadow-success/30 hover:scale-[1.02] hover:shadow-success/50"
          >
            <span className="text-xl leading-none">+</span> Share Event
          </Link>
        ) : (
          <button
            disabled
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-semibold shadow-lg transition-all duration-300 bg-slate-200 text-slate-500 cursor-not-allowed"
          >
            Login to Share Event
          </button>
        )}
      </div>

      <div className="space-y-6">
        {loading ? (
          <div className="glass-panel p-12 text-center flex flex-col items-center justify-center border-dashed border-2 border-slate-300/60 bg-white/40">
            <p className="text-slate-600 font-medium text-lg animate-pulse">Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="glass-panel p-12 text-center flex flex-col items-center justify-center border-dashed border-2 border-slate-300/60 bg-white/40">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-4xl mb-6 shadow-inner text-success">
              🎉
            </div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">It's a little quiet here</h3>
            <p className="text-slate-600">No events found. Be the first to start a community event near you!</p>
          </div>
        ) : (
          events.map(event => (
            <div key={event.id} className="glass-panel p-6 flex flex-col md:flex-row gap-6 items-center justify-between group hover:shadow-glass-hover transition-all">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="bg-success/10 text-success text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">{event.date}</span>
                  <span className="text-sm text-slate-500">By {event.host}</span>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">{event.title}</h3>
                <p className="text-slate-600">{event.desc}</p>
              </div>
              <div className="flex flex-col items-center justify-center bg-slate-50 px-6 py-4 rounded-xl border border-slate-100 min-w-[120px]">
                <span className="text-3xl font-bold text-slate-800">{event.attendees}</span>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-1">Attending</span>
              </div>
              <button
                onClick={() => handleJoin(event.id)}
                disabled={!user || joining === event.id}
                className="w-full md:w-auto px-6 py-3 bg-white border-2 border-slate-200 text-slate-700 font-semibold rounded-xl hover:border-success hover:text-success transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {joining === event.id ? 'Joining...' : 'Join'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
