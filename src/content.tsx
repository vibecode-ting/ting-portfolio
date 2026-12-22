import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import bundled from './data/content.json';

export type LanguageKey = 'en' | 'mm' | 'zh';
const DRAFT_KEY = 'portfolio_draft_v1';

/** Small stable hash, used to detect whether a saved draft belongs to the currently deployed content. */
export const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
};
const BASE_HASH = hash(JSON.stringify(bundled));

interface Ctx {
  data: any;
  lang: any;
  language: LanguageKey;
  setLanguage: (l: LanguageKey) => void;
  edit: boolean;
  setEdit: (v: boolean) => void;
  dirty: boolean;
  get: (path: string, fallback?: any) => any;
  set: (path: string, value: any) => void;
  add: (path: string, template: any) => void;
  remove: (path: string, index: number) => void;
  replaceAll: (data: any, markClean?: boolean) => void;
  resetDraft: () => void;
}

const C = createContext<Ctx>(null as any);
export const useContent = () => useContext(C);

function loadInitial(): { data: any; dirty: boolean } {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d.base === BASE_HASH) return { data: d.data, dirty: true };
      localStorage.removeItem(DRAFT_KEY); // draft was made against older deployed content
    }
  } catch { /* ignore */ }
  return { data: structuredClone(bundled), dirty: false };
}

const walk = (root: any, parts: string[]) => parts.reduce((o, k) => (o == null ? o : o[k]), root);

export function ContentProvider({ children }: { children: ReactNode }) {
  const init = useMemo(loadInitial, []);
  const [data, setData] = useState<any>(init.data);
  const [dirty, setDirty] = useState(init.dirty);
  const [language, setLanguage] = useState<LanguageKey>('en');
  const [edit, setEdit] = useState(() => location.hash === '#edit');

  // Hidden shortcuts. NOTE: Ctrl+Shift+T is "reopen closed tab" in Chrome/Edge/Firefox and is often
  // reserved by the browser, so Ctrl+Alt+E and the #edit URL hash are provided as reliable fallbacks.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ((e.ctrlKey && e.shiftKey && k === 't') || (e.ctrlKey && e.altKey && k === 'e')) {
        e.preventDefault();
        setEdit(v => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ base: BASE_HASH, data })); }
    catch { console.warn('Draft too large for localStorage — push or export soon.'); }
  }, [data, dirty]);

  const mutate = useCallback((fn: (lang: any) => void) => {
    setData((prev: any) => {
      const next = structuredClone(prev);
      fn(next[language]);
      return next;
    });
    setDirty(true);
  }, [language]);

  const lang = data[language];
  const get = useCallback((path: string, fallback?: any) => {
    const v = walk(lang, path.split('.'));
    return v === undefined ? fallback : v;
  }, [lang]);

  const set = useCallback((path: string, value: any) => mutate(l => {
    const parts = path.split('.');
    const last = parts.pop()!;
    let o = l;
    for (const p of parts) { if (o[p] == null) o[p] = {}; o = o[p]; }
    o[last] = value;
  }), [mutate]);

  const add = useCallback((path: string, template: any) => mutate(l => {
    const arr = walk(l, path.split('.'));
    if (Array.isArray(arr)) arr.push(structuredClone(template));
  }), [mutate]);

  const remove = useCallback((path: string, index: number) => mutate(l => {
    const arr = walk(l, path.split('.'));
    if (Array.isArray(arr)) arr.splice(index, 1);
  }), [mutate]);

  const replaceAll = useCallback((d: any, markClean = false) => {
    setData(d);
    setDirty(!markClean);
    if (markClean) localStorage.removeItem(DRAFT_KEY);
  }, []);

  const resetDraft = useCallback(() => {
    localStorage.removeItem(DRAFT_KEY);
    setData(structuredClone(bundled));
    setDirty(false);
  }, []);

  return (
    <C.Provider value={{ data, lang, language, setLanguage, edit, setEdit, dirty, get, set, add, remove, replaceAll, resetDraft }}>
      {children}
    </C.Provider>
  );
}

/** Downscale an image file to a compact JPEG/PNG data URL so drafts and commits stay small. */
export function fileToDataUrl(file: File, maxSize = 1400): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
        const png = file.type === 'image/png' || file.type === 'image/svg+xml';
        resolve(canvas.toDataURL(png ? 'image/png' : 'image/jpeg', 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
