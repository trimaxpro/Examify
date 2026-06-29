import { motion } from 'framer-motion';
import { Sparkles, GraduationCap, FileText, Shield, LineChart, CheckCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] } })
};

const teacherFeatures = [
  { icon: FileText, title: 'Test Creation', desc: 'Build exams with multiple question types, set timers, configure marking schemes, and publish in minutes.' },
  { icon: Shield, title: 'Proctoring Tools', desc: 'Tab-switch detection, fullscreen enforcement, and behavior logging to maintain exam integrity.' },
  { icon: LineChart, title: 'Performance Analytics', desc: 'Track class performance, score distributions, accuracy rates, and identify areas for improvement.' }
];

export default function ForTeachers() {
  return (
    <div className="min-h-screen bg-card">
      <section className="py-28 relative">
        <div className="absolute inset-0 bg-grid dark:bg-grid-dark opacity-30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" animate="visible" className="text-center mb-16">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-5 py-2 bg-muted rounded-full text-muted-foreground text-sm font-medium mb-6 border border-border">
              <GraduationCap className="w-4 h-4 text-violet-500" />
              For Teachers
            </motion.div>
            <motion.h1 variants={fadeUp} custom={1} className="text-4xl sm:text-5xl font-bold text-foreground mb-4 tracking-tight">
              Built for <span className="text-foreground">educators</span>
            </motion.h1>
            <motion.p variants={fadeUp} custom={2} className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to create, publish, and analyze exams with ease.
            </motion.p>
          </motion.div>

          <div className="max-w-3xl mx-auto">
            <motion.div
              variants={fadeUp}
              className="card-premium p-8 lg:p-10 relative overflow-hidden group"
            >
              
              <div className="relative">
                <GraduationCap className="w-7 h-7 text-violet-500 flex-shrink-0 mb-6" />
                <h3 className="text-2xl font-bold text-foreground mb-2">For Teachers</h3>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  Everything you need to create, publish, and analyze exams.
                </p>
                <ul className="space-y-4 mb-8">
                  {teacherFeatures.map((f, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-muted-foreground">
                        <strong className="text-foreground">{f.title}:</strong> {f.desc}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link to="/register" className="btn-premium w-full justify-center group/btn">
                  Start as Teacher
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
