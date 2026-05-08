import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Library, Search, Bookmark, BookmarkCheck, ExternalLink, Video, FileText, BookOpen, Code, Globe } from 'lucide-react';

const typeIcons: Record<string, any> = { video: Video, pdf: FileText, course: BookOpen, documentation: Code, website: Globe };
const typeColors: Record<string, string> = { video: 'text-red-400 bg-red-500/10', pdf: 'text-blue-400 bg-blue-500/10', course: 'text-green-400 bg-green-500/10', documentation: 'text-neon-purple bg-neon-purple/10', website: 'text-neon-blue bg-neon-blue/10' };

export default function ResourcesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [resources, setResources] = useState<any[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    supabase.from('resources').select('*').then(({ data }) => setResources(data || []));
    if (user) { supabase.from('resource_bookmarks').select('resource_id').eq('user_id', user.id).then(({ data }) => { setBookmarks((data || []).map((b: any) => b.resource_id)); }); }
  }, [user]);

  const toggleBookmark = async (resourceId: string) => {
    if (!user) return;
    if (bookmarks.includes(resourceId)) { await supabase.from('resource_bookmarks').delete().eq('user_id', user.id).eq('resource_id', resourceId); setBookmarks(bookmarks.filter(id => id !== resourceId)); showToast('Bookmark removed', 'info'); }
    else { await supabase.from('resource_bookmarks').insert({ user_id: user.id, resource_id: resourceId }); setBookmarks([...bookmarks, resourceId]); showToast('Bookmarked!', 'success'); }
  };

  const filtered = resources.filter(r => {
    const matchSearch = !search || r.title.toLowerCase().includes(search.toLowerCase()) || r.description?.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'all' || r.resource_type === filterType;
    const matchCategory = filterCategory === 'all' || r.category === filterCategory;
    return matchSearch && matchType && matchCategory;
  });
  const categories = [...new Set(resources.map(r => r.category).filter(Boolean))];
  const types = [...new Set(resources.map(r => r.resource_type).filter(Boolean))];

  return (
    <div className="page-container">
      <div className="flex items-center gap-3 mb-2"><div className="w-10 h-10 rounded-xl bg-neon-green-gradient flex items-center justify-center"><Library className="w-5 h-5 text-white" /></div><div><h1 className="section-title">Resources Library</h1><p className="section-subtitle">Curated free learning resources for your career path</p></div></div>

      <div className="glass-card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center bg-dark-800/50 rounded-xl px-4 py-2 gap-2"><Search className="w-4 h-4 text-dark-400" /><input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search resources..." className="bg-transparent text-sm text-white placeholder-dark-400 outline-none w-full" /></div>
          <div className="flex items-center gap-2">
            <select value={filterType} onChange={e => setFilterType(e.target.value)} className="input-field !w-auto text-sm"><option value="all">All Types</option>{types.map(t => <option key={t} value={t}>{t}</option>)}</select>
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="input-field !w-auto text-sm"><option value="all">All Categories</option>{categories.map(c => <option key={c} value={c}>{c}</option>)}</select>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((resource, i) => {
          const Icon = typeIcons[resource.resource_type] || Globe;
          const colorClass = typeColors[resource.resource_type] || 'text-dark-400 bg-dark-800';
          const isBookmarked = bookmarks.includes(resource.id);
          return (
            <motion.div key={resource.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card-hover p-5 flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorClass}`}><Icon className="w-5 h-5" /></div>
                <div className="flex items-center gap-1">
                  <button onClick={() => toggleBookmark(resource.id)} className={`p-1.5 rounded-lg transition-all ${isBookmarked ? 'text-yellow-400 bg-yellow-500/10' : 'text-dark-500 hover:text-white'}`}>{isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}</button>
                  <a href={resource.url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg text-dark-500 hover:text-neon-blue transition-colors"><ExternalLink className="w-4 h-4" /></a>
                </div>
              </div>
              <h3 className="text-sm font-semibold text-white mb-1 line-clamp-2">{resource.title}</h3>
              <p className="text-xs text-dark-400 mb-3 line-clamp-2 flex-1">{resource.description}</p>
              <div className="flex items-center gap-2 flex-wrap"><span className={`text-xs px-2 py-0.5 rounded ${colorClass}`}>{resource.resource_type}</span>{resource.category && <span className="text-xs text-dark-500">{resource.category}</span>}{resource.is_free && <span className="text-xs text-green-400">Free</span>}</div>
            </motion.div>
          );
        })}
      </div>
      {filtered.length === 0 && (<div className="text-center py-16"><Library className="w-12 h-12 text-dark-600 mx-auto mb-3" /><p className="text-dark-400">No resources found</p></div>)}
    </div>
  );
}
