import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

interface Project {
  id: string;
  title: string;
  desc: string;
  status: string;
  votesUp: number;
  votesDown: number;
  date: string;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/projects')
      .then(res => res.json())
      .then(data => {
        setProjects(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const [voting, setVoting] = useState<string | null>(null);

  const handleVote = async (id: string, type: 'up' | 'down') => {
    if (!user) return;
    setVoting(id);
    try {
      const res = await fetch(`http://localhost:5000/api/projects/${id}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(user as any).token || 'mock-token'}`
        },
        body: JSON.stringify({ type })
      });
      if (!res.ok) throw new Error('Vote failed');

      const updatedProject = await res.json();
      setProjects(prev => prev.map(p => p.id === id ? updatedProject : p));
    } catch (err) {
      console.error(err);
      alert('Failed to cast vote.');
    } finally {
      setVoting(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 animate-fade-in-up">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">
          Projects & Policies
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Vote on upcoming projects and policies to share your opinion with the city.
        </p>
      </div>

      <div className="space-y-8">
        {loading ? (
          <div className="bg-slate-50/50 rounded-2xl border border-dashed border-slate-300 p-12 text-center">
            <p className="text-slate-600 font-medium text-lg animate-pulse">Loading projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="bg-slate-50/50 rounded-2xl border border-dashed border-slate-300 p-12 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-slate-200/50 rounded-full flex items-center justify-center text-2xl mb-4 text-slate-400">
              📊
            </div>
            <p className="text-slate-600 font-medium text-lg">No active projects found.</p>
          </div>
        ) : (
          projects.map((project) => (
            <div key={project.id} className="glass-panel p-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-primary/10 text-primary rounded-full">{project.status}</span>
                    <span className="text-slate-400 text-sm">{project.date}</span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-800">{project.title}</h2>
                  <p className="text-slate-600 mt-2 leading-relaxed">
                    {project.desc}
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-4">
                <div className="flex gap-3">
                  <button
                    onClick={() => handleVote(project.id, 'up')}
                    disabled={!user || voting === project.id}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-success/10 text-success hover:bg-success/20 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>👍</span> {project.votesUp}
                  </button>
                  <button
                    onClick={() => handleVote(project.id, 'down')}
                    disabled={!user || voting === project.id}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-sos/10 text-sos hover:bg-sos/20 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>👎</span> {project.votesDown}
                  </button>
                </div>
                {!user && (
                  <span className="text-sm text-slate-500 italic">Login to vote</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
