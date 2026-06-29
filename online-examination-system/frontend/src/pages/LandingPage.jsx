import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] } })
};

function FloatingOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-muted opacity-30 rounded-full blur-3xl animate-orb" />
      <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-muted opacity-20 rounded-full blur-3xl animate-orb-slow" />
    </div>
  );
}

function AnimatedGrid() {
  return (
    <div className="absolute inset-0 bg-grid dark:bg-grid-dark opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]" />
  );
}

export default function LandingPage() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 100]);

  return (
    <div className="min-h-screen bg-card">

      {/* ─── Hero ─── */}
      <section ref={heroRef} className="relative overflow-hidden pt-24 pb-32 lg:pb-40">
        <FloatingOrbs />
        <AnimatedGrid />
        <motion.div style={{ opacity: heroOpacity, y: heroY }} className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" animate="visible" className="text-center max-w-5xl mx-auto">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-5 py-2 bg-muted rounded-full text-muted-foreground text-sm font-medium mb-8 border border-border">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Online Examination Platform
            </motion.div>

            <motion.h1 variants={fadeUp} custom={1} className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-foreground leading-[1.1] mb-8 text-balance tracking-tight">
              Conduct Exams with
              <span className="text-foreground block mt-2">Confidence and Ease</span>
            </motion.h1>

            <motion.p variants={fadeUp} custom={2} className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed">
              A platform for schools, colleges, and organizations to create, manage, and take exams with anti-cheating features, instant evaluation, and detailed analytics.
            </motion.p>

            <motion.div variants={fadeUp} custom={3} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="btn-premium text-base !px-8 !py-4 group">
                Start as Teacher
                <ArrowRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link to="/exams" className="btn-secondary text-base !px-8 !py-4">
                Exam
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-28 relative overflow-hidden">
        <FloatingOrbs />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center max-w-3xl mx-auto">
            <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-bold text-foreground mb-6 tracking-tight">
              Ready to try <span className="text-foreground">ExamPro?</span>
            </motion.h2>
            <motion.p variants={fadeUp} custom={1} className="text-lg text-muted-foreground mx-auto mb-12 leading-relaxed">
              Create an account to start building and taking exams. No credit card required.
            </motion.p>
            <motion.div variants={fadeUp} custom={2} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="btn-premium text-base !px-10 !py-4 group">
                Get Started Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link to="/exams" className="btn-secondary text-base !px-8 !py-4">
                View Demo Exams
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

    </div>
  );
}
