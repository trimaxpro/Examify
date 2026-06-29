import { Shield, FileText, Cookie } from 'lucide-react';

const legalLinks = [
  { label: 'Privacy Policy', icon: Shield, color: 'text-blue-500' },
  { label: 'Terms of Service', icon: FileText, color: 'text-emerald-500' },
  { label: 'Cookie Policy', icon: Cookie, color: 'text-amber-500' }
];

export default function Footer() {
  return (
    <footer className="bg-card border-t border-border shrink-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Examify. All rights reserved.
          </p>

          <div className="flex items-center gap-6">
            {legalLinks.map(({ label, icon: Icon, color }) => (
              <span key={label} className="flex items-center gap-2 text-sm text-muted-foreground cursor-default">
                <Icon className={`w-4 h-4 ${color}`} />
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
