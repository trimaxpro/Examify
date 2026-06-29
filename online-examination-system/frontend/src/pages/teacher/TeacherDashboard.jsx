import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FileText, ArrowUpRight, Eye, GraduationCap
} from 'lucide-react';
import { fetchDashboardStats, fetchTests } from '../../slices/testSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function TeacherDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { dashboardStats, tests, loading, error } = useSelector(state => state.tests);

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchTests({ limit: 5, sortBy: 'updatedAt', sortOrder: 'desc' }));
  }, [dispatch]);

  if (loading) {
    return (
      <div className="bg-card min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-card min-h-[60vh] flex items-center justify-center">
        <p className="text-muted-foreground">Failed to load dashboard. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-muted rounded-full text-muted-foreground text-sm font-medium border border-border">
              <GraduationCap className="w-4 h-4 text-sky-500" />
              Result
            </div>
          </div>
        </div>

        <div className="card-premium overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <FileText className="w-5 h-5 text-foreground" />
              Exam Records
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-border bg-muted">
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Test</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Subject</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Questions</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {dashboardStats.recentTests?.map(test => (
                  <tr key={test._id} className="hover:bg-muted transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-foreground">{test.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{test.className}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{test.subject}</td>
                    <td className="px-6 py-4">
                      <span className={`badge ${test.status === 'published' ? 'badge-success' : test.status === 'draft' ? 'badge-warning' : 'badge-neutral'}`}>
                        {test.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{test.questionCount}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => navigate(`/teacher/test/${test._id}`)}
                        className="p-2 rounded-lg hover:bg-muted transition-colors"
                      >
                        <Eye className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                      </button>
                    </td>
                  </tr>
                ))}
                {(!dashboardStats.recentTests || dashboardStats.recentTests.length === 0) && (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-muted-foreground">
                      <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-30" />
                      <p>No tests yet. Create your first test to get started.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
