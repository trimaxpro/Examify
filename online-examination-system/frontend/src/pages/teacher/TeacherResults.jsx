import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Search, Users, BarChart3, CheckCircle2, XCircle, MinusCircle,
  Clock, Award, Send, Eye, FileText, GraduationCap, TrendingUp, Filter,
  MessageSquare, Save, ChevronDown, ChevronUp
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchTests } from '../../slices/testSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';

export default function TeacherResults() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { tests, loading: testsLoading } = useSelector(state => state.tests);
  const [selectedTest, setSelectedTest] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [grading, setGrading] = useState({});
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    dispatch(fetchTests({ limit: 100 }));
  }, [dispatch]);

  const loadSubmissions = async (testId) => {
    setLoadingSubs(true);
    try {
      const { data } = await api.get(`/submissions/test/${testId}`);
      setSubmissions(data.data);
    } catch (error) {
      toast.error('Failed to load submissions');
    } finally {
      setLoadingSubs(false);
    }
  };

  const loadSubmissionDetail = async (submissionId) => {
    setLoadingDetail(true);
    try {
      const { data } = await api.get(`/submissions/result/${submissionId}`);
      setSelectedSubmission(data.data);
      const initGrading = {};
      (data.data.answers || []).forEach((ans, i) => {
        initGrading[i] = {
          marks: ans.marksObtained || 0,
          comment: ans.teacherComment || ''
        };
      });
      setGrading(initGrading);
    } catch (error) {
      toast.error('Failed to load submission');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleGrade = async () => {
    if (!selectedSubmission) return;
    setSaving(true);
    try {
      const answers = Object.entries(grading).map(([idx, g]) => ({
        questionId: selectedSubmission.answers[parseInt(idx)].questionId,
        marks: g.marks,
        comment: g.comment
      }));
      await api.post('/submissions/evaluate', {
        submissionId: selectedSubmission._id,
        answers
      });
      toast.success('Marks saved and sent to student!');
      setSelectedSubmission(null);
      if (selectedTest) loadSubmissions(selectedTest._id);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save marks');
    } finally {
      setSaving(false);
    }
  };

  const handleSelectTest = (test) => {
    setSelectedTest(test);
    setSelectedSubmission(null);
    loadSubmissions(test._id);
  };

  const filteredSubmissions = submissions.filter(sub => {
    if (statusFilter && sub.status !== statusFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      const name = sub.registration?.fullName?.toLowerCase() || '';
      const roll = sub.registration?.rollNumber?.toLowerCase() || '';
      if (!name.includes(s) && !roll.includes(s)) return false;
    }
    return true;
  });

  const formatTime = (seconds) => {
    if (!seconds) return '0m';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  // Test Selection View
  if (!selectedTest) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-muted rounded-full text-muted-foreground text-sm font-medium mb-4 border border-border">
              <BarChart3 className="w-4 h-4 text-blue-500" />
              Results & Grading
            </div>
            <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">Exam Results</h1>
            <p className="text-muted-foreground mb-8">Select a test to review submissions and grade answers</p>
          </motion.div>

          {testsLoading ? (
            <div className="min-h-[40vh] flex items-center justify-center"><LoadingSpinner size="lg" /></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {tests.map((test, i) => (
                <motion.div
                  key={test._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => handleSelectTest(test)}
                  className="card-premium p-5 cursor-pointer hover:shadow-lg hover:border-foreground/20 transition-all group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-base font-semibold text-foreground truncate group-hover:underline">{test.title}</h3>
                    <span className={`badge text-xs flex-shrink-0 ml-2 ${
                      test.status === 'published' ? 'badge-success' : 'badge-warning'
                    }`}>
                      {test.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">{test.subject} &bull; {test.className}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> {test.submissionCount || 0} submissions</span>
                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {test.duration} min</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Submission Detail View
  if (selectedSubmission) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <button onClick={() => setSelectedSubmission(null)} className="btn-ghost mb-6 -ml-2">
            <ArrowLeft className="w-4 h-4" /> Back to Submissions
          </button>

          {loadingDetail ? (
            <div className="min-h-[40vh] flex items-center justify-center"><LoadingSpinner size="lg" /></div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              {/* Student Info Header */}
              <div className="card-premium p-6 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-foreground">{selectedSubmission.registration?.fullName || 'Student'}</h2>
                    <p className="text-sm text-muted-foreground mt-1">Roll: {selectedSubmission.registration?.rollNumber} &bull; {selectedSubmission.registration?.email}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-center px-4 py-2 bg-muted rounded-xl">
                      <p className="text-2xl font-bold text-foreground">{selectedSubmission.totalMarksObtained}/{selectedSubmission.totalMarksPossible}</p>
                      <p className="text-xs text-muted-foreground">Score</p>
                    </div>
                    <div className="text-center px-4 py-2 bg-muted rounded-xl">
                      <p className="text-2xl font-bold text-foreground">{selectedSubmission.percentage}%</p>
                      <p className="text-xs text-muted-foreground">Percentage</p>
                    </div>
                    <div className="text-center px-4 py-2 bg-muted rounded-xl">
                      <p className="text-2xl font-bold text-foreground">{selectedSubmission.grade || '—'}</p>
                      <p className="text-xs text-muted-foreground">Grade</p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {formatTime(selectedSubmission.totalTimeTaken)}</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> {selectedSubmission.correctAnswers} correct</span>
                  <span className="flex items-center gap-1.5"><XCircle className="w-4 h-4 text-red-500" /> {selectedSubmission.wrongAnswers} wrong</span>
                  <span className="flex items-center gap-1.5"><MinusCircle className="w-4 h-4" /> {selectedSubmission.skippedQuestions} skipped</span>
                  {selectedSubmission.rank > 0 && <span className="flex items-center gap-1.5"><Award className="w-4 h-4 text-amber-500" /> Rank #{selectedSubmission.rank}</span>}
                </div>
              </div>

              {/* Answers with Grading */}
              <div className="space-y-4">
                {selectedSubmission.answers?.map((ans, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="card-premium p-5"
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-mono text-muted-foreground font-semibold">Q{i + 1}</span>
                          {ans.isCorrect === true && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                          {ans.isCorrect === false && <XCircle className="w-4 h-4 text-red-500" />}
                          {ans.isCorrect === null && <MinusCircle className="w-4 h-4 text-muted-foreground" />}
                        </div>
                        <p className="text-sm text-foreground font-medium leading-relaxed">{ans.questionText}</p>
                      </div>
                    </div>

                    {/* Answer Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                      <div className="bg-muted/50 p-3 rounded-xl">
                        <p className="text-xs text-muted-foreground mb-1">Student's Answer</p>
                        <p className="text-sm text-foreground">
                          {ans.selectedOptions?.join(', ') || ans.textAnswer || <span className="italic text-muted-foreground">Not attempted</span>}
                        </p>
                      </div>
                      {ans.correctAnswer && (
                        <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-xl">
                          <p className="text-xs text-emerald-600 dark:text-emerald-400 mb-1">Correct Answer</p>
                          <p className="text-sm text-foreground">
                            {Array.isArray(ans.correctAnswer) ? ans.correctAnswer.join(', ') : ans.correctAnswer}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Grading Controls */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3 pt-3 border-t border-border">
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">Teacher Comment</label>
                        <textarea
                          value={grading[i]?.comment || ''}
                          onChange={(e) => setGrading(prev => ({ ...prev, [i]: { ...prev[i], comment: e.target.value } }))}
                          rows={2}
                          className="input-field resize-none text-sm"
                          placeholder="Add feedback for this answer..."
                        />
                      </div>
                      <div className="w-full sm:w-32">
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">Marks</label>
                        <input
                          type="number"
                          min={0}
                          value={grading[i]?.marks || 0}
                          onChange={(e) => setGrading(prev => ({ ...prev, [i]: { ...prev[i], marks: parseFloat(e.target.value) || 0 } }))}
                          className="input-field text-sm"
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Save Button */}
              <div className="flex justify-end mt-6">
                <button onClick={handleGrade} disabled={saving} className="btn-primary px-8">
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save & Send Marks'}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  // Submissions List View
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button onClick={() => { setSelectedTest(null); setSubmissions([]); }} className="btn-ghost mb-6 -ml-2">
          <ArrowLeft className="w-4 h-4" /> Back to Tests
        </button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-foreground">{selectedTest.title}</h1>
              <p className="text-muted-foreground mt-1">{filteredSubmissions.length} submissions</p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field !pl-12 !py-3 rounded-2xl"
                placeholder="Search by name or roll number..."
              />
            </div>
            <div className="flex gap-2">
              {['', 'submitted', 'auto_submitted', 'evaluated'].map(status => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    statusFilter === status
                      ? 'bg-foreground text-background shadow-sm'
                      : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-accent'
                  }`}
                >
                  {status || 'All'}
                </button>
              ))}
            </div>
          </div>

          {loadingSubs ? (
            <div className="min-h-[40vh] flex items-center justify-center"><LoadingSpinner size="lg" /></div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="card-premium p-16 text-center">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-30" />
              <p className="text-muted-foreground">No submissions found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSubmissions.map((sub, i) => (
                <motion.div
                  key={sub._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => loadSubmissionDetail(sub._id)}
                  className="card-premium p-5 cursor-pointer hover:shadow-md hover:border-foreground/20 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-base font-semibold text-foreground truncate">{sub.registration?.fullName || 'Student'}</h3>
                        <span className={`badge text-xs ${
                          sub.status === 'evaluated' ? 'badge-success' :
                          sub.status === 'submitted' ? 'badge-info' : 'badge-warning'
                        }`}>
                          {sub.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">Roll: {sub.registration?.rollNumber}</p>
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
                        <p className="text-lg font-bold text-foreground">{formatTime(sub.totalTimeTaken)}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">Time</p>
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
          )}
        </motion.div>
      </div>
    </div>
  );
}
