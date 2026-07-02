import { useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { compressImage } from '../lib/imageUtils';

export default function LogoUpload() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const compressed = await compressImage(file, 512, 0.9);
      const ext = compressed.name.split('.').pop() || 'png';
      const path = `logo.${ext}`;

      const { data: existing } = await supabase.storage.from('logos').list();
      if (existing && existing.length > 0) {
        for (const f of existing) {
          await supabase.storage.from('logos').remove([f.name]);
        }
      }

      const { error: uploadErr } = await supabase.storage.from('logos').upload(path, compressed, { upsert: true });
      if (uploadErr) {
        setError('Yuklash amalga oshmadi');
      } else {
        window.location.reload();
      }
    } catch {
      setError('Xatolik yuz berdi');
    }
    setUploading(false);
  };

  return (
    <div className="flex items-center gap-4">
      <label className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-sm font-semibold cursor-pointer transition-all">
        {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        {uploading ? 'Yuklanmoqda...' : 'Logo yuklash'}
        <input type="file" accept="image/png,image/jpeg,image/jpg" onChange={handleUpload} className="hidden" />
      </label>
      {error && <p className="text-red-400 text-sm">{error}</p>}
    </div>
  );
}
