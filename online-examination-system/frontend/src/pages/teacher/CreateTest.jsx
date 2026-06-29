import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, GraduationCap, ChevronRight, ChevronLeft, Settings, CheckCircle2, ClipboardList } from 'lucide-react';
import toast from 'react-hot-toast';
import { createTest } from '../../slices/testSlice';

export default function CreateTest() {
  const [step, setStep] = useState(1);
  const [settings, setSettings] = useState({
    randomizeQuestions: false,
    randomizeOptions: false,
    autoSubmit: true,
    fullscreenMode: true,
    tabSwitchDetection: true,
    copyPasteBlocking: false,
    rightClickBlocking: false,
    showResults: true,
    showExplanations: false,
    showLeaderboard: false,
    allowRetest: false
  });
  const [negativeMarking, setNegativeMarking] = useState({ enabled: false, marks: 0 });
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    title: '',
    subject: '',
    className: '',
    description: '',
    instructions: '',
    duration: 60,
    totalMarks: 100,
    passingMarks: 40,
    visibility: 'public',
    password: '',
    attemptLimit: 1
  });

  const [errors, setErrors] = useState({});

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validateStep1 = () => {
    const e = {};
    if (!form.title || form.title.length < 3) e.title = 'Title must be at least 3 characters';
    if (!form.subject) e.subject = 'Subject is required';
    if (!form.className) e.className = 'Class is required';
    if (!form.duration || form.duration < 1) e.duration = 'Duration must be at least 1 minute';
    if (!form.totalMarks || form.totalMarks < 1) e.totalMarks = 'Total marks must be at least 1';
    if (form.passingMarks === undefined || form.passingMarks === null || form.passingMarks === '') e.passingMarks = 'Passing marks is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2) setStep(3);
  };

  const handleSubmit = async () => {
    if (creating) return;
    setCreating(true);
    try {
      const testData = {
        ...form,
        settings,
        negativeMarking
      };
      const result = await dispatch(createTest(testData));
      if (createTest.fulfilled.match(result)) {
        toast.success('Test created successfully!');
        navigate(`/teacher/test/${result.payload._id}`);
      } else {
        toast.error(result.payload || 'Failed to create test');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setCreating(false);
    }
  };

  const steps = [
    { num: 1, title: 'Basic Details', icon: ClipboardList, color: 'text-rose-500' },
    { num: 2, title: 'Settings', icon: Settings, color: 'text-amber-500' },
    { num: 3, title: 'Review', icon: CheckCircle2, color: 'text-emerald-500' }
  ];

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const Switch = ({ checked, onChange }) => (
    <label className="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" checked={checked} onChange={onChange} className="sr-only peer" />
      <div className="w-11 h-6 bg-muted rounded-full peer peer-checked:bg-rose-500 dark:peer-checked:bg-rose-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:w-5 after:h-5 after:bg-background dark:after:bg-foreground after:rounded-full after:shadow-md after:transition-all peer-checked:after:translate-x-full" />
    </label>
  );

  return (
    <div className="min-h-screen bg-card">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-muted rounded-full text-muted-foreground text-sm font-medium mb-6 border border-border">
            <ClipboardList className="w-4 h-4 text-rose-500" />
            Create New Test
          </div>

          <div className="flex items-center gap-2 mb-8">
            {steps.map((s, i) => (
              <div key={s.num} className="flex items-center gap-2">
                <button
                  onClick={() => step > s.num && setStep(s.num)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                    step === s.num
                      ? 'bg-foreground text-background shadow-lg scale-110'
                      : step > s.num
                        ? 'bg-emerald-500 text-white shadow-sm'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {step > s.num ? <CheckCircle2 className="w-4 h-4" /> : s.num}
                </button>
                <span className={`text-sm font-medium hidden sm:inline ${step === s.num ? 'text-foreground' : step > s.num ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'}`}>
                  {s.title}
                </span>
                {i < steps.length - 1 && (
                  <div className={`w-12 h-0.5 mx-1 rounded-full transition-colors ${step > s.num ? 'bg-emerald-400' : 'bg-muted'}`} />
                )}
              </div>
            ))}
          </div>

          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} className="card-premium p-6 space-y-5">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-rose-500" />
                Basic Information
              </h3>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Test Title *</label>
                <input value={form.title} onChange={(e) => updateField('title', e.target.value)} className="input-field" placeholder="e.g., Mathematics Final Exam" />
                {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1.5">Subject *</label>
                  <input value={form.subject} onChange={(e) => updateField('subject', e.target.value)} className="input-field" placeholder="e.g., Mathematics" />
                  {errors.subject && <p className="mt-1 text-xs text-red-500">{errors.subject}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1.5">Class *</label>
                  <input value={form.className} onChange={(e) => updateField('className', e.target.value)} className="input-field" placeholder="e.g., 10th Grade" />
                  {errors.className && <p className="mt-1 text-xs text-red-500">{errors.className}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Description</label>
                <textarea value={form.description} onChange={(e) => updateField('description', e.target.value)} rows={3} className="input-field resize-none" placeholder="Brief description of the test..." />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Instructions</label>
                <textarea value={form.instructions} onChange={(e) => updateField('instructions', e.target.value)} rows={4} className="input-field resize-none" placeholder="Instructions for students..." />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1.5">Duration (minutes) *</label>
                  <input value={form.duration} onChange={(e) => updateField('duration', parseInt(e.target.value) || 0)} type="number" className="input-field" />
                  {errors.duration && <p className="mt-1 text-xs text-red-500">{errors.duration}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1.5">Total Marks *</label>
                  <input value={form.totalMarks} onChange={(e) => updateField('totalMarks', parseInt(e.target.value) || 0)} type="number" className="input-field" />
                  {errors.totalMarks && <p className="mt-1 text-xs text-red-500">{errors.totalMarks}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1.5">Passing Marks *</label>
                  <input value={form.passingMarks} onChange={(e) => updateField('passingMarks', parseInt(e.target.value) || 0)} type="number" className="input-field" />
                  {errors.passingMarks && <p className="mt-1 text-xs text-red-500">{errors.passingMarks}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1.5">Visibility</label>
                  <select value={form.visibility} onChange={(e) => updateField('visibility', e.target.value)} className="input-field">
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                  </select>
                </div>
                {form.visibility === 'private' && (
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-1.5">Test Password</label>
                    <input value={form.password} onChange={(e) => updateField('password', e.target.value)} type="password" className="input-field" placeholder="Optional password" />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Attempt Limit</label>
                <input value={form.attemptLimit} onChange={(e) => updateField('attemptLimit', parseInt(e.target.value) || 1)} type="number" min={1} className="input-field max-w-[200px]" />
              </div>

              <div className="flex justify-end pt-2">
                <button type="button" onClick={handleNext} className="btn-primary group">
                  Next: Settings
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} className="card-premium p-6 space-y-5">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Settings className="w-5 h-5 text-amber-500" />
                Examination Settings
              </h3>

              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Question Settings</h4>
                {[
                  { key: 'randomizeQuestions', label: 'Randomize Question Order', desc: 'Shuffle questions for each student' },
                  { key: 'randomizeOptions', label: 'Randomize Options', desc: 'Shuffle answer options for each question' },
                  { key: 'autoSubmit', label: 'Auto-Submit on Timer Expiry', desc: 'Automatically submit when time runs out' }
                ].map(item => (
                  <label key={item.key} className="flex items-center justify-between p-4 bg-muted rounded-xl hover:bg-accent transition-colors cursor-pointer">
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                    </div>
                    <Switch checked={settings[item.key]} onChange={() => toggleSetting(item.key)} />
                  </label>
                ))}
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Anti-Cheating</h4>
                {[
                  { key: 'fullscreenMode', label: 'Enforce Fullscreen Mode', desc: 'Require fullscreen during exam' },
                  { key: 'tabSwitchDetection', label: 'Tab Switch Detection', desc: 'Detect and log tab switches' },
                  { key: 'copyPasteBlocking', label: 'Block Copy/Paste', desc: 'Disable copy and paste actions' },
                  { key: 'rightClickBlocking', label: 'Block Right Click', desc: 'Disable right-click context menu' }
                ].map(item => (
                  <label key={item.key} className="flex items-center justify-between p-4 bg-muted rounded-xl hover:bg-accent transition-colors cursor-pointer">
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                    </div>
                    <Switch checked={settings[item.key]} onChange={() => toggleSetting(item.key)} />
                  </label>
                ))}
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Negative Marking</h4>
                <label className="flex items-center justify-between p-4 bg-muted rounded-xl hover:bg-accent transition-colors cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-foreground">Enable Negative Marking</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Deduct marks for wrong answers</p>
                  </div>
                  <Switch checked={negativeMarking.enabled} onChange={() => setNegativeMarking(prev => ({ ...prev, enabled: !prev.enabled }))} />
                </label>
                {negativeMarking.enabled && (
                  <div className="max-w-[200px] ml-4">
                    <label className="block text-sm font-medium text-muted-foreground mb-1.5">Marks Deducted</label>
                    <input
                      type="number"
                      step="0.25"
                      min="0"
                      value={negativeMarking.marks}
                      onChange={(e) => setNegativeMarking(prev => ({ ...prev, marks: parseFloat(e.target.value) || 0 }))}
                      className="input-field"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Results & Feedback</h4>
                {[
                  { key: 'showResults', label: 'Show Results to Students', desc: 'Allow students to see their scores' },
                  { key: 'showExplanations', label: 'Show Answer Explanations', desc: 'Display correct answers after submission' },
                  { key: 'showLeaderboard', label: 'Show Leaderboard', desc: 'Display ranking of all students' },
                  { key: 'allowRetest', label: 'Allow Retest', desc: 'Enable students to retake the exam' }
                ].map(item => (
                  <label key={item.key} className="flex items-center justify-between p-4 bg-muted rounded-xl hover:bg-accent transition-colors cursor-pointer">
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                    </div>
                    <Switch checked={settings[item.key]} onChange={() => toggleSetting(item.key)} />
                  </label>
                ))}
              </div>

              <div className="flex justify-between pt-2">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary group">
                  <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> Previous
                </button>
                <button type="button" onClick={handleNext} className="btn-primary group">
                  Next: Review
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} className="card-premium p-6 space-y-5">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                Review & Create
              </h3>
              <p className="text-sm text-muted-foreground">Review your test settings before creating. You can add questions after creation.</p>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Title', value: form.title },
                  { label: 'Subject', value: form.subject },
                  { label: 'Class', value: form.className },
                  { label: 'Duration', value: `${form.duration} min` },
                  { label: 'Total Marks', value: form.totalMarks },
                  { label: 'Passing Marks', value: form.passingMarks },
                  { label: 'Visibility', value: form.visibility },
                  { label: 'Attempt Limit', value: form.attemptLimit }
                ].map(item => (
                  <div key={item.label} className="bg-muted p-3 rounded-xl">
                    <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                    <p className="text-sm font-semibold text-foreground">{item.value || '—'}</p>
                  </div>
                ))}
              </div>

              <div className="bg-muted p-4 rounded-xl">
                <p className="text-xs text-muted-foreground mb-3 font-medium">Active Settings</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(settings).filter(([_, v]) => v).map(([key]) => (
                    <span key={key} className="px-2.5 py-1 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 text-xs font-medium rounded-full">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                  ))}
                  {negativeMarking.enabled && (
                    <span className="px-2.5 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 text-xs font-medium rounded-full">
                      -{negativeMarking.marks} negative marking
                    </span>
                  )}
                  {Object.values(settings).every(v => !v) && !negativeMarking.enabled && (
                    <span className="text-xs text-muted-foreground">No special settings enabled</span>
                  )}
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary group">
                  <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> Previous
                </button>
                <button type="button" onClick={handleSubmit} disabled={creating} className="btn-primary group">
                  <Save className="w-5 h-5" />
                  {creating ? 'Creating...' : 'Create Test'}
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
