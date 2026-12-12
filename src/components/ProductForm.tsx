'use client';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Plus, Trash2, Upload } from 'lucide-react';
import { saveProduct } from '@/app/admin/actions';
import { slugify } from '@/lib/utils';

export type ProductFormValue = {
  id?: string; name: string; slug: string; description: string; specifications: { label: string; value: string }[];
  price: string; discount_price: string; category_id: string; stock_quantity: string; low_stock_threshold: string;
  is_active: boolean; is_featured: boolean; is_new_arrival: boolean; images: { url: string; alt: string | null }[];
};

export function ProductForm({ initial, categories }: { initial: ProductFormValue; categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false); const [uploading, setUploading] = useState(false);
  const up = <K extends keyof ProductFormValue>(k: K, val: ProductFormValue[K]) => setV((s) => ({ ...s, [k]: val }));

  async function upload(files: FileList | null) {
    if (!files?.length) return; setUploading(true); setErr(null);
    for (const f of Array.from(files)) {
      const fd = new FormData(); fd.append('file', f);
      const r = await fetch('/api/admin/upload', { method: 'POST', body: fd }); const j = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(j.error ?? 'Upload failed'); break; }
      setV((s) => ({ ...s, images: [...s.images, { url: j.url, alt: null }] }));
    }
    setUploading(false);
  }
  const move = (i: number, d: number) => setV((s) => { const a = [...s.images]; const j = i + d; if (j < 0 || j >= a.length) return s; [a[i], a[j]] = [a[j], a[i]]; return { ...s, images: a }; });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(null); setBusy(true);
    const res = await saveProduct({
      id: v.id, name: v.name, slug: v.slug, description: v.description,
      specifications: v.specifications.filter((s) => s.label.trim() && s.value.trim()),
      price: Number(v.price), discount_price: v.discount_price === '' ? null : Number(v.discount_price),
      category_id: v.category_id || null, stock_quantity: Number(v.stock_quantity), low_stock_threshold: Number(v.low_stock_threshold),
      is_active: v.is_active, is_featured: v.is_featured, is_new_arrival: v.is_new_arrival, images: v.images,
    });
    setBusy(false);
    if (!res.ok) return setErr(res.error ?? 'Could not save');
    router.push('/admin/products?ok=Product+saved'); router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label" htmlFor="n">Product name</label>
          <input id="n" className="input" value={v.name} onChange={(e) => { up('name', e.target.value); if (!slugTouched) up('slug', slugify(e.target.value)); }} required /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="s">URL slug</label><input id="s" className="input" value={v.slug} onChange={(e) => { setSlugTouched(true); up('slug', e.target.value); }} required />
          <p className="mt-1 text-xs">The product page address: /product/{v.slug || 'your-slug'}</p></div>
        <div><label className="label" htmlFor="p">Price (₹)</label><input id="p" type="number" min="0" step="0.01" className="input" value={v.price} onChange={(e) => up('price', e.target.value)} required /></div>
        <div><label className="label" htmlFor="dp">Discount price (₹, optional)</label><input id="dp" type="number" min="0" step="0.01" className="input" value={v.discount_price} onChange={(e) => up('discount_price', e.target.value)} /></div>
        <div><label className="label" htmlFor="c">Category</label><select id="c" className="input" value={v.category_id} onChange={(e) => up('category_id', e.target.value)}><option value="">No category</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label" htmlFor="st">Stock quantity</label><input id="st" type="number" min="0" step="1" className="input" value={v.stock_quantity} onChange={(e) => up('stock_quantity', e.target.value)} required /></div>
          <div><label className="label" htmlFor="lt">Low-stock alert at</label><input id="lt" type="number" min="0" step="1" className="input" value={v.low_stock_threshold} onChange={(e) => up('low_stock_threshold', e.target.value)} /></div>
        </div>
        <div className="sm:col-span-2"><label className="label" htmlFor="d">Description</label><textarea id="d" rows={5} className="input" value={v.description} onChange={(e) => up('description', e.target.value)} /></div>
        <fieldset className="flex flex-wrap gap-5 sm:col-span-2"><legend className="label">Visibility</legend>
          {([['is_active', 'Enabled (visible in store)'], ['is_featured', 'Featured'], ['is_new_arrival', 'New arrival']] as const).map(([k, l]) => (
            <label key={k} className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={v[k]} onChange={(e) => up(k, e.target.checked)} />{l}</label>))}</fieldset>
      </section>

      <section className="card p-5" aria-labelledby="sp">
        <h2 id="sp" className="text-xl">Specifications</h2><p className="text-sm">Only add details you have verified.</p>
        <div className="mt-3 space-y-2">
          {v.specifications.map((s, i) => (
            <div key={i} className="flex gap-2">
              <input aria-label={`Specification ${i + 1} name`} placeholder="e.g. Battery" className="input" value={s.label} onChange={(e) => up('specifications', v.specifications.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
              <input aria-label={`Specification ${i + 1} value`} placeholder="Value" className="input" value={s.value} onChange={(e) => up('specifications', v.specifications.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
              <button type="button" className="btn-outline btn-sm" aria-label={`Remove specification ${i + 1}`} onClick={() => up('specifications', v.specifications.filter((_, j) => j !== i))}><Trash2 size={16} aria-hidden /></button>
            </div>))}
        </div>
        <button type="button" className="btn-outline btn-sm mt-3" onClick={() => up('specifications', [...v.specifications, { label: '', value: '' }])}><Plus size={16} aria-hidden />Add specification</button>
      </section>

      <section className="card p-5" aria-labelledby="im">
        <h2 id="im" className="text-xl">Images</h2><p className="text-sm">The first image is the main one. JPG, PNG or WebP, up to 5 MB each.</p>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {v.images.map((im, i) => (
            <li key={im.url} className="rounded-xl border border-line p-2">
              <div className="relative aspect-square overflow-hidden rounded-lg bg-sky/10"><Image src={im.url} alt={im.alt || `Product image ${i + 1}`} fill sizes="160px" className="object-cover" /></div>
              <input aria-label={`Alt text for image ${i + 1}`} placeholder="Alt text" className="input mt-2 py-1 text-sm" value={im.alt ?? ''} onChange={(e) => up('images', v.images.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))} />
              <div className="mt-2 flex justify-between">
                <button type="button" aria-label="Move earlier" disabled={i === 0} className="btn-outline btn-sm" onClick={() => move(i, -1)}><ArrowLeft size={14} aria-hidden /></button>
                <button type="button" aria-label="Remove image" className="btn-danger btn-sm" onClick={() => up('images', v.images.filter((_, j) => j !== i))}><Trash2 size={14} aria-hidden /></button>
                <button type="button" aria-label="Move later" disabled={i === v.images.length - 1} className="btn-outline btn-sm" onClick={() => move(i, 1)}><ArrowRight size={14} aria-hidden /></button>
              </div>
            </li>))}
        </ul>
        <label className="btn-sky mt-4 cursor-pointer"><Upload size={18} aria-hidden />{uploading ? 'Uploading…' : 'Upload images'}<input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" disabled={uploading} onChange={(e) => { void upload(e.target.files); e.target.value = ''; }} /></label>
      </section>

      {err && <p role="alert" className="alert-error">{err}</p>}
      <div className="flex gap-3"><button className="btn-coral" disabled={busy || uploading}>{busy ? 'Saving…' : 'Save product'}</button><button type="button" className="btn-outline" onClick={() => router.push('/admin/products')}>Cancel</button></div>
    </form>
  );
}
