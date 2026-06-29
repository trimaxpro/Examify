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
  // surface-950 references that didn't get caught
  ['bg-surface-950', 'bg-gray-950'],
  ['dark:bg-surface-950', 'dark:bg-gray-950'],
  ['dark:bg-surface-900', 'dark:bg-gray-900'],
  ['dark:border-surface-600', 'dark:border-gray-600'],
  ['dark:border-surface-700', 'dark:border-gray-700'],
  ['hover:bg-surface-200 dark:hover:bg-surface-700', 'hover:bg-gray-200 dark:hover:bg-gray-700'],

  // violet references
  ['bg-violet-400/20 dark:bg-violet-400/10', 'bg-gray-400/20 dark:bg-gray-400/10'],
  ['bg-violet-100 dark:bg-violet-900/30', 'bg-gray-100 dark:bg-gray-800'],

  // btn-secondary with dark:border-surface
  ['btn-secondary text-base !px-8 !py-4 border-gray-300 dark:border-surface-600', 'btn-secondary text-base !px-8 !py-4'],
  ['btn-secondary text-base !px-8 !py-4', 'btn-secondary text-base !px-8 !py-4'],

  // Features.jsx icon wrapper (w-12 h-12 bg-gray-100 dark:bg-gray-800)
  [/<div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-gray-800\/20 transition-all duration-300">\s*<(\w+) className="w-6 h-6 text-gray-900 dark:text-gray-300 transition-colors" \/>\s*<\/div>/g,
   '<$1 className="w-6 h-6 text-foreground flex-shrink-0 group-hover:scale-110 transition-transform" />'],

  // HowItWorks icon wrapper (w-14 h-14 bg-gray-900)
  [/<div className="w-14 h-14 bg-gray-900 rounded-2xl flex items-center justify-center shadow-lg">\s*<(\w+) className="w-7 h-7 text-white" \/>\s*<\/div>/g,
   '<$1 className="w-7 h-7 text-foreground flex-shrink-0" />'],

  // ForTeachers / ForStudents icon wrappers
  // w-14 h-14 bg-gray-900 rounded-2xl flex items-center justify-center mb-6 shadow-lg
  [/<div className="w-14 h-14 bg-gray-900 rounded-2xl flex items-center justify-center mb-6 shadow-lg">\s*<(\w+) className="w-7 h-7 text-white" \/>\s*<\/div>/g,
   '<$1 className="w-7 h-7 text-foreground flex-shrink-0 mb-6" />'],

  // CheckCircle in w-5 h-5 rounded-full bg-gray-100
  [/<div className="w-5 h-5 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0 mt-0\.5">\s*<(\w+) className="w-3\.5 h-3\.5 text-gray-900 dark:text-gray-300" \/>\s*<\/div>/g,
   '<$1 className="w-5 h-5 text-foreground flex-shrink-0 mt-0.5" />'],

  // BrowseExams card icon
  [/<div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center flex-shrink-0 mb-4">\s*<(\w+) className="w-6 h-6 text-gray-900 dark:text-gray-300" \/>\s*<\/div>/g,
   '<$1 className="w-6 h-6 text-foreground flex-shrink-0 mb-4" />'],

  // StudentDashboard w-20 h-20 icon
  [/<div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-6">\s*<(\w+) className="w-10 h-10 text-gray-900 dark:text-gray-300" \/>\s*<\/div>/g,
   '<$1 className="w-10 h-10 text-foreground mx-auto mb-6" />'],

  // ExamRegistration w-12 h-12 icon
  [/<div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center">\s*<(\w+) className="w-6 h-6 text-gray-900 dark:text-gray-300" \/>\s*<\/div>/g,
   '<$1 className="w-6 h-6 text-foreground" />'],

  // ExamInterface w-8 h-8 bg-gray-900 icon
  [/<div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center shadow-sm">\s*<(\w+) className="w-4 h-4 text-white" \/>\s*<\/div>/g,
   '<$1 className="w-4 h-4 text-foreground" />'],

  // check-circle-2 icon in selected option
  [/<CheckCircle2 className="w-5 h-5 text-gray-900 ml-auto flex-shrink-0" \/>/g, '<CheckCircle2 className="w-5 h-5 text-emerald-500 ml-auto flex-shrink-0" />'],

  // bg-\[0\.03\] opacity containers (gradient remnants)
  [/<div className="absolute inset-0 opacity-\[0\.03\] bg-gray-900" \/>/g, ''],

  // badges with text-surface-500 etc - already handled mostly

  // Step number colors
  [/text-gray-900 dark:text-gray-500 uppercase tracking-wider/g, 'text-gray-400 uppercase tracking-wider'],

  // Extra: absolute inset-0 bg-primary/5 etc that might remain
  ['bg-primary/5 border border-primary/10', 'bg-gray-50 border border-gray-200'],

  // text-xs font-bold text-primary uppercase 
  ['text-xs font-bold text-primary uppercase', 'text-xs font-bold text-foreground uppercase'],

  // Register page border selections
  ['border-gray-500 bg-gray-100 dark:bg-gray-800 shadow-sm', 'border-gray-900 bg-gray-100 dark:bg-gray-800 shadow-sm'],
  
  // group-focus-within:text-primary
  ['group-focus-within:text-primary', 'group-focus-within:text-foreground'],

  // text-primary font-semibold hover:underline
  ['text-primary font-semibold hover:underline', 'text-foreground font-semibold hover:underline'],
  ['text-primary font-medium hover:underline', 'text-foreground font-medium hover:underline'],
  ['text-sm text-primary font-medium hover:underline', 'text-sm text-foreground font-medium hover:underline'],

  // ExamInterface selected option border
  ['border-gray-500 bg-gray-100 dark:bg-gray-800 shadow-sm', 'border-gray-900 bg-gray-100 dark:bg-gray-800'],

  // ExamInterface selected step border
  ['border-gray-500 bg-gray-100 dark:bg-gray-800', 'border-gray-900 bg-gray-100 dark:bg-gray-800'],

  // ExamInterface ring
  ['ring-2 ring-gray-900 ring-offset-2 dark:ring-offset-gray-900', 'ring-2 ring-gray-900 ring-offset-2 dark:ring-offset-gray-900'],
];

const files = walk(srcDir);
let total = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;

  for (const [oldStr, newStr] of replacements) {
    if (oldStr instanceof RegExp) {
      const c2 = content.replace(oldStr, newStr);
      if (c2 !== content) { content = c2; changed = true; }
    } else {
      const escaped = oldStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(escaped, 'g');
      const c2 = content.replace(re, newStr);
      if (c2 !== content) { content = c2; changed = true; }
    }
  }

  if (changed) {
    fs.writeFileSync(file, content, 'utf8');
    total++;
    console.log(path.relative(srcDir, file));
  }
}

console.log('Modified: ' + total);
