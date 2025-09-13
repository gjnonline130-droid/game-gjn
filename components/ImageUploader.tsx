
import React from 'react';
import { UploadIcon } from './Icons';

interface ImageUploaderProps {
    onImageUpload: (files: FileList | null) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload }) => {
    return (
        <div className="w-full max-w-md">
            <label htmlFor="image-upload" className="w-full flex flex-col items-center px-6 py-8 bg-slate-700/50 text-cyan-400 rounded-lg shadow-lg tracking-wide border-2 border-dashed border-slate-600 cursor-pointer hover:bg-slate-700 hover:border-cyan-400 transition-all duration-300">
                <UploadIcon className="w-12 h-12" />
                <span className="mt-4 text-xl font-semibold">Pilih gambar untuk dimainkan</span>
                <span className="text-sm text-slate-400">PNG, JPG, GIF</span>
            </label>
            <input 
                id="image-upload"
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => onImageUpload(e.target.files)}
            />
        </div>
    );
};

export default ImageUploader;
