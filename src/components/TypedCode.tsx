import { useEffect, useMemo, useState } from 'react';

type Tok = [string, string]; // [text, tailwind color class]
const q = (t: string) => `'${t.replace(/'/g, "\\'")}'`;
const buildLines = (role: string, expertise: string[], shipped: string): Tok[][] => [
  [['const ', 'text-violet-400'], ['ting', 'text-sky-300'], [' = {', 'text-slate-400']],
  [['  role', 'text-sky-300'], [': ', 'text-slate-400'], [q(role), 'text-emerald-300'], [',', 'text-slate-400']],
  [['  expertise', 'text-sky-300'], [': ', 'text-slate-400'], [`[${expertise.map(q).join(', ')}]`, 'text-emerald-300'], [',', 'text-slate-400']],
  [['  shipped', 'text-sky-300'], [': ', 'text-slate-400'], [q(shipped), 'text-emerald-300'], [',', 'text-slate-400']],
  [['  uptime', 'text-sky-300'], [': ', 'text-slate-400'], ['99.9', 'text-amber-300'], [',', 'text-slate-400']],
  [['  openToWork', 'text-sky-300'], [': ', 'text-slate-400'], ['true', 'text-amber-300']],
  [['};', 'text-slate-400']],
];

export default function TypedCode({ role, expertise, shipped }: { role: string; expertise: string[]; shipped: string }) {
  const key = [role, expertise.join('~'), shipped].join('||');
  const LINES = useMemo(() => buildLines(role, expertise, shipped), [key]);
  const TOTAL = useMemo(() => LINES.reduce((n, l) => n + l.reduce((m, t) => m + t[0].length, 0), 0), [LINES]);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setCount(TOTAL); return; }
    setCount(0);
    const id = setInterval(() => setCount(c => (c >= TOTAL ? c : c + 1)), 22);
    return () => clearInterval(id);
  }, [TOTAL]);

  let left = count;
  return (
    <div className="rounded-2xl border border-[var(--card-border)] bg-[#0b1020] shadow-2xl shadow-indigo-500/10 overflow-hidden text-left">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-white/[0.03]">
        <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
        <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
        <span className="w-3 h-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 text-xs text-slate-500 font-mono">profile.ts</span>
      </div>
      <pre className="p-5 text-[12.5px] sm:text-sm leading-7 font-mono overflow-x-auto min-h-[220px]">
        {LINES.map((line, i) => {
          if (left <= 0 && i > 0) return null;
          return (
            <div key={i}>
              {line.map(([text, color], j) => {
                const shown = text.slice(0, Math.max(left, 0));
                left -= text.length;
                return <span key={j} className={color}>{shown}</span>;
              })}
            </div>
          );
        })}
        {count >= TOTAL && <span className="inline-block w-2 h-4 bg-emerald-400 animate-pulse" />}
      </pre>
    </div>
  );
}
