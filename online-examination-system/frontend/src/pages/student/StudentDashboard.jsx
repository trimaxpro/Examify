import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen, CheckCircle, XCircle, Clock, Trophy, ArrowRight,
  GraduationCap, Target, Award, TrendingUp, BarChart3, Eye,
  FileText, MinusCircle, Home, Search, Filter
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] } })
};

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const navigate = useNavigate();
  const email = localStorage.getItem('studentEmail');

  useEffect(() => {
    if (email) loadDashboard();
    else setLoading(false);
  }, [email]);

  const loadDashboard = async () => {
    try {
      const { data: res } = await api.get(`/submissions/student-dashboard?email=${encodeURIComponent(email)}`);
      setData(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const viewResult = async (submissionId) => {
    setDetailLoading(true);
    try {
      const { data: res } = await api.get(`/submissions/result/${submissionId}`);
      setSelectedResult(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setDetailLoading(false);
    }
  };

  const formatTime = (seconds) => {
    if (!seconds) return '0m';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  if (loading) return <div className="min-h-[60vh] bg-card flex items-center justify-center"><LoadingSpinner size="lg" /></div>;

  if (!email) {
    return (
      <div className="min-h-screen bg-card flex items-center justify-center p-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md">
          <div className="w-20 h-20 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
            <GraduationCap className="w-10 h-10 text-foreground" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">Your Results</h2>
          <p className="text-muted-foreground mb-8">Take an exam to start tracking your results here</p>
          <Link to="/exams" className="btn-premium"><BookOpen className="w-5 h-5" /> Browse Exams</Link>
        </motion.div>
      </div>
    );
  }

  const completedExams = data?.completedExams || [];
  const passedExams = completedExams.filter(e => e.isPassed);
  const failedExams = completedExams.filter(e => !e.isPassed);
  const avgScore = data?.stats?.averageScore || 0;
  const totalMarks = completedExams.reduce((sum, e) => sum + (e.totalMarksObtained || 0), 0);
  const totalPossible = completedExams.reduce((sum, e) => sum + (e.totalMarksPossible || 0), 0);

  // Result Detail View
  if (selectedResult) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <button onClick={() => setSelectedResult(null)} className="btn-ghost mb-6 -ml-2">
            <Home className="w-4 h-4" /> Back to Results
          </button>

          {detailLoading ? (
            <div className="min-h-[40vh] flex items-center justify-center"><LoadingSpinner size="lg" /></div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              {/* Header Card */}
              <div className="card-premium p-8 text-center mb-8">
                <div className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center ${selectedResult.isPassed ? 'bg-emerald-500' : 'bg-red-500'}`}>
                  {selectedResult.isPassed ? <Trophy className="w-10 h-10 text-white" /> : <XCircle className="w-10 h-10 text-white" />}
                </div>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  {selectedResult.isPassed ? 'You Passed!' : 'Keep Trying!'}
                </h1>
                <p className="text-muted-foreground mb-6">{selectedResult.test?.title}</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
                  <div className="bg-muted rounded-xl p-4">
                    <Trophy className="w-5 h-5 text-amber-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-foreground">{selectedResult.totalMarksObtained}</p>
                    <p className="text-xs text-muted-foreground">out of {selectedResult.totalMarksPossible}</p>
                  </div>
                  <div className="bg-muted rounded-xl p-4">
                    <Target className="w-5 h-5 text-blue-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-foreground">{selectedResult.percentage}%</p>
                    <p className="text-xs text-muted-foreground">Score</p>
                  </div>
                  <div className="bg-muted rounded-xl p-4">
                    <Award className="w-5 h-5 text-violet-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-foreground">{selectedResult.grade || '—'}</p>
                    <p className="text-xs text-muted-foreground">Grade</p>
                  </div>
                  <div className="bg-muted rounded-xl p-4">
                    <Clock className="w-5 h-5 text-amber-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-foreground">{formatTime(selectedResult.totalTimeTaken)}</p>
                    <p className="text-xs text-muted-foreground">Time Taken</p>
                  </div>
                </div>
              </div>

              {/* Stats Row */}
              {(selectedResult.correctAnswers > 0 || selectedResult.wrongAnswers > 0 || selectedResult.skippedQuestions > 0) && (
                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div className="card-premium p-5 text-center">
                    <CheckCircle className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-emerald-600">{selectedResult.correctAnswers}</p>
                    <p className="text-xs text-muted-foreground">Correct</p>
                  </div>
                  <div className="card-premium p-5 text-center">
                    <XCircle className="w-6 h-6 text-red-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-red-500">{selectedResult.wrongAnswers}</p>
                    <p className="text-xs text-muted-foreground">Wrong</p>
                  </div>
                  <div className="card-premium p-5 text-center">
                    <MinusCircle className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                    <p className="text-2xl font-bold text-muted-foreground">{selectedResult.skippedQuestions}</p>
                    <p className="text-xs text-muted-foreground">Skipped</p>
                  </div>
                </div>
              )}

              {/* Answer Details */}
              {selectedResult.answers && selectedResult.answers.length > 0 && (
                <div className="card-premium overflow-hidden">
                  <div className="p-5 border-b border-border">
                    <h3 className="text-lg font-semibold text-foreground">Answer Details</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border bg-muted">
                          <th className="text-left p-4 text-muted-foreground font-medium w-10">#</th>
                          <th className="text-left p-4 text-muted-foreground font-medium">Question</th>
                          <th className="text-left p-4 text-muted-foreground font-medium">Your Answer</th>
                          <th className="text-center p-4 text-muted-foreground font-medium w-20">Marks</th>
                          <th className="text-center p-4 text-muted-foreground font-medium w-16">Result</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedResult.answers.map((ans, i) => (
                          <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                            <td className="p-4 text-muted-foreground">{i + 1}</td>
                            <td className="p-4 text-foreground font-medium">{ans.questionText}</td>
                            <td className="p-4 text-foreground">{ans.selectedOptions?.join(', ') || ans.textAnswer || <span className="text-muted-foreground italic">Not attempted</span>}</td>
                            <td className="p-4 text-center text-foreground font-medium">{ans.marksObtained ?? '—'}</td>
                            <td className="p-4 text-center">
                              {ans.isCorrect === true ? <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto" /> :
                               ans.isCorrect === false ? <XCircle className="w-5 h-5 text-red-500 mx-auto" /> :
                               <MinusCircle className="w-5 h-5 text-muted-foreground mx-auto" />}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="flex justify-center mt-8">
                <button onClick={() => setSelectedResult(null)} className="btn-primary inline-flex items-center gap-2">
                  <Home className="w-4 h-4" /> Back to Results
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial="hidden" animate="visible" className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-muted rounded-full text-muted-foreground text-sm font-medium border border-border mb-4">
            <BarChart3 className="w-4 h-4 text-sky-500" />
            My Results
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Exam Results</h1>
          <p className="text-muted-foreground mt-1">Track your performance across all exams</p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div initial="hidden" animate="visible" className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Exams Taken', value: data?.stats?.totalExams || 0, icon: FileText, bg: 'bg-blue-50 dark:bg-blue-900/20', color: 'text-blue-500' },
            { label: 'Passed', value: data?.stats?.passedExams || 0, icon: CheckCircle, bg: 'bg-emerald-50 dark:bg-emerald-900/20', color: 'text-emerald-500' },
            { label: 'Failed', value: failedExams.length, icon: XCircle, bg: 'bg-red-50 dark:bg-red-900/20', color: 'text-red-500' },
            { label: 'Avg Score', value: `${avgScore}%`, icon: TrendingUp, bg: 'bg-amber-50 dark:bg-amber-900/20', color: 'text-amber-500' },
          ].map((stat, i) => (
            <motion.div key={stat.label} variants={fadeUp} custom={i} className="card-premium p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Overall Progress */}
        {completedExams.length > 0 && (
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={4} className="card-premium p-6 mb-10">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              <h3 className="text-lg font-semibold text-foreground">Overall Progress</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Pass Rate</span>
                  <span className="font-semibold text-foreground">{completedExams.length > 0 ? Math.round((passedExams.length / completedExams.length) * 100) : 0}%</span>
                </div>
                <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${completedExams.length > 0 ? (passedExams.length / completedExams.length) * 100 : 0}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Total Marks</span>
                  <span className="font-semibold text-foreground">{totalMarks}/{totalPossible}</span>
                </div>
                <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${totalPossible > 0 ? (totalMarks / totalPossible) * 100 : 0}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Avg Score</span>
                  <span className="font-semibold text-foreground">{avgScore}%</span>
                </div>
                <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full transition-all" style={{ width: `${avgScore}%` }} />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Available Exams */}
        {data?.availableTests?.length > 0 && (
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={5} className="mb-10">
            <h2 className="text-xl font-semibold text-foreground mb-5 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-500" />
              Available Exams
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.availableTests.map(test => (
                <div key={test._id} className="card-premium p-5 hover:shadow-md transition-all">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="badge-info text-xs font-medium">{test.subject}</span>
                  </div>
                  <h3 className="font-semibold text-foreground mb-3">{test.title}</h3>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-5">
                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {test.duration} min</span>
                    <span className="flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> {test.totalMarks} marks</span>
                  </div>
                  <Link to={`/exam/register/${test._id}`} className="btn-primary w-full text-sm justify-center group">
                    Take Exam <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Results History */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={6}>
          <h2 className="text-xl font-semibold text-foreground mb-5 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            Results History
          </h2>
          {completedExams.length > 0 ? (
            <div className="space-y-3">
              {completedExams.map((sub, i) => (
                <motion.div
                  key={sub._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => viewResult(sub._id)}
                  className="card-premium p-5 cursor-pointer hover:shadow-md hover:border-foreground/20 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-base font-semibold text-foreground truncate">{sub.test?.title || 'Exam'}</h3>
                        <span className={`badge text-xs ${sub.isPassed ? 'badge-success' : 'badge-danger'}`}>
                          {sub.isPassed ? 'Passed' : 'Failed'}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{sub.test?.subject}</p>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className="text-lg font-bold text-foreground">{sub.totalMarksObtained}/{sub.totalMarksPossible}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">Score</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold text-foreground">{sub.percentage}%</p>
                        <p className="text-[10px] text-muted-foreground uppercase">Percentage</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold text-foreground">{sub.grade || '—'}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">Grade</p>
                      </div>
                      {sub.rank > 0 && (
                        <div className="text-center">
                          <p className="text-lg font-bold text-foreground">#{sub.rank}</p>
                          <p className="text-[10px] text-muted-foreground uppercase">Rank</p>
                        </div>
                      )}
                      <Eye className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="card-premium p-16 text-center">
              <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-40" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No results yet</h3>
              <p className="text-muted-foreground mb-6">Complete an exam to see your results here</p>
              <Link to="/exams" className="btn-premium inline-flex items-center gap-2">
                <BookOpen className="w-5 h-5" /> Browse Exams
              </Link>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
