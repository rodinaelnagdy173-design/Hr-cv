import React, { useCallback } from 'react';
import { Upload, FileText, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface UploaderProps {
  onUpload: (files: File[]) => void;
  disabled?: boolean;
  isUploading?: boolean;
  uploadProgress?: { current: number; total: number };
}

export function Uploader({ onUpload, disabled, isUploading, uploadProgress }: UploaderProps) {
  const [isDragging, setIsDragging] = React.useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled && !isUploading) setIsDragging(true);
  }, [disabled, isUploading]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || isUploading) return;
    
    const files = (Array.from(e.dataTransfer.files) as File[]).filter(
      file => file.type === 'application/pdf' || file.type.includes('text') || file.name.endsWith('.pdf')
    );
    if (files.length > 0) {
      onUpload(files);
    }
  }, [disabled, isUploading, onUpload]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files) as File[];
      onUpload(files);
      // Reset input
      e.target.value = '';
    }
  }, [onUpload]);

  const progressPercent = uploadProgress && uploadProgress.total > 0 
    ? Math.round((uploadProgress.current / uploadProgress.total) * 100) 
    : 0;

  return (
    <motion.div
      whileHover={!disabled && !isUploading ? { scale: 1.01 } : {}}
      whileTap={!disabled && !isUploading ? { scale: 0.99 } : {}}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "relative w-full p-8 border-2 border-dashed rounded-2xl transition-all duration-200 flex flex-col items-center justify-center text-center",
        disabled || isUploading ? "opacity-90 cursor-not-allowed border-slate-200 bg-slate-100 dark:border-slate-800/60 dark:bg-[#0B1120]" : "cursor-pointer",
        isDragging && !disabled && !isUploading ? "border-blue-600 dark:border-blue-400 bg-blue-50/50 dark:bg-blue-500/10" : "border-slate-300 hover:border-blue-400 hover:bg-slate-50 dark:border-slate-700 dark:hover:border-blue-500/50 dark:hover:bg-slate-800/30"
      )}
    >
      {!isUploading && (
        <input
          type="file"
          multiple
          accept=".pdf,text/plain"
          onChange={handleFileInput}
          disabled={disabled || isUploading}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
      )}
      
      {isUploading ? (
        <div className="w-full max-w-md mx-auto flex flex-col items-center py-4">
          <div className="w-16 h-16 mb-4 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-200 mb-2">
            جاري معالجة السير الذاتية...
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6" dir="ltr">
            {uploadProgress?.current} / {uploadProgress?.total} files processed
          </p>
          
          <div className="w-full h-2 bg-slate-200 dark:bg-slate-800/60 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-blue-600 dark:bg-blue-500"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-2">
            {progressPercent}%
          </p>
        </div>
      ) : (
        <>
          <div className="w-16 h-16 mb-4 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <Upload className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-200 mb-2">
            ارفع السير الذاتية هنا
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
            اسحب وأفلت ملفات PDF هنا، أو اضغط لاختيار الملفات. يمكنك رفع أكثر من ملف في نفس الوقت.
          </p>
          <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500 font-medium">
            <FileText className="w-4 h-4" />
            يدعم ملفات PDF
          </div>
        </>
      )}
    </motion.div>
  );
}
