import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowLeft,
  Check,
  Copy,
  Database,
  Edit3,
  Eye,
  ImagePlus,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Store,
  Trash2,
} from 'lucide-react';
import {
  getHiddenSeedIds,
  hideSeedProduct,
  SEED_PRODUCTS,
} from '../data/seedProducts';
import { useStore } from '../context/StoreContext';
import { PRODUCT_IMAGES_BUCKET, supabase } from '../lib/supabase';
import type { Product, ProductCategory } from '../types';
import { formatUGX } from '../utils/format';

interface ProductFormState {
  title: string;
  price: string;
  category: ProductCategory;
  sizes: string;
  description: string;
  image_url: string;
}

const EMPTY_FORM: ProductFormState = {
  title: '',
  price: '',
  category: 'Shirts & Tops',
  sizes: 'S, M, L, XL',
  description: '',
  image_url: '',
};

export const AdminPage: React.FC = () => {
  const { refreshProducts } = useStore();

  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Admin inventory state
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [loadingDb, setLoadingDb] = useState(false);
  const [dbError, setDbError] = useState('');

  // Product Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [importingSeed, setImportingSeed] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [hiddenSeedIds, setHiddenSeedIds] = useState<Set<string>>(() =>
    getHiddenSeedIds()
  );

  useEffect(() => {
    if (!imageFile) {
      setFilePreviewUrl('');
      return;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setFilePreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const previewImageUrl = filePreviewUrl || form.image_url.trim();
  const previewSizes = form.sizes
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const previewPrice = Number(form.price);

  const dbTitles = new Set(dbProducts.map((p) => p.title.trim().toLowerCase()));
  const remainingSeeds = SEED_PRODUCTS.filter(
    (s) =>
      !hiddenSeedIds.has(s.id) && !dbTitles.has(s.title.trim().toLowerCase())
  );

  const notifyStorefrontSync = async () => {
    await refreshProducts();
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('marko_products_sync');
      bc.postMessage({ type: 'refresh' });
      bc.close();
    }
  };

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session);
        setAuthLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const loadDbProducts = async () => {
    setLoadingDb(true);
    setDbError('');
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        setDbError(error.message);
      } else {
        const list: Product[] = (data || []).map((row) => ({
          id: String(row.id),
          title: String(row.title),
          price: Number(row.price) || 0,
          category:
            row.category === 'Denim & Trousers' || row.category === 'Boys'
              ? 'Denim & Trousers'
              : 'Shirts & Tops',
          sizes: Array.isArray(row.sizes)
            ? row.sizes.map(String)
            : String(row.sizes || '')
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
          description: String(row.description || ''),
          image_url: String(row.image_url || ''),
          created_at: row.created_at ? String(row.created_at) : undefined,
        }));
        setDbProducts(list);
      }
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Failed to load products');
    } finally {
      setLoadingDb(false);
    }
  };

  useEffect(() => {
    if (session) {
      loadDbProducts();
    }
  }, [session]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setSigningIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setLoginError(error.message);
      }
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setDbProducts([]);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleCategoryChange = (cat: ProductCategory) => {
    setForm((prev) => ({
      ...prev,
      category: cat,
      sizes:
        editingId || prev.sizes !== EMPTY_FORM.sizes
          ? prev.sizes
          : cat === 'Denim & Trousers'
            ? '30, 32, 34, 36'
            : 'S, M, L, XL',
    }));
  };

  const uploadProductImage = async (file: File): Promise<string> => {
    const ext = file.name.split('.').pop() || 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const filePath = `products/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .upload(filePath, file, { upsert: false });

    if (uploadError) {
      throw new Error(`Image upload failed: ${uploadError.message}`);
    }

    const { data } = supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setDbError('');
    setStatusMessage('');

    const parsedPrice = Number(form.price);
    if (!form.title.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setDbError('Please enter a valid product title and UGX price.');
      return;
    }

    const sizesArray = form.sizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (sizesArray.length === 0) {
      setDbError('Please provide at least one size (e.g., S, M, L).');
      return;
    }

    setSaving(true);
    try {
      let finalImageUrl = form.image_url.trim();
      if (imageFile) {
        finalImageUrl = await uploadProductImage(imageFile);
      }

      if (!finalImageUrl) {
        setDbError('Please upload a product photo or paste an image URL.');
        setSaving(false);
        return;
      }

      const payload = {
        title: form.title.trim(),
        price: Math.round(parsedPrice),
        category: form.category,
        sizes: sizesArray,
        description: form.description.trim(),
        image_url: finalImageUrl,
      };

      if (editingId) {
        const { error } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editingId);

        if (error) throw error;
        setStatusMessage('Product updated and synced to storefront.');
      } else {
        const { error } = await supabase.from('products').insert([payload]);
        if (error) throw error;
        setStatusMessage('Product published to storefront.');
      }

      setEditingId(null);
      setForm(EMPTY_FORM);
      setImageFile(null);
      await loadDbProducts();
      await notifyStorefrontSync();
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      title: product.title,
      price: String(product.price),
      category: product.category,
      sizes: product.sizes.join(', '),
      description: product.description,
      image_url: product.image_url,
    });
    setImageFile(null);
    setStatusMessage('');
    setDbError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}" from Marko Fashion?`)) return;
    setDbError('');
    setStatusMessage('');
    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      setStatusMessage(`Deleted "${title}".`);
      await loadDbProducts();
      await notifyStorefrontSync();
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Failed to delete product');
    }
  };

  const handleImportShowcase = async () => {
    if (remainingSeeds.length === 0) return;
    setDbError('');
    setStatusMessage('');
    setImportingSeed(true);
    try {
      const payload = remainingSeeds.map((p) => ({
        title: p.title,
        price: p.price,
        category: p.category,
        sizes: p.sizes,
        description: p.description,
        image_url: p.image_url,
      }));
      const { error } = await supabase.from('products').insert(payload);
      if (error) throw error;
      setStatusMessage(
        `Synced ${payload.length} starter products into Supabase.`
      );
      await loadDbProducts();
      await notifyStorefrontSync();
    } catch (err) {
      setDbError(
        err instanceof Error ? err.message : 'Failed to import starter products'
      );
    } finally {
      setImportingSeed(false);
    }
  };

  const handleDeleteStarter = async (id: string, title: string) => {
    if (!window.confirm(`Remove "${title}" from the storefront?`)) return;
    hideSeedProduct(id);
    setHiddenSeedIds(getHiddenSeedIds());
    setStatusMessage(`Removed "${title}" from storefront.`);
    await notifyStorefrontSync();
  };

  const useStarterTemplate = (product: Product) => {
    setEditingId(null);
    setForm({
      title: product.title,
      price: String(product.price),
      category: product.category,
      sizes: product.sizes.join(', '),
      description: product.description,
      image_url: product.image_url,
    });
    setImageFile(null);
    setStatusMessage('');
    setDbError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const SUPABASE_SQL_FIX = `GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.products TO anon;
GRANT ALL PRIVILEGES ON TABLE public.products TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can view products" ON public.products;
CREATE POLICY "Public can view products" ON public.products FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Authenticated users can insert products" ON public.products;
CREATE POLICY "Authenticated users can insert products" ON public.products FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Authenticated users can update products" ON public.products;
CREATE POLICY "Authenticated users can update products" ON public.products FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Authenticated users can delete products" ON public.products;
CREATE POLICY "Authenticated users can delete products" ON public.products FOR DELETE TO authenticated USING (true);
INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true) ON CONFLICT (id) DO UPDATE SET public = true;
DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
CREATE POLICY "Public can view product images" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'product-images');
DROP POLICY IF EXISTS "Authenticated users can upload product images" ON storage.objects;
CREATE POLICY "Authenticated users can upload product images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'product-images');`;

  const hasFormInput = Boolean(
    editingId ||
      form.title.trim() ||
      form.price.trim() ||
      form.description.trim() ||
      form.image_url.trim() ||
      imageFile
  );

  const copySqlFix = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SQL_FIX);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#B45309]" />
      </div>
    );
  }

  // Strictly block all dashboard content until signed in via Supabase Auth
  if (!session) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md bg-[#F2EFE9] border border-[#E5E0D8] rounded-3xl p-8 shadow-[0_20px_50px_rgba(24,24,27,0.08)]">
          <div className="mb-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] hover:text-[#B45309] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Store</span>
            </Link>
          </div>
          <div className="flex flex-col items-center text-center mb-8">
            <img
              src="/images/logo.jpg"
              alt="Marko Fashion Logo"
              className="h-16 w-auto rounded-xl object-contain border border-[#B45309]/30 mb-4 shadow-xs"
            />
            <h1 className="font-editorial text-3xl font-semibold text-[#18181B]">
              Marko Fashion Admin
            </h1>
            <p className="text-sm text-[#57534E] mt-1">
              Sign in with your Supabase administrator credentials
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[#18181B] mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@markofashion.com"
                className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] text-sm text-[#18181B] focus:outline-none focus:border-[#B45309]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#18181B] mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] text-sm text-[#18181B] focus:outline-none focus:border-[#B45309]"
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full py-3.5 rounded-full bg-[#B45309] hover:bg-[#C26D2D] disabled:opacity-60 text-[#FAF8F5] text-sm font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {signingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Sign In to Dashboard</span>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#18181B]">
      {/* Admin Top Bar */}
      <header className="bg-[#FAF8F5] border-b border-[#E5E0D8] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-5 md:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <img
              src="/images/logo.jpg"
              alt="Marko Fashion Logo"
              className="h-8 sm:h-9 w-8 sm:w-9 shrink-0 rounded-lg object-contain border border-[#B45309]/25"
            />
            <span className="font-editorial text-lg sm:text-2xl font-semibold tracking-wide whitespace-nowrap truncate">
              Marko Fashion
            </span>
            <span className="shrink-0 px-2 sm:px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider bg-[#B45309]/12 text-[#B45309]">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden md:inline text-xs text-[#57534E]">
              {session.user.email}
            </span>
            <Link
              to="/"
              title="Back to Store"
              aria-label="Back to Store"
              className="inline-flex items-center justify-center gap-1.5 p-2 sm:px-3.5 sm:py-2 rounded-full bg-[#F2EFE9] border border-[#E5E0D8] hover:border-[#B45309] text-[#18181B] text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors"
            >
              <Store className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#B45309]" />
              <span className="hidden sm:inline">Back to Store</span>
            </Link>
            <button
              type="button"
              onClick={loadDbProducts}
              title="Refresh products"
              aria-label="Refresh products"
              className="p-2 rounded-full bg-[#F2EFE9] border border-[#E5E0D8] hover:border-[#B45309] text-[#18181B] cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loadingDb ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Log Out"
              aria-label="Log Out"
              className="inline-flex items-center justify-center gap-1.5 p-2 sm:px-4 sm:py-2 rounded-full bg-[#18181B] hover:bg-[#57534E] text-[#FAF8F5] text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 md:px-8 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Add / Edit Product Form */}
        <section className="lg:col-span-5 bg-[#F2EFE9] border border-[#E5E0D8] rounded-3xl p-6 sm:p-7">
          <div className="flex items-center justify-between gap-2 mb-6">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#18181B]">
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h2>
            {hasFormInput && (
              <button
                type="button"
                onClick={cancelEdit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E5E0D8] hover:border-[#B45309] text-xs font-semibold text-[#18181B] cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-[#B45309]" />
                <span>Add New Item</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSubmitProduct} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Product Title
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Textured Waffle Knit Polo"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] text-sm focus:outline-none focus:border-[#B45309]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Price (UGX)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  step={1}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="85000"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] text-sm focus:outline-none focus:border-[#B45309]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    handleCategoryChange(e.target.value as ProductCategory)
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] text-sm focus:outline-none focus:border-[#B45309]"
                >
                  <option value="Shirts & Tops">Shirts &amp; Tops</option>
                  <option value="Denim & Trousers">Denim &amp; Trousers</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Available Sizes (comma-separated)
              </label>
              <input
                type="text"
                required
                value={form.sizes}
                onChange={(e) => setForm({ ...form, sizes: e.target.value })}
                placeholder="S, M, L, XL"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] text-sm focus:outline-none focus:border-[#B45309]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Full Description
              </label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Fabric details, fit, and styling notes..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] text-sm focus:outline-none focus:border-[#B45309]"
              />
            </div>

            {/* Photo Upload to product-images OR URL */}
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold uppercase tracking-wider">
                Product Photo (Upload to Supabase Storage or URL)
              </label>
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#FAF8F5] border border-dashed border-[#B45309]/60 text-xs font-semibold text-[#B45309] hover:bg-[#B45309]/5 cursor-pointer transition-colors">
                <ImagePlus className="w-4 h-4" />
                <span>
                  {imageFile ? imageFile.name : 'Choose Photo File (product-images)'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setImageFile(file);
                  }}
                />
              </label>

              <input
                type="url"
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                placeholder="Or paste direct image URL (https://...)"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] text-sm focus:outline-none focus:border-[#B45309]"
              />
            </div>

            {dbError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-2">
                <p className="font-semibold">{dbError}</p>
                {dbError.toLowerCase().includes('permission') && (
                  <div className="pt-1 border-t border-red-200/80 space-y-2 text-[#18181B]">
                    <p className="text-[11px] text-red-800">
                      Your Supabase <code className="font-mono">products</code> table needs API permissions &amp; RLS policies. Run <code className="font-mono">supabase_setup.sql</code> in your Supabase SQL Editor:
                    </p>
                    <button
                      type="button"
                      onClick={copySqlFix}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 hover:border-red-400 text-[11px] font-semibold text-red-800 cursor-pointer"
                    >
                      {copiedSql ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-green-700" />
                          <span>SQL Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy SQL Fix</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {statusMessage && (
              <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-xs text-green-800">
                {statusMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 rounded-full bg-[#B45309] hover:bg-[#C26D2D] disabled:opacity-60 text-[#FAF8F5] text-sm font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>{editingId ? 'Update Product' : 'Publish Product'}</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Right: Live Preview + Existing Supabase Products */}
        <section className="lg:col-span-7 space-y-8">
          {/* Live Storefront Card Preview */}
          <div className="bg-[#F2EFE9] border border-[#E5E0D8] rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#B45309]" />
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#18181B]">
                  Live Storefront Preview
                </h2>
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E]">
                Updates as you type
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
              {/* Preview Card */}
              <div className="sm:col-span-6 max-w-[280px] w-full mx-auto sm:mx-0 bg-[#FAF8F5] rounded-2xl border border-[#E5E0D8] overflow-hidden shadow-xs">
                <div className="relative w-full aspect-[3/4] bg-[#E5E0D8] overflow-hidden flex items-center justify-center">
                  {previewImageUrl ? (
                    <img
                      src={previewImageUrl}
                      alt={form.title || 'Product preview'}
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="text-center px-4 text-[#57534E]">
                      <ImagePlus className="w-8 h-8 mx-auto mb-2 opacity-60" />
                      <p className="text-xs font-medium">
                        Select a photo or paste an image URL to preview
                      </p>
                    </div>
                  )}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-widest bg-[#FAF8F5]/90 text-[#18181B] border border-[#E5E0D8]">
                    {form.category}
                  </span>
                </div>

                <div className="p-4 space-y-2.5">
                  <h3 className="font-editorial text-xl font-semibold text-[#18181B] leading-snug line-clamp-2">
                    {form.title.trim() || 'Your Product Title'}
                  </h3>

                  <div className="flex flex-wrap gap-1.5">
                    {(previewSizes.length > 0 ? previewSizes : ['S', 'M', 'L'])
                      .slice(0, 4)
                      .map((size) => (
                        <span
                          key={size}
                          className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-[#F2EFE9] text-[#57534E] border border-[#E5E0D8]"
                        >
                          {size}
                        </span>
                      ))}
                  </div>

                  <div className="pt-2 border-t border-[#E5E0D8] flex items-center justify-between">
                    <span className="text-base font-bold text-[#18181B]">
                      {formatUGX(Number.isFinite(previewPrice) && previewPrice > 0 ? previewPrice : 0)}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                      View →
                    </span>
                  </div>
                </div>
              </div>

              {/* Description & File Summary */}
              <div className="sm:col-span-6 space-y-3 text-sm text-[#57534E]">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#18181B] mb-1">
                    Description Preview
                  </p>
                  <p className="text-xs sm:text-sm leading-relaxed bg-[#FAF8F5] border border-[#E5E0D8] rounded-xl p-3.5 min-h-[84px]">
                    {form.description.trim() ||
                      'Your fabric details, fit notes, and styling description will appear here.'}
                  </p>
                </div>
                <div className="text-xs bg-[#FAF8F5] border border-[#E5E0D8] rounded-xl p-3 space-y-1">
                  <p>
                    <strong className="text-[#18181B]">Photo source:</strong>{' '}
                    {imageFile
                      ? `Local file (${imageFile.name})`
                      : form.image_url.trim()
                        ? 'External / Local URL'
                        : 'Not selected yet'}
                  </p>
                  <p>
                    <strong className="text-[#18181B]">Sizes:</strong>{' '}
                    {previewSizes.length > 0 ? previewSizes.join(', ') : 'None'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#18181B]">
              Storefront Inventory ({dbProducts.length + remainingSeeds.length})
            </h2>
            {remainingSeeds.length > 0 && (
              <button
                type="button"
                onClick={handleImportShowcase}
                disabled={importingSeed}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#18181B] hover:bg-[#57534E] disabled:opacity-60 text-[#FAF8F5] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                {importingSeed ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Database className="w-3.5 h-3.5" />
                )}
                <span>Sync Starter Items to Supabase</span>
              </button>
            )}
          </div>

          {loadingDb ? (
            <div className="p-12 rounded-3xl bg-[#F2EFE9] border border-[#E5E0D8] flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#B45309]" />
            </div>
          ) : (
            <div className="space-y-6">
              {dbProducts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {dbProducts.map((product) => (
                    <div
                      key={product.id}
                      className="bg-[#F2EFE9] border border-[#E5E0D8] rounded-2xl overflow-hidden flex flex-col"
                    >
                      <div className="relative aspect-[4/3] w-full bg-[#E5E0D8] overflow-hidden">
                        <img
                          src={product.image_url}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#15803D] text-[#FAF8F5]">
                          Live in DB
                        </span>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-widest text-[#B45309]">
                            {product.category}
                          </span>
                          <h3 className="font-editorial text-xl font-semibold text-[#18181B] line-clamp-1">
                            {product.title}
                          </h3>
                          <p className="text-sm font-bold text-[#18181B] mt-1">
                            {formatUGX(product.price)}
                          </p>
                          <p className="text-xs text-[#57534E] mt-1">
                            Sizes: {product.sizes.join(', ')}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-[#E5E0D8]">
                          <button
                            type="button"
                            onClick={() => startEdit(product)}
                            className="flex-1 py-2 px-3 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] hover:border-[#B45309] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(product.id, product.title)}
                            className="py-2 px-3 rounded-xl bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {remainingSeeds.length > 0 && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[#F2EFE9] border border-[#E5E0D8]">
                    <p className="text-sm font-semibold text-[#18181B]">
                      Starter Showcase Items (Also Live on Front Store)
                    </p>
                    <p className="text-xs text-[#57534E] mt-0.5">
                      These {remainingSeeds.length} items are currently displayed on your front store alongside your Supabase products. Click &ldquo;Sync Starter Items to Supabase&rdquo; above to save them to your database for editing or deleting.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {remainingSeeds.map((product) => (
                      <div
                        key={product.id}
                        className="bg-[#F2EFE9] border border-[#E5E0D8] rounded-2xl overflow-hidden flex flex-col"
                      >
                        <div className="relative aspect-[4/3] w-full bg-[#E5E0D8] overflow-hidden">
                          <img
                            src={product.image_url}
                            alt={product.title}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#FAF8F5]/90 text-[#57534E] border border-[#E5E0D8]">
                            Starter Showcase
                          </span>
                        </div>
                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div>
                            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#B45309]">
                              {product.category}
                            </span>
                            <h3 className="font-editorial text-xl font-semibold text-[#18181B] line-clamp-1">
                              {product.title}
                            </h3>
                            <p className="text-sm font-bold text-[#18181B] mt-1">
                              {formatUGX(product.price)}
                            </p>
                            <p className="text-xs text-[#57534E] mt-1">
                              Sizes: {product.sizes.join(', ')}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 pt-2 border-t border-[#E5E0D8]">
                            <button
                              type="button"
                              onClick={() => useStarterTemplate(product)}
                              className="flex-1 py-2 px-3 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] hover:border-[#B45309] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Customize</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteStarter(product.id, product.title)
                              }
                              className="py-2 px-3 rounded-xl bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
