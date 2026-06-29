import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock, ChevronLeft, ChevronRight, Flag, RotateCcw, Send,
  AlertTriangle, Maximize, Minimize, List, Grid, GraduationCap, CheckCircle2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchExamQuestions, updateLocalAnswer, submitExam, logAntiCheatEvent, clearExamState } from '../../slices/examSlice';
import api from '../../services/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function ExamInterface() {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { testInfo, questions, answers, currentQuestionIndex, loading, submitting, timeRemaining, currentSubmission } = useSelector(state => state.exam);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showPalette, setShowPalette] = useState(true);
  const autoSaveTimerRef = useRef(null);
  const timerRef = useRef(null);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    dispatch(fetchExamQuestions(submissionId));
    return () => {
      dispatch(clearExamState());
      if (autoSaveTimerRef.current) clearInterval(autoSaveTimerRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [submissionId, dispatch]);

  useEffect(() => {
    if (timeRemaining <= 0 || !testInfo) return;
    timerRef.current = setInterval(() => {
      dispatch({ type: 'exam/setTimeRemaining', payload: timeRemaining - 1 });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [timeRemaining, testInfo, dispatch]);

  useEffect(() => {
    if (timeRemaining === 0 && testInfo?.settings?.autoSubmit) {
      handleSubmit(true);
    }
  }, [timeRemaining, testInfo]);

  useEffect(() => {
    if (!currentSubmission) return;
    autoSaveTimerRef.current = setInterval(async () => {
      try {
        const answersArray = Object.entries(answers).map(([questionId, data]) => ({ questionId, ...data }));
        if (answersArray.length > 0) {
          await api.put(`/submissions/auto-save/${currentSubmission._id}`, { answers: answersArray });
        }
      } catch (error) {
        console.error('Auto-save failed');
      }
    }, 30000);
    return () => clearInterval(autoSaveTimerRef.current);
  }, [currentSubmission, answers]);

  useEffect(() => {
    if (!testInfo?.settings?.tabSwitchDetection) return;
    const handleVisibilityChange = () => {
      if (document.hidden) {
        dispatch(logAntiCheatEvent({ registrationId: currentSubmission?.registration, event: 'tab_switch', details: `Tab switch at ${new Date().toISOString()}` }));
        toast.error('Tab switch detected and logged!');
      }
    };
    const handleBlur = () => {
      dispatch(logAntiCheatEvent({ registrationId: currentSubmission?.registration, event: 'window_blur', details: `Window blur at ${new Date().toISOString()}` }));
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [testInfo, currentSubmission, dispatch]);

  useEffect(() => {
    const handleBeforeUnload = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const handleOptionSelect = (questionId, optionText) => {
    const question = questions.find(q => q._id === questionId);
    const currentSelected = answers[questionId]?.selectedOptions || [];
    let newSelected;
    if (question?.type === 'mcq_multiple') {
      newSelected = currentSelected.includes(optionText)
        ? currentSelected.filter(o => o !== optionText)
        : [...currentSelected, optionText];
    } else {
      newSelected = [optionText];
    }
    dispatch(updateLocalAnswer({ questionId, selectedOptions: newSelected }));
  };

  const handleTextAnswer = (questionId, text) => {
    dispatch(updateLocalAnswer({ questionId, textAnswer: text }));
  };

  const handleMarkForReview = (questionId) => {
    const current = answers[questionId]?.isMarkedForReview || false;
    dispatch(updateLocalAnswer({ questionId, isMarkedForReview: !current }));
  };

  const handleClearAnswer = (questionId) => {
    dispatch(updateLocalAnswer({ questionId, selectedOptions: [], textAnswer: '' }));
  };

  const handleSubmit = async (autoSubmitted = false) => {
    if (submitting) return;
    const result = await dispatch(submitExam({ submissionId, autoSubmitted }));
    if (submitExam.fulfilled.match(result)) {
      if (autoSubmitted) toast.success('Exam auto-submitted due to timer expiry');
      navigate(`/exam/result/${submissionId}`);
    } else {
      toast.error(result.payload || 'Failed to submit');
    }
  };

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return h > 0 ? `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}` : `${m}:${s.toString().padStart(2, '0')}`;
  };

  const getQuestionStatus = (index) => {
    const q = questions[index];
    if (!q) return 'unvisited';
    const a = answers[q._id];
    if (a?.isMarkedForReview) return 'marked';
    if (a?.visited && (a.selectedOptions?.length > 0 || a.textAnswer)) return 'answered';
    if (a?.visited) return 'visited';
    return 'unvisited';
  };

  const statusCounts = {
    answered: questions.filter((q, i) => getQuestionStatus(i) === 'answered').length,
    marked: questions.filter((q, i) => getQuestionStatus(i) === 'marked').length,
    visited: questions.filter((q, i) => getQuestionStatus(i) === 'visited').length,
    unvisited: questions.filter((q, i) => getQuestionStatus(i) === 'unvisited').length
  };

  if (loading || !questions.length) {
    return (
      <div className="min-h-screen bg-card flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestion?._id];
  const progress = questions.length > 0 ? ((currentQuestionIndex + 1) / questions.length) * 100 : 0;

  const timerColor = timeRemaining < 300 ? 'text-red-500' : timeRemaining < 600 ? 'text-amber-500' : 'text-foreground';

  return (
    <div className="min-h-screen bg-card flex flex-col">
      <div className="max-w-6xl mx-auto w-full">
        <header className="bg-card backdrop-blur-xl border-b border-border px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-4 h-4 text-foreground" />
            <div>
              <h1 className="text-sm font-semibold text-foreground truncate max-w-[180px] sm:max-w-none">{testInfo?.title}</h1>
              <p className="text-[10px] text-muted-foreground">Question {currentQuestionIndex + 1} of {questions.length}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <motion.div
              animate={timeRemaining < 300 ? { scale: [1, 1.05, 1] } : {}}
              transition={{ repeat: Infinity, duration: 2 }}
              className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl font-mono text-sm font-bold ${
                timeRemaining < 300 ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800' :
                timeRemaining < 600 ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800' :
                'bg-muted text-foreground border-border'
              }`}
            >
              <Clock className="w-4 h-4 text-foreground" />
              <span className="tabular-nums">{formatTime(timeRemaining)}</span>
            </motion.div>

            <button onClick={() => setShowPalette(!showPalette)} className="btn-ghost text-xs hidden lg:flex" title="Toggle palette">
              <Grid className="w-4 h-4 text-foreground" />
            </button>

            <button onClick={toggleFullscreen} className="btn-ghost text-xs hidden sm:flex" title="Toggle fullscreen">
              {isFullscreen ? <Minimize className="w-4 h-4 text-foreground" /> : <Maximize className="w-4 h-4 text-foreground" />}
            </button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowSubmitDialog(true)}
              className="btn-primary text-sm !px-4 !py-2"
            >
              <Send className="w-4 h-4 hidden sm:inline" /> Submit
            </motion.button>
          </div>
        </header>
      </div>

      <div className="flex-1 flex overflow-hidden max-w-6xl mx-auto w-full">
        <div className="flex-1 flex flex-col p-3 sm:p-6 overflow-y-auto bg-background">
          <div className="mb-4">
            <div className="relative h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-foreground rounded-full"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {currentQuestion && (
              <motion.div
                key={currentQuestion._id}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="card-premium p-4 sm:p-5 mb-4"
              >
                <div className="flex items-center gap-2 mb-4 flex-wrap">
                  <span className="badge-info text-xs font-medium">{currentQuestion.type.replace(/_/g, ' ')}</span>
                  <span className={`badge text-xs font-medium ${
                    currentQuestion.difficulty === 'easy' ? 'badge-success' :
                    currentQuestion.difficulty === 'hard' ? 'badge-danger' : 'badge-warning'
                  }`}>
                    {currentQuestion.difficulty}
                  </span>
                  <span className="badge-neutral text-xs font-medium">{currentQuestion.marks} mark{currentQuestion.marks > 1 ? 's' : ''}</span>
                  {currentQuestion.negativeMarks > 0 && (
                    <span className="badge-danger text-xs font-medium">-{currentQuestion.negativeMarks} neg</span>
                  )}
                </div>

                <p className="text-foreground text-sm sm:text-base leading-relaxed mb-4 font-medium">
                  {currentQuestion.questionText}
                </p>

                {['mcq_single', 'mcq_multiple', 'true_false'].includes(currentQuestion.type) ? (
                  <div className="space-y-2">
                    {currentQuestion.options.map((opt, i) => {
                      const isSelected = currentAnswer?.selectedOptions?.includes(opt.text);
                      return (
                        <motion.button
                          key={i}
                          whileHover={{ scale: 1.005 }}
                          whileTap={{ scale: 0.995 }}
                          onClick={() => handleOptionSelect(currentQuestion._id, opt.text)}
                          className={`w-full flex items-center gap-4 p-3 sm:p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                            isSelected
                              ? 'border-foreground bg-muted shadow-sm'
                              : 'border-border hover:border-border bg-background hover:shadow-sm'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all ${
                            isSelected ? 'bg-foreground text-background shadow-sm' : 'bg-muted text-muted-foreground'
                          }`}>
                            {String.fromCharCode(65 + i)}
                          </div>
                          <span className="text-sm sm:text-base text-foreground">{opt.text}</span>
                          {isSelected && (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 ml-auto flex-shrink-0" />
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                ) : (
                  <textarea
                    value={currentAnswer?.textAnswer || ''}
                    onChange={(e) => handleTextAnswer(currentQuestion._id, e.target.value)}
                    rows={currentQuestion.type === 'long_answer' || currentQuestion.type === 'descriptive' ? 10 : 4}
                    className="input-field resize-y"
                    placeholder="Type your answer here..."
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between gap-3 bg-card p-2 sm:p-3 rounded-2xl border border-border shadow-sm">
            <button
              onClick={() => {
                dispatch({ type: 'exam/setCurrentQuestion', payload: Math.max(0, currentQuestionIndex - 1) });
              }}
              disabled={currentQuestionIndex === 0}
              className="btn-secondary text-sm !px-4 !py-2"
            >
              <ChevronLeft className="w-4 h-4 text-foreground" /> Previous
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleClearAnswer(currentQuestion?._id)}
                disabled={!currentAnswer?.selectedOptions?.length && !currentAnswer?.textAnswer}
                className="btn-ghost text-xs !px-3 !py-2 text-muted-foreground"
                title="Clear answer"
              >
                <RotateCcw className="w-4 h-4 text-foreground" />
              </button>
              <button
                onClick={() => handleMarkForReview(currentQuestion?._id)}
                className={`btn-ghost text-xs !px-3 !py-2 ${currentAnswer?.isMarkedForReview ? 'text-amber-600 bg-amber-50 dark:bg-amber-900/20' : ''}`}
              >
                <Flag className="w-4 h-4 text-foreground" />
                {currentAnswer?.isMarkedForReview ? 'Unmark' : 'Review'}
              </button>
            </div>

            <button
              onClick={() => {
                const updated = { ...answers };
                if (updated[currentQuestion?._id]) {
                  updated[currentQuestion._id] = { ...updated[currentQuestion._id], visited: true };
                } else {
                  updated[currentQuestion._id] = { visited: true };
                }
                dispatch({ type: 'exam/setAnswers', payload: updated });
                dispatch({ type: 'exam/setCurrentQuestion', payload: Math.min(questions.length - 1, currentQuestionIndex + 1) });
              }}
              disabled={currentQuestionIndex === questions.length - 1}
              className="btn-primary text-sm !px-4 !py-2"
            >
              Next <ChevronRight className="w-4 h-4 text-foreground" />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showPalette && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 288, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="hidden lg:block border-l border-border bg-card backdrop-blur-xl overflow-hidden"
            >
              <div className="w-72 p-5">
                <h3 className="text-sm font-semibold text-foreground mb-5 flex items-center gap-2">
                  <Grid className="w-4 h-4 text-foreground" />
                  Question Palette
                </h3>

                <div className="flex flex-wrap gap-3 mb-5">
                  {[
                    { label: 'Answered', color: 'bg-emerald-500', count: statusCounts.answered },
                    { label: 'Marked', color: 'bg-amber-500', count: statusCounts.marked },
                    { label: 'Visited', color: 'bg-blue-500', count: statusCounts.visited },
                    { label: 'Unvisited', color: 'bg-muted-foreground', count: statusCounts.unvisited }
                  ].map(s => (
                    <div key={s.label} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <div className={`w-2.5 h-2.5 rounded ${s.color}`} />
                      {s.label} <span className="font-medium">({s.count})</span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {questions.map((q, i) => {
                    const status = getQuestionStatus(i);
                    const colors = {
                      answered: 'bg-emerald-500 text-white shadow-sm',
                      marked: 'bg-amber-500 text-white shadow-sm',
                      visited: 'bg-blue-500 text-white shadow-sm',
                      unvisited: 'bg-muted text-muted-foreground'
                    };
                    return (
                      <motion.button
                        key={q._id}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => dispatch({ type: 'exam/setCurrentQuestion', payload: i })}
                        className={`w-full aspect-square rounded-lg text-xs font-bold transition-all ${
                          i === currentQuestionIndex ? 'ring-2 ring-foreground ring-offset-2 dark:ring-offset-background' : ''
                        } ${colors[status]}`}
                      >
                        {i + 1}
                      </motion.button>
                    );
                  })}
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowSubmitDialog(true)}
                  className="btn-primary w-full mt-6 text-sm"
                >
                  <Send className="w-4 h-4 text-foreground" /> Submit Exam
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ConfirmDialog
        isOpen={showSubmitDialog}
        onClose={() => setShowSubmitDialog(false)}
        onConfirm={() => handleSubmit(false)}
        title="Submit Exam?"
        message={`You have answered ${statusCounts.answered} out of ${questions.length} questions. ${statusCounts.marked > 0 ? `${statusCounts.marked} questions are marked for review. ` : ''}Are you sure you want to submit?`}
        confirmText={submitting ? 'Submitting...' : 'Submit Exam'}
      />
    </div>
  );
}
