import { motion } from 'framer-motion';
import { BookOpen, Shield, BarChart3, Clock, CheckCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] } })
};

const steps = [
  {
    step: '01', icon: BookOpen,
    title: 'Create Your Test',
    desc: 'Teachers create tests with questions, set duration, marking scheme, and configure anti-cheating measures in minutes.',
    tips: ['Add multiple question types', 'Set time limits', 'Configure passing criteria']
  },
  {
    step: '02', icon: Shield,
    title: 'Students Register',
    desc: 'Students find public tests, fill in their details, verify identity, and begin their examination.',
    tips: ['Pre-fill student data', 'Verify identity', 'Track registration status']
  },
  {
    step: '03', icon: Clock,
    title: 'Take the Exam',
    desc: 'Distraction-free interface with timer, question navigator, auto-save, and real-time progress tracking.',
    tips: ['Auto-save progress', 'Navigate questions freely', 'Flag for review']
  },
  {
    step: '04', icon: BarChart3,
    title: 'Get Results',
    desc: 'Instant auto-evaluation for objective questions with detailed analytics and downloadable reports.',
    tips: ['View score breakdowns', 'Download reports', 'Review incorrect answers']
  }
];

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-card">
      <section className="py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid dark:bg-grid-dark opacity-30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" animate="visible" className="text-center mb-16">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-5 py-2 bg-muted rounded-full text-muted-foreground text-sm font-medium mb-6 border border-border">
              <BookOpen className="w-4 h-4 text-blue-500" />
              Guide
            </motion.div>
            <motion.h1 variants={fadeUp} custom={1} className="text-4xl sm:text-5xl font-bold text-foreground mb-4 tracking-tight">
              How to use <span className="text-foreground">ExamPro</span>
            </motion.h1>
            <motion.p variants={fadeUp} custom={2} className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From setting up your first test to reviewing results, follow this guide to get the most out of the platform.
            </motion.p>
          </motion.div>

          <div className="space-y-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.step}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i}
                className="card-premium p-6 lg:p-8 relative overflow-hidden group"
              >
                
                <div className="relative flex flex-col lg:flex-row gap-6 lg:gap-10 items-start">
                  <div className="flex-shrink-0 flex items-center gap-4 lg:w-64">
                    <div className="w-14 h-14 bg-muted rounded-2xl flex items-center justify-center shadow-lg">
                      <step.icon className="w-7 h-7 text-foreground" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{step.step}</span>
                      <h3 className="text-xl font-bold text-foreground">{step.title}</h3>
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
                  </div>
                  <div className="flex-shrink-0 lg:w-56">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Key Points</p>
                    <ul className="space-y-1.5">
                      {step.tips.map((tip, j) => (
                        <li key={j} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Link to="/register" className="btn-premium text-base !px-8 !py-4 group">
              Get Started
              <ArrowRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
