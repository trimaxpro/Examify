import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Clock, Home, BarChart3, Award, CheckCircle, XCircle, MinusCircle } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function ExamResult() {
  const { submissionId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadResult(); }, [submissionId]);

  const loadResult = async () => {
    try {
      const { data } = await api.get(`/submissions/result/${submissionId}`);
      setResult(data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="xl" /></div>;
  if (!result) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Result not found</div>;

  const formatTime = (seconds) => {
    if (!seconds) return '0m';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  // Not yet graded by teacher
  if (!result.isEvaluated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm"
        >
          <div className="bg-card border border-border rounded-3xl p-10 text-center shadow-sm">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
              className="w-24 h-24 rounded-full bg-emerald-500 mx-auto mb-8 flex items-center justify-center"
            >
              <Check className="w-12 h-12 text-white" strokeWidth={3} />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-2xl font-bold text-foreground mb-3"
            >
              Test Submitted!
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-sm text-muted-foreground mb-8 leading-relaxed"
            >
              Your answers have been submitted successfully. The teacher will review and declare your results shortly.
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="bg-muted rounded-xl p-4 mb-8"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Test</span>
                <span className="font-medium text-foreground">{result.test?.title}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-muted-foreground">Time Taken</span>
                <span className="font-medium text-foreground">{formatTime(result.totalTimeTaken)}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-muted-foreground">Status</span>
                <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full text-xs font-medium">Pending Review</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              <Link
                to="/student/dashboard"
                className="btn-primary w-full justify-center text-sm"
              >
                <Home className="w-4 h-4" />
                Back to Results
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Graded - show results
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md"
      >
        <div className="bg-card border border-border rounded-3xl p-8 text-center shadow-sm">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
            className={`w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center ${result.isPassed ? 'bg-emerald-500' : 'bg-red-500'}`}
          >
            {result.isPassed ? (
              <Check className="w-12 h-12 text-white" strokeWidth={3} />
            ) : (
              <XCircle className="w-12 h-12 text-white" />
            )}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-2xl font-bold text-foreground mb-2"
          >
            {result.isPassed ? 'Congratulations!' : 'Better Luck Next Time'}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-sm text-muted-foreground mb-8"
          >
            {result.test?.title}
          </motion.p>

          {/* Score */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-muted rounded-2xl p-6 mb-6"
          >
            <p className="text-sm text-muted-foreground mb-1">Your Score</p>
            <p className="text-5xl font-bold text-foreground">
              {result.totalMarksObtained}<span className="text-2xl text-muted-foreground">/{result.totalMarksPossible}</span>
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="grid grid-cols-3 gap-3 mb-6"
          >
            <div className="bg-muted rounded-xl p-3">
              <BarChart3 className="w-4 h-4 text-blue-500 mx-auto mb-1" />
              <p className="text-lg font-bold text-foreground">{result.percentage}%</p>
              <p className="text-[10px] text-muted-foreground uppercase">Score</p>
            </div>
            <div className="bg-muted rounded-xl p-3">
              <Award className="w-4 h-4 text-violet-500 mx-auto mb-1" />
              <p className="text-lg font-bold text-foreground">{result.grade || '—'}</p>
              <p className="text-[10px] text-muted-foreground uppercase">Grade</p>
            </div>
            <div className="bg-muted rounded-xl p-3">
              <Clock className="w-4 h-4 text-amber-500 mx-auto mb-1" />
              <p className="text-lg font-bold text-foreground">{result.rank ? `#${result.rank}` : '—'}</p>
              <p className="text-[10px] text-muted-foreground uppercase">Rank</p>
            </div>
          </motion.div>

          {/* Correct / Wrong / Skipped */}
          {(result.correctAnswers > 0 || result.wrongAnswers > 0 || result.skippedQuestions > 0) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.75 }}
              className="flex items-center justify-center gap-6 mb-8 text-sm"
            >
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <CheckCircle className="w-4 h-4" /> {result.correctAnswers} correct
              </span>
              <span className="flex items-center gap-1.5 text-red-500">
                <XCircle className="w-4 h-4" /> {result.wrongAnswers} wrong
              </span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <MinusCircle className="w-4 h-4" /> {result.skippedQuestions} skipped
              </span>
            </motion.div>
          )}

          {/* Answer Details */}
          {result.answers && result.answers.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="text-left mb-6"
            >
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Answer Details</p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {result.answers.map((ans, i) => (
                  <div key={i} className="bg-muted/50 rounded-xl p-3 flex items-start gap-3">
                    <span className="text-xs font-mono text-muted-foreground mt-0.5">Q{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-foreground font-medium truncate">{ans.questionText}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-muted-foreground">
                          You: {ans.selectedOptions?.join(', ') || ans.textAnswer || '—'}
                        </span>
                        {ans.teacherComment && (
                          <span className="text-[10px] text-blue-500">— {ans.teacherComment}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <span className="text-xs font-semibold text-foreground">{ans.marksObtained ?? 0}</span>
                      {ans.isCorrect === true && <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />}
                      {ans.isCorrect === false && <XCircle className="w-3.5 h-3.5 text-red-500" />}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
          >
            <Link
              to="/student/dashboard"
              className="btn-primary w-full justify-center text-sm"
            >
              <Home className="w-4 h-4" />
              Back to Results
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
