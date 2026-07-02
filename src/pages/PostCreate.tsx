import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, X, Plus, Send } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { compressImage } from '../lib/imageUtils';

export default function PostCreate() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    category: 'design' as 'design' | 'game' | 'news',
    title: '',
    description: '',
    link: '',
    allow_download: false,
  });
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImage(file, 1920, 0.85);
    setImageFile(compressed);
    setImagePreview(URL.createObjectURL(compressed));
  };

  const addTag = () => {
    const t = tagInput.trim().toLowerCase().replace(/\s+/g, '-');
    if (t && !tags.includes(t) && tags.length < 8) {
      setTags([...tags, t]);
    }
    setTagInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { setError("Sarlavha kiriting."); return; }
    setLoading(true);
    setError('');

    let image_url = '';
    let image_path = '';
    if (imageFile && user) {
      const ext = imageFile.name.split('.').pop() || 'png';
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage.from('post-images').upload(path, imageFile);
      if (!uploadErr) {
        const { data: { publicUrl } } = supabase.storage.from('post-images').getPublicUrl(path);
        image_url = publicUrl;
        image_path = path;
      }
    }

    const { data, error: insertErr } = await supabase.from('posts').insert({
      ...form,
      image_url,
      image_path,
      tags,
      user_id: user!.id,
    }).select().single();

    if (insertErr) {
      setError(insertErr.message);
    } else {
      navigate(`/post/${data.id}`);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#050505] pt-16 pb-10">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-black text-white mb-8">Post qo'shish</h1>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Category */}
            <div>
              <label className="text-white/50 text-xs font-medium mb-1.5 block">Kategoriya</label>
              <div className="grid grid-cols-3 gap-2">
                {(['design', 'game', 'news'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, category: cat }))}
                    className={`py-2.5 rounded-xl text-sm font-medium transition-all border ${
                      form.category === cat
                        ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                        : 'bg-white/3 text-white/40 border-white/5 hover:border-white/10'
                    }`}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="text-white/50 text-xs font-medium mb-1.5 block">Rasm (ixtiyoriy)</label>
              {imagePreview ? (
                <div className="relative aspect-video rounded-xl overflow-hidden border border-white/10">
                  <img src={imagePreview} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => { setImageFile(null); setImagePreview(''); }}
                    className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/60 flex items-center justify-center text-white hover:bg-black/80 transition-all"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center aspect-video rounded-xl border border-dashed border-white/10 bg-white/3 cursor-pointer hover:border-cyan-500/30 hover:bg-white/5 transition-all">
                  <Upload size={24} className="text-white/20 mb-2" />
                  <span className="text-white/30 text-sm">Rasm yuklash</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
                </label>
              )}
            </div>

            {/* Title */}
            <div>
              <label className="text-white/50 text-xs font-medium mb-1.5 block">Sarlavha *</label>
              <input
                type="text"
                value={form.title}
                onChange={update('title')}
                placeholder="Post sarlavhasi"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-cyan-500/50 transition-all"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-white/50 text-xs font-medium mb-1.5 block">Tavsif</label>
              <textarea
                value={form.description}
                onChange={update('description')}
                placeholder="Post haqida qisqacha..."
                rows={4}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-cyan-500/50 transition-all resize-none"
              />
            </div>

            {/* Tags */}
            <div>
              <label className="text-white/50 text-xs font-medium mb-1.5 block">Teglar</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); }}}
                  placeholder="Teg qo'shish"
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/20 text-sm focus:outline-none focus:border-cyan-500/50 transition-all"
                />
                <button type="button" onClick={addTag} className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white/50 hover:text-white hover:border-white/20 transition-all">
                  <Plus size={16} />
                </button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span key={tag} className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-white/50">
                      #{tag}
                      <button type="button" onClick={() => setTags(tags.filter((t) => t !== tag))} className="ml-0.5 hover:text-white">
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Link */}
            <div>
              <label className="text-white/50 text-xs font-medium mb-1.5 block">Havola (ixtiyoriy)</label>
              <input
                type="url"
                value={form.link}
                onChange={update('link')}
                placeholder="https://..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-cyan-500/50 transition-all"
              />
            </div>

            {/* Allow Download */}
            <div className="flex items-center gap-3 p-4 rounded-xl bg-white/3 border border-white/5">
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, allow_download: !f.allow_download }))}
                className={`w-11 h-6 rounded-full relative transition-all duration-200 ${form.allow_download ? 'bg-cyan-500' : 'bg-white/10'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all duration-200 ${form.allow_download ? 'left-6' : 'left-1'}`} />
              </button>
              <div>
                <p className="text-white/70 text-sm font-medium">Yuklashga ruxsat</p>
                <p className="text-white/30 text-xs">Foydalanuvchilar faylni yuklay olishadi</p>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black font-bold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <Send size={16} />
              {loading ? 'Joylashtirilmoqda...' : 'Joylashtirish'}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
