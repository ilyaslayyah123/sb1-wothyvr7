import { Menu, Bell, Search, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

interface NavbarProps {
  onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 bg-dark-950/80 backdrop-blur-xl border-b border-white/5">
      <div className="flex items-center justify-between px-4 lg:px-8 h-16">
        <div className="flex items-center gap-4">
          <button onClick={onMenuClick} className="lg:hidden text-dark-400 hover:text-white">
            <Menu className="w-6 h-6" />
          </button>
          <div className="hidden sm:flex items-center bg-dark-800/50 rounded-xl px-4 py-2 gap-2 w-80">
            <Search className="w-4 h-4 text-dark-400" />
            <input
              type="text"
              placeholder="Search anything..."
              className="bg-transparent text-sm text-white placeholder-dark-400 outline-none w-full"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="relative p-2 rounded-xl hover:bg-glass-medium transition-colors">
            <Bell className="w-5 h-5 text-dark-300" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-neon-pink rounded-full" />
          </button>

          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 p-2 rounded-xl hover:bg-glass-medium transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-neon-gradient flex items-center justify-center text-sm font-bold">
                {user?.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <span className="hidden md:block text-sm text-dark-300 max-w-[150px] truncate">
                {user?.email}
              </span>
            </button>

            {showUserMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)} />
                <div className="absolute right-0 top-12 w-48 glass-card p-2 z-20">
                  <button
                    onClick={() => { navigate('/profile'); setShowUserMenu(false); }}
                    className="w-full text-left px-3 py-2 text-sm text-dark-300 hover:text-white hover:bg-glass-medium rounded-lg transition-colors"
                  >
                    Profile
                  </button>
                  <button
                    onClick={() => { navigate('/settings'); setShowUserMenu(false); }}
                    className="w-full text-left px-3 py-2 text-sm text-dark-300 hover:text-white hover:bg-glass-medium rounded-lg transition-colors"
                  >
                    Settings
                  </button>
                  <hr className="border-white/5 my-1" />
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
