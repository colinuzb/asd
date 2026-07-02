import { useState, useEffect } from 'react';
import { supabase } from './supabase';

/**
 * Fetches the website logo from the 'logos' storage bucket.
 * Looks for a file named 'logo.png' in the bucket.
 * Returns null if no logo exists (no placeholder/default).
 */
export function useLogo() {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchLogo = async () => {
      try {
        const { data, error } = await supabase.storage
          .from('logos')
          .list();

        if (cancelled) return;

        if (error || !data || data.length === 0) {
          setLogoUrl(null);
          return;
        }

        const logoFile = data.find(
          (f) =>
            f.name &&
            (f.name.toLowerCase().endsWith('.png') ||
              f.name.toLowerCase().endsWith('.jpg') ||
              f.name.toLowerCase().endsWith('.jpeg') ||
              f.name.toLowerCase().endsWith('.webp') ||
              f.name.toLowerCase().endsWith('.svg'))
        );

        if (logoFile) {
          const { data: urlData } = supabase.storage
            .from('logos')
            .getPublicUrl(logoFile.name);
          if (urlData.publicUrl) {
            setLogoUrl(urlData.publicUrl);
          } else {
            setLogoUrl(null);
          }
        } else {
          setLogoUrl(null);
        }
      } catch {
        if (!cancelled) setLogoUrl(null);
      }
    };

    fetchLogo();

    return () => {
      cancelled = true;
    };
  }, []);

  return logoUrl;
}
