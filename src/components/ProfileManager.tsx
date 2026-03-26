import React, { useState, useEffect } from 'react';
import { Profile } from '../types';
import { Plus, Briefcase, Trash2, CheckCircle2, Sparkles, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { generateJobDescription } from '../lib/gemini';

interface ProfileManagerProps {
  profiles: Profile[];
  activeProfileId: string | null;
  onSelectProfile: (id: string) => void;
  onAddProfile: (profile: Omit<Profile, 'id'>) => void;
  onDeleteProfile: (id: string) => void;
}

export function ProfileManager({ profiles, activeProfileId, onSelectProfile, onAddProfile, onDeleteProfile }: ProfileManagerProps) {
  const [isAdding, setIsAdding] = useState(profiles.length === 0);

  useEffect(() => {
    if (profiles.length === 0) {
      setIsAdding(true);
    }
  }, [profiles.length]);
  const [formData, setFormData] = useState({
    title: '',
    field: '',
    experience: '',
    skills: '',
    additional: ''
  });

  const [isGenerating, setIsGenerating] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;
    onAddProfile(formData);
    setIsAdding(false);
    setFormData({ title: '', field: '', experience: '', skills: '', additional: '' });
  };

  const handleGenerateJD = async () => {
    if (!formData.title) {
      alert('الرجاء إدخال المسمى الوظيفي أولاً');
      return;
    }
    
    setIsGenerating(true);
    try {
      const generated = await generateJobDescription(formData.title);
      setFormData(prev => ({
        ...prev,
        field: generated.field || prev.field,
        experience: generated.experience || prev.experience,
        skills: generated.skills || prev.skills,
        additional: generated.additional || prev.additional
      }));
    } catch (error) {
      console.error(error);
      alert('حدث خطأ أثناء توليد الوصف الوظيفي');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#0B1120] rounded-2xl shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/60 p-6 transition-colors">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-200 flex items-center gap-2">
          مواصفات الوظيفة (Profiles)
        </h2>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 bg-slate-100 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-800 px-4 py-2 rounded-xl transition-colors"
          >
            <Plus className="w-4 h-4" />
            إضافة مواصفات جديدة
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {isAdding ? (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="space-y-4 mb-6 bg-slate-50 dark:bg-[#020817] p-5 rounded-xl border border-slate-200 dark:border-slate-800/60"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 flex justify-between items-center">
                  <span>المسمى الوظيفي *</span>
                  <button
                    type="button"
                    onClick={handleGenerateJD}
                    disabled={isGenerating || !formData.title}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    توليد الوصف بالذكاء الاصطناعي
                  </button>
                </label>
                <input
                  required
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-[#0B1120] border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all dark:text-slate-200"
                  placeholder="مثال: مهندس برمجيات"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">المجال</label>
                <input
                  type="text"
                  value={formData.field}
                  onChange={e => setFormData({ ...formData, field: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-[#0B1120] border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all dark:text-slate-200"
                  placeholder="مثال: تقنية المعلومات"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">الخبرة المطلوبة</label>
                <input
                  type="text"
                  value={formData.experience}
                  onChange={e => setFormData({ ...formData, experience: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-[#0B1120] border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all dark:text-slate-200"
                  placeholder="مثال: 3-5 سنوات"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">المهارات المطلوبة</label>
                <input
                  type="text"
                  value={formData.skills}
                  onChange={e => setFormData({ ...formData, skills: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-[#0B1120] border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all dark:text-slate-200"
                  placeholder="مثال: React, Node.js"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">متطلبات أخرى</label>
                <textarea
                  value={formData.additional}
                  onChange={e => setFormData({ ...formData, additional: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-[#0B1120] border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none h-20 dark:text-slate-200"
                  placeholder="أي متطلبات إضافية..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 bg-slate-100 dark:bg-slate-900 rounded-xl transition-colors"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 rounded-xl transition-colors"
              >
                حفظ المواصفات
              </button>
            </div>
          </motion.form>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {profiles.length === 0 ? (
              <div className="col-span-full text-center py-8 text-slate-500 dark:text-slate-400">
                لا توجد مواصفات محفوظة. قم بإضافة مواصفات جديدة للبدء.
              </div>
            ) : (
              profiles.map(profile => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  key={profile.id}
                  onClick={() => onSelectProfile(profile.id)}
                  className={cn(
                    "relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 group",
                    activeProfileId === profile.id
                      ? "border-blue-600 bg-blue-50/50 dark:bg-blue-500/10"
                      : "border-slate-200 dark:border-slate-800/60 hover:border-blue-300 dark:hover:border-blue-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/30"
                  )}
                >
                  {activeProfileId === profile.id && (
                    <div className="absolute top-3 left-3 text-blue-600 dark:text-blue-400">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  )}
                  <h3 className="font-semibold text-slate-900 dark:text-slate-200 mb-1 pr-2">{profile.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 pr-2 line-clamp-1">{profile.field || 'بدون مجال'}</p>
                  
                  <div className="flex flex-wrap gap-1 mt-auto">
                    {profile.experience && (
                      <span className="inline-block px-2 py-1 bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-700 rounded text-[10px] text-slate-700 dark:text-slate-300">
                        {profile.experience}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteProfile(profile.id);
                    }}
                    className="absolute bottom-3 left-3 p-1.5 text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md opacity-0 group-hover:opacity-100 transition-all"
                    title="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
