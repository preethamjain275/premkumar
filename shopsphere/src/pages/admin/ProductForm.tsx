import { useState } from 'react';
import {
  X,
  Upload,
  Loader2,
  Image as ImageIcon,
  Save,
  Plus,
  Trash2,
  Video,
  Link as LinkIcon,
  Settings2,
  LayoutGrid,
  FileText,
  Package,
  ExternalLink,
  PlusCircle
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useQueryClient } from '@tanstack/react-query';

interface LinkItem { label: string; url: string; }
interface FeatureItem { key: string; value: string; }

export default function ProductForm({
  onClose,
  onSuccess,
  initialData
}: {
  onClose: () => void,
  onSuccess: () => void,
  initialData?: any
}) {
  const [loading, setLoading] = useState(false);
  type TabType = 'basic' | 'media' | 'features' | 'links';
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabType>('basic');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [imageUploadTab, setImageUploadTab] = useState<'file' | 'url'>('file');
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialData?.image_url || initialData?.images?.[0] || null
  );
  const [newImageUrl, setNewImageUrl] = useState('');
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    price: initialData?.price || '',
    stock: initialData?.stock || '',
    category: initialData?.category || '',
    brand: initialData?.brand || '',
    images: (initialData?.images as string[]) || [],
    image_url: initialData?.image_url || initialData?.images?.[0] || '',
    video_url: initialData?.video_url || '',
    features: (initialData?.attributes?.features as FeatureItem[]) || [],
    links: (initialData?.attributes?.links as LinkItem[]) || [],
    featured: initialData?.featured || false
  });

  // ─── Image handling ──────────────────────────────────────────────────────
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      toast.error('Image must be under 5MB');
      setUploadError('File too large. Maximum allowed is 5MB.');
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setUploadError('Only JPG, PNG, WebP, and GIF files are allowed');
      return;
    }

    setUploadError('');
    setUploadProgress(10);

    // Immediate local preview via FileReader
    const reader = new FileReader();
    reader.onloadend = () => {
      if (reader.result) setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `product-${initialData?.id || 'new'}-${Date.now()}.${fileExt}`;

      setUploadProgress(30);

      let { error: uploadErr } = await supabase.storage
        .from('product-images')
        .upload(fileName, file, { upsert: true });

      // Auto-create bucket if missing
      if (uploadErr && (uploadErr.message.includes('Bucket not found') || (uploadErr as any).statusCode === '404')) {
        const { error: bucketErr } = await supabase.storage.createBucket('product-images', { public: true });
        if (bucketErr) throw new Error('Could not create "product-images" bucket. Please create it in Supabase Dashboard → Storage.');
        const { error: retryErr } = await supabase.storage.from('product-images').upload(fileName, file, { upsert: true });
        uploadErr = retryErr;
      }
      if (uploadErr) throw uploadErr;

      setUploadProgress(70);
      const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(fileName);

      setImagePreview(publicUrl);
      setFormData(prev => ({
        ...prev,
        image_url: publicUrl,
        images: prev.images.includes(publicUrl) ? prev.images : [publicUrl, ...prev.images]
      }));
      setUploadProgress(100);
      toast.success('Image uploaded successfully!');
    } catch (err: any) {
      console.error('Upload failed:', err);
      setUploadError(err.message || 'Upload failed. Please try again.');
      setUploadProgress(0);
    }
  };

  const removeMainImage = () => {
    if (!confirm('Remove this product image?')) return;
    setImagePreview(null);
    setFormData(prev => ({ ...prev, image_url: '', images: [] }));
    setUploadProgress(0);
  };

  const addImageByUrl = () => {
    if (!newImageUrl) return;
    setImagePreview(newImageUrl);
    setFormData(prev => ({
      ...prev,
      image_url: prev.image_url || newImageUrl,
      images: prev.images.includes(newImageUrl) ? prev.images : [newImageUrl, ...prev.images]
    }));
    setNewImageUrl('');
  };

  const removeImage = (index: number) =>
    setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));

  // ─── Feature/Link handling ───────────────────────────────────────────────
  const addFeature = () => setFormData(prev => ({ ...prev, features: [...prev.features, { key: '', value: '' }] }));
  const updateFeature = (i: number, f: 'key' | 'value', v: string) => {
    const updated = [...formData.features]; updated[i][f] = v;
    setFormData(prev => ({ ...prev, features: updated }));
  };
  const removeFeature = (i: number) => setFormData(prev => ({ ...prev, features: prev.features.filter((_, idx) => idx !== i) }));

  const addLink = () => setFormData(prev => ({ ...prev, links: [...prev.links, { label: '', url: '' }] }));
  const updateLink = (i: number, f: 'label' | 'url', v: string) => {
    const updated = [...formData.links]; updated[i][f] = v;
    setFormData(prev => ({ ...prev, links: updated }));
  };
  const removeLink = (i: number) => setFormData(prev => ({ ...prev, links: prev.links.filter((_, idx) => idx !== i) }));

  // ─── Form submission ─────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload: any = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price as string),
        stock: parseInt(formData.stock as string),
        category: formData.category,
        featured: formData.featured,
        attributes: {
          features: formData.features.map(f => ({ key: f.key, value: f.value })),
          links: formData.links.map(l => ({ label: l.label, url: l.url }))
        }
      };

      // Always include image fields so they can be updated or cleared
      payload.image_url = formData.image_url || null;
      payload.images = formData.images.length > 0 ? formData.images : null;
      if (formData.brand) payload.brand = formData.brand;
      if (formData.video_url) payload.video_url = formData.video_url;

      let error;
      if (initialData) {
        const { error: e } = await (supabase.from('products') as any).update(payload).eq('id', initialData.id);
        error = e;
      } else {
        const { error: e } = await (supabase.from('products') as any).insert([payload]);
        error = e;
      }

      if (error) throw error;

      await queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success(initialData ? 'Product updated!' : 'Product created!');
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error saving product:', err);
      toast.error(err.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  const tabs: { id: TabType; label: string; icon: any }[] = [
    { id: 'basic', label: 'Basic Info', icon: FileText },
    { id: 'media', label: 'Media', icon: LayoutGrid },
    { id: 'features', label: 'Specifications', icon: Settings2 },
    { id: 'links', label: 'External Links', icon: ExternalLink },
  ];

  const inputClass = "w-full bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-blue-500/50 outline-none dark:text-white transition-all shadow-sm text-sm";
  const labelClass = "text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-1.5";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      className="bg-slate-50 dark:bg-[#0B1120] rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden border border-white/10 relative z-50 m-auto flex flex-col max-h-[90vh]"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-6 bg-gradient-to-r from-blue-600/10 to-cyan-600/10 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-600/20 rounded-xl">
            <Package className="h-6 w-6 text-blue-500" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {initialData ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {initialData ? 'Update product details and media' : 'Create a new item for your inventory'}
            </p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-all hover:rotate-90 duration-300">
          <X className="h-5 w-5 text-slate-500" />
        </button>
      </div>

      {/* Tabs */}
      <div className="px-6 pt-2 bg-white/5 flex gap-1 border-b border-white/5 shrink-0">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all relative border-b-2",
              activeTab === tab.id
                ? "text-blue-500 border-blue-500 bg-blue-500/5"
                : "text-slate-500 border-transparent hover:text-slate-700 dark:hover:text-slate-300"
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-6">
        <AnimatePresence mode="wait">

          {/* ── BASIC TAB ── */}
          {activeTab === 'basic' && (
            <motion.div key="basic" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className={labelClass}><FileText className="h-3.5 w-3.5 text-blue-500" /> Product Name</label>
                  <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className={inputClass} placeholder="e.g. Premium Wireless Headphones" />
                </div>

                <div>
                  <label className={labelClass}><span className="text-blue-500 font-bold text-base">$</span> Price</label>
                  <input required type="number" min="0" step="0.01" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} className={inputClass} placeholder="0.00" />
                </div>

                <div>
                  <label className={labelClass}><Package className="h-3.5 w-3.5 text-blue-500" /> Stock Quantity</label>
                  <input required type="number" min="0" value={formData.stock} onChange={e => setFormData({ ...formData, stock: e.target.value })} className={inputClass} placeholder="100" />
                </div>

                <div>
                  <label className={labelClass}><LayoutGrid className="h-3.5 w-3.5 text-blue-500" /> Category</label>
                  <select required value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className={inputClass}>
                    <option value="">Select Category</option>
                    {['Electronics', 'Clothing', 'Accessories', 'Home', 'Appliances', 'Grocery', 'Toys', 'Beauty'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Brand</label>
                  <input value={formData.brand} onChange={e => setFormData({ ...formData, brand: e.target.value })} className={inputClass} placeholder="e.g. Sony, Nike" />
                </div>

                <div className="flex items-center gap-3 pt-4 md:col-span-2">
                  <input type="checkbox" id="featured" checked={formData.featured}
                    onChange={e => setFormData({ ...formData, featured: e.target.checked })}
                    className="h-5 w-5 rounded-md border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer" />
                  <label htmlFor="featured" className="text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                    ⭐ Mark as Featured Product
                  </label>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">Detailed Description</label>
                <textarea rows={4} value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className={inputClass + " resize-none"}
                  placeholder="Share the story of this product..." />
              </div>
            </motion.div>
          )}

          {/* ── MEDIA TAB ── */}
          {activeTab === 'media' && (
            <motion.div key="media" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-7">

              {/* Header */}
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2 uppercase tracking-wider">
                  <ImageIcon className="h-4 w-4 text-pink-500" /> Product Images
                </label>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-500/10 text-blue-500 rounded-full">{formData.images.length} Images</span>
              </div>

              {/* Tab switcher */}
              <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl w-fit">
                {(['file', 'url'] as const).map(tab => (
                  <button key={tab} type="button" onClick={() => setImageUploadTab(tab)}
                    className={cn(
                      "px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all",
                      imageUploadTab === tab ? "bg-white dark:bg-slate-700 text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                    )}
                  >
                    {tab === 'file' ? '📁 Upload File' : '🔗 From URL'}
                  </button>
                ))}
              </div>

              {/* File Upload */}
              {imageUploadTab === 'file' && (
                <div className="space-y-3">
                  <label className="cursor-pointer group flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-8 hover:border-blue-500 hover:bg-blue-500/5 transition-all">
                    <Upload className="h-10 w-10 text-slate-400 group-hover:text-blue-500 transition-colors mb-3" />
                    <span className="text-sm font-bold text-slate-500 group-hover:text-blue-500 transition-colors">Click to upload an image</span>
                    <span className="text-xs text-slate-400 mt-1">JPG, PNG, WebP, GIF · Max 5MB</span>
                    <input type="file" className="hidden" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleFileUpload} />
                  </label>

                  {uploadProgress > 0 && uploadProgress < 100 && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-slate-500 font-medium">
                        <span>Uploading to Supabase Storage...</span><span>{uploadProgress}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-300 rounded-full" style={{ width: `${uploadProgress}%` }} />
                      </div>
                    </div>
                  )}
                  {uploadProgress === 100 && <p className="text-xs font-bold text-emerald-500">✓ Image successfully uploaded to Supabase Storage</p>}
                  {uploadError && <p className="text-xs text-red-500 font-medium">⚠ {uploadError}</p>}
                </div>
              )}

              {/* URL Input */}
              {imageUploadTab === 'url' && (
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={e => { setNewImageUrl(e.target.value); if (e.target.value) setImagePreview(e.target.value); }}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addImageByUrl(); } }}
                    className={inputClass + " flex-1"}
                    placeholder="https://example.com/product-image.jpg"
                  />
                  <button type="button" onClick={addImageByUrl} className="p-3 bg-pink-500/10 text-pink-500 rounded-xl hover:bg-pink-500 hover:text-white transition-all">
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
              )}

              {/* Live Preview */}
              {imagePreview && (
                <div className="flex items-start gap-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div className="relative flex-shrink-0">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      style={{ width: 112, height: 112, borderRadius: 12, objectFit: 'cover' }}
                      onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200?text=Error'; }}
                    />
                    <div className="absolute -top-2 -right-2 px-1.5 py-0.5 bg-emerald-500 text-white text-[9px] font-black rounded-full shadow">
                      PREVIEW
                    </div>
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Product Image Preview</p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {imagePreview.startsWith('data:') ? 'Local file (preview before save)' : imagePreview}
                    </p>
                    <button
                      type="button"
                      onClick={removeMainImage}
                      className="flex items-center gap-1.5 text-xs font-bold text-red-500 hover:text-red-700 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-all"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove Image
                    </button>
                  </div>
                </div>
              )}

              {/* Gallery Grid */}
              {formData.images.length > 1 && (
                <div className="space-y-3">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">All gallery images ({formData.images.length})</p>
                  <div className="grid grid-cols-4 gap-3">
                    {formData.images.map((url, index) => (
                      <div key={index} className="aspect-square rounded-xl bg-slate-200 dark:bg-slate-800 relative group overflow-hidden border-2 border-transparent hover:border-pink-500 transition-all">
                        <img src={url} alt={`img-${index}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200?text=Error'; }} />
                        <button type="button" onClick={() => removeImage(index)}
                          className="absolute top-1.5 right-1.5 p-1 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all shadow-lg">
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!imagePreview && formData.images.length === 0 && (
                <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center py-10 gap-2 text-slate-400">
                  <ImageIcon className="h-8 w-8 opacity-20" />
                  <p className="text-xs font-medium">No images yet — upload a file or paste a URL above</p>
                </div>
              )}

              {/* Video */}
              <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2 uppercase tracking-wider">
                  <Video className="h-4 w-4 text-purple-500" /> Product Video (Optional)
                </label>
                <div className="relative">
                  <Video className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    value={formData.video_url}
                    onChange={e => setFormData({ ...formData, video_url: e.target.value })}
                    className={inputClass + " pl-12"}
                    placeholder="YouTube or video URL..."
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* ── FEATURES TAB ── */}
          {activeTab === 'features' && (
            <motion.div key="features" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <Settings2 className="h-4 w-4 text-emerald-500" /> Product Specifications
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Add technical details or features</p>
                </div>
                <button type="button" onClick={addFeature}
                  className="flex items-center gap-2 text-xs font-bold text-emerald-500 hover:text-emerald-400 px-3 py-1.5 bg-emerald-500/10 rounded-lg transition-colors">
                  <PlusCircle className="h-4 w-4" /> Add Spec
                </button>
              </div>
              <div className="space-y-3">
                {formData.features.map((f, i) => (
                  <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={i} className="grid grid-cols-[1fr,1.5fr,auto] gap-3 items-center">
                    <input value={f.key} onChange={e => updateFeature(i, 'key', e.target.value)} className={inputClass} placeholder="e.g. Battery Life" />
                    <input value={f.value} onChange={e => updateFeature(i, 'value', e.target.value)} className={inputClass} placeholder="e.g. Up to 40 hours" />
                    <button type="button" onClick={() => removeFeature(i)} className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </motion.div>
                ))}
                {formData.features.length === 0 && (
                  <div className="p-8 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-3xl flex flex-col items-center gap-3 text-slate-400">
                    <Settings2 className="h-10 w-10 opacity-10" />
                    <p className="text-sm font-medium">No specs yet — click "Add Spec" to start</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* ── LINKS TAB ── */}
          {activeTab === 'links' && (
            <motion.div key="links" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <ExternalLink className="h-4 w-4 text-sky-500" /> Resource Links
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Manuals, support pages, or tutorials</p>
                </div>
                <button type="button" onClick={addLink}
                  className="flex items-center gap-2 text-xs font-bold text-sky-500 hover:text-sky-400 px-3 py-1.5 bg-sky-500/10 rounded-lg transition-colors">
                  <PlusCircle className="h-4 w-4" /> Add Link
                </button>
              </div>
              <div className="space-y-3">
                {formData.links.map((link, i) => (
                  <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={i} className="grid grid-cols-[1fr,2fr,auto] gap-3 items-center">
                    <input value={link.label} onChange={e => updateLink(i, 'label', e.target.value)} className={inputClass} placeholder="Label (e.g. User Manual)" />
                    <div className="relative">
                      <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      <input value={link.url} onChange={e => updateLink(i, 'url', e.target.value)} className={inputClass + " pl-9"} placeholder="https://..." />
                    </div>
                    <button type="button" onClick={() => removeLink(i)} className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </motion.div>
                ))}
                {formData.links.length === 0 && (
                  <div className="p-8 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-3xl flex flex-col items-center gap-3 text-slate-400">
                    <LinkIcon className="h-10 w-10 opacity-10" />
                    <p className="text-sm font-medium">Link tutorials or external resources</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* Footer */}
      <div className="p-6 border-t border-white/5 bg-white/5 backdrop-blur-xl flex justify-between items-center shrink-0">
        <div className="text-xs text-slate-500 font-medium">
          {activeTab === 'basic' && "Step 1 of 4: Basic Information"}
          {activeTab === 'media' && "Step 2 of 4: Media Assets"}
          {activeTab === 'features' && "Step 3 of 4: Specifications"}
          {activeTab === 'links' && "Step 4 of 4: Connect Resources"}
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={onClose}
            className="px-6 py-2.5 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-all active:scale-95">
            Cancel
          </button>
          <button type="submit" disabled={loading}
            className="px-8 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold rounded-xl shadow-[0_4px_14px_0_rgba(0,118,255,0.39)] hover:shadow-[0_6px_20px_rgba(0,118,255,0.23)] border-t border-white/20 transition-all flex items-center gap-2 disabled:opacity-50 active:scale-95">
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
            {initialData ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
