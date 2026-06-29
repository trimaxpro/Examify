import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, ArrowRight, Clock, BookOpen, AlertTriangle, Shield, GraduationCap, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { registerForExam } from '../../slices/examSlice';
import api from '../../services/api';

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  rollNumber: z.string().min(1, 'Roll number is required'),
  class: z.string().min(1, 'Course is required'),
  section: z.string().optional(),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional(),
  instituteName: z.string().optional(),
  testPassword: z.string().optional()
});

export default function ExamRegistration() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading } = useSelector(state => state.exam);
  const [test, setTest] = useState(null);
  const [loadingTest, setLoadingTest] = useState(true);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { class: test?.className || '' }
  });

  useEffect(() => { loadTest(); }, [testId]);

  const loadTest = async () => {
    try {
      const { data } = await api.get(`/tests/${testId}`);
      setTest(data.data);
    } catch (error) {
      toast.error('Test not found');
    } finally {
      setLoadingTest(false);
    }
  };

  const onSubmit = async (data) => {
    localStorage.setItem('studentEmail', data.email);
    const result = await dispatch(registerForExam({ testId, registrationData: data }));
    if (registerForExam.fulfilled.match(result)) {
      toast.success('Registered! Starting exam...');
      navigate(`/exam/test/${result.payload.submission._id}`);
    } else {
      toast.error(result.payload || 'Registration failed');
    }
  };

  if (loadingTest) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" /></div>;
  if (!test) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Test not found</div>;

  return (
    <div className="min-h-screen bg-card py-10">
      <div className="max-w-3xl mx-auto px-4">
        <button onClick={() => navigate(-1)} className="btn-ghost mb-6 -ml-2"><ArrowLeft className="w-5 h-5" /> Back</button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="card-premium p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-violet-500" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">{test.title}</h1>
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mt-1">
                  <span className="flex items-center gap-1"><BookOpen className="w-4 h-4 text-blue-500" /> {test.subject}</span>
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-amber-500" /> {test.duration} minutes</span>
                  <span>{test.totalMarks} marks</span>
                  <span>Pass: {test.passingMarks} marks</span>
                </div>
              </div>
            </div>
            {test.description && <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{test.description}</p>}
            {test.instructions && (
              <div className="bg-muted border border-border rounded-xl p-4">
                <h4 className="text-sm font-semibold text-muted-foreground mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" /> Instructions
                </h4>
                <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">{test.instructions}</p>
              </div>
            )}
          </div>

          <div className="card-premium p-6">
            <h2 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
              <User className="w-5 h-5 text-blue-500" />
              Student Registration
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Full Name *</label>
                  <input {...register('fullName')} className="input-field" placeholder="Enter your full name" />
                  {errors.fullName && <p className="mt-1.5 text-sm text-red-500">{errors.fullName.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Roll Number *</label>
                  <input {...register('rollNumber')} className="input-field" placeholder="Your roll number" />
                  {errors.rollNumber && <p className="mt-1.5 text-sm text-red-500">{errors.rollNumber.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Course *</label>
                  <input {...register('class')} className="input-field" placeholder="e.g., Computer Science" defaultValue={test.className} />
                  {errors.class && <p className="mt-1.5 text-sm text-red-500">{errors.class.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Section</label>
                  <input {...register('section')} className="input-field" placeholder="e.g., A" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Email *</label>
                  <input {...register('email')} type="email" className="input-field" placeholder="your@email.com" />
                  {errors.email && <p className="mt-1.5 text-sm text-red-500">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Phone</label>
                  <input {...register('phone')} className="input-field" placeholder="Optional" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Institute Name</label>
                  <input {...register('instituteName')} className="input-field" placeholder="Your school/college" />
                </div>
              </div>

              {test.password && (
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Test Password *</label>
                  <input {...register('testPassword')} type="password" className="input-field" placeholder="Enter test password" />
                </div>
              )}

              <div className="bg-muted p-5 rounded-xl border border-border">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Exam Guidelines</p>
                    <ul className="text-xs text-muted-foreground mt-2 space-y-1.5">
                      {test.settings?.fullscreenMode && <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-border" /> Fullscreen mode is required during the exam</li>}
                      {test.settings?.tabSwitchDetection && <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-border" /> Tab switching will be detected and logged</li>}
                      {test.settings?.copyPasteBlocking && <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-border" /> Copy/paste is disabled</li>}
                      {test.settings?.autoSubmit && <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-border" /> Exam auto-submits when timer expires</li>}
                      <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-border" /> Your registration details will be permanently stored</li>
                    </ul>
                  </div>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-premium w-full !py-3.5 group">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Registering...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Register & Start Exam
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                )}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
