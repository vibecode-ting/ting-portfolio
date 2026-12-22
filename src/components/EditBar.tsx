import { useRef, useState } from 'react';
import { Pencil, X, Download, Upload, RotateCcw, GitBranch, Settings, Loader2, Check } from 'lucide-react';
import { useContent } from '../content';
import { pushContent } from '../github';

const CFG_KEY = 'portfolio_gh_cfg';

export default function EditBar() {
  const { edit, setEdit, data, dirty, replaceAll, resetDraft } = useContent();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [err, setErr] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const saved = (() => { try { return JSON.parse(localStorage.getItem(CFG_KEY) || '{}'); } catch { return {}; } })();
  const [repo, setRepo] = useState(saved.repo || 'vibecode-ting/ting-portfolio');
  const [branch, setBranch] = useState(saved.branch || 'main');
  const [message, setMessage] = useState('Update portfolio content');
  const [token, setToken] = useState(sessionStorage.getItem('portfolio_gh_token') || localStorage.getItem('portfolio_gh_token_saved') || '');
  const [remember, setRemember] = useState(!!localStorage.getItem('portfolio_gh_token_saved'));

  if (!edit) return null;

  const exportJson = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = 'content.json';
    a.click();
  };
  const importJson = async (f?: File) => {
    if (!f) return;
    try { replaceAll(JSON.parse(await f.text())); } catch { alert('Invalid content.json'); }
  };

  const push = async () => {
    setErr(''); setLogs([]);
    if (!token) { setOpen(true); setErr('Enter a GitHub token first.'); return; }
    localStorage.setItem(CFG_KEY, JSON.stringify({ repo, branch }));
    sessionStorage.setItem('portfolio_gh_token', token);
    if (remember) localStorage.setItem('portfolio_gh_token_saved', token); else localStorage.removeItem('portfolio_gh_token_saved');
    setBusy(true); setOpen(true);
    try {
      const next = await pushContent({ token, repo, branch, message }, data, m => setLogs(l => [...l, m]));
      replaceAll(next, true);
    } catch (e: any) { setErr(e.message || String(e)); }
    setBusy(false);
  };

  const input = 'w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--card-border)] text-sm outline-none focus:border-[var(--accent)]';

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[90] w-[min(96vw,640px)]">
      {open && (
        <div className="mb-3 rounded-2xl border border-[var(--card-border)] bg-[var(--card)] shadow-2xl p-5 space-y-3">
          <div className="flex items-center justify-between"><h3 className="font-semibold flex items-center gap-2"><GitBranch size={16} />Push to GitHub</h3>
            <button onClick={() => setOpen(false)} aria-label="Close"><X size={16} /></button></div>
          <div className="grid grid-cols-3 gap-2">
            <input className={`${input} col-span-2`} value={repo} onChange={e => setRepo(e.target.value)} placeholder="owner/repo" />
            <input className={input} value={branch} onChange={e => setBranch(e.target.value)} placeholder="branch" />
          </div>
          <input className={input} type="password" value={token} onChange={e => setToken(e.target.value)} placeholder="GitHub personal access token (repo / contents: write)" autoComplete="off" />
          <label className="flex items-center gap-2 text-xs text-[var(--muted)]"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />Remember token on this device (stored in this browser only)</label>
          <input className={input} value={message} onChange={e => setMessage(e.target.value)} placeholder="Commit message" />
          <p className="text-xs text-[var(--muted)]">Creates one commit on <b>{branch}</b> with your content and new images; the GitHub Actions workflow then redeploys the site. The token is sent only to api.github.com.</p>
          {logs.map((l, i) => <div key={i} className="text-xs text-emerald-500 flex gap-1.5"><Check size={13} />{l}</div>)}
          {err && <div className="text-xs text-red-500 break-words">{err}</div>}
        </div>
      )}
      <div className="rounded-2xl border border-[var(--accent)]/50 bg-[var(--card)]/95 backdrop-blur-xl shadow-2xl px-3 py-2.5 flex items-center gap-1.5 flex-wrap">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] px-2"><Pencil size={14} />Edit mode{dirty && <span className="w-2 h-2 rounded-full bg-amber-400" title="Unpublished changes" />}</span>
        <button className="bar-btn" onClick={exportJson}><Download size={14} />Export</button>
        <button className="bar-btn" onClick={() => file.current?.click()}><Upload size={14} />Import</button>
        <input ref={file} type="file" accept="application/json" hidden onChange={e => { importJson(e.target.files?.[0]); e.target.value = ''; }} />
        <button className="bar-btn" onClick={() => { if (confirm('Discard all unpublished changes?')) resetDraft(); }}><RotateCcw size={14} />Reset</button>
        <button className="bar-btn" onClick={() => setOpen(o => !o)}><Settings size={14} />GitHub</button>
        <button onClick={push} disabled={busy} className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold disabled:opacity-50">
          {busy ? <Loader2 size={14} className="animate-spin" /> : <GitBranch size={14} />}Push to main
        </button>
        <button className="bar-btn" onClick={() => setEdit(false)} aria-label="Exit edit mode"><X size={14} /></button>
      </div>
    </div>
  );
}
