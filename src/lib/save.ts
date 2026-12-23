import { touch } from '../scene/motion';
type Downloads = { save: (f: { filename: string; data: Blob }) => Promise<unknown> };
type Host = { use: (n: string) => Promise<Downloads | null> };
const host = () => (window as unknown as { claude?: Partial<Host> }).claude;
/** True when the page is running inside another page, where share links to this address would not work. */
export const framed = (() => { try { return self.top !== self; } catch { return true; } })();
export type SaveResult = 'saved' | 'shared' | 'cancelled' | 'failed';
/** Saves a picture: the host's own save dialog when embedded, the share sheet on phones, a normal download elsewhere. */
export async function saveCanvas(c: HTMLCanvasElement, filename: string): Promise<SaveResult> {
  try {
    const b = await new Promise<Blob | null>(r => c.toBlob(r, 'image/jpeg', 0.93)); if (!b) return 'failed';
    const h = host();
    if (typeof h?.use === 'function') {
      const d = await Promise.race([h.use('downloads').catch(() => null), new Promise<null>(r => setTimeout(() => r(null), 8000))]);
      if (d) { try { await d.save({ filename, data: b }); return 'saved'; } catch (e) { const x = e as { code?: string; name?: string; message?: string }; return /declin|cancel|denied|abort|dismiss/i.test(`${x?.code} ${x?.name} ${x?.message}`) ? 'cancelled' : 'failed'; } }
    }
    if (framed) return 'failed'; // a sandboxed frame ignores ordinary downloads without telling us
    const f = new File([b], filename, { type: b.type });
    if (touch && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return 'shared'; } catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled'; } }
    const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); return 'saved';
  } catch { return 'failed'; }
}
