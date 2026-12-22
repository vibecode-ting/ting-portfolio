import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Github, Linkedin, Download, Mail, Phone, MapPin, Sun, Moon, ArrowRight, ArrowUpRight, Award, ExternalLink, Languages, Star,
  X, Send, MessageCircle, Briefcase, Building2, Menu, Rocket, ShieldCheck, Layers, BadgeCheck, GraduationCap, FileText, Eye, EyeOff,
  Lightbulb, TrendingUp, Target, BookOpen,
} from 'lucide-react';
import { useContent, LanguageKey } from './content';
import { Ed, DelBtn, AddBtn, ImgField, AddPhotos } from './components/edit';
import EditBar from './components/EditBar';
import TypedCode from './components/TypedCode';
import AiChat from './components/AiChat';
import reposData from './repos.json';

const UI = {
  en: { nav: ['Impact', 'Experience', 'Education', 'Skills', 'Credentials', 'Projects', 'Contact'], available: 'Open to new opportunities', hire: 'Get in touch', cv: 'Download CV',
        years: 'Years in IT', orgs: 'Organizations', uptime: 'System uptime', creds: 'Credentials',
        impact: 'Selected impact', impactSub: 'Outcomes delivered in production environments.',
        expSub: 'Where I have built and run enterprise technology.', skillsSub: 'What I bring to your team.',
        did: 'What I did', result: 'Impact', learned: 'What I learned', training: 'Internal training & certificates', gallery: 'Gallery',
        eduSub: 'Academic background and formal training.',
        credSub: 'Verified certificates and digital badges.', badges: 'Digital badges', certs: 'Certificates', verify: 'Verify', all: 'View all on Credly',
        projSub: 'Repositories with descriptions and documentation.', viewAll: 'All repositories on GitHub', visit: 'Company website', readme: 'README', source: 'View source', noDesc: 'No description provided.',
        contactTitle: "Let's work together", contactSub: 'Open to IT systems, ERP/MES and digital transformation roles. I reply fast.', more: 'More ways to reach me', aiTitle: 'Have a question?' },
  mm: { nav: ['ရလဒ်များ', 'အတွေ့အကြုံ', 'ပညာရေး', 'ကျွမ်းကျင်မှု', 'လက်မှတ်များ', 'ပရောဂျက်', 'ဆက်သွယ်ရန်'], available: 'အလုပ်အကိုင်အသစ်များအတွက် ဖွင့်ထားသည်', hire: 'ဆက်သွယ်ပါ', cv: 'CV ဒေါင်းလုဒ်',
        years: 'IT နှစ်များ', orgs: 'ကုမ္ပဏီများ', uptime: 'စနစ် uptime', creds: 'လက်မှတ်များ',
        impact: 'ရလဒ်များ', impactSub: 'လက်တွေ့ဆောင်ရွက်ခဲ့သော ရလဒ်များ။',
        expSub: 'စီးပွားရေးနည်းပညာ တည်ဆောက်၊ လည်ပတ်ခဲ့သော နေရာများ။', skillsSub: 'သင့်အဖွဲ့အတွက် ကျွန်ုပ်ယူဆောင်လာသည်များ။',
        did: 'ကျွန်ုပ်လုပ်ခဲ့သည်များ', result: 'သက်ရောက်မှု', learned: 'သင်ယူခဲ့သည်များ', training: 'ကုမ္ပဏီအတွင်း သင်တန်းနှင့် လက်မှတ်များ', gallery: 'ဓာတ်ပုံများ',
        eduSub: 'ပညာရေးနောက်ခံနှင့် သင်တန်းများ။',
        credSub: 'အတည်ပြုနိုင်သော လက်မှတ်နှင့် badge များ။', badges: 'Digital badges', certs: 'လက်မှတ်များ', verify: 'စစ်ဆေးရန်', all: 'Credly တွင် အားလုံးကြည့်ရန်',
        projSub: 'ဖော်ပြချက်နှင့် README ပါသော repository များ။', viewAll: 'GitHub repository အားလုံး', visit: 'ကုမ္ပဏီ ဝက်ဘ်ဆိုက်', readme: 'README', source: 'Source ကြည့်ရန်', noDesc: 'ဖော်ပြချက် မရှိပါ။',
        contactTitle: 'အတူတကွ လုပ်ဆောင်ကြစို့', contactSub: 'IT စနစ်၊ ERP/MES နှင့် digital transformation ရာထူးများအတွက် ဖွင့်ထားသည်။', more: 'အခြားဆက်သွယ်ရန်နည်းလမ်းများ', aiTitle: 'မေးခွန်းရှိပါသလား?' },
  zh: { nav: ['成果', '经历', '教育', '技能', '证书', '项目', '联系'], available: '正在寻找新的机会', hire: '联系我', cv: '下载简历',
        years: '年 IT 经验', orgs: '服务企业', uptime: '系统可用率', creds: '认证与徽章',
        impact: '核心成果', impactSub: '在生产环境中交付的真实成果。',
        expSub: '我构建并运维企业技术的地方。', skillsSub: '我能为团队带来什么。',
        did: '我做了什么', result: '成果与影响', learned: '收获与成长', training: '公司内部培训与证书', gallery: '图集',
        eduSub: '学历背景与正式培训。',
        credSub: '可验证的证书与数字徽章。', badges: '数字徽章', certs: '证书', verify: '验证', all: '在 Credly 查看全部',
        projSub: '附带说明与文档的代码仓库。', viewAll: 'GitHub 全部仓库', visit: '公司官网', readme: 'README', source: '查看源码', noDesc: '暂无描述。',
        contactTitle: '期待合作', contactSub: '欢迎 IT 系统、ERP/MES 与数字化转型相关机会，我会尽快回复。', more: '更多联系方式', aiTitle: '有问题？' },
} as const;

const Section = ({ id, title, sub, children }: { id: string; title: React.ReactNode; sub?: string; children: React.ReactNode }) => (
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

const Monogram = ({ name }: { name: string }) => (
  <div className="w-full h-full rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20 flex items-center justify-center font-bold">
    {name?.trim().charAt(0).toUpperCase() || <Building2 size={20} />}
  </div>
);

/** A labelled bullet list that is editable (add / edit / delete lines). */
function Bullets({ path, items, icon: Icon, title, addLabel }: { path: string; items: string[]; icon: any; title: string; addLabel: string }) {
  const { edit } = useContent();
  if (!items.length && !edit) return null;
  return (
    <div className="mt-6">
      <h4 className="text-sm font-semibold uppercase tracking-wider text-[var(--fg)] flex items-center gap-2 mb-3"><Icon size={15} className="text-[var(--accent)]" />{title}</h4>
      <ul className="space-y-2.5">
        {items.map((_, k) => (
          <li key={k} className="relative flex gap-3 text-[var(--muted)] leading-relaxed pr-8">
            <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
            <Ed path={`${path}.${k}`} multiline className="flex-1" />
            <DelBtn path={path} index={k} />
          </li>
        ))}
      </ul>
      <div className="mt-3"><AddBtn path={path} template="" label={addLabel} /></div>
    </div>
  );
}

const card = 'rounded-2xl border border-[var(--card-border)] bg-[var(--card)]';
const btnPrimary = 'inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] text-white font-semibold shadow-lg shadow-[var(--accent)]/25 hover:brightness-110 transition';
const btnGhost = 'inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[var(--card-border)] text-[var(--fg)] font-semibold hover:bg-[var(--card)] transition';

/** Contact tile: link in view mode, editable URL/value in edit mode. */
function ContactTile({ icon: Icon, label, path, href, display, newTab = true }: { icon: any; label: string; path: string; href: (v: string) => string; display: (v: string) => string; newTab?: boolean }) {
  const { get, edit } = useContent();
  const v = get(path, '');
  const body = (
    <>
      <Icon className="text-[var(--accent)] mb-3" size={22} />
      <div className="text-xs text-[var(--muted)]">{label}</div>
      {edit ? <Ed path={path} className="font-medium text-sm break-all" /> : <div className="font-medium text-sm break-all">{display(v)}</div>}
    </>
  );
  if (edit) return <div className={`${card} p-5`}>{body}</div>;
  if (!v) return null;
  return <a href={href(v)} {...(newTab ? { target: '_blank', rel: 'noreferrer' } : {})} className={`${card} p-5 hover:border-[var(--accent)] transition-colors`}>{body}</a>;
}

export default function App() {
  const { lang, language, setLanguage, edit, get, set } = useContent();
  const ui = UI[language];
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('theme') === 'light' ? 'light' : 'dark'));
  const [zoomed, setZoomed] = useState<string | null>(null);
  const [wechat, setWechat] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState('impact');
  const [readme, setReadme] = useState<any | null>(null);
  const [showAllRepos, setShowAllRepos] = useState(false);

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const navIds = ['impact', 'experience', 'education', 'skills', 'credentials', 'projects', 'contact'];
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + 140;
      for (const id of navIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y && el.offsetTop + el.offsetHeight > y) setActive(id);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const p = lang.profile;
  const c = p.contact;
  const exp: any[] = lang.experience.items;
  const edu: any[] = lang.education?.items ?? [];
  const certs: any[] = lang.skills.certificates;
  const badges: any[] = lang.skills.badges;
  const trainingCount = exp.reduce((n, e) => n + (e.trainings?.length || 0), 0);
  const years = new Date().getFullYear() - 2020;
  const overrides = lang.githubRepos.overrides || {};
  const allRepos = (reposData as any[]).filter(r => !r.private);
  const visibleRepos = allRepos.filter(r => edit || !overrides[r.name]?.hidden);
  const repos = showAllRepos ? visibleRepos : visibleRepos.slice(0, 6);
  const impactIcons = [Rocket, Layers, ShieldCheck];
  const cycleLang = () => { const k: LanguageKey[] = ['en', 'mm', 'zh']; setLanguage(k[(k.indexOf(language) + 1) % 3]); };
  const showEdu = edu.length > 0 || edit;
  const navItems = navIds.map((id, i) => ({ id, label: ui.nav[i] })).filter(n => n.id !== 'education' || showEdu);

  return (
    <div className={`min-h-screen bg-[var(--bg)] text-[var(--fg)] font-sans selection:bg-[var(--accent)] selection:text-white ${edit ? 'pb-28' : ''}`}>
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
      {readme && (
        <div onClick={() => setReadme(null)} className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={e => e.stopPropagation()} className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border border-[var(--card-border)] bg-[var(--bg)] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[var(--card-border)] bg-[var(--card)]">
              <div className="min-w-0"><h3 className="font-semibold truncate">{readme.name}</h3>
                <p className="text-xs text-[var(--muted)]">{readme.language} · ★ {readme.stargazers_count}</p></div>
              <div className="flex items-center gap-3 shrink-0">
                <a href={readme.html_url} target="_blank" rel="noreferrer" className="text-sm text-[var(--accent)] font-semibold inline-flex items-center gap-1"><Github size={15} />{ui.source}</a>
                <button onClick={() => setReadme(null)} aria-label="Close"><X size={20} /></button>
              </div>
            </div>
            <div className="p-6 overflow-y-auto readme">
              {readme.readme ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{readme.readme}</ReactMarkdown> : <p>{readme.description || ui.noDesc}</p>}
            </div>
          </div>
        </div>
      )}

      <header className="fixed top-0 inset-x-0 z-50 border-b border-[var(--card-border)] bg-[var(--bg)]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <a href="#top" className="font-display font-bold tracking-tight flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[var(--accent)] text-white grid place-items-center text-sm">HA</span>
            <span className="hidden sm:block">{p.name}</span>
          </a>
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map(n => (
              <a key={n.id} href={`#${n.id}`} className={`px-3 py-2 rounded-lg text-sm transition-colors ${active === n.id ? 'text-[var(--fg)] bg-[var(--card)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'}`}>{n.label}</a>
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
            {navItems.map(n => <a key={n.id} href={`#${n.id}`} onClick={() => setMenu(false)} className="px-3 py-2 rounded-lg text-sm text-[var(--muted)] hover:bg-[var(--card)]">{n.label}</a>)}
          </div>
        )}
      </header>

      <main id="top" className="max-w-6xl mx-auto px-5">
        {/* HERO */}
        <section className="relative pt-32 pb-16 md:pt-40 md:pb-24">
          <div className="pointer-events-none absolute -z-10 inset-x-0 top-0 h-[520px] bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_srgb,var(--accent)_22%,transparent),transparent)]" />
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 text-xs font-semibold mb-6">
                <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" /></span>
                {ui.available}
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.08]"><Ed path="profile.name" /></h1>
              <p className="mt-4 text-xl sm:text-2xl md:text-3xl font-display font-semibold bg-gradient-to-r from-[var(--accent)] to-cyan-400 bg-clip-text text-transparent">
                <Ed path="profile.tagline" />
              </p>
              <p className="mt-6 text-lg text-[var(--muted)] max-w-2xl leading-relaxed"><Ed path="profile.description.0" multiline /></p>
              {edit && <p className="mt-3 text-[var(--muted)] max-w-2xl leading-relaxed text-sm"><Ed path="profile.description.1" multiline placeholder="Second paragraph (hidden on the public hero)" /></p>}
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#contact" className={btnPrimary}>{ui.hire} <ArrowRight size={16} /></a>
                <a href={lang.resume.file} download className={btnGhost}><Download size={16} /> {ui.cv}</a>
                <a href={c.linkedin} target="_blank" rel="noreferrer" className={`${btnGhost} !px-4`} aria-label="LinkedIn"><Linkedin size={18} /></a>
                <a href={c.github} target="_blank" rel="noreferrer" className={`${btnGhost} !px-4`} aria-label="GitHub"><Github size={18} /></a>
              </div>
              <div className="mt-6 flex items-center gap-2 text-sm text-[var(--muted)]"><MapPin size={15} /> <Ed path="profile.contact.address" /></div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }} className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-4">
                <ImgField path="profile.profileImage" alt={p.name} onZoom={setZoomed} className="w-24 h-24 shrink-0 ring-2 ring-[var(--accent)]/40 rounded-2xl" rounded="rounded-2xl" />
                <div>
                  <div className="font-semibold"><Ed path="profile.nickname" /></div>
                  <div className="text-sm text-[var(--muted)]">{exp[0]?.company}</div>
                </div>
              </div>
              <TypedCode role={p.tagline} expertise={lang.skills.items.slice(0, 4)} shipped={lang.projects.items[0]?.name || ''} />
            </motion.div>
          </div>

          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { n: years, s: '+', l: ui.years },
              { n: exp.length, s: '', l: ui.orgs },
              { n: 99.9, s: '%', l: ui.uptime },
              { n: certs.length + badges.length + trainingCount, s: '', l: ui.creds },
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
            {lang.projects.items.map((it: any, i: number) => {
              const Icon = impactIcons[i % impactIcons.length];
              return (
                <motion.div key={i} whileHover={{ y: edit ? 0 : -4 }} className={`${card} relative p-6 hover:border-[var(--accent)]/50 hover:shadow-xl hover:shadow-[var(--accent)]/10 transition-all`}>
                  <DelBtn path="projects.items" index={i} />
                  <div className="w-11 h-11 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] grid place-items-center mb-5"><Icon size={22} /></div>
                  <h3 className="font-semibold text-lg mb-2"><Ed path={`projects.items.${i}.name`} /></h3>
                  <p className="text-[var(--muted)] text-sm leading-relaxed"><Ed path={`projects.items.${i}.description`} multiline /></p>
                </motion.div>
              );
            })}
          </div>
          <div className="mt-5"><AddBtn path="projects.items" template={{ name: 'New highlight', description: 'Describe the outcome.' }} label="Add highlight" /></div>
        </Section>

        {/* EXPERIENCE */}
        <Section id="experience" title={lang.experience.title} sub={ui.expSub}>
          <div className="space-y-6">
            {exp.map((item, i) => {
              const base = `experience.items.${i}`;
              const trainings: any[] = item.trainings || [];
              const photos: string[] = item.photos || [];
              return (
                <motion.article key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`${card} relative p-6 md:p-8`}>
                  <DelBtn path="experience.items" index={i} label="Delete experience" />
                  <div className="flex flex-col md:flex-row md:items-start gap-5">
                    <ImgField path={`${base}.logo`} alt={`${item.company} logo`} contain className="w-14 h-14 shrink-0 bg-white rounded-xl border border-[var(--card-border)] p-1" fallback={<div className="w-14 h-14 shrink-0"><Monogram name={item.company} /></div>} />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2 md:pr-8">
                        <div>
                          <h3 className="text-xl font-bold"><Ed path={`${base}.role`} /></h3>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[var(--muted)]">
                            <span className="font-medium text-[var(--fg)]"><Ed path={`${base}.company`} /></span>
                            {(item.department || edit) && <span>· <Ed path={`${base}.department`} placeholder="Department" /></span>}
                            {edit
                              ? <span className="text-sm">· 🔗 <Ed path={`${base}.website`} placeholder="https://company-website" /></span>
                              : item.website && <a href={item.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[var(--accent)] text-sm hover:underline">{ui.visit} <ArrowUpRight size={13} /></a>}
                          </div>
                        </div>
                        <span className="shrink-0 self-start text-xs font-mono px-3 py-1.5 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20"><Ed path={`${base}.duration`} /></span>
                      </div>

                      <Bullets path={`${base}.description`} items={item.description} icon={Target} title={ui.did} addLabel="Add line" />
                      <Bullets path={`${base}.impact`} items={item.impact || []} icon={TrendingUp} title={ui.result} addLabel="Add impact" />
                      <Bullets path={`${base}.learnings`} items={item.learnings || []} icon={Lightbulb} title={ui.learned} addLabel="Add learning" />

                      {(trainings.length > 0 || edit) && (
                        <div className="mt-6">
                          <h4 className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2 mb-3"><Award size={15} className="text-[var(--accent)]" />{ui.training}</h4>
                          <div className="grid sm:grid-cols-2 gap-3">
                            {trainings.map((t, k) => (
                              <div key={k} className="relative flex gap-3 items-center rounded-xl border border-[var(--card-border)] bg-[var(--bg)] p-3">
                                <DelBtn path={`${base}.trainings`} index={k} />
                                <ImgField path={`${base}.trainings.${k}.image`} alt={t.name} onZoom={setZoomed} contain className="w-20 h-14 shrink-0" fallback={<div className="w-20 h-14 shrink-0 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] grid place-items-center"><FileText size={20} /></div>} />
                                <div className="min-w-0 pr-5"><div className="text-sm font-semibold"><Ed path={`${base}.trainings.${k}.name`} /></div>
                                  <div className="text-xs text-[var(--muted)]"><Ed path={`${base}.trainings.${k}.date`} placeholder="Date" /></div></div>
                              </div>
                            ))}
                          </div>
                          <div className="mt-3"><AddBtn path={`${base}.trainings`} template={{ name: 'Training / certificate title', date: '', image: '' }} label="Add training" /></div>
                        </div>
                      )}

                      {(photos.length > 0 || edit) && (
                        <div className="mt-6">
                          <h4 className="text-sm font-semibold uppercase tracking-wider mb-3">{ui.gallery}</h4>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {photos.map((_, k) => (
                              <div key={k} className="relative aspect-video">
                                <ImgField path={`${base}.photos.${k}`} alt={item.company} onZoom={setZoomed} className="w-full h-full" />
                                <DelBtn path={`${base}.photos`} index={k} label="Remove photo" />
                              </div>
                            ))}
                          </div>
                          <div className="mt-3"><AddPhotos path={`${base}.photos`} /></div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
          <div className="mt-6"><AddBtn path="experience.items" template={{ role: 'Job title', company: 'Company', department: '', duration: 'Year – Year', website: '', logo: '', description: ['What you did'], impact: [], learnings: [], trainings: [], photos: [] }} label="Add experience" /></div>
        </Section>

        {/* EDUCATION */}
        {showEdu && (
          <Section id="education" title={lang.education?.title || 'Education'} sub={ui.eduSub}>
            <div className="grid md:grid-cols-2 gap-5">
              {edu.map((e, i) => {
                const base = `education.items.${i}`;
                return (
                  <div key={i} className={`${card} relative p-6 flex gap-5`}>
                    <DelBtn path="education.items" index={i} />
                    <ImgField path={`${base}.logo`} alt={e.school} contain className="w-14 h-14 shrink-0 bg-white border border-[var(--card-border)] p-1 rounded-xl" fallback={<div className="w-14 h-14 shrink-0 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] grid place-items-center"><GraduationCap size={24} /></div>} />
                    <div className="min-w-0 pr-6">
                      <h3 className="font-semibold text-lg"><Ed path={`${base}.degree`} /></h3>
                      <div className="text-[var(--fg)]"><Ed path={`${base}.school`} /></div>
                      <div className="text-xs font-mono text-[var(--accent)] mt-1"><Ed path={`${base}.period`} placeholder="Period" /></div>
                      {(e.details || edit) && <p className="mt-3 text-sm text-[var(--muted)] leading-relaxed"><Ed path={`${base}.details`} multiline placeholder="Major, GPA, achievements…" /></p>}
                      {edit ? <div className="mt-2 text-xs">🔗 <Ed path={`${base}.website`} placeholder="https://school-website" /></div>
                        : e.website && <a href={e.website} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-[var(--accent)] hover:underline">Website <ArrowUpRight size={13} /></a>}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-5"><AddBtn path="education.items" template={{ degree: 'Degree / Program', school: 'University / School', period: 'Year – Year', details: '', website: '', logo: '' }} label="Add education" /></div>
          </Section>
        )}

        {/* SKILLS */}
        <Section id="skills" title={<Ed path="skills.title" />} sub={ui.skillsSub}>
          <div className="flex flex-wrap gap-3">
            {lang.skills.items.map((_: string, i: number) => (
              <span key={i} className="relative px-4 py-2.5 rounded-xl border border-[var(--card-border)] bg-[var(--card)] font-medium hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors">
                <Ed path={`skills.items.${i}`} />
                {edit && <DelBtn path="skills.items" index={i} />}
              </span>
            ))}
            <AddBtn path="skills.items" template="New skill" label="Add skill" />
          </div>
        </Section>

        {/* CREDENTIALS */}
        <Section id="credentials" title={ui.certs + ' & ' + ui.badges} sub={ui.credSub}>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
            {certs.map((cert, i) => {
              const base = `skills.certificates.${i}`;
              return (
                <motion.div key={i} whileHover={{ y: edit ? 0 : -4 }} className={`${card} relative overflow-hidden flex flex-col hover:border-[var(--accent)]/50 transition-all`}>
                  <DelBtn path="skills.certificates" index={i} />
                  <div className="bg-[var(--bg)] aspect-[1.4/1] p-3">
                    <ImgField path={`${base}.image`} alt={cert.name} contain onZoom={setZoomed} className="w-full h-full" />
                  </div>
                  <div className="p-5 border-t border-[var(--card-border)] flex-1 flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-semibold text-sm leading-snug"><Ed path={`${base}.name`} /></h4>
                      <p className="text-xs text-[var(--muted)] mt-1"><Ed path={`${base}.issuer`} /> · <Ed path={`${base}.date`} placeholder="Date" /></p>
                      {edit && <p className="text-xs mt-2 break-all">🔗 <Ed path={`${base}.link`} placeholder="Verify URL" /></p>}
                    </div>
                    {!edit && cert.link && <a href={cert.link} target="_blank" rel="noreferrer" className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"><BadgeCheck size={14} />{ui.verify}</a>}
                  </div>
                </motion.div>
              );
            })}
          </div>
          <div className="mb-14"><AddBtn path="skills.certificates" template={{ name: 'Certificate name', issuer: 'Issuer', year: new Date().getFullYear(), date: '', link: '', image: '' }} label="Add certificate" /></div>

          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg flex items-center gap-2"><Award size={18} className="text-[var(--accent)]" />{ui.badges}</h3>
            <a href="https://www.credly.com/users/htetaunghlaing" target="_blank" rel="noreferrer" className="text-sm text-[var(--accent)] hover:underline inline-flex items-center gap-1">{ui.all} <ExternalLink size={13} /></a>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-4">
            {badges.map((b, i) => (
              <div key={i} className="relative">
                <DelBtn path="skills.badges" index={i} />
                {edit ? (
                  <div className={`${card} p-2 space-y-1`}>
                    <ImgField path={`skills.badges.${i}.imageUrl`} contain className="aspect-square" />
                    <div className="text-[10px]"><Ed path={`skills.badges.${i}.name`} /></div>
                    <div className="text-[10px] break-all">🔗 <Ed path={`skills.badges.${i}.verifyUrl`} placeholder="URL" /></div>
                  </div>
                ) : (
                  <a href={b.verifyUrl} target="_blank" rel="noreferrer" title={b.name} className={`${card} block aspect-square p-3 hover:border-[var(--accent)] hover:-translate-y-1 transition-all`}>
                    <img src={b.imageUrl} alt={b.name} loading="lazy" className="w-full h-full object-contain" />
                  </a>
                )}
              </div>
            ))}
          </div>
          <div className="mt-5"><AddBtn path="skills.badges" template={{ name: 'Badge name', imageUrl: '', verifyUrl: '' }} label="Add badge" /></div>
        </Section>

        {/* PROJECTS */}
        <Section id="projects" title="Projects" sub={ui.projSub}>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {repos.map((r: any) => {
              const hidden = !!overrides[r.name]?.hidden;
              const o = `githubRepos.overrides.${r.name}`;
              return (
                <div key={r.id} className={`${card} p-6 flex flex-col hover:border-[var(--accent)]/50 hover:shadow-xl hover:shadow-[var(--accent)]/10 transition-all ${hidden ? 'opacity-50' : ''}`}>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="font-semibold truncate">{r.name}</h3>
                    {edit
                      ? <button onClick={() => set(`${o}.hidden`, !hidden)} title={hidden ? 'Show on site' : 'Hide from site'} className="text-[var(--muted)] hover:text-[var(--accent)]">{hidden ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                      : <a href={r.html_url} target="_blank" rel="noreferrer" aria-label="Open on GitHub"><ArrowUpRight size={16} className="text-[var(--muted)] hover:text-[var(--accent)]" /></a>}
                  </div>
                  <p className="text-sm text-[var(--muted)] flex-1 leading-relaxed">
                    <Ed path={`${o}.description`} fallback={r.description || ui.noDesc} multiline />
                  </p>
                  {r.topics?.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{r.topics.slice(0, 4).map((t: string) => <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--accent)]/10 text-[var(--accent)]">{t}</span>)}</div>}
                  <div className="mt-5 pt-4 border-t border-[var(--card-border)] flex items-center justify-between text-xs text-[var(--muted)]">
                    <div className="flex items-center gap-4">
                      {r.language && <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)]" />{r.language}</span>}
                      <span className="flex items-center gap-1"><Star size={13} />{r.stargazers_count}</span>
                    </div>
                    <button onClick={() => setReadme(r)} className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"><BookOpen size={14} />{ui.readme}</button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            {visibleRepos.length > 6 && <button onClick={() => setShowAllRepos(s => !s)} className={btnGhost}>{showAllRepos ? 'Show less' : `Show all ${visibleRepos.length}`}</button>}
            <a href={c.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[var(--accent)] font-semibold hover:underline"><Github size={18} />{ui.viewAll} <ArrowRight size={15} /></a>
          </div>
        </Section>

        {/* CONTACT */}
        <Section id="contact" title={ui.contactTitle} sub={ui.contactSub}>
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <ContactTile icon={Mail} label="Email" path="profile.contact.emails.0" href={v => `mailto:${v}`} display={v => v} newTab={false} />
                <ContactTile icon={Phone} label="Phone" path="profile.contact.phone" href={v => `tel:${v.replace(/\s/g, '')}`} display={v => v} newTab={false} />
                <ContactTile icon={Linkedin} label="LinkedIn" path="profile.contact.linkedin" href={v => v} display={v => '/in/' + v.split('/').filter(Boolean).pop()} />
                <ContactTile icon={Github} label="GitHub" path="profile.contact.github" href={v => v} display={v => '@' + v.split('/').filter(Boolean).pop()} />
              </div>
              <div className={`${card} p-5`}>
                <div className="text-xs uppercase tracking-wider text-[var(--muted)] font-semibold mb-3">{ui.more}</div>
                {edit ? (
                  <div className="space-y-2 text-sm">
                    {[['Second email', 'profile.contact.emails.1'], ['WhatsApp link', 'profile.contact.whatsapp'], ['Telegram link', 'profile.contact.telegram'], ['Telegram @user', 'profile.contact.telegramUser'], ['WeChat ID', 'profile.contact.wechat'], ['Teams chat link', 'profile.contact.teamsChat']].map(([l, pth]) => (
                      <div key={pth} className="flex gap-2"><span className="w-28 shrink-0 text-[var(--muted)]">{l}</span><Ed path={pth} className="break-all" /></div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {c.whatsapp && <a href={c.whatsapp} target="_blank" rel="noreferrer" className="chip"><MessageCircle size={14} />WhatsApp</a>}
                    {c.telegram && <a href={c.telegram} target="_blank" rel="noreferrer" className="chip"><Send size={14} />{c.telegramUser}</a>}
                    {c.wechat && <button onClick={() => setWechat(true)} className="chip"><MessageCircle size={14} />WeChat · QR</button>}
                    {c.teamsChat && <a href={c.teamsChat} target="_blank" rel="noreferrer" className="chip"><Briefcase size={14} />Teams</a>}
                    {c.emails?.[1] && <a href={`mailto:${c.emails[1]}`} className="chip"><Mail size={14} />{c.emails[1]}</a>}
                  </div>
                )}
              </div>
              <a href={lang.resume.file} download className={`${btnPrimary} w-full justify-center`}><Download size={16} /> {ui.cv}</a>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-lg">{ui.aiTitle}</h3>
              <AiChat />
            </div>
          </div>
        </Section>
      </main>

      <footer className="border-t border-[var(--card-border)] py-8 text-center text-sm text-[var(--muted)]">
        © {new Date().getFullYear()} {p.name} · {c.address}
      </footer>
      <EditBar />
    </div>
  );
}
