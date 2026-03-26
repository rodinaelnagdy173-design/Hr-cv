import React, { useState } from 'react';
import { EvaluationResult, Profile, PipelineStage } from '../types';
import { Users, UserCheck, Calendar, Award, TrendingUp, Clock, ChevronRight, Star, FileText, BrainCircuit, Share2, Linkedin, MessageCircle, Mail } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardProps {
  results: EvaluationResult[];
  profiles: Profile[];
  onUpdateResult: (result: EvaluationResult) => void;
}

const STAGES: PipelineStage[] = ['Applied', 'Shortlisted', 'Interview', 'Offer', 'Hired'];

export function Dashboard({ results, profiles, onUpdateResult }: DashboardProps) {
  const [showShareOptions, setShowShareOptions] = useState(false);
  const validResults = results.filter(r => r.status === 'success');
  
  // Stats
  const totalCandidates = validResults.length;
  const shortlisted = validResults.filter(r => r.stage === 'Shortlisted').length;
  const interviews = validResults.filter(r => r.stage === 'Interview').length;
  const hired = validResults.filter(r => r.stage === 'Hired').length;

  // Top Candidates
  const topCandidates = [...validResults]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  // Recent Uploads
  const recentUploads = [...validResults]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const generateShortlistText = () => {
    if (topCandidates.length === 0) return '';
    
    // Group by role if there are multiple, or just use the first one's role
    const primaryRole = profiles.find(p => p.id === topCandidates[0].profileId)?.title || 'Various Roles';
    let text = `Top Candidates for ${primaryRole} Role\n\n`;
    
    topCandidates.forEach((candidate, idx) => {
      text += `${idx + 1}. ${candidate.candidateName} — ${candidate.matchPercentage}% Match\n`;
      text += `${candidate.strengths?.[0] || 'Strong profile'}\n\n`;
    });
    
    return text.trim();
  };

  const handleShare = (platform: 'email' | 'whatsapp' | 'linkedin') => {
    const text = generateShortlistText();
    const encodedText = encodeURIComponent(text);
    const currentUrl = encodeURIComponent(window.location.href);
    
    if (platform === 'email') {
      window.open(`mailto:?subject=Top Candidates Shortlist&body=${encodedText}`, '_blank');
    } else if (platform === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodedText}`, '_blank');
    } else if (platform === 'linkedin') {
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${currentUrl}`, '_blank');
    }
    setShowShareOptions(false);
  };

  // AI Insights (Mocked based on data)
  const getInsights = () => {
    if (validResults.length === 0) return ["لا توجد بيانات كافية بعد. قم برفع سير ذاتية للحصول على تحليلات."];
    
    const insights = [];
    const avgScore = validResults.reduce((acc, r) => acc + r.score, 0) / validResults.length;
    
    if (avgScore > 7) {
      insights.push("جودة المرشحين عالية: متوسط التقييم أعلى من 7/10.");
    } else {
      insights.push("قد تحتاج لمراجعة متطلبات الوظيفة: متوسط التقييم أقل من 7/10.");
    }

    // Count skills
    const skillCounts: Record<string, number> = {};
    validResults.forEach(r => {
      r.keySkills.forEach(s => {
        skillCounts[s] = (skillCounts[s] || 0) + 1;
      });
    });
    
    const topSkill = Object.entries(skillCounts).sort((a, b) => b[1] - a[1])[0];
    if (topSkill) {
      insights.push(`أكثر مهارة متوفرة بين المرشحين هي ${topSkill[0]} (${topSkill[1]} مرشح).`);
    }

    const strongFits = validResults.filter(r => r.hiringRecommendation === 'Strong Fit').length;
    insights.push(`تم العثور على ${strongFits} مرشحين بـ "توافق قوي" من إجمالي ${totalCandidates} متقدم.`);

    return insights;
  };

  const handleDragStart = (e: React.DragEvent, resultId: string) => {
    e.dataTransfer.setData('resultId', resultId);
  };

  const handleDrop = (e: React.DragEvent, stage: PipelineStage) => {
    e.preventDefault();
    const resultId = e.dataTransfer.getData('resultId');
    const result = validResults.find(r => r.id === resultId);
    if (result && result.stage !== stage) {
      onUpdateResult({ ...result, stage });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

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
      dir="rtl"
    >
      {/* 1. Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="إجمالي المرشحين" value={totalCandidates} colorClass="text-blue-600 dark:text-blue-400" bgClass="bg-blue-50 dark:bg-blue-500/10" />
        <StatCard title="القائمة المختصرة" value={shortlisted} colorClass="text-amber-600 dark:text-amber-400" bgClass="bg-amber-50 dark:bg-amber-500/10" />
        <StatCard title="مقابلات مجدولة" value={interviews} colorClass="text-purple-600 dark:text-purple-400" bgClass="bg-purple-50 dark:bg-purple-500/10" />
        <StatCard title="تم التعيين" value={hired} colorClass="text-emerald-600 dark:text-emerald-400" bgClass="bg-emerald-50 dark:bg-emerald-500/10" />
      </div>

      {/* 2. Recruitment Pipeline (Kanban) */}
      <motion.div 
        variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
        className="bg-white dark:bg-[#0B1120] rounded-2xl shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/60 p-6"
      >
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-200 mb-6 flex items-center gap-2">
          مسار التوظيف (Recruitment Pipeline)
        </h2>
        <div className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar">
          {STAGES.map(stage => (
            <div 
              key={stage} 
              className="flex-1 min-w-[250px] bg-slate-50 dark:bg-[#0B1120] rounded-xl p-4 border border-slate-100 dark:border-slate-800/60"
              onDrop={(e) => handleDrop(e, stage)}
              onDragOver={handleDragOver}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-800 dark:text-slate-300">{stage}</h3>
                <span className="bg-white dark:bg-[#0B1120] text-slate-500 text-xs py-1 px-2 rounded-md shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/60">
                  {validResults.filter(r => r.stage === stage).length}
                </span>
              </div>
              <div className="space-y-3">
                {validResults.filter(r => r.stage === stage).map(candidate => (
                  <div 
                    key={candidate.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, candidate.id)}
                    className="bg-white dark:bg-[#020817] p-3 rounded-lg shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/60 cursor-grab active:cursor-grabbing hover:border-blue-300 dark:hover:border-blue-500/50 transition-colors"
                  >
                    <div className="font-medium text-sm text-slate-900 dark:text-slate-200 mb-1">{candidate.candidateName}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mb-2 line-clamp-1">
                      {profiles.find(p => p.id === candidate.profileId)?.title || 'Unknown Role'}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className={cn(
                        "text-[10px] px-2 py-0.5 rounded-full font-medium",
                        candidate.score >= 8 ? "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400" :
                        candidate.score >= 6 ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400" :
                        "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400"
                      )}>
                        Score: {candidate.score}/10
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <div className="flex flex-col gap-8">
        {/* 3. Top Candidates */}
        <motion.div 
          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
          className="w-full bg-white dark:bg-[#0B1120] rounded-2xl shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/60 p-6 flex flex-col"
        >
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-200 mb-6 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500" />
            أفضل المرشحين
          </h2>
          <div className="space-y-4 flex-1">
            {topCandidates.length > 0 ? topCandidates.map((candidate, idx) => (
              <div key={candidate.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-800/60">
                <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-sm shrink-0">
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-900 dark:text-slate-200 truncate">{candidate.candidateName}</div>
                  <div className="text-xs text-slate-500 truncate">{profiles.find(p => p.id === candidate.profileId)?.title}</div>
                </div>
                <div className="text-sm font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 px-2 py-1 rounded-md flex flex-col items-center">
                  <span>{candidate.score}/10</span>
                  <span className="text-[10px] text-blue-600 dark:text-blue-400">{candidate.matchPercentage}%</span>
                </div>
              </div>
            )) : (
              <p className="text-sm text-slate-500 text-center py-4">لم يتم تقييم أي مرشحين بعد.</p>
            )}
          </div>
          
          {topCandidates.length > 0 && (
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60 relative">
              <button
                onClick={() => setShowShareOptions(!showShareOptions)}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-100 hover:bg-blue-50 dark:bg-[#0B1120] dark:hover:bg-slate-800/30 text-blue-600 dark:text-blue-400 rounded-xl text-sm font-medium transition-colors border border-transparent dark:border-slate-800/60"
              >
                <Share2 className="w-4 h-4" />
                Share Shortlist
              </button>

              <AnimatePresence>
                {showShareOptions && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-[#0B1120] rounded-xl shadow-lg dark:shadow-none border border-slate-200 dark:border-slate-800/60 overflow-hidden z-10"
                  >
                    <div className="flex flex-col">
                      <button
                        onClick={() => handleShare('linkedin')}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/30 text-slate-800 dark:text-slate-300 text-sm transition-colors text-right"
                      >
                        <Linkedin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        مشاركة عبر LinkedIn
                      </button>
                      <button
                        onClick={() => handleShare('whatsapp')}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/30 text-slate-800 dark:text-slate-300 text-sm transition-colors border-t border-slate-100 dark:border-slate-800/60 text-right"
                      >
                        <MessageCircle className="w-4 h-4 text-[#25D366]" />
                        مشاركة عبر WhatsApp
                      </button>
                      <button
                        onClick={() => handleShare('email')}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/30 text-slate-800 dark:text-slate-300 text-sm transition-colors border-t border-slate-100 dark:border-slate-800/60 text-right"
                      >
                        <Mail className="w-4 h-4 text-slate-500" />
                        مشاركة عبر Email
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>

        {/* 4. Recent CV Uploads */}
        <motion.div 
          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
          className="w-full bg-white dark:bg-[#0B1120] rounded-2xl shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/60 p-6"
        >
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-200 mb-6 flex items-center gap-2">
            أحدث السير الذاتية المرفوعة
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800/60">
                  <th className="pb-3 pr-2">اسم المرشح</th>
                  <th className="pb-3">الوظيفة</th>
                  <th className="pb-3">التقييم والتوافق</th>
                  <th className="pb-3">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {recentUploads.length > 0 ? recentUploads.map(candidate => (
                  <tr key={candidate.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 pr-2">
                      <div className="font-medium text-sm text-slate-900 dark:text-slate-200">{candidate.candidateName}</div>
                    </td>
                    <td className="py-3 text-sm text-slate-700 dark:text-slate-400">
                      {profiles.find(p => p.id === candidate.profileId)?.title || 'Unknown'}
                    </td>
                    <td className="py-3">
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-300">{candidate.score}/10</span>
                        <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">{candidate.matchPercentage}% توافق</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="text-xs px-2 py-1 rounded-full bg-slate-100 dark:bg-[#0B1120] text-slate-700 dark:text-slate-300 font-medium border border-slate-200 dark:border-slate-800/60">
                        {candidate.stage}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-sm text-slate-500">لا توجد سير ذاتية حديثة.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>

      {/* 5. AI Insights */}
      <motion.div 
        variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
        className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-2xl shadow-sm dark:shadow-none border border-blue-100 dark:border-blue-900/30 p-6"
      >
        <h2 className="text-lg font-bold text-blue-900 dark:text-blue-100 mb-4 flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          ملاحظات الذكاء الاصطناعي (AI Insights)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {getInsights().map((insight, idx) => (
            <div key={idx} className="bg-white/60 dark:bg-[#0B1120]/60 backdrop-blur-sm p-4 rounded-xl border border-white/20 dark:border-slate-800/50">
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                {insight}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function StatCard({ title, value, colorClass, bgClass }: any) {
  return (
    <motion.div 
      variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
      className="bg-white dark:bg-[#0B1120] rounded-2xl p-5 shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/60 flex items-center gap-4"
    >
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-200">{value}</h3>
      </div>
    </motion.div>
  );
}
