import React, { useState, useEffect } from 'react';
import { EvaluationResult } from '../types';
import { User, Star, FileText, Loader2, AlertCircle, CheckCircle2, Mail, MessageCircle, Copy, Check, Mic, Download, Share2, Linkedin } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface ResultCardProps {
  result: EvaluationResult;
  jobTitle: string;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result, jobTitle }) => {
  const [activeTab, setActiveTab] = useState<'none' | 'messages' | 'questions' | 'evaluation' | 'cv'>('none');
  const [messageType, setMessageType] = useState<'email' | 'whatsapp'>('email');
  const [copied, setCopied] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Uploading CVs...');
  const [progress, setProgress] = useState(0);
  const [evaluationScores, setEvaluationScores] = useState<Record<number, string>>({});

  const isPending = result.status === 'pending';
  const isError = result.status === 'error';
  const isSuccess = result.status === 'success';
  const isAccepted = result.score >= 7;

  useEffect(() => {
    if (isPending) {
      setProgress(0);
      setLoadingMessage('Uploading CVs...');

      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 95) return 95;
          return prev + 5;
        });
      }, 300);

      const timers = [
        setTimeout(() => setLoadingMessage('AI is analyzing the candidates...'), 2000),
        setTimeout(() => setLoadingMessage('Preparing results...'), 5000)
      ];
      return () => {
        clearInterval(interval);
        timers.forEach(clearTimeout);
      };
    } else if (isSuccess) {
      setProgress(100);
      setLoadingMessage('Analysis completed');
    }
  }, [isPending, isSuccess]);

  const renderProgressBar = (percent: number) => {
    const totalBlocks = 10;
    const filledBlocks = Math.round((percent / 100) * totalBlocks);
    const emptyBlocks = totalBlocks - filledBlocks;
    return `${'█'.repeat(filledBlocks)}${'░'.repeat(emptyBlocks)} ${percent}%`;
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-blue-600 bg-blue-50 border-blue-200 dark:text-blue-400 dark:bg-blue-500/10 dark:border-blue-500/20';
    if (score >= 7) return 'text-amber-600 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-500/10 dark:border-amber-500/20';
    return 'text-rose-600 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-500/10 dark:border-rose-500/20';
  };

  const scoreColorClass = isSuccess ? getScoreColor(result.score) : 'text-slate-400 bg-slate-100 border-slate-200 dark:text-slate-500 dark:bg-slate-900 dark:border-slate-800';

  const generateMessage = (type: 'email' | 'whatsapp') => {
    const name = result.candidateName !== 'غير معروف' ? result.candidateName : 'عزيزي المرشح';
    
    if (isAccepted) {
      if (type === 'email') {
        return `مرحباً ${name}،\n\nيسعدنا إخبارك بأنه تم ترشيحك للمرحلة التالية لوظيفة "${jobTitle}".\nلقد أثارت سيرتك الذاتية إعجابنا، ونود دعوتك لإجراء مقابلة عمل لمناقشة خبراتك بشكل أعمق.\n\nيرجى إعلامنا بالوقت المناسب لك خلال هذا الأسبوع لإجراء المقابلة.\n\nمع أطيب التحيات،\nفريق الموارد البشرية`;
      } else {
        return `مرحباً ${name}،\nيسعدنا تواصلنا معك من قسم الموارد البشرية. تم ترشيحك لمقابلة عمل لوظيفة "${jobTitle}".\nمتى يكون الوقت المناسب للاتصال بك لتحديد موعد المقابلة؟`;
      }
    } else {
      if (type === 'email') {
        return `مرحباً ${name}،\n\nنشكرك على وقتك واهتمامك بالانضمام لفريقنا لوظيفة "${jobTitle}".\nبعد المراجعة الدقيقة لسيرتك الذاتية، نأسف لإخبارك بأننا لن نتمكن من المضي قدماً في طلبك في الوقت الحالي، حيث أننا نبحث عن متطلبات مختلفة قليلاً لهذه الوظيفة.\n\nسنحتفظ ببياناتك في قاعدة بياناتنا للتواصل معك في حال توفرت فرص مناسبة لخبراتك في المستقبل.\n\nنتمنى لك كل التوفيق في مسيرتك المهنية.\n\nمع أطيب التحيات،\nفريق الموارد البشرية`;
      } else {
        return `مرحباً ${name}،\nنشكرك على وقتك واهتمامك بالتقديم على وظيفة "${jobTitle}".\nنعتذر عن عدم قبول طلبك في هذه المرحلة، وسنحتفظ ببياناتك للفرص المستقبلية.\nنتمنى لك التوفيق في مسيرتك المهنية.`;
      }
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateMessage(messageType));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPDF = async () => {
    setIsGeneratingPDF(true);
    // Give React a moment to render the hidden div
    setTimeout(async () => {
      const element = document.getElementById(`pdf-report-${result.id}`);
      if (!element) {
        setIsGeneratingPDF(false);
        return;
      }

      try {
        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          logging: false,
          windowWidth: 800,
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        let heightLeft = pdfHeight;
        let position = 0;
        const pageHeight = pdf.internal.pageSize.getHeight();

        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;

        while (heightLeft > 0) {
          position = heightLeft - pdfHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
          heightLeft -= pageHeight;
        }

        pdf.save(`${result.candidateName.replace(/\s+/g, '_')}_Report.pdf`);
      } catch (error) {
        console.error('Error generating PDF:', error);
      } finally {
        setIsGeneratingPDF(false);
      }
    }, 100);
  };

  const shareText = `مرحباً، أود مشاركة تقييم المرشح "${result.candidateName}" لوظيفة "${jobTitle}".
التقييم: ${result.score}/10
التوافق: ${result.matchPercentage}%
التوصية: ${result.hiringRecommendation}
أهم المهارات: ${result.keySkills?.join('، ')}`;

  const handleShare = (platform: 'email' | 'whatsapp' | 'linkedin') => {
    const encodedText = encodeURIComponent(shareText);
    const currentUrl = encodeURIComponent(window.location.href);
    
    if (platform === 'email') {
      window.open(`mailto:?subject=Candidate Report: ${result.candidateName}&body=${encodedText}`, '_blank');
    } else if (platform === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodedText}`, '_blank');
    } else if (platform === 'linkedin') {
      // Since LinkedIn share requires a URL, we'll try to share the current URL with text,
      // or just open LinkedIn messaging if they want to send it directly.
      // Using the standard share URL:
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${currentUrl}`, '_blank');
      // Note: LinkedIn might not pick up the text without og:tags, but it's the standard way.
    }
    setShowShareOptions(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-[#0B1120] rounded-2xl shadow-sm dark:shadow-none border border-slate-200 dark:border-slate-800/60 overflow-hidden flex flex-col transition-colors"
    >
      {/* Header */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800/60 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 shrink-0">
            {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <User className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-slate-200 line-clamp-1">
              {isPending ? 'جاري التقييم...' : isError ? 'حدث خطأ' : result.candidateName}
            </h3>
            <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
              <FileText className="w-3 h-3" />
              <span className="line-clamp-1" dir="ltr">{result.fileName}</span>
            </div>
          </div>
        </div>
        
        {/* Score Badge */}
        <div className="flex items-center gap-4 shrink-0">
          {!isPending && !isError && (
            <div className="flex flex-col items-end justify-center">
              <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">التوافق</span>
              <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{result.matchPercentage}%</span>
            </div>
          )}
          <div className={cn("flex flex-col items-center justify-center w-14 h-14 rounded-xl border", scoreColorClass)}>
            {isPending ? (
              <span className="text-xs font-medium">...</span>
            ) : isError ? (
              <AlertCircle className="w-6 h-6" />
            ) : (
              <>
                <span className="text-lg font-bold leading-none">{result.score}</span>
                <span className="text-[10px] font-medium mt-0.5">/ 10</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        {isPending ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 py-8 space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-slate-50 dark:text-slate-50" />
            <p className="text-sm font-medium" dir="ltr">{loadingMessage}</p>
            <p className="text-xs font-mono text-blue-600 dark:text-blue-400 tracking-widest" dir="ltr">
              {renderProgressBar(progress)}
            </p>
          </div>
        ) : isError ? (
          <div className="flex-1 flex flex-col items-center justify-center text-rose-500 dark:text-rose-400 py-8 space-y-3">
            <AlertCircle className="w-8 h-8" />
            <p className="text-sm text-center px-4">{result.errorMessage}</p>
          </div>
        ) : (
          <div className="space-y-6 flex-1 flex flex-col pr-1">
            {/* Main Overview Section */}
            <div className="bg-slate-50 dark:bg-slate-800/30 rounded-2xl p-5 border border-slate-100 dark:border-slate-800/60">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                الملخص التنفيذي
              </h4>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-4">
                {result.summary}
              </p>
              
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-700/50">
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">الخبرة</span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{result.yearsOfExperience}</span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">التعليم</span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{result.education}</span>
                </div>
              </div>
            </div>

            {/* Score Breakdown (if available) */}
            {result.scoreBreakdown && (
              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-3">تفصيل التقييم</h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800/60 rounded-xl p-3 text-center">
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">المهارات</span>
                    <span className="text-lg font-bold text-blue-600 dark:text-blue-400" dir="ltr">{result.scoreBreakdown.skills}/5</span>
                  </div>
                  <div className="bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800/60 rounded-xl p-3 text-center">
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">الخبرة</span>
                    <span className="text-lg font-bold text-blue-600 dark:text-blue-400" dir="ltr">{result.scoreBreakdown.experience}/3</span>
                  </div>
                  <div className="bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800/60 rounded-xl p-3 text-center">
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">التعليم</span>
                    <span className="text-lg font-bold text-blue-600 dark:text-blue-400" dir="ltr">{result.scoreBreakdown.education}/2</span>
                  </div>
                </div>
              </div>
            )}

            {/* Key Skills */}
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-3">المهارات الأساسية</h4>
              <div className="flex flex-wrap gap-2">
                {(Array.isArray(result.keySkills) ? result.keySkills : [result.keySkills]).filter(Boolean).map((skill, idx) => (
                  <span key={idx} className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-xs font-medium rounded-lg border border-blue-100 dark:border-blue-800/30">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Detailed Analysis */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">التحليل التفصيلي</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl p-4">
                  <h5 className="text-sm font-bold text-emerald-800 dark:text-emerald-400 mb-3 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> نقاط القوة
                  </h5>
                  <ul className="space-y-2">
                    {(Array.isArray(result.strengths) ? result.strengths : [result.strengths]).filter(Boolean).map((strength, idx) => (
                      <li key={idx} className="text-sm text-slate-800 dark:text-slate-200 flex items-start gap-2">
                        <span className="text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0">•</span>
                        <span className="leading-relaxed">{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-xl p-4">
                  <h5 className="text-sm font-bold text-rose-800 dark:text-rose-400 mb-3 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" /> نقاط الضعف
                  </h5>
                  <ul className="space-y-2">
                    {(Array.isArray(result.weaknesses) ? result.weaknesses : [result.weaknesses]).filter(Boolean).map((weakness, idx) => (
                      <li key={idx} className="text-sm text-slate-800 dark:text-slate-200 flex items-start gap-2">
                        <span className="text-rose-600 dark:text-rose-400 mt-0.5 shrink-0">•</span>
                        <span className="leading-relaxed">{weakness}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl p-4">
                <h5 className="text-sm font-bold text-amber-800 dark:text-amber-400 mb-2 flex items-center gap-1.5">
                  <Star className="w-4 h-4" /> إمكانيات التطور
                </h5>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {result.growthPotential}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800/60 rounded-xl p-4">
                <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">سبب التقييم</h5>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {result.reasonForScore}
                </p>
              </div>
            </div>

            {/* Hiring Recommendation */}
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-200 dark:border-slate-800/60">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">التوصية النهائية:</span>
              <span className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-bold shadow-sm",
                result.hiringRecommendation === 'Strong Fit' ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400" :
                result.hiringRecommendation === 'Potential Fit' ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400" :
                "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400"
              )}>
                {result.hiringRecommendation}
              </span>
            </div>
            
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60 mt-auto">
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const prompt = `هل المرشح "${result.candidateName}" مناسب؟ واقترح أسئلة انترفيو له.`;
                    window.dispatchEvent(new CustomEvent('open-ai-chat', { detail: { initialMessage: prompt } }));
                  }}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-xl text-sm font-medium transition-colors"
                >
                  <span className="text-lg">🤖</span> Ask AI
                </button>
                <button
                  onClick={() => setActiveTab(activeTab === 'messages' ? 'none' : 'messages')}
                  className={cn(
                    "flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border",
                    activeTab === 'messages' 
                      ? "bg-slate-100 border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-[#0B1120] dark:border-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800/50"
                  )}
                >
                  <Mail className="w-4 h-4" />
                  رسائل
                </button>
                <button
                  onClick={() => setActiveTab(activeTab === 'questions' ? 'none' : 'questions')}
                  className={cn(
                    "flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border",
                    activeTab === 'questions' 
                      ? "bg-slate-100 border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-[#0B1120] dark:border-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800/50"
                  )}
                >
                  <Mic className="w-4 h-4" />
                  أسئلة
                </button>
                <button
                  onClick={() => setActiveTab(activeTab === 'evaluation' ? 'none' : 'evaluation')}
                  className={cn(
                    "flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border",
                    activeTab === 'evaluation' 
                      ? "bg-slate-100 border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-[#0B1120] dark:border-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800/50"
                  )}
                >
                  <FileText className="w-4 h-4" />
                  تقييم
                </button>
                <button
                  onClick={() => setActiveTab(activeTab === 'cv' ? 'none' : 'cv')}
                  className={cn(
                    "flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border",
                    activeTab === 'cv' 
                      ? "bg-slate-100 border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-[#0B1120] dark:border-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800/50"
                  )}
                >
                  <FileText className="w-4 h-4" />
                  السيرة الذاتية
                </button>
              </div>
            </div>

            {/* Expandable Section */}
            <AnimatePresence mode="wait">
              {activeTab === 'messages' && (
                <motion.div
                  key="messages"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800/60 mt-1">
                    <div className="flex gap-1 mb-3 bg-slate-100 dark:bg-[#0B1120] p-1 rounded-lg">
                      <button
                        onClick={() => setMessageType('email')}
                        className={cn(
                          "flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-medium rounded-md transition-all",
                          messageType === 'email'
                            ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 shadow-sm"
                            : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-300"
                        )}
                      >
                        <Mail className="w-3.5 h-3.5" /> Email
                      </button>
                      <button
                        onClick={() => setMessageType('whatsapp')}
                        className={cn(
                          "flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-medium rounded-md transition-all",
                          messageType === 'whatsapp'
                            ? "bg-[#25D366]/10 text-[#128C7E] dark:text-[#25D366] shadow-sm"
                            : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-300"
                        )}
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                      </button>
                    </div>
                    
                    <div className="relative group">
                      <textarea
                        readOnly
                        value={generateMessage(messageType)}
                        className="w-full h-32 p-3 text-sm bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800/60 rounded-xl text-slate-800 dark:text-slate-300 resize-none focus:outline-none hide-scrollbar"
                      />
                      <button
                        onClick={handleCopy}
                        className="absolute top-2 left-2 p-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 shadow-sm transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="نسخ النص"
                      >
                        {copied ? <Check className="w-4 h-4 text-blue-600 dark:text-blue-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'questions' && (
                <motion.div
                  key="questions"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800/60 mt-1">
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1">
                      <Mic className="w-3.5 h-3.5" />
                      أسئلة المقابلة المقترحة
                    </h4>
                    <ul className="space-y-2">
                      {result.interviewQuestions && (Array.isArray(result.interviewQuestions) ? result.interviewQuestions : [result.interviewQuestions]).filter(Boolean).length > 0 ? (
                        (Array.isArray(result.interviewQuestions) ? result.interviewQuestions : [result.interviewQuestions]).filter(Boolean).map((q, idx) => (
                          <li key={idx} className="text-sm text-slate-800 dark:text-slate-300 flex items-start gap-2 bg-slate-100 dark:bg-[#0B1120] p-2.5 rounded-lg border border-slate-100 dark:border-slate-800/60">
                            <span className="text-blue-600 dark:text-blue-400 font-bold shrink-0">{idx + 1}.</span>
                            <span className="leading-relaxed">{q}</span>
                          </li>
                        ))
                      ) : (
                        <li className="text-sm text-slate-500 dark:text-slate-400 italic">لا توجد أسئلة مقترحة حالياً.</li>
                      )}
                    </ul>
                  </div>
                </motion.div>
              )}

              {activeTab === 'evaluation' && (
                <motion.div
                  key="evaluation"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800/60 mt-1">
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" />
                      نموذج التقييم (Evaluation Form)
                    </h4>
                    <div className="bg-slate-100 dark:bg-[#0B1120] rounded-xl border border-slate-200 dark:border-slate-800/60 overflow-hidden">
                      <table className="w-full text-right text-sm">
                        <thead>
                          <tr className="bg-slate-100 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800/60">
                            <th className="px-4 py-2 font-semibold text-slate-700 dark:text-slate-300">المعيار (Skill)</th>
                            <th className="px-4 py-2 font-semibold text-slate-700 dark:text-slate-300 w-24 text-center">الدرجة</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                          {result.interviewCriteria && (Array.isArray(result.interviewCriteria) ? result.interviewCriteria : [result.interviewCriteria]).filter(Boolean).length > 0 ? (
                            <>
                              {(Array.isArray(result.interviewCriteria) ? result.interviewCriteria : [result.interviewCriteria]).filter(Boolean).map((criteria, idx) => (
                                <tr key={idx}>
                                  <td className="px-4 py-3 text-slate-800 dark:text-slate-300">{criteria}</td>
                                  <td className="px-4 py-3 text-center flex items-center justify-center gap-1">
                                    <input
                                      type="number"
                                      min="0"
                                      max="10"
                                      value={evaluationScores[idx] !== undefined ? evaluationScores[idx] : ''}
                                      onChange={(e) => setEvaluationScores(prev => ({ ...prev, [idx]: e.target.value }))}
                                      className="w-12 h-8 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-center text-sm focus:outline-none focus:border-blue-500 dark:focus:border-blue-400"
                                    />
                                    <span className="text-xs text-slate-400 dark:text-slate-500">/10</span>
                                  </td>
                                </tr>
                              ))}
                              <tr className="bg-slate-50 dark:bg-slate-800/30 font-semibold">
                                <td className="px-4 py-3 text-slate-900 dark:text-slate-200 text-left">إجمالي التقييم:</td>
                                <td className="px-4 py-3 text-center text-blue-600 dark:text-blue-400">
                                  {Object.values(evaluationScores).reduce((sum, val) => sum + (Number(val) || 0), 0)} / {(Array.isArray(result.interviewCriteria) ? result.interviewCriteria : [result.interviewCriteria]).filter(Boolean).length * 10}
                                </td>
                              </tr>
                            </>
                          ) : (
                            <tr>
                              <td colSpan={2} className="px-4 py-3 text-slate-500 dark:text-slate-400 italic text-center">لا توجد معايير مقترحة.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'cv' && (
                <motion.div
                  key="cv"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800/60 mt-1">
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" />
                      النص الأصلي للسيرة الذاتية
                    </h4>
                    <div className="bg-slate-50 dark:bg-[#0B1120] rounded-xl border border-slate-200 dark:border-slate-800/60 p-4 max-h-64 overflow-y-auto custom-scrollbar">
                      <pre className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans leading-relaxed text-right" dir="auto">
                        {result.originalText || 'النص الأصلي غير متوفر.'}
                      </pre>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-col gap-2 mt-4">
              <button
                onClick={handleDownloadPDF}
                disabled={isGeneratingPDF}
                className="w-full flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-sm font-medium transition-colors"
              >
                {isGeneratingPDF ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                📄 Download Candidate Report
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowShareOptions(!showShareOptions)}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/50 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400 rounded-xl text-sm font-medium transition-colors border border-transparent dark:border-slate-800/60"
                >
                  <Share2 className="w-4 h-4" />
                  📤 Share Report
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
                          className="flex items-center gap-3 px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-300 text-sm transition-colors text-right"
                        >
                          <Linkedin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          مشاركة عبر LinkedIn
                        </button>
                        <button
                          onClick={() => handleShare('whatsapp')}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-300 text-sm transition-colors border-t border-slate-100 dark:border-slate-800/60 text-right"
                        >
                          <MessageCircle className="w-4 h-4 text-[#25D366]" />
                          مشاركة عبر WhatsApp
                        </button>
                        <button
                          onClick={() => handleShare('email')}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-300 text-sm transition-colors border-t border-slate-100 dark:border-slate-800/60 text-right"
                        >
                          <Mail className="w-4 h-4 text-slate-500" />
                          مشاركة عبر Email
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Hidden PDF Report Template */}
      {isSuccess && (
        <div className="absolute top-[-9999px] left-[-9999px] opacity-0 pointer-events-none">
          <div
            id={`pdf-report-${result.id}`}
            className="w-[800px] bg-white text-slate-900 p-10 font-sans"
            dir="ltr"
          >
            <h1 className="text-3xl font-bold text-slate-900 mb-8 border-b-2 border-slate-200 pb-4">
              Candidate Analysis Report
            </h1>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-3 border-b border-slate-100 pb-2">Candidate Information</h2>
              <div className="grid grid-cols-1 gap-2 text-slate-800">
                <p><span className="font-semibold w-64 inline-block">Name:</span> <span dir="auto">{result.candidateName}</span></p>
                <p><span className="font-semibold w-64 inline-block">Position Applied For:</span> <span dir="auto">{jobTitle}</span></p>
                <p><span className="font-semibold w-64 inline-block">Estimated Years of Experience:</span> <span dir="auto">{result.yearsOfExperience}</span></p>
              </div>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-3 border-b border-slate-100 pb-2">Match Score</h2>
              <p className="text-slate-800 mb-2">
                <span className="font-semibold">Overall Match Score:</span> <span className="font-bold text-blue-600 text-lg">{result.score}/10</span> <span className="text-slate-500 ml-1">({result.matchPercentage}%)</span>
              </p>
              {result.scoreBreakdown && (
                <div className="bg-slate-100 p-4 rounded-lg border border-slate-200 mt-3">
                  <h3 className="font-semibold text-slate-900 mb-2">Score Breakdown</h3>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-slate-500 block">Skills Match</span>
                      <span className="font-semibold text-slate-900">{result.scoreBreakdown.skills} / 5</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Experience Match</span>
                      <span className="font-semibold text-slate-900">{result.scoreBreakdown.experience} / 3</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Education Match</span>
                      <span className="font-semibold text-slate-900">{result.scoreBreakdown.education} / 2</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-3 border-b border-slate-100 pb-2">Professional Summary</h2>
              <p className="text-slate-800 leading-relaxed" dir="auto">{result.summary}</p>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-3 border-b border-slate-100 pb-2">Key Skills</h2>
              <ul className="list-disc pl-6 text-slate-800 space-y-1" dir="auto">
                {(Array.isArray(result.keySkills) ? result.keySkills : [result.keySkills]).filter(Boolean).map((skill, idx) => <li key={idx}>{skill}</li>)}
              </ul>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-3 border-b border-slate-100 pb-2">Strengths</h2>
              <ul className="list-disc pl-6 text-slate-800 space-y-1" dir="auto">
                {(Array.isArray(result.strengths) ? result.strengths : [result.strengths]).filter(Boolean).map((strength, idx) => <li key={idx}>{strength}</li>)}
              </ul>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-3 border-b border-slate-100 pb-2">Missing or Weak Areas</h2>
              <ul className="list-disc pl-6 text-slate-800 space-y-1" dir="auto">
                {(Array.isArray(result.weaknesses) ? result.weaknesses : [result.weaknesses]).filter(Boolean).map((weakness, idx) => <li key={idx}>{weakness}</li>)}
              </ul>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-3 border-b border-slate-100 pb-2">Suggested Interview Questions</h2>
              <ol className="list-decimal pl-6 text-slate-800 space-y-2" dir="auto">
                {(Array.isArray(result.interviewQuestions) ? result.interviewQuestions : [result.interviewQuestions]).filter(Boolean).map((q, idx) => <li key={idx}>{q}</li>)}
              </ol>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-3 border-b border-slate-100 pb-2">AI Recommendation</h2>
              <p className="text-slate-800 mb-3">Based on the analysis, this candidate is:</p>
              <div className="space-y-2 text-slate-800">
                <div className="flex items-center gap-2">
                  <div className={`w-4 h-4 border rounded-sm flex items-center justify-center ${result.hiringRecommendation === 'Strong Fit' ? 'bg-blue-600 border-blue-600' : 'border-gray-400'}`}>
                    {result.hiringRecommendation === 'Strong Fit' && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span>Highly Suitable</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-4 h-4 border rounded-sm flex items-center justify-center ${result.hiringRecommendation === 'Potential Fit' ? 'bg-blue-600 border-blue-600' : 'border-gray-400'}`}>
                    {result.hiringRecommendation === 'Potential Fit' && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span>Moderately Suitable</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-4 h-4 border rounded-sm flex items-center justify-center ${result.hiringRecommendation === 'Not a Good Fit' ? 'bg-blue-600 border-blue-600' : 'border-gray-400'}`}>
                    {result.hiringRecommendation === 'Not a Good Fit' && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span>Not Suitable</span>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-3 border-b border-slate-100 pb-2">Additional Notes</h2>
              <p className="text-slate-800 leading-relaxed" dir="auto">{result.reasonForScore}</p>
            </div>

            {Object.keys(evaluationScores).length > 0 && (
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-3 border-b border-slate-100 pb-2">Interview Evaluation</h2>
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200">
                      <th className="px-4 py-2 font-semibold text-slate-700">Skill / Criteria</th>
                      <th className="px-4 py-2 font-semibold text-slate-700 w-24 text-center">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {(Array.isArray(result.interviewCriteria) ? result.interviewCriteria : [result.interviewCriteria]).filter(Boolean).map((criteria, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2 text-slate-800">{criteria}</td>
                        <td className="px-4 py-2 text-center font-semibold text-slate-900">
                          {evaluationScores[idx] || '-'} / 10
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-bold">
                      <td className="px-4 py-2 text-slate-900 text-right">Total Score:</td>
                      <td className="px-4 py-2 text-center text-blue-600">
                        {Object.values(evaluationScores).reduce((sum, val) => sum + (Number(val) || 0), 0)} / {((Array.isArray(result.interviewCriteria) ? result.interviewCriteria : [result.interviewCriteria]).filter(Boolean).length || 0) * 10}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}
