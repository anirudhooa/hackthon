import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface Complaint {
  id: string;
  type: string;
  status: string;
  desc: string;
  date: string;
}

export default function ComplaintsPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetch('http://localhost:5000/api/complaints')
        .then(res => res.json())
        .then(data => {
          setComplaints(data);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [user]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 animate-fade-in-up">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">
          Complaints
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Report infrastructure issues with location pinning. Departments have 48 hours to respond.
        </p>
      </div>

      <div className="flex justify-center mb-12">
        {user ? (
          <Link
            to="/complaints/new"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-primary-light text-white px-8 py-4 rounded-2xl font-semibold shadow-lg shadow-primary/30 hover:scale-[1.02] hover:shadow-primary/50 transition-all duration-300"
          >
            <span className="text-xl leading-none">+</span> New Complaint
          </Link>
        ) : (
          <button
            disabled
            className="inline-flex items-center gap-2 bg-slate-200 text-slate-500 px-8 py-4 rounded-2xl font-semibold cursor-not-allowed shadow-sm"
          >
            Login to Report Issue
          </button>
        )}
      </div>

      <section className="glass-panel p-8 md:p-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 bg-primary h-full"></div>
        <h2 className="text-2xl font-semibold text-slate-800 mb-6">My Recent Complaints</h2>

        {!user ? (
          <div className="bg-slate-50/50 rounded-xl border border-dashed border-slate-300 p-12 text-center flex flex-col items-center justify-center transition-colors">
            <div className="w-16 h-16 bg-slate-200/50 rounded-full flex items-center justify-center text-2xl mb-4 text-slate-400 shadow-inner">
              🔒
            </div>
            <p className="text-slate-600 font-medium text-lg mb-2">Login Required</p>
            <p className="text-slate-500 text-sm max-w-sm">Please sign in to view your complaint history and track issue resolution statuses.</p>
          </div>
        ) : loading ? (
          <div className="bg-slate-50/50 rounded-xl border border-dashed border-slate-300 p-12 text-center">
            <p className="text-slate-600 font-medium text-lg animate-pulse">Loading complaints...</p>
          </div>
        ) : complaints.length === 0 ? (
          <div className="bg-slate-50/50 rounded-xl border border-dashed border-slate-300 p-12 text-center flex flex-col items-center justify-center transition-colors hover:bg-slate-50">
            <div className="w-16 h-16 bg-slate-200/50 rounded-full flex items-center justify-center text-2xl mb-4 text-slate-400">
              🔍
            </div>
            <p className="text-slate-600 font-medium text-lg">No complaints found.</p>
            <p className="mt-2 text-slate-500 text-sm">You haven't submitted any infrastructure reports yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {complaints.map(complaint => (
              <div key={complaint.id} className="bg-white border border-slate-200 rounded-xl p-5 hover:border-primary/30 transition-colors shadow-sm flex flex-col md:flex-row gap-4 justify-between md:items-center">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{complaint.date}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${complaint.status === 'Resolved' ? 'bg-success/10 text-success' :
                        complaint.status === 'In Progress' ? 'bg-warning/10 text-warning' :
                          'bg-slate-100 text-slate-600'
                      }`}>
                      {complaint.status}
                    </span>
                  </div>
                  <h4 className="font-semibold text-slate-800 text-lg">{complaint.type}</h4>
                  <p className="text-slate-600 text-sm mt-1">{complaint.desc}</p>
                </div>
                <button className="text-sm font-semibold text-primary hover:text-primary-dark whitespace-nowrap px-4 py-2 rounded-lg hover:bg-primary/5 transition-colors self-start md:self-auto">
                  View Details →
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
