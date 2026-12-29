import React, { useRef, useState } from 'react';
import { Link2, Upload } from 'lucide-react';
import { compressImageFile } from '../../utils/imageFallback';
import { SmartImage } from '../SmartImage';

interface ImageFieldProps {
  label?: string;
  value: string;
  previewTitle: string;
  onChange: (nextValue: string) => void;
  onError?: (msg: string) => void;
}

export const ImageField: React.FC<ImageFieldProps> = ({
  label = 'Görsel Kaynağı (URL veya Cihazdan Yükleme)',
  value,
  previewTitle,
  onChange,
  onError,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressedDataUrl = await compressImageFile(file, 1280, 720, 0.78);
      onChange(compressedDataUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Görsel yüklenirken bir hata oluştu.';
      onError?.(msg);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </label>

      {/* Live Preview Box */}
      <div className="relative aspect-[16/9] max-h-48 w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
        <SmartImage
          src={value}
          fallbackTitle={previewTitle || 'Canlı Önizleme'}
          fallbackSubtitle="Önizleme"
          alt={previewTitle || 'Görsel önizleme'}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-slate-950/70 text-[10px] font-medium text-white">
          Canlı Önizleme
        </div>
      </div>

      {/* URL Input + Upload Button */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={value.startsWith('data:image/') ? '' : value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              value.startsWith('data:image/')
                ? 'Yerel görsel yüklendi (değiştirmek için URL yazın)'
                : 'https://ornek.com/gorsel.jpg veya /src/assets/...'
            }
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40"
          />
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Upload className="w-3.5 h-3.5 text-orange-500" />
          <span>{uploading ? 'Sıkıştırılıyor...' : 'Bilgisayardan Yükle'}</span>
        </button>
      </div>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        Yüklenen görseller tarayıcı depolamasına sığması için otomatik olarak optimize edilip sıkıştırılır.
      </p>
    </div>
  );
};
