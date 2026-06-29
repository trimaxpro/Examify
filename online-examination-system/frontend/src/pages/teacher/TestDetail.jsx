import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Trash2, Send, Copy, Users, BarChart3,
  Plus, X, Clock, GraduationCap, Edit3, Eye,
  CheckCircle2, FileText, Save, MinusCircle, Award, MessageSquare
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { publishTest, unpublishTest, deleteTest, duplicateTest } from '../../slices/testSlice';
import { useDispatch } from 'react-redux';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function TestDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [test, setTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('questions');
  const [submissions, setSubmissions] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [showEditTest, setShowEditTest] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewSubmission, setReviewSubmission] = useState(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewGrading, setReviewGrading] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({ open: false, title: '', message: '', onConfirm: () => {} });
  const [editForm, setEditForm] = useState({});
  const [newQuestion, setNewQuestion] = useState({
    type: 'mcq_single', questionText: '', marks: 1, negativeMarks: 0, difficulty: 'medium', explanation: '',
    options: [{ text: '', isCorrect: false }, { text: '', isCorrect: false }, { text: '', isCorrect: false }, { text: '', isCorrect: false }]
  });

  useEffect(() => { loadTest(); }, [id]);

  const loadTest = async () => {
    try {
      setLoading(true);
      const [testRes, questionsRes] = await Promise.all([
        api.get(`/tests/${id}`),
        api.get(`/questions/test/${id}`)
      ]);
      setTest(testRes.data.data);
      setQuestions(questionsRes.data.data);
    } catch (error) {
      toast.error('Failed to load test');
    } finally {
      setLoading(false);
    }
  };

  const loadSubmissions = async () => {
    try {
      const [subRes, regRes, analyticsRes] = await Promise.all([
        api.get(`/submissions/test/${id}`),
        api.get(`/submissions/registrations/${id}`),
        api.get(`/tests/${id}/analytics`)
      ]);
      setSubmissions(subRes.data.data);
      setRegistrations(regRes.data.data);
      setAnalytics(analyticsRes.data.data);
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const handlePublish = async () => {
    const result = await dispatch(publishTest(id));
    if (publishTest.fulfilled.match(result)) { setTest(result.payload); toast.success('Test published!'); }
    else { toast.error(result.payload || 'Failed to publish'); }
  };

  const handleUnpublish = async () => {
    const result = await dispatch(unpublishTest(id));
    if (unpublishTest.fulfilled.match(result)) { setTest(result.payload); toast.success('Unpublished'); }
  };

  const handleDelete = async () => {
    const result = await dispatch(deleteTest(id));
    if (deleteTest.fulfilled.match(result)) { toast.success('Test deleted'); navigate('/teacher/tests'); }
  };

  const handleDuplicate = async () => {
    const result = await dispatch(duplicateTest(id));
    if (duplicateTest.fulfilled.match(result)) { toast.success('Test duplicated'); navigate(`/teacher/test/${result.payload._id}`); }
  };

  const openEditTest = () => {
    setEditForm({
      title: test.title,
      subject: test.subject,
      className: test.className,
      description: test.description || '',
      instructions: test.instructions || '',
      duration: test.duration,
      totalMarks: test.totalMarks,
      passingMarks: test.passingMarks,
      visibility: test.visibility || 'public'
    });
    setShowEditTest(true);
  };

  const handleSaveTest = async () => {
    setSaving(true);
    try {
      const { data } = await api.put(`/tests/${id}`, editForm);
      setTest(data.data);
      setShowEditTest(false);
      toast.success('Test updated!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update test');
    } finally {
      setSaving(false);
    }
  };

  const handleAddQuestion = async () => {
    try {
      await api.post(`/questions/test/${id}`, newQuestion);
      toast.success('Question added!');
      setShowAddQuestion(false);
      setNewQuestion({
        type: 'mcq_single', questionText: '', marks: 1, negativeMarks: 0, difficulty: 'medium', explanation: '',
        options: [{ text: '', isCorrect: false }, { text: '', isCorrect: false }, { text: '', isCorrect: false }, { text: '', isCorrect: false }]
      });
      loadTest();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add question');
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    try { await api.delete(`/questions/${questionId}`); toast.success('Question deleted'); loadTest(); }
    catch (error) { toast.error('Failed to delete question'); }
  };

  const updateOption = (index, field, value) => {
    const updated = [...newQuestion.options];
    updated[index] = { ...updated[index], [field]: value };
    setNewQuestion({ ...newQuestion, options: updated });
  };

  const openReviewModal = async (sub) => {
    setShowReviewModal(true);
    setReviewLoading(true);
    try {
      const { data } = await api.get(`/submissions/result/${sub._id}`);
      setReviewSubmission(data.data);
      const init = {};
      (data.data.answers || []).forEach((ans, i) => {
        init[i] = { marks: ans.marksObtained || 0, comment: ans.teacherComment || '' };
      });
      setReviewGrading(init);
    } catch (error) {
      toast.error('Failed to load submission');
      setShowReviewModal(false);
    } finally {
      setReviewLoading(false);
    }
  };

  const handleSaveReview = async () => {
    if (!reviewSubmission) return;
    setSaving(true);
    try {
      const answers = Object.entries(reviewGrading).map(([idx, g]) => ({
        questionId: reviewSubmission.answers[parseInt(idx)].questionId,
        marks: g.marks,
        comment: g.comment
      }));
      await api.post('/submissions/evaluate', { submissionId: reviewSubmission._id, answers });
      toast.success('Marks saved!');
      setShowReviewModal(false);
      setReviewSubmission(null);
      loadSubmissions();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'questions', label: 'Questions', icon: FileText, count: questions.length },
    { id: 'submissions', label: 'Submissions', icon: CheckCircle2, count: submissions.length },
    { id: 'registrations', label: 'Registrations', icon: Users, count: registrations.length },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 }
  ];

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>;
  if (!test) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Test not found</div>;

  return (
    <div className="min-h-screen bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button onClick={() => navigate('/teacher/tests')} className="btn-ghost mb-6 -ml-2"><ArrowLeft className="w-5 h-5" /> Back to Tests</button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <h1 className="text-2xl font-bold text-foreground">{test.title}</h1>
                <span className={`badge ${test.status === 'published' ? 'badge-success' : test.status === 'draft' ? 'badge-warning' : 'badge-neutral'}`}>
                  {test.status}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5"><GraduationCap className="w-4 h-4 text-violet-500" /> {test.subject}</span>
                <span className="w-1 h-1 rounded-full bg-border" />
                <span>{test.className}</span>
                <span className="w-1 h-1 rounded-full bg-border" />
                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-amber-500" /> {test.duration} min</span>
                <span className="w-1 h-1 rounded-full bg-border" />
                <span className="flex items-center gap-1.5"><BarChart3 className="w-4 h-4 text-blue-500" /> {test.totalMarks} marks</span>
                <span className="w-1 h-1 rounded-full bg-border" />
                <span className="flex items-center gap-1.5"><FileText className="w-4 h-4 text-emerald-500" /> {questions.length} questions</span>
              </div>
              {test.description && <p className="text-sm text-muted-foreground mt-3 max-w-2xl">{test.description}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={openEditTest} className="btn-secondary text-sm"><Edit3 className="w-4 h-4 text-foreground" /> Edit</button>
              {test.status === 'draft' && (
                <button onClick={handlePublish} className="btn-premium text-sm"><Send className="w-4 h-4 text-foreground" /> Publish</button>
              )}
              {test.status === 'published' && (
                <button onClick={handleUnpublish} className="btn-secondary text-sm">Unpublish</button>
              )}
              <button onClick={handleDuplicate} className="btn-secondary text-sm"><Copy className="w-4 h-4 text-foreground" /> Duplicate</button>
              <button onClick={() => setConfirmDialog({ open: true, title: 'Delete Test', message: 'This action cannot be undone. All questions and submissions will be permanently deleted.', onConfirm: handleDelete })} className="btn-danger text-sm"><Trash2 className="w-4 h-4 text-foreground" /> Delete</button>
            </div>
          </div>

          <div className="flex gap-1 mb-8 bg-muted p-1 rounded-xl w-fit">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); if (tab.id !== 'questions') loadSubmissions(); }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.id ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <tab.icon className="w-4 h-4 text-foreground" />
                {tab.label}
                {tab.count !== undefined && <span className="text-xs opacity-60">({tab.count})</span>}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              {activeTab === 'questions' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-foreground">Questions</h3>
                    <button onClick={() => setShowAddQuestion(true)} className="btn-primary text-sm"><Plus className="w-4 h-4 text-foreground" /> Add Question</button>
                  </div>
                  {questions.map((q, i) => (
                    <motion.div key={q._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="card-hover p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2.5 flex-wrap">
                            <span className="text-xs font-mono text-muted-foreground font-semibold">Q{q.questionNumber}</span>
                            <span className={`badge text-xs ${q.type === 'mcq_single' ? 'badge-info' : q.type === 'mcq_multiple' ? 'badge-warning' : 'badge-neutral'}`}>
                              {q.type.replace(/_/g, ' ')}
                            </span>
                            <span className={`badge text-xs ${q.difficulty === 'easy' ? 'badge-success' : q.difficulty === 'hard' ? 'badge-danger' : 'badge-warning'}`}>
                              {q.difficulty}
                            </span>
                            <span className="badge text-xs badge-neutral font-semibold">{q.marks} marks</span>
                          </div>
                          <p className="text-sm text-foreground mb-4 leading-relaxed">{q.questionText}</p>
                          {q.options?.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {q.options.map((opt, j) => (
                                <div key={j} className={`text-xs px-3.5 py-2 rounded-lg font-medium ${
                                  opt.isCorrect
                                    ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                                    : 'bg-muted text-muted-foreground border border-transparent'
                                }`}>
                                  {String.fromCharCode(65 + j)}. {opt.text} {opt.isCorrect && '✓'}
                                </div>
                              ))}
                            </div>
                          )}
                          {q.explanation && <p className="mt-3 text-xs text-muted-foreground italic">Explanation: {q.explanation}</p>}
                        </div>
                        <button onClick={() => handleDeleteQuestion(q._id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0">
                          <Trash2 className="w-4 h-4 text-foreground" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                  {questions.length === 0 && (
                    <div className="card-premium p-16 text-center">
                      <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                      <p className="text-muted-foreground mb-4">No questions yet. Click "Add Question" to get started.</p>
                      <button onClick={() => setShowAddQuestion(true)} className="btn-primary text-sm"><Plus className="w-4 h-4 text-foreground" /> Add Question</button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'submissions' && (
                <div className="card-premium overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-left border-b border-border bg-muted">
                          <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Student</th>
                          <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Score</th>
                          <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Time</th>
                          <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Rank</th>
                          <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {submissions.map(sub => (
                          <tr key={sub._id} className="hover:bg-muted transition-colors">
                            <td className="px-6 py-4">
                              <p className="text-sm font-medium text-foreground">{sub.registration?.fullName || 'N/A'}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{sub.registration?.rollNumber}</p>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm font-semibold text-foreground">{sub.totalMarksObtained}/{sub.totalMarksPossible}</span>
                              <span className="text-xs text-muted-foreground ml-1">({sub.percentage}%)</span>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`badge ${sub.status === 'evaluated' ? 'badge-success' : sub.status === 'submitted' ? 'badge-info' : 'badge-warning'}`}>
                                {sub.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-muted-foreground">
                              {sub.totalTimeTaken ? `${Math.floor(sub.totalTimeTaken / 60)}m ${sub.totalTimeTaken % 60}s` : '—'}
                            </td>
                            <td className="px-6 py-4 text-sm font-semibold text-foreground">#{sub.rank || '—'}</td>
                            <td className="px-6 py-4">
                              <button onClick={() => openReviewModal(sub)} className="btn-ghost text-xs !px-3 !py-1.5 text-blue-600 hover:!bg-blue-50 dark:hover:!bg-blue-900/20">
                                <Eye className="w-3.5 h-3.5" /> Review
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {submissions.length === 0 && (
                    <div className="p-16 text-center text-muted-foreground">No submissions yet</div>
                  )}
                </div>
              )}

              {activeTab === 'registrations' && (
                <div className="card-premium overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-left border-b border-border bg-muted">
                          <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Name</th>
                          <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Roll No</th>
                          <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Class</th>
                          <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Tab Switches</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {registrations.map(reg => (
                          <tr key={reg._id} className="hover:bg-muted transition-colors">
                            <td className="px-6 py-4">
                              <p className="text-sm font-medium text-foreground">{reg.fullName}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{reg.email}</p>
                            </td>
                            <td className="px-6 py-4 text-sm text-muted-foreground">{reg.rollNumber}</td>
                            <td className="px-6 py-4 text-sm text-muted-foreground">{reg.class} - {reg.section}</td>
                            <td className="px-6 py-4">
                              <span className={`badge ${reg.status === 'completed' ? 'badge-success' : reg.status === 'started' ? 'badge-info' : reg.status === 'abandoned' ? 'badge-danger' : 'badge-neutral'}`}>
                                {reg.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-muted-foreground">{reg.tabSwitchCount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {registrations.length === 0 && (
                    <div className="p-16 text-center text-muted-foreground">No registrations yet</div>
                  )}
                </div>
              )}

              {activeTab === 'analytics' && analytics && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {[
                    { label: 'Total Registrations', value: analytics.totalRegistrations },
                    { label: 'Total Submissions', value: analytics.totalSubmissions },
                    { label: 'Completed', value: analytics.completedSubmissions },
                    { label: 'Avg Score', value: `${analytics.averageScore}%` },
                    { label: 'Highest Score', value: analytics.highestScore },
                    { label: 'Lowest Score', value: analytics.lowestScore },
                    { label: 'Pass Rate', value: `${analytics.passPercentage}%` },
                    { label: 'Avg Time', value: `${Math.floor(analytics.averageTimeTaken / 60)}m` }
                  ].map(item => (
                    <div key={item.label} className="card-hover p-5">
                      <p className="text-sm text-muted-foreground font-medium">{item.label}</p>
                      <p className="text-2xl font-bold text-foreground mt-1">{item.value}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Edit Test Modal */}
      <Modal isOpen={showEditTest} onClose={() => setShowEditTest(false)} title="Edit Test" size="lg">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1.5">Title</label>
            <input value={editForm.title || ''} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1.5">Subject</label>
              <input value={editForm.subject || ''} onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1.5">Class</label>
              <input value={editForm.className || ''} onChange={(e) => setEditForm({ ...editForm, className: e.target.value })} className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1.5">Description</label>
            <textarea value={editForm.description || ''} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={2} className="input-field resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1.5">Instructions</label>
            <textarea value={editForm.instructions || ''} onChange={(e) => setEditForm({ ...editForm, instructions: e.target.value })} rows={3} className="input-field resize-none" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1.5">Duration (min)</label>
              <input value={editForm.duration || ''} onChange={(e) => setEditForm({ ...editForm, duration: parseInt(e.target.value) || 0 })} type="number" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1.5">Total Marks</label>
              <input value={editForm.totalMarks || ''} onChange={(e) => setEditForm({ ...editForm, totalMarks: parseInt(e.target.value) || 0 })} type="number" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1.5">Passing Marks</label>
              <input value={editForm.passingMarks || ''} onChange={(e) => setEditForm({ ...editForm, passingMarks: parseInt(e.target.value) || 0 })} type="number" className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1.5">Visibility</label>
            <select value={editForm.visibility || 'public'} onChange={(e) => setEditForm({ ...editForm, visibility: e.target.value })} className="input-field">
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowEditTest(false)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={handleSaveTest} disabled={saving} className="btn-primary text-sm">
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Question Modal */}
      <Modal isOpen={showAddQuestion} onClose={() => setShowAddQuestion(false)} title="Add Question" size="lg">
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-2">Question Type</label>
              <select value={newQuestion.type} onChange={(e) => setNewQuestion({ ...newQuestion, type: e.target.value })} className="input-field">
                <option value="mcq_single">Single Correct MCQ</option>
                <option value="mcq_multiple">Multiple Correct MCQ</option>
                <option value="true_false">True/False</option>
                <option value="fill_blank">Fill in the Blank</option>
                <option value="short_answer">Short Answer</option>
                <option value="long_answer">Long Answer</option>
                <option value="descriptive">Descriptive</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Marks</label>
                <input type="number" min={1} value={newQuestion.marks} onChange={(e) => setNewQuestion({ ...newQuestion, marks: parseInt(e.target.value) || 1 })} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Neg.</label>
                <input type="number" min={0} step={0.25} value={newQuestion.negativeMarks} onChange={(e) => setNewQuestion({ ...newQuestion, negativeMarks: parseFloat(e.target.value) || 0 })} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Difficulty</label>
                <select value={newQuestion.difficulty} onChange={(e) => setNewQuestion({ ...newQuestion, difficulty: e.target.value })} className="input-field">
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Question Text *</label>
            <textarea value={newQuestion.questionText} onChange={(e) => setNewQuestion({ ...newQuestion, questionText: e.target.value })} rows={3} className="input-field resize-none" placeholder="Enter your question..." />
          </div>

          {['mcq_single', 'mcq_multiple', 'true_false'].includes(newQuestion.type) && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-muted-foreground">
                  Options {newQuestion.type === 'mcq_single' ? '(click correct answer)' : '(select correct answers)'}
                </label>
                <button onClick={() => setNewQuestion({ ...newQuestion, options: [...newQuestion.options, { text: '', isCorrect: false }] })} className="text-sm text-foreground font-medium hover:underline">+ Add Option</button>
              </div>
              {newQuestion.options.map((opt, i) => (
                <div key={i} className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => updateOption(i, 'isCorrect', !opt.isCorrect)}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold transition-all ${
                      opt.isCorrect ? 'bg-emerald-500 text-background shadow-sm' : 'bg-muted text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {String.fromCharCode(65 + i)}
                  </button>
                  <input
                    value={opt.text}
                    onChange={(e) => updateOption(i, 'text', e.target.value)}
                    className="input-field flex-1"
                    placeholder={`Option ${String.fromCharCode(65 + i)}`}
                  />
                  {newQuestion.options.length > 2 && (
                    <button onClick={() => setNewQuestion({ ...newQuestion, options: newQuestion.options.filter((_, j) => j !== i) })} className="p-2 text-muted-foreground hover:text-red-500 transition-colors">
                      <X className="w-4 h-4 text-foreground" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Explanation (optional)</label>
            <textarea value={newQuestion.explanation} onChange={(e) => setNewQuestion({ ...newQuestion, explanation: e.target.value })} rows={2} className="input-field resize-none" placeholder="Explain the correct answer..." />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowAddQuestion(false)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={handleAddQuestion} disabled={!newQuestion.questionText} className="btn-primary text-sm">Add Question</button>
          </div>
        </div>
      </Modal>

      {/* Review Submission Modal */}
      <Modal isOpen={showReviewModal} onClose={() => { setShowReviewModal(false); setReviewSubmission(null); }} title="Review Submission" size="xl">
        {reviewLoading ? (
          <div className="flex items-center justify-center py-12"><LoadingSpinner size="lg" /></div>
        ) : reviewSubmission ? (
          <div className="space-y-4">
            {/* Student Header */}
            <div className="bg-muted p-4 rounded-xl">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="font-semibold text-foreground">{reviewSubmission.registration?.fullName}</p>
                  <p className="text-sm text-muted-foreground">Roll: {reviewSubmission.registration?.rollNumber}</p>
                </div>
                <div className="flex gap-3">
                  <div className="text-center px-3 py-1.5 bg-background rounded-lg">
                    <p className="text-lg font-bold text-foreground">{reviewSubmission.totalMarksObtained}/{reviewSubmission.totalMarksPossible}</p>
                    <p className="text-[10px] text-muted-foreground">Score</p>
                  </div>
                  <div className="text-center px-3 py-1.5 bg-background rounded-lg">
                    <p className="text-lg font-bold text-foreground">{reviewSubmission.grade || '—'}</p>
                    <p className="text-[10px] text-muted-foreground">Grade</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Answers */}
            <div className="max-h-[50vh] overflow-y-auto space-y-3 pr-1">
              {reviewSubmission.answers?.map((ans, i) => (
                <div key={i} className="border border-border rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-mono text-muted-foreground font-semibold">Q{i + 1}</span>
                    {ans.isCorrect === true && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    {ans.isCorrect === false && <span className="w-4 h-4 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center"><X className="w-3 h-3 text-red-500" /></span>}
                    {ans.isCorrect === null && <MinusCircle className="w-4 h-4 text-muted-foreground" />}
                    <span className="text-xs text-muted-foreground">{ans.marksObtained ?? 0} marks</span>
                  </div>
                  <p className="text-sm text-foreground font-medium mb-2">{ans.questionText}</p>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div className="bg-muted/50 p-2 rounded-lg">
                      <p className="text-[10px] text-muted-foreground mb-0.5">Student</p>
                      <p className="text-xs text-foreground">{ans.selectedOptions?.join(', ') || ans.textAnswer || '—'}</p>
                    </div>
                    {ans.correctAnswer && (
                      <div className="bg-emerald-50 dark:bg-emerald-900/20 p-2 rounded-lg">
                        <p className="text-[10px] text-emerald-600 mb-0.5">Correct</p>
                        <p className="text-xs text-foreground">{Array.isArray(ans.correctAnswer) ? ans.correctAnswer.join(', ') : ans.correctAnswer}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex items-end gap-3">
                    <div className="flex-1">
                      <label className="text-[10px] text-muted-foreground mb-0.5 block">Comment</label>
                      <textarea
                        value={reviewGrading[i]?.comment || ''}
                        onChange={(e) => setReviewGrading(prev => ({ ...prev, [i]: { ...prev[i], comment: e.target.value } }))}
                        rows={1}
                        className="input-field text-xs resize-none"
                        placeholder="Feedback..."
                      />
                    </div>
                    <div className="w-20">
                      <label className="text-[10px] text-muted-foreground mb-0.5 block">Marks</label>
                      <input
                        type="number"
                        min={0}
                        value={reviewGrading[i]?.marks || 0}
                        onChange={(e) => setReviewGrading(prev => ({ ...prev, [i]: { ...prev[i], marks: parseFloat(e.target.value) || 0 } }))}
                        className="input-field text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-border">
              <button onClick={() => { setShowReviewModal(false); setReviewSubmission(null); }} className="btn-secondary text-sm">Cancel</button>
              <button onClick={handleSaveReview} disabled={saving} className="btn-primary text-sm">
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save & Send Marks'}
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        isOpen={confirmDialog.open}
        onClose={() => setConfirmDialog({ ...confirmDialog, open: false })}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText="Delete"
        danger
      />
    </div>
  );
}
