import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NewComplaintPage() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [type, setType] = useState('Pothole');
    const [desc, setDesc] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Redirect if not logged in
    if (!user) {
        navigate('/login');
        return null;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        // In a real app we'd get the location from the browser geolocation API
        const mockLat = '28.6139';
        const mockLng = '77.2090';

        try {
            const res = await fetch('http://localhost:5000/api/complaints', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${(user as any).token || 'mock-token'}` // Pass token
                },
                body: JSON.stringify({ type, desc, lat: mockLat, lng: mockLng })
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.error || 'Failed to submit complaint');

            alert('Complaint submitted successfully!');
            navigate('/complaints');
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
                    Report an Issue
                </h1>
                <p className="text-slate-600">
                    Help us identify and fix infrastructure problems in your area.
                </p>
            </div>

            <div className="glass-panel p-8 md:p-10">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <label className="block">
                        <span className="text-sm font-medium text-slate-700 mb-1.5 block">Issue Type</span>
                        <select
                            title="Issue Type"
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            className="w-full bg-white/60 border border-slate-300 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all cursor-pointer"
                        >
                            <option>Pothole</option>
                            <option>Streetlight Broken</option>
                            <option>Garbage Overflow</option>
                            <option>Water Leakage</option>
                            <option>Other</option>
                        </select>
                    </label>

                    <label className="block">
                        <span className="text-sm font-medium text-slate-700 mb-1.5 block">Description</span>
                        <textarea
                            title="Description"
                            required
                            rows={4}
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                            placeholder="Please provide details about the location and severity of the issue..."
                            className="w-full bg-white/60 border border-slate-300 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none placeholder:text-slate-400"
                        />
                    </label>

                    <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-start gap-3">
                        <div className="text-primary mt-0.5">📌</div>
                        <div>
                            <h4 className="text-sm font-semibold text-slate-800">Location Access Required</h4>
                            <p className="text-xs text-slate-600 mt-1">Your device's current location will be attached to this report to help city workers find the exact spot. (Currently using mock coordinates).</p>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-gradient-to-r from-primary to-primary-light text-white font-medium py-4 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed transition-all text-lg mt-4"
                    >
                        {submitting ? 'Submitting...' : 'Submit Report'}
                    </button>
                </form>
            </div>
        </div>
    );
}
