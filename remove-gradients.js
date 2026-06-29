const fs = require('fs');
const path = require('path');
const srcDir = 'D:/online test/online-examination-system/frontend/src';

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== 'node_modules') files.push(...walk(full));
    else if (entry.isFile() && /\.(jsx?|css)$/.test(entry.name)) files.push(full);
  }
  return files;
}

const replacements = [
  // Icon containers: bg-gradient-to-br from-primary to-violet-500 -> bg-primary
  [/bg-gradient-to-br from-primary to-violet-\d+/g, 'bg-primary'],
  [/bg-gradient-to-br from-violet-600 to-violet-500/g, 'bg-brand-600'],
  [/bg-gradient-to-br from-blue-600 to-violet-600/g, 'bg-brand-600'],
  [/bg-gradient-to-br from-blue-600 to-cyan-600/g, 'bg-brand-600'],
  [/bg-gradient-to-br from-violet-600 to-violet-500 text-white/g, 'bg-brand-600 text-white'],

  // Icon inner: bg-gradient-to-br from-primary/20 to-primary/10 -> bg-primary/15
  [/bg-gradient-to-br from-primary\/20 to-primary\/10/g, 'bg-primary/15'],

  // Icon inner: bg-gradient-to-br from-brand-100 to-brand-50 -> bg-brand-100
  [/bg-gradient-to-br from-brand-100 to-brand-50/g, 'bg-brand-100'],
  [/dark:from-brand-900\/40 dark:to-brand-900\/20/g, 'dark:bg-brand-900/30'],

  // Badge gradients: bg-gradient-to-r from-violet-100 to-violet-200 -> bg-violet-100
  [/bg-gradient-to-r from-violet-100 to-violet-200/g, 'bg-violet-100'],

  // Badge gradients dark
  [/dark:from-violet-900\/30 dark:to-violet-900\/30/g, 'dark:bg-violet-900/30'],

  // Page body gradients: bg-gradient-to-b from-surface-50 to-white -> bg-surface-50
  [/bg-gradient-to-b from-surface-50 to-white/g, 'bg-surface-50'],
  [/dark:from-surface-950 dark:to-surface-900/g, 'dark:bg-surface-950'],

  // ExamInterface gradient: bg-gradient-to-b from-white to-surface-50 -> bg-white
  [/bg-gradient-to-b from-white to-surface-50/g, 'bg-white'],

  // Progress bar: bg-gradient-to-r from-violet-600 to-violet-500 -> bg-brand-500
  [/bg-gradient-to-r from-violet-600 to-violet-500/g, 'bg-brand-600'],

  // Selected option bg: bg-gradient-to-r from-brand-50 to-brand-50/50 -> bg-brand-50
  [/bg-gradient-to-r from-brand-50 to-brand-50\/50/g, 'bg-brand-50'],
  [/dark:from-brand-900\/30 dark:to-brand-900\/10/g, 'dark:bg-brand-900/20'],

  // Selected step in create: bg-gradient-to-br from-violet-600 to-violet-500 -> bg-brand-600
  [/bg-gradient-to-br from-violet-600 to-violet-500 text-white shadow-lg shadow-brand-500\/25 scale-110/g, 'bg-brand-600 text-white shadow-lg shadow-brand-500/25 scale-110'],

  // Register role selection: bg-gradient-to-br from-brand-50 to-brand-50/50 -> bg-brand-50
  [/bg-gradient-to-br from-brand-50 to-brand-50\/50/g, 'bg-brand-50'],
  [/dark:from-brand-900\/30 dark:to-brand-900\/10/g, 'dark:bg-brand-900/20'],

  // Exam result gradients
  [/from-violet-600 to-violet-500/g, 'brand-600'],
  [/from-emerald-500 to-emerald-600/g, 'emerald-600'],
  [/from-amber-500 to-orange-600/g, 'amber-600'],
  [/from-blue-500 to-blue-600/g, 'blue-600'],
  [/from-green-500 to-emerald-600/g, 'emerald-600'],
  [/from-red-500 to-rose-600/g, 'red-600'],
  [/from-teal-500 to-violet-600/g, 'violet-600'],
  [/from-indigo-500 to-blue-600/g, 'indigo-600'],
  [/from-blue-500 to-blue-600/g, 'blue-600'],

  // Update gradient stat cards to use solid bg with gradient text removed
  // bg-gradient-to-br {gradient} -> we need to fix the inline strings
  
  // ExamResult passed/failed bg
  [/bg-gradient-to-b from-emerald-50 to-emerald-50\/50/g, 'bg-emerald-50'],
  [/dark:from-emerald-900\/20 dark:to-emerald-900\/10/g, 'dark:bg-emerald-900/20'],
  [/bg-gradient-to-b from-red-50 to-red-50\/50/g, 'bg-red-50'],
  [/dark:from-red-900\/20 dark:to-red-900\/10/g, 'dark:bg-red-900/20'],
  [/bg-gradient-to-b from-surface-100 to-surface-50/g, 'bg-surface-100'],
  [/dark:from-surface-800 dark:to-surface-800\/50/g, 'dark:bg-surface-800'],
  [/bg-gradient-to-b from-blue-50 to-blue-50\/50/g, 'bg-blue-50'],
  [/dark:from-blue-900\/20 dark:to-blue-900\/10/g, 'dark:bg-blue-900/20'],

  // ExamResult answer bg
  [/bg-gradient-to-r from-emerald-50\/50 to-transparent/g, 'bg-emerald-50/50'],
  [/dark:from-emerald-900\/10 dark:to-transparent/g, 'dark:bg-emerald-900/10'],
  [/bg-gradient-to-r from-red-50\/50 to-transparent/g, 'bg-red-50/50'],
  [/dark:from-red-900\/10 dark:to-transparent/g, 'dark:bg-red-900/10'],

  // Transparent hover overlays - remove entirely
  [/<div className="absolute inset-0 bg-gradient-to-br from-violet-600\/0 via-violet-600\/0 to-violet-600\/0 group-hover:from-violet-600\/\[0\.02\] group-hover:to-violet-600\/\[0\.02\] transition-all duration-500" \/>/g, ''],
  [/<div className="absolute inset-0 opacity-\[0\.03\] bg-gradient-to-br from-violet-600 to-violet-500" \/>/g, ''],
  [/<div className="absolute inset-0 opacity-\[0\.03\] bg-gradient-to-br from-blue-600 to-violet-600" \/>/g, ''],

  // CTA section gradient bg
  [/bg-gradient-to-br from-primary\/5 via-primary\/5 to-transparent/g, 'bg-primary/5'],

  // TeacherDashboard stat icon bg
  [/bg-gradient-to-br \$\{stat\.gradient\}/g, 'bg-\${stat.gradient.split(\' \')[0].replace(\'from-\', \'\')}'],

  // TeacherDashboard bar chart
  [/bg-gradient-to-r from-brand-500 to-brand-400/g, 'bg-brand-500'],

  // ThemeContext toggle
  [/bg-gradient-to-r from-violet-600 to-violet-500/g, 'bg-brand-600'],
  [/bg-gradient-to-r from-amber-400 to-orange-400/g, 'bg-amber-400'],

  // Login/Register auth overlay
  [/bg-gradient-to-t from-black\/70 via-black\/30 to-black\/10/g, 'bg-black/60'],

  // gradient-text-premium class usage
  [/\bgradient-text-premium\b/g, 'text-brand-500'],

  // gradient-text class usage - replace with solid color
  // We handle this in CSS below, but also inline usages
  [/gradient-text">([^<]+)<\/span>/g, 'text-brand-500">$1</span>'],
];

const cssReplacements = [
  // gradient-text class
  [/\.gradient-text \{[\s\S]*?\}/g, '.gradient-text { @apply text-brand-500 font-bold; }'],
  [/\.dark \.gradient-text \{[\s\S]*?\}/g, '.dark .gradient-text { @apply text-brand-400; }'],
  
  // gradient-text-premium class
  [/\.gradient-text-premium \{[\s\S]*?\}/g, '.gradient-text-premium { @apply text-brand-500 font-bold; }'],
  [/\.dark \.gradient-text-premium \{[\s\S]*?\}/g, '.dark .gradient-text-premium { @apply text-brand-400; }'],

  // btn-premium - remove gradient, use solid
  [/\.btn-premium \{[\s\S]*?\}/g, `.btn-premium {
    @apply inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-600 text-white font-medium rounded-xl
    active:scale-[0.97] transition-all duration-200 shadow-lg shadow-brand-600/30 hover:shadow-xl hover:shadow-brand-600/40
    focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:ring-offset-2 dark:focus:ring-offset-surface-900;
  }`],

  // gradient-border - replace with solid border
  [/\.gradient-border[\s\S]*?\}/g, '.gradient-border { @apply border border-primary/20 rounded-[inherit]; }'],
  [/\.gradient-border::before[\s\S]*?\}/g, ''],

  // Remove animate-gradient-shift
  [/\.animate-gradient-shift[\s\S]*?\}/g, ''],

  // skeleton gradient
  [/bg-gradient-to-r from-surface-200 via-surface-100 to-surface-200/g, 'bg-surface-200'],
  [/dark:from-surface-700 dark:via-surface-800 dark:to-surface-700/g, 'dark:bg-surface-700'],
];

const files = walk(srcDir);
let total = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;
  
  if (file.endsWith('.css')) {
    for (const [re, repl] of cssReplacements) {
      const c2 = content.replace(re, repl);
      if (c2 !== content) { content = c2; changed = true; }
    }
  }
  
  for (const [re, repl] of replacements) {
    const c2 = content.replace(re, repl);
    if (c2 !== content) { content = c2; changed = true; }
  }
  
  if (changed) {
    fs.writeFileSync(file, content, 'utf8');
    total++;
    console.log(path.relative(srcDir, file));
  }
}

console.log('Modified: ' + total);
