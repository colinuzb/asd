import { motion } from 'framer-motion';
import { Youtube, Github, Instagram, Send } from 'lucide-react';

const socials = [
  { icon: Youtube, label: 'YouTube', url: 'https://youtube.com/@colinuzb', color: 'hover:text-cyan-400' },
  { icon: Github, label: 'GitHub', url: 'https://github.com/colinuzb', color: 'hover:text-cyan-400' },
  { icon: Instagram, label: 'Instagram', url: 'https://instagram.com/colinuzb', color: 'hover:text-cyan-400' },
  { icon: Send, label: 'Telegram', url: 'https://t.me/colinuzb', color: 'hover:text-cyan-400' },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-black/60 backdrop-blur-xl mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col items-center gap-8">
          {/* Logo */}
          <div className="text-center">
            <h3 className="text-2xl font-bold text-white">
              Colin<span className="text-cyan-400">Uzb</span>
            </h3>
            <p className="text-white/40 text-sm mt-1">Content & Community Platform</p>
          </div>

          {/* Social Icons */}
          <div className="flex items-center gap-6">
            {socials.map(({ icon: Icon, label, url }) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="group"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                  className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/50 group-hover:text-cyan-400 group-hover:border-cyan-500/40 group-hover:bg-cyan-500/10 transition-all duration-300"
                >
                  <Icon size={18} />
                </motion.div>
              </a>
            ))}
          </div>

          {/* Nav Links */}
          <div className="flex flex-wrap justify-center gap-6 text-sm text-white/40">
            <a href="/design" className="hover:text-cyan-400 transition-colors">Design</a>
            <a href="/game" className="hover:text-cyan-400 transition-colors">Game</a>
            <a href="/news" className="hover:text-cyan-400 transition-colors">News</a>
          </div>

          <div className="text-white/20 text-xs text-center">
            &copy; {new Date().getFullYear()} ColinUzb. Barcha huquqlar himoyalangan.
          </div>
        </div>
      </div>
    </footer>
  );
}
