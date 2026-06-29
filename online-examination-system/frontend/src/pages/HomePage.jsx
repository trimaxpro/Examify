import { Shield, Monitor, Copy, AlertTriangle, Clock, Eye, Wifi, Smartphone } from 'lucide-react';

const rules = [
  { icon: Monitor, color: 'text-blue-500', title: 'Fullscreen Mode', desc: 'The exam must be taken in fullscreen mode. Exiting fullscreen will be flagged and may result in disqualification.' },
  { icon: Copy, color: 'text-red-500', title: 'No Copy-Paste', desc: 'Copy-paste functionality is disabled during the exam. All answers must be typed manually.' },
  { icon: AlertTriangle, color: 'text-amber-500', title: 'Tab Switching', desc: 'Switching tabs or windows is strictly prohibited. Each violation is logged and reviewed by the admin.' },
  { icon: Clock, color: 'text-violet-500', title: 'Time Limit', desc: 'Each exam has a fixed duration. The test auto-submits when time expires, so manage your time wisely.' },
  { icon: Shield, color: 'text-emerald-500', title: 'One Attempt Only', desc: 'Once submitted, your answers are final. You cannot retake or modify responses after submission.' },
  { icon: Eye, color: 'text-cyan-500', title: 'No External Help', desc: 'Using external resources, AI tools, or communication with others during the exam is considered cheating.' },
  { icon: Wifi, color: 'text-indigo-500', title: 'Stable Internet', desc: 'Ensure a stable internet connection throughout the exam. Disconnections may affect your submission.' },
  { icon: Smartphone, color: 'text-rose-500', title: 'Mobile Devices', desc: 'Mobile devices should be kept away during the exam. Any detected mobile usage will be flagged.' }
];

export default function HomePage() {
  return (
    <div className="bg-card h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="card-premium p-8">
          <div className="flex items-start gap-3 mb-8 pb-6 border-b border-border">
            <Shield className="w-6 h-6 text-lime-500 mt-0.5 flex-shrink-0" />
            <div>
              <h1 className="text-2xl font-bold text-foreground tracking-tight">Exam Rules & Guidelines</h1>
              <p className="text-sm text-muted-foreground mt-0.5">Please read carefully before starting your test</p>
            </div>
          </div>

          <div className="space-y-6">
            {rules.map((rule, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 mt-0.5">
                  <rule.icon className={`w-4 h-4 ${rule.color}`} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{rule.title}</h3>
                  <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{rule.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
