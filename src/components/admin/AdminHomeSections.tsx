'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { CldUploadWidget } from 'next-cloudinary';
import { LayoutTemplate, Upload, Save, CheckCircle2, AlertCircle, Eye, X, Plus } from 'lucide-react';
import { HOME_SECTIONS } from '@/lib/homeSectionsRegistry';
import { invalidateHomeSectionsCache } from '@/hooks/useHomeSections';

type SavedData = Record<string, string | string[]>;

const UPLOAD_OPTIONS = {
  cloudName: 'dt2ikjlfc',
  sources: ['local', 'url', 'camera'] as Array<'local' | 'url' | 'camera'>,
  multiple: false,
  maxFiles: 1,
  maxFileSize: 5000000,
  clientAllowedFormats: ['png', 'jpg', 'jpeg', 'webp'],
  folder: 'bb_shoes/home-sections',
};

export default function AdminHomeSections() {
  const [saved, setSaved] = useState<SavedData>({});
  const [pendingSingle, setPendingSingle] = useState<Record<string, string>>({});
  const [pendingMulti, setPendingMulti] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/home-sections', { cache: 'no-store' });
        const json = await res.json();
        if (json.success && json.data) {
          setSaved(json.data);
        }
      } catch {
        setError('Could not load current home section data.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const saveSection = async (sectionKey: string, body: { imageUrl?: string; images?: string[] }) => {
    setSavingKey(sectionKey);
    setSavedKey(null);
    setErrorKey(null);
    setError('');
    try {
      const res = await fetch('/api/home-sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sectionKey, ...body }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Save failed');

      setSaved((prev) => ({ ...prev, [sectionKey]: body.images ?? body.imageUrl ?? prev[sectionKey] }));
      setPendingSingle((prev) => {
        const next = { ...prev };
        delete next[sectionKey];
        return next;
      });
      setPendingMulti((prev) => {
        const next = { ...prev };
        delete next[sectionKey];
        return next;
      });
      invalidateHomeSectionsCache();
      setSavedKey(sectionKey);
      setTimeout(() => setSavedKey(null), 3000);
    } catch (e: any) {
      setErrorKey(sectionKey);
      setError(e.message || 'Failed to save section');
    } finally {
      setSavingKey(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="w-6 h-6 rounded-full border-2 border-[#D4AF37] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center">
          <LayoutTemplate className="w-5 h-5 text-[#D4AF37]" />
        </div>
        <div>
          <h3 className="text-white font-bold text-lg">Home Sections</h3>
          <p className="text-white/50 text-sm">Edit the images shown in homepage sections — control lives here alongside banners.</p>
        </div>
      </div>

      {HOME_SECTIONS.map((section) => {
        const isSaving = savingKey === section.key;
        const savedForKey = saved[section.key];

        if (section.type === 'single') {
          const currentImage = (typeof savedForKey === 'string' && savedForKey) || section.defaultImage || '';
          const previewImage = pendingSingle[section.key] || currentImage;
          const isDirty = Boolean(pendingSingle[section.key]);

          return (
            <div key={section.key} className="bg-[#0B101E]/80 border border-white/10 rounded-2xl p-5 space-y-4">
              <div>
                <p className="text-white font-semibold">{section.label}</p>
                <p className="text-white/50 text-xs mt-0.5">{section.description}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <div className="relative w-full sm:w-48 aspect-square rounded-xl overflow-hidden border border-white/10 bg-[#121A2F] flex-shrink-0">
                  {previewImage && (
                    <Image
                      src={previewImage}
                      alt={section.label}
                      fill
                      unoptimized={previewImage.includes('cloudinary')}
                      className="object-contain p-3"
                    />
                  )}
                  <div className="absolute bottom-2 left-2 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-full">
                    <Eye size={11} className="text-[#D4AF37]" />
                    <span className="text-white text-[10px] font-bold uppercase tracking-wide">
                      {isDirty ? 'New (unsaved)' : 'Live on site'}
                    </span>
                  </div>
                </div>

                <div className="flex-1 flex flex-col gap-3 w-full">
                  <CldUploadWidget
                    uploadPreset="bb_web"
                    options={UPLOAD_OPTIONS}
                    onSuccess={(result: any) => {
                      const imageUrl = String(result?.info?.secure_url || '').trim();
                      if (!imageUrl) {
                        setErrorKey(section.key);
                        setError('Image upload failed: Invalid image URL');
                        return;
                      }
                      setErrorKey(null);
                      setError('');
                      setPendingSingle((prev) => ({ ...prev, [section.key]: imageUrl }));
                    }}
                    onError={(err: any) => {
                      setErrorKey(section.key);
                      setError('Upload failed: ' + (err?.message || 'Unknown error'));
                    }}
                  >
                    {({ open }) => (
                      <button
                        type="button"
                        onClick={() => open()}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-white/20 transition-all"
                      >
                        <Upload size={16} />
                        {isDirty ? 'Choose Different Image' : 'Change Image'}
                      </button>
                    )}
                  </CldUploadWidget>

                  <div className="flex items-center gap-3 flex-wrap">
                    <button
                      onClick={() => saveSection(section.key, { imageUrl: pendingSingle[section.key] })}
                      disabled={!isDirty || isSaving}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold bg-[#D4AF37] text-[#06080F] hover:bg-[#C9A227] active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {isSaving ? (
                        <>
                          <div className="w-4 h-4 rounded-full border-2 border-[#06080F]/40 border-t-[#06080F] animate-spin" />
                          Saving…
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" /> Save
                        </>
                      )}
                    </button>

                    {savedKey === section.key && (
                      <div className="flex items-center gap-1.5 text-emerald-400 text-sm font-semibold">
                        <CheckCircle2 className="w-4 h-4" /> Saved! Now live on the homepage.
                      </div>
                    )}

                    {errorKey === section.key && error && (
                      <div className="flex items-center gap-1.5 text-red-400 text-sm">
                        <AlertCircle className="w-4 h-4" /> {error}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        }

        // ── Multi-image slideshow section ──
        const savedList = Array.isArray(savedForKey) ? savedForKey : section.defaultImages || [];
        const list = pendingMulti[section.key] ?? savedList;
        const isDirty = Boolean(pendingMulti[section.key]);
        const maxImages = section.maxImages || 4;
        const isFull = list.length >= maxImages;

        const setList = (next: string[]) => {
          setPendingMulti((prev) => ({ ...prev, [section.key]: next }));
        };

        return (
          <div key={section.key} className="bg-[#0B101E]/80 border border-white/10 rounded-2xl p-5 space-y-4">
            <div>
              <p className="text-white font-semibold">{section.label}</p>
              <p className="text-white/50 text-xs mt-0.5">{section.description}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {list.map((img, i) => (
                <div key={`${img}-${i}`} className="relative aspect-square rounded-xl overflow-hidden border border-white/10 bg-[#121A2F]">
                  <Image src={img} alt={`${section.label} ${i + 1}`} fill unoptimized={img.includes('cloudinary')} className="object-contain p-2" />
                  <button
                    type="button"
                    onClick={() => setList(list.filter((_, idx) => idx !== i))}
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-rose-500 transition-colors"
                    aria-label={`Remove image ${i + 1}`}
                  >
                    <X size={12} />
                  </button>
                  <div className="absolute bottom-1.5 left-1.5 bg-black/60 text-white/80 text-[10px] px-1.5 py-0.5 rounded">
                    {i + 1}
                  </div>
                </div>
              ))}

              {!isFull && (
                <CldUploadWidget
                  uploadPreset="bb_web"
                  options={{ ...UPLOAD_OPTIONS, folder: 'bb_shoes/home-sections/shoe-showcase' }}
                  onSuccess={(result: any) => {
                    const imageUrl = String(result?.info?.secure_url || '').trim();
                    if (!imageUrl) {
                      setErrorKey(section.key);
                      setError('Image upload failed: Invalid image URL');
                      return;
                    }
                    setErrorKey(null);
                    setError('');
                    setList([...list, imageUrl]);
                  }}
                  onError={(err: any) => {
                    setErrorKey(section.key);
                    setError('Upload failed: ' + (err?.message || 'Unknown error'));
                  }}
                >
                  {({ open }) => (
                    <button
                      type="button"
                      onClick={() => open()}
                      className="aspect-square rounded-xl border-2 border-dashed border-white/15 flex flex-col items-center justify-center gap-1.5 text-white/40 hover:border-[#D4AF37]/50 hover:text-white/70 transition-all"
                    >
                      <Plus size={18} />
                      <span className="text-[10px] font-bold uppercase tracking-wide">Add ({list.length}/{maxImages})</span>
                    </button>
                  )}
                </CldUploadWidget>
              )}
            </div>

            <p className="text-xs text-white/30">
              {list.length === 0
                ? 'No images yet — this section stays hidden on the homepage until at least 1 image is added.'
                : `${list.length} of ${maxImages} slides used. They auto-rotate on the homepage in this order.`}
            </p>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={() => saveSection(section.key, { images: list })}
                disabled={!isDirty || isSaving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold bg-[#D4AF37] text-[#06080F] hover:bg-[#C9A227] active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-[#06080F]/40 border-t-[#06080F] animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Save Slideshow
                  </>
                )}
              </button>

              {savedKey === section.key && (
                <div className="flex items-center gap-1.5 text-emerald-400 text-sm font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Saved! Now live on the homepage.
                </div>
              )}

              {errorKey === section.key && error && (
                <div className="flex items-center gap-1.5 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4" /> {error}
                </div>
              )}
            </div>
          </div>
        );
      })}

      <p className="text-xs text-white/25 leading-relaxed">
        Changes take effect immediately on the homepage. The navbar and the main hero (3D shoe) are fixed and not editable here.
      </p>
    </div>
  );
}
