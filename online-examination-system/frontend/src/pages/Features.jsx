import { motion } from 'framer-motion';
import { Sparkles, Brain, Shield, BarChart3, Clock, Lock, Globe, Monitor, Zap, Users } from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] } })
};

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
};

const features = [
  { icon: Brain, color: 'text-pink-500', title: 'Multiple Question Types', desc: 'MCQ, True/False, Fill-in-the-blank, Short Answer, Long Answer, and Descriptive questions with rich text support.' },
  { icon: Shield, color: 'text-emerald-500', title: 'Anti-Cheating System', desc: 'Tab-switch detection, fullscreen enforcement, copy-paste blocking, and comprehensive behavior logging.' },
  { icon: BarChart3, color: 'text-violet-500', title: 'Real-Time Analytics', desc: 'Comprehensive dashboards with score distributions, accuracy rates, and performance trends powered by real data.' },
  { icon: Clock, color: 'text-amber-500', title: 'Auto-Submit & Timer', desc: 'Automatic submission on timer expiry with countdown display, auto-save, and session management.' },
  { icon: Lock, color: 'text-rose-500', title: 'Secure Authentication', desc: 'JWT-based auth with refresh tokens, role-based access, encrypted passwords, and secure sessions.' },
  { icon: Globe, color: 'text-cyan-500', title: 'Public & Private Tests', desc: 'Publish exams publicly or keep them private with password protection and scheduling.' },
  { icon: Monitor, color: 'text-indigo-500', title: 'Rich Test Settings', desc: 'Randomize questions, schedule exams, control result visibility, and configure proctoring settings.' },
  { icon: Zap, color: 'text-orange-500', title: 'Instant Evaluation', desc: 'Automatic grading for objective questions with detailed result breakdowns and analytics.' },
  { icon: Users, color: 'text-teal-500', title: 'Student Registration', desc: 'Custom registration forms with data validation, permanent storage, and complete tracking.' }
];

export default function Features() {
  return (
    <div className="min-h-screen bg-card">
      <section className="py-28 relative">

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" animate="visible" className="text-center mb-16">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-5 py-2 bg-muted rounded-full text-muted-foreground text-sm font-medium mb-6 border border-border">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Features
            </motion.div>
            <motion.h1 variants={fadeUp} custom={1} className="text-4xl sm:text-5xl font-bold text-foreground mb-4 tracking-tight">
              Everything you need for <span className="text-foreground">online examinations</span>
            </motion.h1>
            <motion.p variants={fadeUp} custom={2} className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From question creation to result analysis, ExamPro handles every aspect of the examination lifecycle.
            </motion.p>
          </motion.div>

          <motion.div variants={stagger} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                custom={i}
                className="group card-hover p-6 relative overflow-hidden"
              >
                
                <div className="relative">
                  <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-lg transition-all duration-300">
                    <feature.icon className={`w-6 h-6 ${feature.color} transition-colors`} />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
