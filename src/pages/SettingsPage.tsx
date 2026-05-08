import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Settings, Moon, Sun, Bell, Mail, Smartphone, Shield, Save } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [, setProfile] = useState<any>(null);
  const [settings, setSettings] = useState({ dark_mode: true, notifications_enabled: true, email_reminders: true, sms_reminders: false });

  useEffect(() => {
    if (user) {
      supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle().then(({ data }) => {
        if (data) { setProfile(data); setSettings({ dark_mode: data.dark_mode ?? true, notifications_enabled: data.notifications_enabled ?? true, email_reminders: data.email_reminders ?? true, sms_reminders: data.sms_reminders ?? false }); }
      });
    }
  }, [user]);

  const saveSettings = async () => {
    if (!user) return;
    const { error } = await supabase.from('profiles').update(settings).eq('user_id', user.id);
    if (error) { showToast('Failed to save settings', 'error'); return; }
    showToast('Settings saved!', 'success');
  };

  const toggleSetting = (key: keyof typeof settings) => { setSettings({ ...settings, [key]: !settings[key] }); };

  return (
    <div className="page-container max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-2"><div className="w-10 h-10 rounded-xl bg-dark-800 flex items-center justify-center border border-white/10"><Settings className="w-5 h-5 text-dark-300" /></div><div><h1 className="section-title">Settings</h1><p className="section-subtitle">Customize your experience</p></div></div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">{settings.dark_mode ? <Moon className="w-5 h-5 text-neon-blue" /> : <Sun className="w-5 h-5 text-yellow-400" />}Appearance</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl bg-dark-800/30">
            <div><p className="text-sm text-white">Dark Mode</p><p className="text-xs text-dark-400">Use dark theme for the interface</p></div>
            <button onClick={() => toggleSetting('dark_mode')} className={`w-12 h-6 rounded-full transition-all relative ${settings.dark_mode ? 'bg-neon-gradient' : 'bg-dark-700'}`}><div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all ${settings.dark_mode ? 'right-0.5' : 'left-0.5'}`} /></button>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Bell className="w-5 h-5 text-neon-purple" /> Notifications</h2>
        <div className="space-y-3">
          {[{ key: 'notifications_enabled' as const, label: 'Push Notifications', desc: 'Receive in-app notifications', icon: Bell }, { key: 'email_reminders' as const, label: 'Email Reminders', desc: 'Get study and deadline reminders via email', icon: Mail }, { key: 'sms_reminders' as const, label: 'SMS Reminders', desc: 'Get reminders via text message (requires phone number)', icon: Smartphone }].map(item => (
            <div key={item.key} className="flex items-center justify-between p-3 rounded-xl bg-dark-800/30">
              <div className="flex items-center gap-3"><item.icon className="w-4 h-4 text-dark-400" /><div><p className="text-sm text-white">{item.label}</p><p className="text-xs text-dark-400">{item.desc}</p></div></div>
              <button onClick={() => toggleSetting(item.key)} className={`w-12 h-6 rounded-full transition-all relative ${settings[item.key] ? 'bg-neon-gradient' : 'bg-dark-700'}`}><div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all ${settings[item.key] ? 'right-0.5' : 'left-0.5'}`} /></button>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-green-400" /> Account</h2>
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-dark-800/30"><p className="text-xs text-dark-500">Email</p><p className="text-sm text-white">{user?.email}</p></div>
          <div className="p-3 rounded-xl bg-dark-800/30"><p className="text-xs text-dark-500">Account Created</p><p className="text-sm text-white">{user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</p></div>
          <div className="p-3 rounded-xl bg-dark-800/30"><p className="text-xs text-dark-500">User ID</p><p className="text-sm text-dark-300 font-mono break-all">{user?.id}</p></div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <button onClick={saveSettings} className="gradient-btn w-full flex items-center justify-center gap-2"><Save className="w-5 h-5" /> Save Settings</button>
      </motion.div>
    </div>
  );
}
