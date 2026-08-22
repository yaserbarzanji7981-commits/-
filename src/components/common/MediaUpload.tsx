import React, { useRef, useState } from 'react';
import { Camera, Upload, Image as ImageIcon, Loader2 } from 'lucide-react';
import { sound } from '../../lib/audio';
import { saveImageBlob } from '../../lib/imageStorage';

interface MediaUploadProps {
  onImageStored: (blobId: string) => void;
  buttonClassName?: string;
  label?: string;
}

export function MediaUpload({
  onImageStored,
  buttonClassName = 'px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition flex items-center gap-2 shadow-lg shadow-purple-600/30',
  label = 'افزودن تصویر / دوربین',
}: MediaUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      const file = files[0];
      const blobId = await saveImageBlob(file);
      sound.playSuccess();
      onImageStored(blobId);
    } catch (err) {
      console.error('Failed to store uploaded image blob:', err);
    } finally {
      setIsUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Hidden file inputs */}
      <input
        type="file"
        accept="image/*"
        capture="environment"
        ref={cameraInputRef}
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => cameraInputRef.current?.click()}
        disabled={isUploading}
        className={buttonClassName}
      >
        {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
        <span>{isUploading ? 'در حال ذخیره...' : 'دوربین'}</span>
      </button>

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className="px-4 py-2.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-bold transition flex items-center gap-2"
      >
        <Upload className="w-4 h-4" />
        <span>آپلود فایل</span>
      </button>
    </div>
  );
}
