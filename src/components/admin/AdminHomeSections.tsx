'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { CldUploadWidget } from 'next-cloudinary';
import { LayoutTemplate, Upload, Save, CheckCircle2, AlertCircle, Eye } from 'lucide-react';
import { HOME_SECTIONS } from '@/lib/homeSectionsRegistry';
import { invalidateHomeSectionsCache } from '@/hooks/useHomeSections';

export default function AdminHomeSections() {
  const [images, setImages] = useState<Record<string, string>>({});
  const [pendingImages, setPendingImages] = useState<Record<string, string>>({});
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
          setImages(json.data);
        }
      } catch {
        setError('Could not load current home section images.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async (sectionKey: string) => {
    const imageUrl = pendingImages[sectionKey];
    if (!imageUrl) return;

    setSavingKey(sectionKey);
    setSavedKey(null);
    setErrorKey(null);
    setError('');
    try {
      const res = await fetch('/api/home-sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sectionKey, imageUrl }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Save failed');

      setImages((prev) => ({ ...prev, [sectionKey]: imageUrl }));
      setPendingImages((prev) => {
        const next = { ...prev };
        delete next[sectionKey];
        return next;
      });
      invalidateHomeSectionsCache();
      setSavedKey(sectionKey);
      setTimeout(() => setSavedKey(null), 3000);
    } catch (e: any) {
      setErrorKey(sectionKey);
      setError(e.message || 'Failed to save section image');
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
          <p className="text-white/50 text-sm">Edit the images shown in homepage sections</p>
        </div>
      </div>

      {HOME_SECTIONS.map((section) => {
        const currentImage = images[section.key] || section.defaultImage;
        const previewImage = pendingImages[section.key] || currentImage;
        const isDirty = Boolean(pendingImages[section.key]);
        const isSaving = savingKey === section.key;

        return (
          <div
            key={section.key}
            className="bg-[#0B101E]/80 border border-white/10 rounded-2xl p-5 space-y-4"
          >
            <div>
              <p className="text-white font-semibold">{section.label}</p>
              <p className="text-white/50 text-xs mt-0.5">{section.description}</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="relative w-full sm:w-48 aspect-square rounded-xl overflow-hidden border border-white/10 bg-[#121A2F] flex-shrink-0">
                <Image
                  src={previewImage}
                  alt={section.label}
                  fill
                  unoptimized={previewImage.includes('cloudinary')}
                  className="object-contain p-3"
                />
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
                  options={{
                    cloudName: 'dt2ikjlfc',
                    sources: ['local', 'url', 'camera'],
                    multiple: false,
                    maxFiles: 1,
                    maxFileSize: 5000000,
                    clientAllowedFormats: ['png', 'jpg', 'jpeg', 'webp'],
                    folder: 'bb_shoes/home-sections',
                  }}
                  onSuccess={(result: any) => {
                    const uploadInfo = result?.info;
                    const imageUrl = String(uploadInfo?.secure_url || '').trim();
                    if (!imageUrl) {
                      setErrorKey(section.key);
                      setError('Image upload failed: Invalid image URL');
                      return;
                    }
                    setErrorKey(null);
                    setError('');
                    setPendingImages((prev) => ({ ...prev, [section.key]: imageUrl }));
                  }}
                  onError={(error: any) => {
                    setErrorKey(section.key);
                    setError('Upload failed: ' + (error?.message || 'Unknown error'));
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
                    onClick={() => handleSave(section.key)}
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
      })}

      <p className="text-xs text-white/25 leading-relaxed">
        Changes take effect immediately on the homepage. The navbar is managed separately and is not affected here.
      </p>
    </div>
  );
}
