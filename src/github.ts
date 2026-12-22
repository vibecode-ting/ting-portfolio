import { hash } from './content';

export interface PushConfig { token: string; repo: string; branch: string; message: string }

const API = 'https://api.github.com';

async function gh(cfg: PushConfig, path: string, init: RequestInit = {}) {
  const res = await fetch(`${API}/repos/${cfg.repo}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${body.message || res.statusText} (${path})`);
  return body;
}

/** Replace every embedded data: image with a file under public/uploads and return the rewritten content. */
function extractImages(data: any) {
  const files: { path: string; base64: string }[] = [];
  const seen = new Map<string, string>();
  const visit = (v: any): any => {
    if (typeof v === 'string' && v.startsWith('data:image/')) {
      if (!seen.has(v)) {
        const [meta, b64] = v.split(',');
        const ext = meta.includes('png') ? 'png' : meta.includes('webp') ? 'webp' : 'jpg';
        const name = `${hash(v)}.${ext}`;
        files.push({ path: `public/uploads/${name}`, base64: b64 });
        seen.set(v, `./uploads/${name}`);
      }
      return seen.get(v);
    }
    if (Array.isArray(v)) return v.map(visit);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, visit(x)]));
    return v;
  };
  return { data: visit(data), files };
}

/** One commit to <branch> containing content.json + new images (equivalent to `git push origin main`). */
export async function pushContent(cfg: PushConfig, content: any, log: (m: string) => void) {
  const { data, files } = extractImages(content);
  log(`Preparing ${files.length} image(s) + content.json`);

  const ref = await gh(cfg, `/git/ref/heads/${cfg.branch}`);
  const parentSha = ref.object.sha;
  const parent = await gh(cfg, `/git/commits/${parentSha}`);

  const entries: any[] = [];
  for (const f of files) {
    const blob = await gh(cfg, '/git/blobs', { method: 'POST', body: JSON.stringify({ content: f.base64, encoding: 'base64' }) });
    entries.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
    log(`Uploaded ${f.path}`);
  }
  const json = await gh(cfg, '/git/blobs', { method: 'POST', body: JSON.stringify({ content: JSON.stringify(data, null, 2) + '\n', encoding: 'utf-8' }) });
  entries.push({ path: 'src/data/content.json', mode: '100644', type: 'blob', sha: json.sha });

  const tree = await gh(cfg, '/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: parent.tree.sha, tree: entries }) });
  const commit = await gh(cfg, '/git/commits', { method: 'POST', body: JSON.stringify({ message: cfg.message, tree: tree.sha, parents: [parentSha] }) });
  await gh(cfg, `/git/refs/heads/${cfg.branch}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha }) });
  log(`Pushed commit ${commit.sha.slice(0, 7)} to ${cfg.branch} — site redeploys in ~1 minute.`);
  return data;
}
