import React, { useState, useMemo } from 'react';
import { EvaluationResult, Profile } from '../types';
import { Search, Filter, Star, FileText, User, ChevronDown, ChevronUp, Database, Briefcase, Award, TrendingUp, X, Eye } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { ResultCard } from './ResultCard';

interface CandidateDatabaseProps {
  results: EvaluationResult[];
  profiles: Profile[];
  globalSearch?: string;
}

export function CandidateDatabase({ results, profiles, globalSearch = '' }: CandidateDatabaseProps) {
  const [searchTerm, setSearchTerm] = useState(globalSearch);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<string>('all');

  // Update local search when global search changes
  React.useEffect(() => {
    setSearchTerm(globalSearch);
  }, [globalSearch]);

  const validResults = results.filter(r => r.status === 'success');
  
  const filteredAndSortedResults = useMemo(() => {
    let filtered = validResults;

    // Filter by profile
    if (selectedProfile !== 'all') {
      filtered = filtered.filter(r => r.profileId === selectedProfile);
    }

    // Filter by search term
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      filtered = filtered.filter(r => 
        r.candidateName.toLowerCase().includes(lowerSearch) ||
        r.keySkills.some(skill => skill.toLowerCase().includes(lowerSearch)) ||
        r.summary.toLowerCase().includes(lowerSearch)
      );
    }

    // Sort by score descending by default
    return filtered.sort((a, b) => b.score - a.score);
  }, [validResults, searchTerm, selectedProfile]);

  // Auto-select first candidate if none selected and results exist
  React.useEffect(() => {
    if (filteredAndSortedResults.length > 0 && !selectedCandidateId) {
      setSelectedCandidateId(filteredAndSortedResults[0].id);
    } else if (filteredAndSortedResults.length === 0) {
      setSelectedCandidateId(null);
    }
  }, [filteredAndSortedResults, selectedCandidateId]);

  const selectedCandidate = useMemo(() => {
    return filteredAndSortedResults.find(r => r.id === selectedCandidateId) || null;
  }, [filteredAndSortedResults, selectedCandidateId]);

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: 0.1
          }
        }
      }}
      className="space-y-8"
    >
      {/* Search and Header */}
      <motion.div 
        variants={{ hidden: { opacity: 0, y: -20 }, visible: { opacity: 1, y: 0 } }}
        className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center"
      >
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-200 flex items-center gap-2">
            قاعدة بيانات المرشحين
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            تصفح جميع المرشحين، قارن التقييمات، واتخذ قرارات التوظيف.
          </p>
        </div>
        
        <div className="relative w-full sm:w-72">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="ابحث بالاسم، المهارات، أو الكلمات المفتاحية..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-3 pr-9 py-2.5 bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800/60 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 outline-none transition-all dark:text-slate-200 shadow-sm dark:shadow-none"
          />
        </div>
      </motion.div>

      {/* Main Content Area: Split View */}
      <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-16rem)] min-h-[600px]">
        
        {/* Left Pane: Candidate List */}
        <motion.div 
          variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0 } }}
          className="w-full lg:w-1/3 flex flex-col bg-white dark:bg-[#0B1120] rounded-2xl shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/60 overflow-hidden"
        >
          {/* Profile Tabs */}
          <div className="flex overflow-x-auto hide-scrollbar border-b border-slate-200 dark:border-slate-800/60 shrink-0">
            <button
              onClick={() => setSelectedProfile('all')}
              className={cn(
                "flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-all",
                selectedProfile === 'all' 
                  ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-500/10" 
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-300 dark:hover:bg-slate-800/30"
              )}
            >
              <Briefcase className="w-4 h-4" />
              الكل
              <span className="mr-1.5 bg-slate-100 dark:bg-[#0B1120] text-slate-700 dark:text-slate-300 py-0.5 px-2 rounded-full text-xs">
                {validResults.length}
              </span>
            </button>
            {profiles.map(p => {
              const count = validResults.filter(r => r.profileId === p.id).length;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedProfile(p.id)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-all",
                    selectedProfile === p.id 
                      ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-500/10" 
                      : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-300 dark:hover:bg-slate-800/30"
                  )}
                >
                  {p.title}
                  <span className={cn(
                    "mr-1.5 py-0.5 px-2 rounded-full text-xs",
                    selectedProfile === p.id 
                      ? "bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400"
                      : "bg-slate-100 dark:bg-[#0B1120] text-slate-700 dark:text-slate-300"
                  )}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-slate-50/50 dark:bg-[#0B1120]/50 custom-scrollbar">
            {filteredAndSortedResults.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 dark:text-slate-400 py-10">
                <User className="w-10 h-10 mb-3 text-slate-300 dark:text-slate-600" />
                <p className="text-sm font-medium">لا توجد نتائج مطابقة</p>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {filteredAndSortedResults.map((result) => (
                  <motion.button
                    key={result.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={() => setSelectedCandidateId(result.id)}
                    className={cn(
                      "w-full text-right p-4 rounded-xl border transition-all duration-200 flex flex-col gap-3",
                      selectedCandidateId === result.id
                        ? "bg-blue-50/50 dark:bg-blue-500/10 border-blue-500 dark:border-blue-500 shadow-md ring-1 ring-blue-500/20"
                        : "bg-white dark:bg-[#0B1120] border-slate-200 dark:border-slate-800/60 hover:border-blue-300 dark:hover:border-blue-700 shadow-sm hover:shadow"
                    )}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{result.candidateName}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">{result.fileName}</p>
                      </div>
                      <div className={cn(
                        "flex flex-col items-center justify-center w-10 h-10 rounded-lg border",
                        result.score >= 8 ? "bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-500/10 dark:border-blue-500/20 dark:text-blue-400" :
                        result.score >= 6 ? "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-400" :
                        "bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/20 dark:text-rose-400"
                      )}>
                        <span className="text-sm font-bold leading-none">{result.score}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-1.5">
                        <span className={cn(
                          "px-2 py-1 rounded-md text-[10px] font-semibold flex items-center gap-1",
                          result.hiringRecommendation === 'Strong Fit' ? "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400" :
                          result.hiringRecommendation === 'Potential Fit' ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400" :
                          "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400"
                        )}>
                          {result.hiringRecommendation === 'Strong Fit' && <Award className="w-3 h-3" />}
                          {result.hiringRecommendation === 'Potential Fit' && <TrendingUp className="w-3 h-3" />}
                          {result.hiringRecommendation}
                        </span>
                      </div>
                      <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        توافق: {result.matchPercentage}%
                      </div>
                    </div>
                  </motion.button>
                ))}
              </AnimatePresence>
            )}
          </div>
        </motion.div>

        {/* Right Pane: Candidate Details */}
        <motion.div 
          variants={{ hidden: { opacity: 0, x: 20 }, visible: { opacity: 1, x: 0 } }}
          className="w-full lg:w-2/3 flex flex-col bg-white dark:bg-[#0B1120] rounded-2xl shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/60 overflow-hidden"
        >
          {selectedCandidate ? (
            <div className="h-full overflow-y-auto custom-scrollbar">
              <ResultCard 
                key={selectedCandidate.id}
                result={selectedCandidate} 
                jobTitle={profiles.find(p => p.id === selectedCandidate.profileId)?.title || 'الوظيفة'} 
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500">
              <FileText className="w-16 h-16 mb-4 text-slate-200 dark:text-slate-700" />
              <p className="text-lg font-medium">اختر مرشحاً لعرض التفاصيل</p>
              <p className="text-sm mt-2">سيظهر التحليل الكامل للسيرة الذاتية هنا</p>
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
