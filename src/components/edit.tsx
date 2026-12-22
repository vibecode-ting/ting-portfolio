import { ReactNode, useRef, createElement } from 'react';
import { Plus, Trash2, ImagePlus } from 'lucide-react';
import { useContent, fileToDataUrl } from '../content';

/** Inline text field: plain text normally, contentEditable in edit mode. Saves on blur. */
export function Ed({ path, as = 'span', className = '', fallback = '', placeholder = 'Click to edit', multiline = false }:
  { path: string; as?: string; className?: string; fallback?: string; placeholder?: string; multiline?: boolean }) {
  const { get, set, edit } = useContent();
  const value = get(path, fallback) ?? '';
  if (!edit) return value === '' ? null : createElement(as, { className }, value);
  return createElement(as, {
    className: `${className} edit-field`,
    contentEditable: 'plaintext-only',
    suppressContentEditableWarning: true,
    'data-ph': placeholder,
    onBlur: (e: any) => { const t = e.currentTarget.innerText.replace(/\n+$/, ''); if (t !== value) set(path, t); },
    onKeyDown: (e: any) => { if (e.key === 'Enter' && !multiline) { e.preventDefault(); e.currentTarget.blur(); } },
  }, value);
}

export function DelBtn({ path, index, label = 'Delete' }: { path: string; index: number; label?: string }) {
  const { remove, edit } = useContent();
  if (!edit) return null;
  return (
    <button type="button" title={label} aria-label={label}
      onClick={e => { e.preventDefault(); e.stopPropagation(); if (confirm('Delete this item?')) remove(path, index); }}
      className="edit-del"><Trash2 size={13} /></button>
  );
}

export function AddBtn({ path, template, label }: { path: string; template: any; label: string }) {
  const { add, edit } = useContent();
  if (!edit) return null;
  return (
    <button type="button" onClick={() => add(path, template)} className="edit-add"><Plus size={14} /> {label}</button>
  );
}

/** Image slot. In edit mode, click to upload (auto-resized); optional remove. */
export function ImgField({ path, alt = '', className = '', fallback, onZoom, rounded = 'rounded-xl', contain = false }:
  { path: string; alt?: string; className?: string; fallback?: ReactNode; onZoom?: (src: string) => void; rounded?: string; contain?: boolean }) {
  const { get, set, edit } = useContent();
  const src: string = get(path, '');
  const input = useRef<HTMLInputElement>(null);
  const pick = async (f?: File) => { if (f) set(path, await fileToDataUrl(f)); };
  if (!src && !edit) return <>{fallback ?? null}</>;
  return (
    <div className={`relative ${className}`}>
      {src
        ? <img src={src} alt={alt} loading="lazy" onClick={() => !edit && onZoom?.(src)}
            className={`w-full h-full ${contain ? 'object-contain' : 'object-cover'} ${rounded} ${onZoom && !edit ? 'cursor-zoom-in' : ''}`} />
        : <div className={`w-full h-full min-h-14 ${rounded} border border-dashed border-[var(--accent)] grid place-items-center text-[var(--accent)]`}><ImagePlus size={20} /></div>}
      {edit && (
        <>
          <button type="button" onClick={() => input.current?.click()} className="absolute inset-0 grid place-items-center bg-black/50 text-white text-xs font-semibold opacity-0 hover:opacity-100 transition rounded-[inherit]">
            <span className="inline-flex items-center gap-1"><ImagePlus size={14} />{src ? 'Change' : 'Upload'}</span>
          </button>
          {src && <button type="button" onClick={() => set(path, '')} className="edit-del !-top-2 !-right-2" title="Remove image"><Trash2 size={12} /></button>}
          <input ref={input} type="file" accept="image/*" hidden onChange={e => { pick(e.target.files?.[0]); e.target.value = ''; }} />
        </>
      )}
    </div>
  );
}

/** Append-one-or-many image uploader for string[] galleries. */
export function AddPhotos({ path, label = 'Add photos' }: { path: string; label?: string }) {
  const { edit, get, set } = useContent();
  const input = useRef<HTMLInputElement>(null);
  if (!edit) return null;
  const pick = async (files: FileList | null) => {
    if (!files) return;
    const urls = await Promise.all([...files].map(f => fileToDataUrl(f)));
    set(path, [...get(path, []), ...urls]);
  };
  return (
    <>
      <button type="button" onClick={() => input.current?.click()} className="edit-add"><ImagePlus size={14} /> {label}</button>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={e => { pick(e.target.files); e.target.value = ''; }} />
    </>
  );
}
