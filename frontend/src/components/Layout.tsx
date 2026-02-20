import { Link, Outlet } from 'react-router-dom';
import SOSButton from './SOSButton';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen flex flex-col font-sans relative overflow-hidden">
      {/* Abstract Background Shapes */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[100px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[50%] h-[50%] rounded-full bg-success/10 blur-[120px] animate-pulse-slow object-right-bottom" style={{ animationDelay: '1.5s' }}></div>
      </div>

      <header className="sticky top-0 z-40 w-full transition-all duration-300 border-b border-white/20 bg-white/70 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link to="/" className="flex items-center gap-3 transition-transform hover:scale-105">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-light flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary/30">
                S
              </div>
              <div className="flex flex-col">
                <span className="font-heading font-bold text-xl text-slate-800 leading-tight">SCCMS</span>
                <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Smart City</span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1 bg-white/50 px-2 py-1.5 rounded-2xl border border-white/60 shadow-inner" aria-label="Main navigation">
              <Link to="/" className="px-4 py-2 rounded-xl text-slate-600 font-medium hover:text-primary hover:bg-white transition-all">
                Home
              </Link>
              <Link to="/complaints" className="px-4 py-2 rounded-xl text-slate-600 font-medium hover:text-primary hover:bg-white transition-all">
                Complaints
              </Link>
              <Link to="/projects" className="px-4 py-2 rounded-xl text-slate-600 font-medium hover:text-primary hover:bg-white transition-all">
                Projects
              </Link>
              <Link to="/events" className="px-4 py-2 rounded-xl text-slate-600 font-medium hover:text-primary hover:bg-white transition-all">
                Events
              </Link>
            </nav>

            <div className="flex items-center gap-4">
              <SOSButton />
              {user ? (
                <div className="hidden sm:flex items-center gap-3 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl shadow-sm">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
                    {user.name.charAt(0)}
                  </div>
                  <div className="flex flex-col pr-2">
                    <span className="text-sm font-semibold text-slate-800 leading-none">{user.name}</span>
                    <button onClick={logout} className="text-xs text-slate-500 hover:text-sos text-left transition-colors pt-0.5">Logout</button>
                  </div>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center justify-center px-6 py-2.5 rounded-xl font-medium text-white bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 w-full relative z-0 animate-fade-in" role="main">
        <Outlet />
      </main>

      <footer className="mt-auto border-t border-slate-200/60 bg-white/50 backdrop-blur-sm relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                S
              </div>
              <p className="text-slate-500 font-medium text-sm">
                © {new Date().getFullYear()} SCCMS Platform.
              </p>
            </div>
            <div className="flex gap-8 text-sm font-medium text-slate-500">
              <a href="#" className="hover:text-primary transition-colors">Contact</a>
              <a href="#" className="hover:text-primary transition-colors">Privacy</a>
              <a href="#" className="hover:text-primary transition-colors">Accessibility</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
