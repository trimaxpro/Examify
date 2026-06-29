import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Clock, Users, BookOpen, Calendar, ArrowRight, Sparkles, Lock, ScrollText } from 'lucide-react';
import { fetchPublicTests } from '../slices/testSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function BrowseExams() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const { publicTests, pagination, loading } = useSelector(state => state.tests);

  useEffect(() => {
    dispatch(fetchPublicTests({ limit: 20, search }));
  }, [dispatch, search]);

  const formatDate = (date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-muted rounded-full text-muted-foreground text-sm font-medium border border-border">
            <ScrollText className="w-4 h-4 text-rose-500" />
            Exam
          </div>
        </motion.div>

        {loading ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publicTests.map((test, i) => (
              <motion.div
                key={test._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
                className="group card-premium overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="badge-info text-xs font-medium">{test.subject}</span>
                    <span className="badge-neutral text-xs font-medium">{test.className}</span>
                    {test.password && (
                      <span className="badge-warning text-xs font-medium flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Private
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2 transition-colors">
                    {test.title}
                  </h3>
                  {test.description && (
                    <p className="text-sm text-muted-foreground mb-5 line-clamp-2 leading-relaxed">{test.description}</p>
                  )}

                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {test.duration} min</span>
                    <span className="flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> {test.totalMarks} marks</span>
                    <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> {test.registrationCount || 0} registered</span>
                  </div>

                  {(test.startDate || test.endDate) && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-5 pb-5 border-b border-border">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{test.startDate ? formatDate(test.startDate) : 'Open'} — {test.endDate ? formatDate(test.endDate) : 'No deadline'}</span>
                    </div>
                  )}

                  <Link
                    to={`/exam/register/${test._id}`}
                    className="btn-primary w-full text-sm justify-center group/btn"
                  >
                    Register & Take Exam
                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && publicTests.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card-premium p-16 text-center">
            <BookOpen className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No exams available</h3>
            <p className="text-muted-foreground">No public exams available at the moment. Check back later!</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
