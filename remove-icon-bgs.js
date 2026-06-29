const fs = require('fs');
const path = require('path');
const srcDir = 'D:/online test/online-examination-system/frontend/src';

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== 'node_modules') files.push(...walk(full));
    else if (entry.isFile() && /\.(jsx?)$/.test(entry.name)) files.push(full);
  }
  return files;
}

// Each replacement: [regex or string pattern, replacement string]
// These handle icon wrapper divs of various sizes
const replacements = [
  // Large header icon (w-14 h-14 with bg-primary)
  [/<div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary\/30 flex-shrink-0">\s*<(\w+)\s+className="w-7 h-7 text-white"\s*\/>\s*<\/div>/g, '<$1 className="w-7 h-7 text-foreground flex-shrink-0" />'],

  // Medium icon with bg-primary/15 (w-9 h-9 rounded-lg)
  [/<div className="w-9 h-9 rounded-lg bg-primary\/15 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">\s*<(\w+)\s+className="w-4 h-4 text-primary"\s*\/>\s*<\/div>/g, '<$1 className="w-4 h-4 text-foreground flex-shrink-0" />'],

  // Medium icon with bg-primary (w-10 h-10 rounded-xl with shadow)
  [/<div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-md shadow-primary\/20 flex-shrink-0">\s*<(\w+)\s+className="w-5 h-5 text-white"\s*\/>\s*<\/div>/g, '<$1 className="w-5 h-5 text-foreground flex-shrink-0" />'],

  // Stat card icon wrappers (w-12 h-12 etc)
  [/<div className="w-12 h-12 rounded-xl bg-primary\/10 flex items-center justify-center flex-shrink-0">\s*<(\w+)\s+className="w-6 h-6 text-primary"\s*\/>\s*<\/div>/g, '<$1 className="w-6 h-6 text-foreground flex-shrink-0" />'],

  // w-12 h-12 rounded-2xl
  [/<div className="w-12 h-12 rounded-2xl bg-primary\/10 flex items-center justify-center flex-shrink-0">\s*<(\w+)\s+className="w-6 h-6 text-primary"\s*\/>\s*<\/div>/g, '<$1 className="w-6 h-6 text-foreground flex-shrink-0" />'],

  // w-11 h-11 icon wrappers
  [/<div className="w-11 h-11 rounded-xl bg-primary\/10 flex items-center justify-center flex-shrink-0">\s*<(\w+)\s+className="w-5\.5 h-5\.5 text-primary"\s*\/>\s*<\/div>/g, '<$1 className="w-5.5 h-5.5 text-foreground flex-shrink-0" />'],

  // w-8 h-8 icon wrappers
  [/<div className="w-8 h-8 rounded-lg bg-primary\/10 flex items-center justify-center flex-shrink-0">\s*<(\w+)\s+className="w-4 h-4 text-primary"\s*\/>\s*<\/div>/g, '<$1 className="w-4 h-4 text-foreground flex-shrink-0" />'],

  // Auth icon overlay (LoginPage)
  [/<div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary\/30 mb-4 flex-shrink-0">\s*<(\w+)\s+className="w-8 h-8 text-white"\s*\/>\s*<\/div>/g, '<$1 className="w-8 h-8 text-foreground flex-shrink-0" />'],

  // Register page role selector icons
  [/<div className="w-10 h-10 rounded-xl bg-primary\/10 flex items-center justify-center flex-shrink-0 mb-2">\s*<(\w+)\s+className="w-5 h-5 text-primary"\s*\/>\s*<\/div>/g, '<$1 className="w-5 h-5 text-foreground flex-shrink-0 mb-2" />'],

  // ExamInterface question type icons
  [/<div className="w-8 h-8 rounded-lg bg-primary\/10 flex items-center justify-center flex-shrink-0">\s*<(\w+)\s+className="w-4 h-4 text-primary"\s*\/>\s*<\/div>/g, '<$1 className="w-4 h-4 text-foreground flex-shrink-0" />'],

  // ExamResult stat icons
  [/<div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 \$\{stat\.bg\}">\s*<(\w+)\s+className="w-6 h-6 text-white"\s*\/>\s*<\/div>/g, '<$1 className="w-6 h-6 text-foreground flex-shrink-0" />'],

  // TeacherDashboard stat card icons
  [/<div className="\$\{iconBg\} w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">\s*<(\w+)\s+className="w-6 h-6 text-white"\s*\/>\s*<\/div>/g, '<$1 className="w-6 h-6 text-foreground flex-shrink-0" />'],

  // TestDetail stat icons  
  [/<div className="w-12 h-12 rounded-xl bg-\$\{stat\.color\}\/10 flex items-center justify-center flex-shrink-0">\s*<(\w+)\s+className="w-6 h-6 text-\$\{stat\.color\}"\s*\/>\s*<\/div>/g, '<$1 className="w-6 h-6 text-foreground flex-shrink-0" />'],

  // Footer icon containers - social icons
  [/<div className="w-10 h-10 rounded-xl bg-primary\/10 flex items-center justify-center hover:bg-primary\/20 transition-colors flex-shrink-0">\s*<(\w+)\s+className="w-5 h-5 text-primary"\s*\/>\s*<\/div>/g, '<$1 className="w-5 h-5 text-foreground flex-shrink-0" />'],

  // CTA section icon
  [/<Rocket className="w-10 h-10 text-primary mx-auto mb-4" \/>/g, '<Rocket className="w-10 h-10 text-foreground mx-auto mb-4" />'],

  // Section header icons
  [/(\w+) className="w-6 h-6 text-primary" \/>/g, '$1 className="w-6 h-6 text-foreground" />'],

  // Sidebar TOC icons
  [/(\w+) className="w-4 h-4" \/>/g, '$1 className="w-4 h-4 text-foreground" />'],

  // Breadcrumb icon
  [/<NotebookPen className="w-3\.5 h-3\.5" \/>/g, '<NotebookPen className="w-3.5 h-3.5 text-foreground" />'],

  // Navbar logo icon
  [/<NotebookPen className="w-6 h-6 text-white" \/>/g, '<NotebookPen className="w-6 h-6 text-foreground" />'],

  // Footer logo icon
  [/<NotebookPen className="w-6 h-6 text-primary" \/>/g, '<NotebookPen className="w-6 h-6 text-foreground" />'],

  // Navbar mobile menu icon
  [/<NotebookPen className="w-6 h-6 text-primary" \/>/g, '<NotebookPen className="w-6 h-6 text-foreground" />'],

  // Navbar user avatar icon
  [/<User className="w-5 h-5 text-muted-foreground" \/>/g, '<User className="w-5 h-5 text-foreground" />'],

  // Callout icon
  [/(\w+) && <(\w+) className={`w-5 h-5 text-\$\{color\}/g, '$1 && <$2 className={`w-5 h-5 text-foreground'],

  // gradient-text references (should be gone but just in case)
  [/\bgradient-text\b/g, 'text-foreground font-bold'],
  [/\bgradient-text-premium\b/g, 'text-foreground font-bold'],
];

const files = walk(srcDir);
let total = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;

  for (const [pattern, replacement] of replacements) {
    const c2 = content.replace(pattern, replacement);
    if (c2 !== content) {
      content = c2;
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(file, content, 'utf8');
    total++;
    console.log(path.relative(srcDir, file));
  }
}

console.log('Modified: ' + total);
