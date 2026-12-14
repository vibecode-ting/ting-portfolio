import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Github, Linkedin, Download, Mail, Phone, MapPin, Sun, Moon, ArrowRight, ArrowUpRight, Award,
  ExternalLink, Languages, Star, X, Send, MessageCircle, Briefcase, Building2, Menu, Rocket, ShieldCheck, Layers, BadgeCheck,
} from 'lucide-react';
import { LANGUAGES, LanguageKey } from './constants';
import { experienceMedia } from './media';
import reposData from './repos.json';
import TypedCode from './components/TypedCode';
import AiChat from './components/AiChat';

const UI = {
  en: { nav: ['Impact', 'Experience', 'Skills', 'Credentials', 'Projects', 'Contact'], available: 'Open to new opportunities', hire: 'Get in touch', cv: 'Download CV',
        years: 'Years in IT', orgs: 'Organizations', uptime: 'System uptime', creds: 'Credentials',
        impact: 'Selected impact', impactSub: 'Outcomes delivered in production environments.',
        expSub: 'Where I have built and run enterprise technology.', skillsSub: 'What I bring to your team.',
        credSub: 'Verified certificates and digital badges.', badges: 'Digital badges', certs: 'Certificates', verify: 'Verify', all: 'View all on Credly',
        projSub: 'Open-source and internal tooling.', viewAll: 'All repositories on GitHub', visit: 'Company website',
        contactTitle: "Let's work together", contactSub: 'Open to IT systems, ERP/MES and digital transformation roles. I reply fast.', more: 'More ways to reach me', aiTitle: 'Have a question?' },
  mm: { nav: ['အကျိုးသက်ရောက်မှု', 'အတွေ့အကြုံ', 'ကျွမ်းကျင်မှု', 'လက်မှတ်များ', 'ပရောဂျက်', 'ဆက်သွယ်ရန်'], available: 'အလုပ်အကိုင်အသစ်များအတွက် ဖွင့်ထားသည်', hire: 'ဆက်သွယ်ပါ', cv: 'CV ဒေါင်းလုဒ်',
        years: 'IT နှစ်များ', orgs: 'ကုမ္ပဏီများ', uptime: 'စနစ် uptime', creds: 'လက်မှတ်များ',
        impact: 'ရလဒ်များ', impactSub: 'လက်တွေ့ဆောင်ရွက်ခဲ့သော ရလဒ်များ။',
        expSub: 'စီးပွားရေးနည်းပညာ တည်ဆောက်၊ လည်ပတ်ခဲ့သော နေရာများ။', skillsSub: 'သင့်အဖွဲ့အတွက် ကျွန်ုပ်ယူဆောင်လာသည်များ။',
        credSub: 'အတည်ပြုနိုင်သော လက်မှတ်နှင့် badge များ။', badges: 'Digital badges', certs: 'လက်မှတ်များ', verify: 'စစ်ဆေးရန်', all: 'Credly တွင် အားလုံးကြည့်ရန်',
        projSub: 'Open-source နှင့် အတွင်းသုံးကိရိယာများ။', viewAll: 'GitHub repository အားလုံး', visit: 'ကုမ္ပဏီ ဝက်ဘ်ဆိုက်',
        contactTitle: 'အတူတကွ လုပ်ဆောင်ကြစို့', contactSub: 'IT စနစ်၊ ERP/MES နှင့် digital transformation ရာထူးများအတွက် ဖွင့်ထားသည်။', more: 'အခြားဆက်သွယ်ရန်နည်းလမ်းများ', aiTitle: 'မေးခွန်းရှိပါသလား?' },
  zh: { nav: ['成果', '经历', '技能', '证书', '项目', '联系'], available: '正在寻找新的机会', hire: '联系我', cv: '下载简历',
        years: '年 IT 经验', orgs: '服务企业', uptime: '系统可用率', creds: '认证与徽章',
        impact: '核心成果', impactSub: '在生产环境中交付的真实成果。',
        expSub: '我构建并运维企业技术的地方。', skillsSub: '我能为团队带来什么。',
        credSub: '可验证的证书与数字徽章。', badges: '数字徽章', certs: '证书', verify: '验证', all: '在 Credly 查看全部',
        projSub: '开源与内部工具。', viewAll: 'GitHub 全部仓库', visit: '公司官网',
        contactTitle: '期待合作', contactSub: '欢迎 IT 系统、ERP/MES 与数字化转型相关机会，我会尽快回复。', more: '更多联系方式', aiTitle: '有问题？' },
} as const;

const Section = ({ id, title, sub, children }: { id: string; title: string; sub?: string; children: React.ReactNode }) => (
  <section id={id} className="py-20 md:py-28 scroll-mt-16">
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55 }}>
      <div className="mb-12 max-w-2xl">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--fg)]">{title}</h2>
        {sub && <p className="mt-3 text-[var(--muted)] text-lg">{sub}</p>}
        <div className="mt-5 h-1 w-12 rounded-full bg-[var(--accent)]" />
      </div>
      {children}
    </motion.div>
  </section>
);

function CompanyLogo({ src, name }: { src?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return <img src={src} alt={`${name} logo`} onError={() => setFailed(true)} className="w-12 h-12 rounded-xl object-contain bg-white border border-[var(--card-border)] p-1.5" />;
  }
  return (
    <div className="w-12 h-12 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20 flex items-center justify-center font-bold">
      {name.trim().charAt(0).toUpperCase() || <Building2 size={20} />}
    </div>
  );
}

const Counter = ({ to, suffix = '' }: { to: number; suffix?: string }) => {
  const [v, setV] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min((t - start) / 1200, 1);
      setV(+(to * (1 - Math.pow(1 - p, 3))).toFixed(to % 1 ? 1 : 0));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{v}{suffix}</>;
};

export default function App() {
  const [language, setLanguage] = useState<LanguageKey>('en');
  const lang = LANGUAGES[language];
  const ui = UI[language];
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('theme') === 'light' ? 'light' : 'dark'));
  const [zoomed, setZoomed] = useState<string | null>(null);
  const [wechat, setWechat] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState('impact');

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const ids = ['impact', 'experience', 'skills', 'credentials', 'projects', 'contact'];
    const onScroll = () => {
      const y = window.scrollY + 140;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y && el.offsetTop + el.offsetHeight > y) setActive(id);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navIds = ['impact', 'experience', 'skills', 'credentials', 'projects', 'contact'];
  const c = lang.profile.contact;
  const years = new Date().getFullYear() - 2020;
  const credCount = lang.skills.badges.length + lang.skills.certificates.length;
  const repos = [...reposData].filter((r: any) => !r.private).slice(0, 6);
  const impactIcons = [Rocket, Layers, ShieldCheck];

  const cycleLang = () => {
    const keys: LanguageKey[] = ['en', 'mm', 'zh'];
    setLanguage(keys[(keys.indexOf(language) + 1) % keys.length]);
  };

  const card = 'rounded-2xl border border-[var(--card-border)] bg-[var(--card)]';
  const btnPrimary = 'inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] text-white font-semibold shadow-lg shadow-[var(--accent)]/25 hover:brightness-110 transition';
  const btnGhost = 'inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[var(--card-border)] text-[var(--fg)] font-semibold hover:bg-[var(--card)] transition';

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] font-sans selection:bg-[var(--accent)] selection:text-white">
      {/* Lightbox */}
      {zoomed && (
        <div onClick={() => setZoomed(null)} className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out">
          <button className="absolute top-5 right-5 text-white/80 hover:text-white" aria-label="Close"><X size={28} /></button>
          <img src={zoomed} alt="" className="max-w-full max-h-full object-contain rounded-xl shadow-2xl" />
        </div>
      )}
      {wechat && (
        <div onClick={() => setWechat(false)} className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
          <div onClick={e => e.stopPropagation()} className={`${card} max-w-xs w-full p-6 text-center`}>
            <h3 className="font-semibold mb-1">WeChat</h3>
            <p className="text-sm text-[var(--muted)] mb-4">{c.wechat}</p>
            <img src={c.wechatQr} alt="WeChat QR" className="w-full rounded-xl bg-white p-3" />
          </div>
        </div>
      )}

      {/* Top navigation */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-[var(--card-border)] bg-[var(--bg)]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <a href="#top" className="font-display font-bold tracking-tight flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[var(--accent)] text-white grid place-items-center text-sm">HA</span>
            <span className="hidden sm:block">Htet Aung Hlaing</span>
          </a>
          <nav className="hidden lg:flex items-center gap-1">
            {navIds.map((id, i) => (
              <a key={id} href={`#${id}`} className={`px-3 py-2 rounded-lg text-sm transition-colors ${active === id ? 'text-[var(--fg)] bg-[var(--card)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'}`}>{ui.nav[i]}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={cycleLang} className="h-9 px-3 rounded-lg border border-[var(--card-border)] text-xs font-bold uppercase flex items-center gap-1.5 hover:bg-[var(--card)]" aria-label="Language"><Languages size={15} />{language}</button>
            <button onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))} className="h-9 w-9 rounded-lg border border-[var(--card-border)] grid place-items-center hover:bg-[var(--card)]" aria-label="Theme">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button>
            <button onClick={() => setMenu(m => !m)} className="lg:hidden h-9 w-9 rounded-lg border border-[var(--card-border)] grid place-items-center" aria-label="Menu"><Menu size={16} /></button>
          </div>
        </div>
        {menu && (
          <div className="lg:hidden border-t border-[var(--card-border)] bg-[var(--bg)] px-5 py-3 grid grid-cols-2 gap-1">
            {navIds.map((id, i) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)} className="px-3 py-2 rounded-lg text-sm text-[var(--muted)] hover:bg-[var(--card)]">{ui.nav[i]}</a>)}
          </div>
        )}
      </header>

      <main id="top" className="max-w-6xl mx-auto px-5">
        {/* HERO — the 10-second pitch */}
        <section className="relative pt-32 pb-16 md:pt-40 md:pb-24">
          <div className="pointer-events-none absolute -z-10 inset-x-0 top-0 h-[520px] bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_srgb,var(--accent)_22%,transparent),transparent)]" />
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 text-xs font-semibold mb-6">
                <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" /></span>
                {ui.available}
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.08]">
                {lang.profile.name}
              </h1>
              <p className="mt-4 text-xl sm:text-2xl md:text-3xl font-display font-semibold bg-gradient-to-r from-[var(--accent)] to-cyan-400 bg-clip-text text-transparent">
                {lang.profile.tagline}
              </p>
              <p className="mt-6 text-lg text-[var(--muted)] max-w-2xl leading-relaxed">{lang.profile.description[0]}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#contact" className={btnPrimary}>{ui.hire} <ArrowRight size={16} /></a>
                <a href={lang.resume.file} download className={btnGhost}><Download size={16} /> {ui.cv}</a>
                <a href={c.linkedin} target="_blank" rel="noreferrer" className={`${btnGhost} !px-4`} aria-label="LinkedIn"><Linkedin size={18} /></a>
                <a href={c.github} target="_blank" rel="noreferrer" className={`${btnGhost} !px-4`} aria-label="GitHub"><Github size={18} /></a>
              </div>
              <div className="mt-6 flex items-center gap-2 text-sm text-[var(--muted)]"><MapPin size={15} /> {c.address}</div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }} className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-4">
                <img src={lang.profile.profileImage} alt={lang.profile.name} onClick={() => setZoomed(lang.profile.profileImage)}
                  className="w-24 h-24 rounded-2xl object-cover ring-2 ring-[var(--accent)]/40 cursor-zoom-in" />
                <div>
                  <div className="font-semibold">{lang.profile.nickname}</div>
                  <div className="text-sm text-[var(--muted)]">{lang.experience.items[0].company}</div>
                </div>
              </div>
              <TypedCode />
            </motion.div>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { n: years, s: '+', l: ui.years },
              { n: lang.experience.items.length, s: '', l: ui.orgs },
              { n: 99.9, s: '%', l: ui.uptime },
              { n: credCount, s: '', l: ui.creds },
            ].map(s => (
              <div key={s.l} className={`${card} p-5 text-center`}>
                <div className="text-3xl md:text-4xl font-bold font-display text-[var(--fg)]"><Counter to={s.n} suffix={s.s} /></div>
                <div className="mt-1 text-sm text-[var(--muted)]">{s.l}</div>
              </div>
            ))}
          </div>
        </section>

        {/* IMPACT */}
        <Section id="impact" title={ui.impact} sub={ui.impactSub}>
          <div className="grid md:grid-cols-3 gap-5">
            {lang.projects.items.map((p, i) => {
              const Icon = impactIcons[i % impactIcons.length];
              return (
                <motion.div key={p.name} whileHover={{ y: -4 }} className={`${card} p-6 hover:border-[var(--accent)]/50 hover:shadow-xl hover:shadow-[var(--accent)]/10 transition-all`}>
                  <div className="w-11 h-11 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] grid place-items-center mb-5"><Icon size={22} /></div>
                  <h3 className="font-semibold text-lg mb-2">{p.name}</h3>
                  <p className="text-[var(--muted)] text-sm leading-relaxed">{p.description}</p>
                </motion.div>
              );
            })}
          </div>
        </Section>

        {/* EXPERIENCE */}
        <Section id="experience" title={lang.experience.title} sub={ui.expSub}>
          <div className="space-y-6">
            {lang.experience.items.map((item: any, i) => {
              const m = experienceMedia[i] || {};
              const photos = (m.photos || []).filter(Boolean);
              return (
                <motion.article key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`${card} p-6 md:p-8`}>
                  <div className="flex flex-col md:flex-row md:items-start gap-5">
                    <CompanyLogo src={m.logo} name={item.company} />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2">
                        <div>
                          <h3 className="text-xl font-bold">{item.role}</h3>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[var(--muted)]">
                            <span className="font-medium text-[var(--fg)]">{item.company}</span>
                            {item.department && <span>· {item.department}</span>}
                            {m.website && (
                              <a href={m.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[var(--accent)] text-sm hover:underline">
                                {ui.visit} <ArrowUpRight size={13} />
                              </a>
                            )}
                          </div>
                        </div>
                        <span className="shrink-0 self-start text-xs font-mono px-3 py-1.5 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">{item.duration}</span>
                      </div>
                      <ul className="mt-5 space-y-2.5">
                        {item.description.map((d: string, k: number) => (
                          <li key={k} className="flex gap-3 text-[var(--muted)] leading-relaxed">
                            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                      {photos.length > 0 && (
                        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {photos.map(p => (
                            <img key={p} src={p} alt={`${item.company}`} loading="lazy" onClick={() => setZoomed(p)}
                              className="aspect-video w-full object-cover rounded-xl border border-[var(--card-border)] cursor-zoom-in hover:opacity-90 transition" />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </Section>

        {/* SKILLS */}
        <Section id="skills" title={lang.skills.title} sub={ui.skillsSub}>
          <div className="flex flex-wrap gap-3">
            {lang.skills.items.map((s, i) => (
              <motion.span key={s} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.04 }}
                className="px-4 py-2.5 rounded-xl border border-[var(--card-border)] bg-[var(--card)] font-medium hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors">{s}</motion.span>
            ))}
          </div>
        </Section>

        {/* CREDENTIALS */}
        <Section id="credentials" title={ui.certs + ' & ' + ui.badges} sub={ui.credSub}>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-14">
            {lang.skills.certificates.map((cert: any) => (
              <motion.div key={cert.name} whileHover={{ y: -4 }} className={`${card} overflow-hidden flex flex-col hover:border-[var(--accent)]/50 transition-all`}>
                <button onClick={() => setZoomed(cert.image)} className="bg-[var(--bg)] aspect-[1.4/1] p-3 cursor-zoom-in overflow-hidden">
                  <img src={cert.image} alt={cert.name} loading="lazy" className="w-full h-full object-contain hover:scale-105 transition-transform duration-500" />
                </button>
                <div className="p-5 border-t border-[var(--card-border)] flex-1 flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-semibold text-sm leading-snug">{cert.name}</h4>
                    <p className="text-xs text-[var(--muted)] mt-1">{cert.issuer} · {cert.date}</p>
                  </div>
                  {cert.link && (
                    <a href={cert.link} target="_blank" rel="noreferrer" className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"><BadgeCheck size={14} />{ui.verify}</a>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg flex items-center gap-2"><Award size={18} className="text-[var(--accent)]" />{ui.badges}</h3>
            <a href="https://www.credly.com/users/htetaunghlaing" target="_blank" rel="noreferrer" className="text-sm text-[var(--accent)] hover:underline inline-flex items-center gap-1">{ui.all} <ExternalLink size={13} /></a>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-4">
            {lang.skills.badges.map((b: any) => (
              <a key={b.name} href={b.verifyUrl} target="_blank" rel="noreferrer" title={b.name}
                className={`${card} aspect-square p-3 hover:border-[var(--accent)] hover:-translate-y-1 transition-all`}>
                <img src={b.imageUrl} alt={b.name} loading="lazy" className="w-full h-full object-contain" />
              </a>
            ))}
          </div>
        </Section>

        {/* PROJECTS */}
        <Section id="projects" title="GitHub" sub={ui.projSub}>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {repos.map((r: any) => (
              <a key={r.id} href={r.html_url} target="_blank" rel="noreferrer" className={`${card} p-6 flex flex-col hover:border-[var(--accent)]/50 hover:shadow-xl hover:shadow-[var(--accent)]/10 hover:-translate-y-1 transition-all group`}>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h3 className="font-semibold truncate group-hover:text-[var(--accent)] transition-colors">{r.name}</h3>
                  <ArrowUpRight size={16} className="text-[var(--muted)] group-hover:text-[var(--accent)] shrink-0" />
                </div>
                <p className="text-sm text-[var(--muted)] line-clamp-3 flex-1">{r.description || 'No description provided.'}</p>
                <div className="mt-5 flex items-center gap-4 text-xs text-[var(--muted)]">
                  {r.language && <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)]" />{r.language}</span>}
                  <span className="flex items-center gap-1"><Star size={13} />{r.stargazers_count}</span>
                </div>
              </a>
            ))}
          </div>
          <a href={c.github} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 text-[var(--accent)] font-semibold hover:underline"><Github size={18} />{ui.viewAll} <ArrowRight size={15} /></a>
        </Section>

        {/* CONTACT */}
        <Section id="contact" title={ui.contactTitle} sub={ui.contactSub}>
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <a href={`mailto:${c.emails[0]}`} className={`${card} p-5 hover:border-[var(--accent)] transition-colors`}>
                  <Mail className="text-[var(--accent)] mb-3" size={22} /><div className="text-xs text-[var(--muted)]">Email</div><div className="font-medium text-sm break-all">{c.emails[0]}</div>
                </a>
                <a href={`tel:${c.phone.replace(/\s/g, '')}`} className={`${card} p-5 hover:border-[var(--accent)] transition-colors`}>
                  <Phone className="text-[var(--accent)] mb-3" size={22} /><div className="text-xs text-[var(--muted)]">Phone</div><div className="font-medium text-sm">{c.phone}</div>
                </a>
                <a href={c.linkedin} target="_blank" rel="noreferrer" className={`${card} p-5 hover:border-[var(--accent)] transition-colors`}>
                  <Linkedin className="text-[var(--accent)] mb-3" size={22} /><div className="text-xs text-[var(--muted)]">LinkedIn</div><div className="font-medium text-sm">/in/tinghah</div>
                </a>
                <a href={c.github} target="_blank" rel="noreferrer" className={`${card} p-5 hover:border-[var(--accent)] transition-colors`}>
                  <Github className="text-[var(--accent)] mb-3" size={22} /><div className="text-xs text-[var(--muted)]">GitHub</div><div className="font-medium text-sm">@tinghah</div>
                </a>
              </div>
              <div className={`${card} p-5`}>
                <div className="text-xs uppercase tracking-wider text-[var(--muted)] font-semibold mb-3">{ui.more}</div>
                <div className="flex flex-wrap gap-2">
                  <a href={c.whatsapp} target="_blank" rel="noreferrer" className="chip"><MessageCircle size={14} />WhatsApp</a>
                  <a href={c.telegram} target="_blank" rel="noreferrer" className="chip"><Send size={14} />{c.telegramUser}</a>
                  <button onClick={() => setWechat(true)} className="chip"><MessageCircle size={14} />WeChat · QR</button>
                  <a href={c.teamsChat} target="_blank" rel="noreferrer" className="chip"><Briefcase size={14} />Teams</a>
                  <a href={`mailto:${c.emails[1]}`} className="chip"><Mail size={14} />{c.emails[1]}</a>
                </div>
              </div>
              <a href={lang.resume.file} download className={`${btnPrimary} w-full justify-center`}><Download size={16} /> {ui.cv}</a>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-lg">{ui.aiTitle}</h3>
              <AiChat language={language} />
            </div>
          </div>
        </Section>
      </main>

      <footer className="border-t border-[var(--card-border)] py-8 text-center text-sm text-[var(--muted)]">
        © {new Date().getFullYear()} {lang.profile.name} · {c.address}
      </footer>
    </div>
  );
}
