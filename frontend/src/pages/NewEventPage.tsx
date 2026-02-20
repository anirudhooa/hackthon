import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NewEventPage() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [date, setDate] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Redirect if not logged in
    if (!user) {
        navigate('/login');
        return null;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const res = await fetch('http://localhost:5000/api/events', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${(user as any).token || 'mock-token'}`
                },
                body: JSON.stringify({
                    title,
                    desc,
                    date,
                    host: user.name || 'Community Member',
                    attendees: 1 // host is attending
                })
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.error || 'Failed to create event');

            alert('Event created successfully!');
            navigate('/events');
        } catch (err: any) {
            alert(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 animate-fade-in-up relative z-10">
            <div className="text-center mb-12">
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 tracking-tight">
                    Host a Community Event
                </h1>
                <p className="text-slate-600">
                    Bring your neighborhood together by organizing a local event.
                </p>
            </div>

            <div className="glass-panel p-8 md:p-10">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <label className="block">
                        <span className="text-sm font-medium text-slate-700 mb-1.5 block">Event Title</span>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Weekend Park Cleanup"
                            className="w-full bg-white/60 border border-slate-300 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-slate-400"
                        />
                    </label>

                    <label className="block">
                        <span className="text-sm font-medium text-slate-700 mb-1.5 block">Event Date</span>
                        <input
                            type="date"
                            required
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full bg-white/60 border border-slate-300 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-slate-400"
                        />
                    </label>

                    <label className="block">
                        <span className="text-sm font-medium text-slate-700 mb-1.5 block">Description</span>
                        <textarea
                            required
                            rows={4}
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                            placeholder="What is the event about? Where will it be held?"
                            className="w-full bg-white/60 border border-slate-300 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none placeholder:text-slate-400"
                        />
                    </label>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-gradient-to-r from-success to-emerald-500 text-white font-medium py-4 rounded-xl shadow-lg shadow-success/20 hover:shadow-success/40 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed transition-all text-lg mt-4"
                    >
                        {submitting ? 'Creating...' : 'Create Event'}
                    </button>
                </form>
            </div>
        </div>
    );
}
