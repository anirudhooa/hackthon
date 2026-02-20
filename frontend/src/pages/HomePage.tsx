import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 relative z-10">

      {/* Hero Section */}
      <section className="text-center mb-24 relative animate-fade-in-up">
        <div className="absolute inset-0 -z-10 bg-gradient-radial from-primary/10 to-transparent blur-3xl opacity-50 w-[80%] h-full mx-auto"></div>
        <h1 className="text-5xl md:text-7xl font-sans font-bold text-slate-900 tracking-tight mb-6 leading-tight">
          Shape Your <br className="md:hidden" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-light text-glow">
            Smart City
          </span>
        </h1>
        <p className="text-lg md:text-2xl text-slate-600 max-w-3xl mx-auto font-light leading-relaxed mb-10">
          The all-in-one platform for civic engagement. Report issues, get emergency help, and participate in community events.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link to="/complaints" className="px-8 py-4 bg-primary text-white rounded-2xl font-semibold shadow-lg shadow-primary/30 hover:bg-primary-dark hover:-translate-y-1 transition-all duration-300">
            Report an Issue
          </Link>
          <Link to="/projects" className="px-8 py-4 bg-white text-slate-800 border border-slate-200 rounded-2xl font-semibold shadow-sm hover:border-slate-300 hover:bg-slate-50 hover:-translate-y-1 transition-all duration-300">
            View Projects
          </Link>
        </div>
      </section>

      {/* Action Cards */}
      <section className="grid md:grid-cols-3 gap-8 mb-24">
        {/* Card 1 */}
        <Link
          to="/complaints"
          className="group block p-8 glass-panel hover:shadow-glass-hover hover:-translate-y-2 transition-all duration-500 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div className="w-16 h-16 bg-gradient-to-br from-primary-light/20 to-primary/20 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-inner text-primary">
            📋
          </div>
          <h2 className="text-2xl font-semibold text-slate-800 mb-3">File a Complaint</h2>
          <p className="text-slate-600 leading-relaxed group-hover:text-slate-700 transition-colors">
            Report potholes, drainage issues, water supply, and more with location pinning.
          </p>
        </Link>

        {/* Card 2 - SOS */}
        <Link
          to="/"
          className="group block p-8 glass-panel border border-sos/20 hover:border-sos/50 hover:shadow-[0_8px_32px_0_rgba(239,68,68,0.15)] hover:-translate-y-2 transition-all duration-500 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-sos/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div className="w-16 h-16 bg-gradient-to-br from-sos-light/20 to-sos/20 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-inner text-sos animate-pulse-slow">
            🚨
          </div>
          <h2 className="text-2xl font-semibold text-slate-800 mb-3 group-hover:text-sos-dark transition-colors">Emergency SOS</h2>
          <p className="text-slate-600 leading-relaxed group-hover:text-slate-700 transition-colors">
            One-click emergency reporting. Help will be notified with your precise location.
          </p>
        </Link>

        {/* Card 3 */}
        <Link
          to="/projects"
          className="group block p-8 glass-panel hover:shadow-glass-hover hover:-translate-y-2 transition-all duration-500 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-success/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div className="w-16 h-16 bg-gradient-to-br from-success/20 to-emerald-600/20 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-inner text-success">
            🗳️
          </div>
          <h2 className="text-2xl font-semibold text-slate-800 mb-3">Projects & Events</h2>
          <p className="text-slate-600 leading-relaxed group-hover:text-slate-700 transition-colors">
            Vote on upcoming projects, track progress, and share community events.
          </p>
        </Link>
      </section>

      {/* Quick Stats */}
      <section className="glass-panel-dark p-10 text-center relative overflow-hidden border-t border-slate-700/50">
        <div className="absolute top-[-50%] left-[-10%] w-[120%] h-[200%] bg-gradient-to-br from-slate-800/50 to-transparent -z-10 pointer-events-none"></div>
        <h2 className="text-3xl font-sans font-bold text-white mb-2">Live Impact</h2>
        <p className="text-slate-400 mb-10 font-light">Making a difference, one report at a time.</p>
        <div className="flex flex-wrap justify-center gap-12 sm:gap-24">
          <div className="flex flex-col items-center">
            <span className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-success to-emerald-400 mb-2 filter drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]">
              1,248
            </span>
            <p className="text-slate-300 font-medium tracking-wide uppercase text-sm">Complaints Resolved</p>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-light to-primary mb-2 filter drop-shadow-[0_0_10px_rgba(59,130,246,0.3)]">
              42
            </span>
            <p className="text-slate-300 font-medium tracking-wide uppercase text-sm">Active Projects</p>
          </div>
        </div>
      </section>
    </div>
  );
}
