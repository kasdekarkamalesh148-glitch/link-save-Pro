import React, { useState, useEffect } from 'react';
import { 
  Link as LinkIcon, Search, Folder, Star, Newspaper, Gamepad2, 
  ShoppingCart, GraduationCap, Code, Plus, Settings, Copy, 
  QrCode, Trash2, X, Lock, Zap, Sparkles 
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface SavedLink {
  id: number;
  url: string;
  title: string;
  category: string;
  description: string;
  image: string;
}

const CATEGORIES = [
  { id: 'all', name: 'All Links', icon: Star },
  { id: 'news', name: 'News', icon: Newspaper },
  { id: 'gaming', name: 'Gaming', icon: Gamepad2 },
  { id: 'shopping', name: 'Shopping', icon: ShoppingCart },
  { id: 'education', name: 'Education', icon: GraduationCap },
  { id: 'development', name: 'Development', icon: Code },
  { id: 'revolutionary', name: 'Revolutionary', icon: Zap },
  { id: 'new-revolutionary', name: 'New Revolutionary', icon: Sparkles },
];

export default function App() {
  const [links, setLinks] = useState<SavedLink[]>(() => {
    const saved = localStorage.getItem('lsp_links');
    return saved ? JSON.parse(saved) : [];
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  
  const [qrUrl, setQrUrl] = useState('');
  
  // Form state
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('general');
  const [description, setDescription] = useState('');

  useEffect(() => {
    localStorage.setItem('lsp_links', JSON.stringify(links));
  }, [links]);

  const handleSaveLink = () => {
    if (!url.trim()) {
      alert("Please enter a valid URL.");
      return;
    }

    let finalUrl = url.trim();
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = 'http://' + finalUrl;
    }

    const finalTitle = title.trim() || finalUrl.replace(/^https?:\/\//, '').split('/')[0];
    const previewImage = `https://api.microlink.io?url=${encodeURIComponent(finalUrl)}&screenshot=true&meta=false&embed=screenshot.url`;

    const newLink: SavedLink = {
      id: Date.now(),
      url: finalUrl,
      title: finalTitle,
      category,
      description,
      image: previewImage
    };

    setLinks([newLink, ...links]);
    setIsAddModalOpen(false);
    setUrl('');
    setTitle('');
    setCategory('general');
    setDescription('');
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this link?")) {
      setLinks(links.filter(l => l.id !== id));
    }
  };

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url).then(() => {
      alert("Link copied to clipboard!");
    }).catch(() => {
      alert("Failed to copy link.");
    });
  };

  const handleShowQr = (url: string) => {
    setQrUrl(url);
    setIsQrModalOpen(true);
  };

  const filteredLinks = links.filter(link => {
    const matchesSearch = link.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          link.url.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || link.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-center gap-4 pb-6 mb-6 border-b border-white/10">
        <div className="flex items-center gap-3 text-2xl font-bold text-accent">
          <LinkIcon className="w-8 h-8" />
          <span>Link Share Pro</span>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search links..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-card-bg text-white pl-12 pr-4 py-3 rounded-full focus:outline-none focus:ring-2 focus:ring-accent transition-all"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-8">
        {/* Sidebar */}
        <aside className="bg-card-bg rounded-2xl p-5 h-fit hidden md:block">
          <h3 className="flex items-center gap-2 text-lg font-semibold mb-4 text-white/90">
            <Folder className="w-5 h-5" /> Categories
          </h3>
          <ul className="space-y-1">
            {CATEGORIES.map(cat => {
              const Icon = cat.icon;
              return (
                <li key={cat.id}>
                  <button
                    onClick={() => setActiveCategory(cat.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      activeCategory === cat.id 
                        ? 'bg-white/10 text-accent font-medium' 
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {cat.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Mobile Categories (Horizontal Scroll) */}
        <div className="md:hidden flex overflow-x-auto gap-2 pb-2 -mx-4 px-4 snap-x hide-scrollbar">
          {CATEGORIES.map(cat => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full snap-start transition-all ${
                  activeCategory === cat.id 
                    ? 'bg-accent text-white font-medium' 
                    : 'bg-card-bg text-gray-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm">{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Main Content */}
        <main className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-card-bg rounded-2xl p-4 sm:p-5">
            <h3 className="text-xl font-semibold">
              {activeCategory === 'all' ? 'My Saved Links' : CATEGORIES.find(c => c.id === activeCategory)?.name}
            </h3>
            <div className="flex w-full sm:w-auto gap-3">
              <button 
                onClick={() => setIsAddModalOpen(true)}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-accent-dark hover:bg-accent text-white px-5 py-2.5 rounded-full font-medium transition-all hover:-translate-y-0.5"
              >
                <Plus className="w-5 h-5" /> Add Link
              </button>
              <button 
                onClick={() => setIsSettingsModalOpen(true)}
                className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-full font-medium transition-all"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Links Grid */}
          {filteredLinks.length === 0 ? (
            <div className="bg-card-bg rounded-2xl p-12 flex flex-col items-center text-center">
              {links.length === 0 ? (
                <>
                  <LinkIcon className="w-16 h-16 text-accent mb-4 opacity-50" />
                  <h2 className="text-2xl font-bold mb-2">No Links Saved Yet</h2>
                  <p className="text-gray-400 max-w-md mb-6">Start by adding your first link. Save web pages, articles, videos and access them anytime.</p>
                  <button 
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 bg-accent-dark hover:bg-accent text-white px-6 py-3 rounded-full font-medium transition-all"
                  >
                    <Plus className="w-5 h-5" /> Add Your First Link
                  </button>
                </>
              ) : (
                <>
                  <Search className="w-16 h-16 text-accent mb-4 opacity-50" />
                  <h2 className="text-2xl font-bold mb-2">Nothing to show here</h2>
                  <p className="text-gray-400">No links found for this category or search.</p>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {filteredLinks.map(link => (
                <div key={link.id} className="group relative bg-card-bg rounded-2xl overflow-hidden shadow-lg hover:-translate-y-1 hover:shadow-2xl hover:shadow-accent/10 transition-all duration-300 flex flex-col h-full">
                  {/* Movie Poster Style Image Area */}
                  <div className="relative aspect-[3/4] md:aspect-video w-full bg-black overflow-hidden">
                    <img 
                      src={link.image} 
                      alt={link.title}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60';
                      }}
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card-bg via-card-bg/40 to-transparent"></div>
                    
                    {/* Overlay Content for Mobile (Poster Style) */}
                    <div className="absolute bottom-0 left-0 w-full p-4 md:hidden">
                      <h4 className="font-bold text-white leading-tight line-clamp-2 mb-1 drop-shadow-md">{link.title}</h4>
                      <p className="text-xs text-accent font-medium truncate drop-shadow-md">{new URL(link.url).hostname}</p>
                    </div>
                  </div>

                  {/* Content Area (Desktop) */}
                  <div className="hidden md:flex flex-col flex-grow p-5">
                    <h4 className="font-semibold text-lg mb-2 line-clamp-1">{link.title}</h4>
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2 flex-grow">{link.description || 'No description provided.'}</p>
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-accent text-sm truncate hover:underline mb-4">
                      {link.url}
                    </a>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex justify-between items-center p-3 md:p-5 md:pt-0 border-t border-white/5 md:border-none bg-card-bg relative z-10">
                    <div className="flex gap-1 md:gap-2">
                      <button onClick={() => handleCopy(link.url)} className="p-2 md:p-2.5 text-gray-400 hover:text-success hover:bg-white/5 rounded-full transition-colors" title="Copy">
                        <Copy className="w-4 h-4 md:w-5 md:h-5" />
                      </button>
                      <button onClick={() => handleShowQr(link.url)} className="p-2 md:p-2.5 text-gray-400 hover:text-accent hover:bg-white/5 rounded-full transition-colors" title="QR Code">
                        <QrCode className="w-4 h-4 md:w-5 md:h-5" />
                      </button>
                    </div>
                    <button onClick={() => handleDelete(link.id)} className="p-2 md:p-2.5 text-gray-400 hover:text-danger hover:bg-white/5 rounded-full transition-colors" title="Delete">
                      <Trash2 className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Add Link Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card-bg rounded-2xl w-full max-w-md p-6 sm:p-8 relative animate-in slide-in-from-bottom-4 duration-300">
            <button onClick={() => setIsAddModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold text-accent mb-6 flex items-center gap-2">
              <Plus className="w-6 h-6" /> Add New Link
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5 text-gray-300">URL *</label>
                <input 
                  type="url" 
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com" 
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-accent transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-gray-300">Title (Optional)</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter a custom title" 
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-accent transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-gray-300">Category</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-accent transition-colors appearance-none"
                >
                  {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                  <option value="general">General</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-gray-300">Description (Optional)</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add a description..." 
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-accent transition-colors min-h-[100px] resize-y"
                ></textarea>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-8">
              <button onClick={() => setIsAddModalOpen(false)} className="px-5 py-2.5 rounded-full font-medium hover:bg-white/5 transition-colors">
                Cancel
              </button>
              <button onClick={handleSaveLink} className="bg-accent-dark hover:bg-accent text-white px-6 py-2.5 rounded-full font-medium transition-colors">
                Save Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {isQrModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card-bg rounded-2xl w-full max-w-sm p-8 relative flex flex-col items-center animate-in zoom-in-95 duration-300">
            <button onClick={() => setIsQrModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold text-accent mb-8 flex items-center gap-2">
              <QrCode className="w-6 h-6" /> Scan QR
            </h2>
            <div className="bg-white p-4 rounded-xl mb-8">
              <QRCodeSVG value={qrUrl} size={200} />
            </div>
            <button onClick={() => alert('Downloading QR Code is currently a placeholder function.')} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-full font-medium transition-all w-full justify-center">
              <Download className="w-5 h-5" /> Download QR
            </button>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card-bg rounded-2xl w-full max-w-md p-6 sm:p-8 relative animate-in slide-in-from-bottom-4 duration-300">
            <button onClick={() => setIsSettingsModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold text-accent mb-6 flex items-center gap-2">
              <Settings className="w-6 h-6" /> Settings
            </h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Security</h3>
                <div className="flex items-center justify-between bg-black/30 p-4 rounded-xl border border-white/5">
                  <div className="flex items-center gap-4">
                    <div className="bg-accent/20 p-2 rounded-lg text-accent">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-medium">Password Protection</h4>
                      <p className="text-xs text-gray-400">Require password to view links</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
