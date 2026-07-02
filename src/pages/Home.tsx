import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Youtube, Github, Instagram, Send, CheckCircle, Mail, MessageSquare } from 'lucide-react';
import { supabase } from '../lib/supabase';
import ColinImg from './Colin.png';
import BlackThumbnail from './BlackThumb.jpg';
import BlueThumbnail from './BlueThumb.jpg';
import Marcos from './marcos.png';


const team = [
  {
    name: 'Colin',
    role: 'Owner',
    bio: 'ColinUzb platformasining asoschisi va bosh ishlab chiquvchisi.',
    image: ColinImg,
    socials: {
      youtube: 'https://youtube.com/@colinuzb',
      github: 'https://github.com/colinuzb',
      instagram: 'https://instagram.com/colinuzb',
      telegram: 'https://t.me/colinuzb',
    },
  },
  {
    name: 'Marcos',
    role: 'Creator',
    bio: 'Kontent va hamjamiyatni boshqaruvchi admin.',
    image: Marcos,
    socials: {
      youtube: 'https://youtube.com/@marcosletsplay',
      github: 'https://github.com/colinuzb',
      instagram: 'https://instagram.com/uzmarcos_',
      telegram: 'https://t.me/uzmarcos',
    },
  },
  {
    name: 'Colin',
    role: 'Creator',
    bio: 'Kreativ kontent yaratuvchi va dizayner.',
    image: ColinImg,
    socials: {
      youtube: 'https://youtube.com/@colinuzb',
      github: 'https://github.com/colinuzb',
      instagram: 'https://instagram.com/colinuzb',
      telegram: 'https://t.me/colinuzb',
    },
  },
  {
    name: 'Colin',
    role: 'Owner',
    bio: 'ColinUzb platformasining asoschisi va bosh ishlab chiquvchisi.',
    image: ColinImg,
    socials: {
      youtube: 'https://youtube.com/@colinuzb',
      github: 'https://github.com/colinuzb',
      instagram: 'https://instagram.com/colinuzb',
      telegram: 'https://t.me/colinuzb',
    },
  },
  {
    name: 'Colin',
    role: 'Owner',
    bio: 'ColinUzb platformasining asoschisi va bosh ishlab chiquvchisi.',
    image: ColinImg,
    socials: {
      youtube: 'https://youtube.com/@colinuzb',
      github: 'https://github.com/colinuzb',
      instagram: 'https://instagram.com/colinuzb',
      telegram: 'https://t.me/colinuzb',
    },
  },
  {
    name: 'Colin',
    role: 'Owner',
    bio: 'ColinUzb platformasining asoschisi va bosh ishlab chiquvchisi.',
    image: ColinImg,
    socials: {
      youtube: 'https://youtube.com/@colinuzb',
      github: 'https://github.com/colinuzb',
      instagram: 'https://instagram.com/colinuzb',
      telegram: 'https://t.me/colinuzb',
    },
  },
];

const featuredImages = [
  BlackThumbnail,
  ColinImg,
  BlueThumbnail,
];

const fadeInUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

export default function Home() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !message) return;
    setSending(true);
    // Store contact message — only if user is logged in
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await supabase.from('notifications').insert({
        user_id: session.user.id,
        actor_id: session.user.id,
        type: 'post',
        message: `Contact from ${email}: ${message}`,
      }).maybeSingle();
    }
    setSending(false);
    setSent(true);
    setEmail('');
    setMessage('');
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <div className="min-h-screen bg-[#050505] pt-16">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(6,182,212,0.08)_0%,_transparent_60%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              Content & Community Platform
            </div>
            <h1 className="text-5xl sm:text-7xl font-black text-white tracking-tight mb-4">
              Colin<span className="text-cyan-400">Uzb</span>
            </h1>
            <p className="text-white/50 text-lg sm:text-xl max-w-xl mx-auto">
              Design, Game va News — bir joyda. Kuzating, yarating, ulashing.
            </p>
          </motion.div>
        </div>
      </div>

      {/* SECTION 1: Navigation Buttons */}
      <motion.section {...fadeInUp} className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <p className="text-white/50 text-sm mb-5 text-center font-medium tracking-widest uppercase">
          Bo'limlarni ko'ring
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          {['Design', 'Game', 'News'].map((cat) => (
            <motion.button
              key={cat}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(`/${cat.toLowerCase()}`)}
              className="group relative px-10 py-4 rounded-2xl font-semibold text-base overflow-hidden border border-white/10 bg-white/5 text-white hover:border-cyan-500/40 hover:text-cyan-400 transition-all duration-300"
            >
              <span className="absolute inset-0 bg-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              {cat}
            </motion.button>
          ))}
        </div>
      </motion.section>

      {/* SECTION 2: Team */}
      <motion.section {...fadeInUp} className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="text-3xl font-bold text-white text-center mb-2">Team ColinUzb</h2>
        <p className="text-white/30 text-center mb-12 text-sm">Bizning jamoa bilan tanishing</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {team.map((member, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
              className="glass-card rounded-2xl p-6 flex flex-col items-center text-center"
            >
              <div className="w-24 h-24 rounded-2xl overflow-hidden mb-4 border-2 border-cyan-500/20">
                <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
              </div>
              <h3 className="text-white font-bold text-lg">{member.name}</h3>
              <span className="text-xs px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 mt-1 mb-3 font-medium">
                {member.role}
              </span>
              <p className="text-white/40 text-sm mb-5">{member.bio}</p>
              <div className="flex items-center gap-3">
                <a href={member.socials.youtube} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/40 hover:text-cyan-400 hover:bg-cyan-500/10 transition-all">
                  <Youtube size={15} />
                </a>
                <a href={member.socials.github} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/40 hover:text-cyan-400 hover:bg-cyan-500/10 transition-all">
                  <Github size={15} />
                </a>
                <a href={member.socials.instagram} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/40 hover:text-cyan-400 hover:bg-cyan-500/10 transition-all">
                  <Instagram size={15} />
                </a>
                <a href={member.socials.telegram} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/40 hover:text-cyan-400 hover:bg-cyan-500/10 transition-all">
                  <Send size={15} />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* SECTION 3: Web haqida */}
      <motion.section {...fadeInUp} className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="glass-card rounded-3xl p-8 sm:p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl" />
          <div className="relative">
            <h2 className="text-3xl font-bold text-white mb-6">Platform haqida</h2>
            <div className="grid sm:grid-cols-3 gap-6">
              {[
                { title: 'Kontent', desc: 'Design, Game va News bo\'limlari orqali eng yangi va qiziqarli kontentni toping.' },
                { title: 'Hamjamiyat', desc: 'Foydalanuvchilarni kuzating, ularga kommentariya qoldiring va like bosing.' },
                { title: 'Yaratish', desc: 'O\'z kontentingizni yarating, jamoangiz bilan ulashing va e\'tirof qozonin.' },
              ].map((item, i) => (
                <div key={i} className="p-5 rounded-2xl bg-white/3 border border-white/5">
                  <h3 className="text-cyan-400 font-semibold mb-2">{item.title}</h3>
                  <p className="text-white/50 text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* SECTION 4: Qoidalar */}
      <motion.section {...fadeInUp} className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="text-3xl font-bold text-white mb-2">Qoidalar</h2>
        <p className="text-white/30 mb-8 text-sm">Platformadan to'g'ri foydalanish uchun qoidalar</p>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { icon: '🚫', rule: 'Spam taqiqlangan', desc: 'Keraksiz xabarlar va reklama yuborishdan saqlaning.' },
            { icon: '⚠️', rule: 'Zararli kontent yo\'q', desc: 'Boshqalarga zarar yetkazuvchi materiallar joylash taqiqlangan.' },
            { icon: '🤝', rule: 'Hurmat', desc: 'Barcha foydalanuvchilarga hurmat bilan munosabatda bo\'ling.' },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-4 p-5 glass-card rounded-2xl"
            >
              <span className="text-2xl">{item.icon}</span>
              <div>
                <h3 className="text-white font-semibold mb-1">{item.rule}</h3>
                <p className="text-white/40 text-sm">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* SECTION 5: Featured Images */}
      <motion.section {...fadeInUp} className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="text-3xl font-bold text-white mb-2">Tanlangan rasmlar</h2>
        <p className="text-white/30 mb-8 text-sm">Platformadan eng sara kontentlar</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {featuredImages.map((src, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="aspect-video rounded-2xl overflow-hidden border border-white/5"
            >
              <img src={src} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* SECTION 6: Contact Owner */}
      <motion.section {...fadeInUp} className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="max-w-xl mx-auto">
          <div className="glass-card rounded-3xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                <Mail size={18} className="text-cyan-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Owner bilan bog'lanish</h2>
                <p className="text-white/30 text-xs">colinuzb@gmail.com</p>
              </div>
            </div>

            {sent ? (
              <div className="flex items-center gap-3 py-8 justify-center">
                <CheckCircle size={24} className="text-cyan-400" />
                <span className="text-cyan-400 font-medium">Xabaringiz yuborildi!</span>
              </div>
            ) : (
              <form onSubmit={handleContact} className="space-y-4">
                <div>
                  <label className="text-white/50 text-xs font-medium mb-1.5 block">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sizning@email.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-cyan-500/50 focus:bg-white/8 transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="text-white/50 text-xs font-medium mb-1.5 block">Xabar</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Xabaringizni yozing..."
                    rows={4}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-cyan-500/50 focus:bg-white/8 transition-all resize-none"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <MessageSquare size={16} />
                  {sending ? 'Yuborilmoqda...' : 'Yuborish'}
                </button>
              </form>
            )}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
