import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Compass, BookOpen, HelpCircle, Calendar,
  BarChart3, Library, Settings, User, MessageCircle, X, GraduationCap
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/career', icon: Compass, label: 'Career Navigator' },
  { to: '/study-planner', icon: BookOpen, label: 'Study Planner' },
  { to: '/quiz', icon: HelpCircle, label: 'Quiz Generator' },
  { to: '/timetable', icon: Calendar, label: 'Timetable' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/resources', icon: Library, label: 'Resources' },
  { to: '/chat', icon: MessageCircle, label: 'AI Assistant' },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <aside className={`fixed top-0 left-0 h-full w-72 bg-sidebar-gradient border-r border-white/5 z-50
        transform transition-transform duration-300 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <img src="/APP_imgn.png" alt="EduNavigator" className="w-10 h-10" />
            <div>
              <h1 className="text-lg font-bold text-white">EduNavigator</h1>
              <p className="text-xs text-dark-400">AI Career Companion</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-dark-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100%-80px)]">
          {navItems.map(item => {
            const isActive = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={isActive ? 'sidebar-link-active' : 'sidebar-link'}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-neon-blue"
                  />
                )}
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
