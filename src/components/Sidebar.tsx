import { 
  LayoutDashboard, 
  UploadCloud, 
  LineChart, 
  Eraser, 
  Cpu, 
  Award, 
  History, 
  Settings,
  Database,
  LogIn,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import { User } from 'firebase/auth';

interface SidebarProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  currentProjectName: string;
  user: any;
  onAuthClick: () => void;
  onSignOut: () => void;
}

export default function Sidebar({ 
  currentPage, 
  setCurrentPage, 
  currentProjectName,
  user,
  onAuthClick,
  onSignOut
}: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Dataset', icon: UploadCloud },
    { id: 'quality', label: 'Quality Analysis', icon: LineChart },
    { id: 'cleaning', label: 'Data Cleaning', icon: Eraser },
    { id: 'training', label: 'Model Training', icon: Cpu },
    { id: 'results', label: 'Results & Eval', icon: Award },
    { id: 'history', label: 'Project History', icon: History },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-[280px] hidden md:flex flex-col py-6 bg-slate-900 border-r border-slate-800 shadow-2xl z-40">
      {/* Brand Logo */}
      <div className="px-6 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
            <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin" style={{ animationDuration: '3s' }}></div>
          </div>
          <div>
            <h1 className="font-display font-bold text-xl tracking-tight text-white leading-none">DataLens</h1>
            <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-400/60 mt-1">Evaluation Platform</p>
          </div>
        </div>
      </div>

      {/* Navigation menu */}
      <nav className="flex-1 px-3 space-y-1.5 overflow-y-auto custom-scrollbar">
        <div className="px-3 mb-2">
          <p className="text-[9px] font-mono uppercase tracking-widest text-slate-500">Workflow Pipeline</p>
        </div>
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-150 text-left cursor-pointer border ${
                isActive
                  ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 font-medium'
                  : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-800'
              }`}
            >
              <IconComponent className={`w-5 h-5 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              <span className="text-xs font-mono uppercase tracking-wider">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer User Info */}
      <div className="mt-auto px-4 border-t border-slate-800 pt-4">
        {user ? (
          <div className="p-3 bg-slate-950/40 border border-slate-800/80 rounded-xl flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center font-display font-bold text-slate-950 shrink-0 shadow-lg shadow-cyan-500/5">
                {user.displayName ? user.displayName[0].toUpperCase() : user.email ? user.email[0].toUpperCase() : 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="text-white font-bold text-xs truncate leading-tight">
                  {user.displayName || 'Authorized User'}
                </p>
                <p className="text-slate-500 text-[10px] font-mono truncate mt-0.5 leading-none">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              onClick={onSignOut}
              title="Sign Out"
              className="p-1.5 hover:bg-slate-800/80 text-slate-400 hover:text-red-400 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onAuthClick}
            className="w-full p-3 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 hover:border-cyan-500/30 text-cyan-400 rounded-xl flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer font-mono text-xs uppercase tracking-wider"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In / Register</span>
          </button>
        )}
      </div>
    </aside>
  );
}
