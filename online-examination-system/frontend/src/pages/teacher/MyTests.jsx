import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  Plus, Search, Eye, Edit3, Trash2, Send, Copy, Clock, Users, BarChart3,
  GraduationCap, Filter, FileText, CheckCircle2, Archive, TrendingUp,
  MoreVertical, X, Save
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchTests, deleteTest, publishTest, unpublishTest, duplicateTest, fetchDashboardStats } from '../../slices/testSlice';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';

export default function MyTests() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { tests, pagination, loading, dashboardStats } = useSelector(state => state.tests);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [confirmDialog, setConfirmDialog] = useState({ open: false, title: '', message: '', onConfirm: () => {} });
  const [editingTest, setEditingTest] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);

  useEffect(() => {
    dispatch(fetchTests({ limit: 50, search, status: statusFilter }));
    dispatch(fetchDashboardStats());
  }, [dispatch, search, statusFilter]);

  const handleDelete = async (id) => {
    const result = await dispatch(deleteTest(id));
    if (deleteTest.fulfilled.match(result)) {
      toast.success('Test deleted');
      dispatch(fetchDashboardStats());
    }
  };

  const handlePublish = async (id) => {
    const result = await dispatch(publishTest(id));
    if (publishTest.fulfilled.match(result)) {
      toast.success('Test published!');
      dispatch(fetchDashboardStats());
    }
  };

  const handleUnpublish = async (id) => {
    const result = await dispatch(unpublishTest(id));
    if (unpublishTest.fulfilled.match(result)) toast.success('Unpublished');
  };

  const handleDuplicate = async (id) => {
    const result = await dispatch(duplicateTest(id));
    if (duplicateTest.fulfilled.match(result)) {
      toast.success('Test duplicated');
      navigate(`/teacher/test/${result.payload._id}`);
    }
  };

  const openEdit = (test) => {
    setEditingTest(test);
    setEditForm({
      title: test.title,
      subject: test.subject,
      className: test.className,
      description: test.description || '',
      duration: test.duration,
      totalMarks: test.totalMarks,
      passingMarks: test.passingMarks
    });
    setActiveMenu(null);
  };

  const handleSaveEdit = async () => {
    setSaving(true);
    try {
      await api.put(`/tests/${editingTest._id}`, editForm);
      toast.success('Test updated!');
      setEditingTest(null);
      dispatch(fetchTests({ limit: 50, search, status: statusFilter }));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const stats = [
    { label: 'Total Tests', value: dashboardStats?.totalTests || 0, icon: FileText, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Published', value: dashboardStats?.publishedTests || 0, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { label: 'Drafts', value: dashboardStats?.draftTests || 0, icon: Edit3, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { label: 'Students', value: dashboardStats?.totalStudents || 0, icon: Users, color: 'text-violet-500', bg: 'bg-violet-50 dark:bg-violet-900/20' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-muted rounded-full text-muted-foreground text-sm font-medium mb-4 border border-border">
              <GraduationCap className="w-4 h-4 text-violet-500" />
              Test Manager
            </div>
            <h1 className="text-3xl font-bold text-foreground tracking-tight">My Tests</h1>
            <p className="text-muted-foreground mt-1">Manage and monitor all your examinations</p>
          </div>
          <Link to="/teacher/create-test" className="btn-premium group inline-flex items-center gap-2">
            <Plus className="w-5 h-5" /> Create New Test
          </Link>
        </motion.div>

        {/* Stats Grid */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <div key={stat.label} className="card-premium p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Search & Filters */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field !pl-12 !py-3 rounded-2xl"
              placeholder="Search by title, subject, or class..."
            />
          </div>
          <div className="flex gap-2">
            {['', 'draft', 'published', 'archived'].map(status => (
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
        </motion.div>

        {/* Tests Grid */}
        {loading ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : tests.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card-premium p-16 text-center">
            <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-muted-foreground opacity-40" />
            </div>
            <p className="text-lg font-medium text-foreground mb-2">No tests found</p>
            <p className="text-sm text-muted-foreground mb-6">Create your first test to get started</p>
            <Link to="/teacher/create-test" className="btn-premium inline-flex items-center gap-2">
              <Plus className="w-5 h-5" /> Create Test
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {tests.map((test, i) => (
              <motion.div
                key={test._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03, duration: 0.3 }}
                className="card-premium p-5 hover:shadow-md transition-all group"
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  {/* Left: Test Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3
                        className="text-lg font-semibold text-foreground truncate cursor-pointer hover:underline"
                        onClick={() => navigate(`/teacher/test/${test._id}`)}
                      >
                        {test.title}
                      </h3>
                      <span className={`badge text-xs flex-shrink-0 ${
                        test.status === 'published' ? 'badge-success' :
                        test.status === 'draft' ? 'badge-warning' : 'badge-neutral'
                      }`}>
                        {test.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5"><GraduationCap className="w-3.5 h-3.5" /> {test.subject}</span>
                      <span className="w-1 h-1 rounded-full bg-border" />
                      <span>{test.className}</span>
                      <span className="w-1 h-1 rounded-full bg-border" />
                      <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {test.duration} min</span>
                      <span className="w-1 h-1 rounded-full bg-border" />
                      <span className="flex items-center gap-1.5"><BarChart3 className="w-3.5 h-3.5" /> {test.totalMarks} marks</span>
                    </div>
                  </div>

                  {/* Right: Stats & Actions */}
                  <div className="flex items-center gap-3">
                    <div className="hidden sm:flex items-center gap-4 text-sm">
                      <div className="text-center px-3 py-1.5 bg-muted rounded-lg">
                        <p className="font-semibold text-foreground">{test.registrationCount || 0}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">Students</p>
                      </div>
                      <div className="text-center px-3 py-1.5 bg-muted rounded-lg">
                        <p className="font-semibold text-foreground">{test.questionCount || 0}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">Questions</p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-1 border-l border-border pl-3">
                      <button
                        onClick={() => navigate(`/teacher/test/${test._id}`)}
                        className="p-2 rounded-lg hover:bg-muted transition-colors"
                        title="View details"
                      >
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button
                        onClick={() => openEdit(test)}
                        className="p-2 rounded-lg hover:bg-muted transition-colors"
                        title="Edit test"
                      >
                        <Edit3 className="w-4 h-4 text-muted-foreground" />
                      </button>
                      {test.status === 'draft' ? (
                        <button
                          onClick={() => handlePublish(test._id)}
                          className="p-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
                          title="Publish"
                        >
                          <Send className="w-4 h-4 text-emerald-500" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUnpublish(test._id)}
                          className="p-2 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                          title="Unpublish"
                        >
                          <Archive className="w-4 h-4 text-amber-500" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDuplicate(test._id)}
                        className="p-2 rounded-lg hover:bg-muted transition-colors"
                        title="Duplicate"
                      >
                        <Copy className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button
                        onClick={() => setConfirmDialog({
                          open: true,
                          title: 'Delete Test',
                          message: `Delete "${test.title}"? All questions and submissions will be permanently removed.`,
                          onConfirm: () => handleDelete(test._id)
                        })}
                        className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setEditingTest(null)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Edit Test</h3>
              <button onClick={() => setEditingTest(null)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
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
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setEditingTest(null)} className="btn-secondary text-sm">Cancel</button>
              <button onClick={handleSaveEdit} disabled={saving} className="btn-primary text-sm">
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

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
