import React, { useState, useEffect } from 'react';
import { ProfileManager } from './components/ProfileManager';
import { Uploader } from './components/Uploader';
import { ResultCard } from './components/ResultCard';
import { HRAssistant } from './components/HRAssistant';
import { Dashboard } from './components/Dashboard';
import { CandidateDatabase } from './components/CandidateDatabase';
import { Profile, EvaluationResult } from './types';
import { evaluateCV } from './lib/gemini';
import { Users, LayoutDashboard, Moon, Sun, FolderOpen, Save, Check, Loader2, BarChart3, FileSearch, Database, Search, Briefcase, UserPlus, Bot } from 'lucide-react';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [results, setResults] = useState<EvaluationResult[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeResultTab, setActiveResultTab] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [currentView, setCurrentView] = useState<'dashboard' | 'profiles' | 'candidates' | 'analytics'>('profiles');
  const [globalSearch, setGlobalSearch] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsAIChatOpen(true);
    const handleClose = () => setIsAIChatOpen(false);
    window.addEventListener('ai-chat-opened', handleOpen);
    window.addEventListener('ai-chat-closed', handleClose);
    return () => {
      window.removeEventListener('ai-chat-opened', handleOpen);
      window.removeEventListener('ai-chat-closed', handleClose);
    };
  }, []);

  // Load dark mode preference
  useEffect(() => {
    const isDark = localStorage.getItem('hr-dark-mode') === 'true';
    setIsDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      localStorage.setItem('hr-dark-mode', String(next));
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  };

  // Load profiles and results from local storage on mount
  useEffect(() => {
    const savedProfiles = localStorage.getItem('hr-profiles');
    if (savedProfiles) {
      try {
        const parsed = JSON.parse(savedProfiles);
        setProfiles(parsed);
        if (parsed.length > 0) {
          setActiveProfileId(parsed[0].id);
        }
      } catch (e) {
        console.error('Failed to parse profiles', e);
      }
    }

    const savedResults = localStorage.getItem('hr-results');
    if (savedResults) {
      try {
        setResults(JSON.parse(savedResults));
      } catch (e) {
        console.error('Failed to parse results', e);
      }
    }
  }, []);

  // Auto-save profiles to local storage when changed
  useEffect(() => {
    localStorage.setItem('hr-profiles', JSON.stringify(profiles));
  }, [profiles]);

  // Auto-save results to local storage when changed
  useEffect(() => {
    localStorage.setItem('hr-results', JSON.stringify(results));
  }, [results]);

  const handleManualSave = () => {
    setSaveStatus('saving');
    // Explicitly save to local storage
    localStorage.setItem('hr-profiles', JSON.stringify(profiles));
    localStorage.setItem('hr-results', JSON.stringify(results));
    
    // Fake a small delay for UX feedback
    setTimeout(() => {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 600);
  };

  const handleAddProfile = (profileData: Omit<Profile, 'id'>) => {
    const newProfile: Profile = {
      ...profileData,
      id: crypto.randomUUID(),
    };
    setProfiles(prev => [...prev, newProfile]);
    setActiveProfileId(newProfile.id);
  };

  const handleDeleteProfile = (id: string) => {
    setProfiles(prev => prev.filter(p => p.id !== id));
    if (activeProfileId === id) {
      setActiveProfileId(null);
    }
  };

  const handleUpload = async (files: File[]) => {
    if (!activeProfileId) return;
    
    const activeProfile = profiles.find(p => p.id === activeProfileId);
    if (!activeProfile) return;

    setIsUploading(true);
    setUploadProgress({ current: 0, total: files.length });

    // Switch to the active profile's result tab automatically
    setActiveResultTab(activeProfileId);

    // Create pending results
    const newResults: EvaluationResult[] = files.map(file => ({
      id: crypto.randomUUID(),
      profileId: activeProfileId,
      fileName: file.name,
      candidateName: '',
      score: 0,
      matchPercentage: 0,
      summary: '',
      keySkills: [],
      yearsOfExperience: '',
      education: '',
      strengths: [],
      weaknesses: [],
      growthPotential: '',
      reasonForScore: '',
      hiringRecommendation: 'Potential Fit',
      interviewQuestions: [],
      interviewCriteria: [],
      status: 'pending',
      stage: 'Applied',
      createdAt: new Date().toISOString()
    }));

    setResults(prev => [...newResults, ...prev]);

    // Process each file
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const resultId = newResults[i].id;

      try {
        const evaluation = await evaluateCV(file, activeProfile);
        
        setResults(prev => prev.map(res => 
          res.id === resultId 
            ? { 
                ...res, 
                status: 'success', 
                candidateName: evaluation.candidateName || 'غير معروف',
                score: evaluation.score || 0,
                matchPercentage: evaluation.matchPercentage || 0,
                summary: evaluation.summary || 'لا يوجد ملخص',
                keySkills: evaluation.keySkills || [],
                yearsOfExperience: evaluation.yearsOfExperience || 'غير محدد',
                education: evaluation.education || 'غير محدد',
                strengths: evaluation.strengths || [],
                weaknesses: evaluation.weaknesses || [],
                growthPotential: evaluation.growthPotential || 'غير محدد',
                reasonForScore: evaluation.reasonForScore || 'لا يوجد سبب',
                hiringRecommendation: evaluation.hiringRecommendation || 'Potential Fit',
                interviewQuestions: evaluation.interviewQuestions || [],
                interviewCriteria: evaluation.interviewCriteria || []
              } 
            : res
        ));
      } catch (error: any) {
        setResults(prev => prev.map(res => 
          res.id === resultId 
            ? { ...res, status: 'error', errorMessage: error.message } 
            : res
        ));
      }
      
      setUploadProgress(prev => ({ ...prev, current: prev.current + 1 }));
    }

    setIsUploading(false);
    setCurrentView('candidates');
  };

  // Get profiles that have results
  const profilesWithResults = profiles.filter(p => results.some(r => r.profileId === p.id));
  
  // Auto-select a result tab if none is selected
  useEffect(() => {
    if (profilesWithResults.length > 0 && (!activeResultTab || !profilesWithResults.find(p => p.id === activeResultTab))) {
      setActiveResultTab(profilesWithResults[0].id);
    }
  }, [profilesWithResults, activeResultTab]);

  const filteredResults = results.filter(r => r.profileId === activeResultTab);

  return (
    <div className="min-h-screen font-sans flex bg-slate-50 dark:bg-[#020817] text-slate-900 dark:text-slate-50" dir="rtl">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-[#0B1120] border-l border-slate-200 dark:border-slate-800/60 flex flex-col sticky top-0 h-screen transition-colors z-20">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800/60 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-md">
            <Briefcase className="w-5 h-5" />
          </div>
          <h1 className="text-lg font-bold tracking-tight">نظام التوظيف الذكي</h1>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <div className="mb-6">
            <h2 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 px-3">القائمة الرئيسية</h2>
            <button
              onClick={() => setCurrentView('dashboard')}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                currentView === 'dashboard'
                  ? "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/30 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              <LayoutDashboard className="w-5 h-5" />
              لوحة القيادة
            </button>
            <button
              onClick={() => setCurrentView('candidates')}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mt-1",
                currentView === 'candidates'
                  ? "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/30 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              <Users className="w-5 h-5" />
              قاعدة المرشحين
            </button>
            <button
              onClick={() => setCurrentView('profiles')}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mt-1",
                currentView === 'profiles'
                  ? "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/30 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              <FolderOpen className="w-5 h-5" />
              الوظائف والسير الذاتية
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800/60 space-y-3">
          <button
            onClick={() => {
              if (isAIChatOpen) {
                window.dispatchEvent(new CustomEvent('close-ai-chat'));
              } else {
                window.dispatchEvent(new CustomEvent('open-ai-chat'));
              }
            }}
            className={cn(
              "w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all shadow-sm dark:shadow-none border",
              isAIChatOpen 
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-transparent shadow-blue-500/25 dark:shadow-none" 
                : "bg-white dark:bg-[#0B1120] border-slate-200 dark:border-slate-800/60 hover:border-blue-400 dark:hover:border-blue-500 text-slate-700 dark:text-slate-200"
            )}
          >
            <Bot className={cn("w-4 h-4", isAIChatOpen ? "text-white" : "text-blue-500")} />
            <span>المساعد الذكي</span>
          </button>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleManualSave}
              disabled={saveStatus !== 'idle'}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl transition-colors border",
                saveStatus === 'saved' 
                  ? "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20" 
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-[#0B1120] dark:text-slate-300 dark:border-slate-800/60 dark:hover:bg-slate-800/30"
              )}
            >
              {saveStatus === 'saved' ? (
                <><Check className="w-4 h-4" /> تم الحفظ</>
              ) : saveStatus === 'saving' ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> جاري الحفظ...</>
              ) : (
                <><Save className="w-4 h-4" /> حفظ الكل</>
              )}
            </button>
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
              title={isDarkMode ? "الوضع الفاتح" : "الوضع الداكن"}
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header for Search */}
        <header className="h-16 bg-white/80 dark:bg-[#0B1120]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/60 sticky top-0 z-10 flex items-center px-8">
          <div className="relative w-full max-w-md">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="ابحث عن مرشحين، مهارات..."
                value={globalSearch}
                onChange={e => {
                  setGlobalSearch(e.target.value);
                  if (e.target.value && currentView !== 'candidates') {
                    setCurrentView('candidates');
                  }
                }}
                className="w-full pl-3 pr-10 py-2 bg-slate-100 dark:bg-[#020817] border-transparent focus:bg-white dark:focus:bg-[#0B1120] border focus:border-blue-500 dark:focus:border-blue-400 rounded-xl text-sm outline-none transition-all dark:text-slate-200"
              />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentView}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-8"
              >
                {currentView === 'dashboard' ? (
                  <Dashboard results={results} profiles={profiles} onUpdateResult={(r) => setResults(prev => prev.map(x => x.id === r.id ? r : x))} />
                ) : currentView === 'candidates' ? (
                  <CandidateDatabase results={results} profiles={profiles} globalSearch={globalSearch} />
                ) : currentView === 'profiles' ? (
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                    <section className="bg-white dark:bg-[#0B1120] rounded-2xl border border-slate-200 dark:border-slate-800/60 p-6 shadow-sm dark:shadow-none">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">1</div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-200">إدارة الوظائف</h2>
                      </div>
                      <ProfileManager 
                        profiles={profiles}
                        activeProfileId={activeProfileId}
                        onSelectProfile={setActiveProfileId}
                        onAddProfile={handleAddProfile}
                        onDeleteProfile={handleDeleteProfile}
                      />
                    </section>

                    <section className="bg-white dark:bg-[#0B1120] rounded-2xl border border-slate-200 dark:border-slate-800/60 p-6 shadow-sm dark:shadow-none">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">2</div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-200">رفع السير الذاتية</h2>
                      </div>
                      <Uploader 
                        onUpload={handleUpload} 
                        disabled={!activeProfileId || isUploading} 
                        isUploading={isUploading}
                        uploadProgress={uploadProgress}
                      />
                      {!activeProfileId && profiles.length > 0 && (
                        <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl text-amber-700 dark:text-amber-400 text-sm text-center">
                          يرجى اختيار وظيفة أولاً لرفع السير الذاتية إليها.
                        </div>
                      )}
                    </section>
                  </div>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* AI HR Assistant */}
      <HRAssistant profiles={profiles} results={results} />
    </div>
  );
}
