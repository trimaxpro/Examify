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

// brand-* -> gray-*, surface-* -> gray-*
const replacements = [
  // First handle combined patterns like bg-brand-600 dark:bg-brand-900/20
  // These need to be replaced as whole strings
  ['bg-brand-600 dark:bg-brand-900/20', 'bg-gray-900 dark:bg-gray-800'],
  ['bg-brand-50 dark:bg-brand-900/20', 'bg-gray-100 dark:bg-gray-800'],
  ['bg-brand-100 dark:bg-brand-900/20', 'bg-gray-200 dark:bg-gray-800'],
  ['bg-brand-50 dark:bg-brand-900/30', 'bg-gray-100 dark:bg-gray-800'],
  ['bg-brand-100 dark:bg-brand-900/30', 'bg-gray-100 dark:bg-gray-800'],
  ['bg-brand-50 dark:bg-brand-900/30 rounded-full text-brand-700 dark:text-brand-300', 'bg-gray-100 dark:bg-gray-800 rounded-full text-gray-700 dark:text-gray-300'],
  ['bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300', 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'],
  ['bg-brand-50 dark:bg-brand-900/30 rounded-full text-brand-700 dark:text-brand-300 text-sm font-medium mb-4 border border-brand-200/50 dark:border-brand-700/50', 'bg-gray-100 dark:bg-gray-800 rounded-full text-gray-700 dark:text-gray-300 text-sm font-medium mb-4 border border-gray-300 dark:border-gray-700'],
  ['bg-brand-50 dark:bg-brand-900/30 rounded-full text-brand-700 dark:text-brand-300 text-sm font-medium mb-6 border border-brand-200/50 dark:border-brand-700/50', 'bg-gray-100 dark:bg-gray-800 rounded-full text-gray-700 dark:text-gray-300 text-sm font-medium mb-6 border border-gray-300 dark:border-gray-700'],
  ['bg-brand-50 dark:bg-brand-900/30 rounded-full text-brand-700 dark:text-brand-300 text-sm font-medium mb-8 border border-brand-200/50 dark:border-brand-700/50', 'bg-gray-100 dark:bg-gray-800 rounded-full text-gray-700 dark:text-gray-300 text-sm font-medium mb-8 border border-gray-300 dark:border-gray-700'],
  ['bg-violet-100 dark:bg-violet-900/30 rounded-full text-brand-700 dark:text-brand-300 text-sm font-medium mb-6 border border-brand-200/50 dark:border-brand-700/50 shadow-sm', 'bg-gray-100 dark:bg-gray-800 rounded-full text-gray-700 dark:text-gray-300 text-sm font-medium mb-6 border border-gray-300 dark:border-gray-700 shadow-sm'],
  ['bg-violet-100 dark:bg-violet-900/30 rounded-full text-brand-700 dark:text-brand-300 text-sm font-medium mb-8 border border-brand-200/50 dark:border-brand-700/50 shadow-sm', 'bg-gray-100 dark:bg-gray-800 rounded-full text-gray-700 dark:text-gray-300 text-sm font-medium mb-8 border border-gray-300 dark:border-gray-700 shadow-sm'],

  // brand- specific replacements
  ['border-brand-500 bg-brand-50 dark:bg-brand-900/20', 'border-gray-500 bg-gray-100 dark:bg-gray-800'],
  ['text-brand-600 dark:text-brand-400', 'text-gray-900 dark:text-gray-300'],
  ['text-brand-500', 'text-gray-900'],
  ['text-brand-600', 'text-gray-800'],
  ['text-brand-700 dark:text-brand-300', 'text-gray-700 dark:text-gray-300'],
  ['text-brand-700', 'text-gray-700'],
  ['text-brand-400', 'text-gray-500'],
  ['text-brand-300', 'text-gray-300'],
  ['bg-brand-600', 'bg-gray-900'],
  ['bg-brand-500', 'bg-gray-900'],
  ['bg-brand-400/20', 'bg-gray-500/20'],
  ['bg-brand-400/10', 'bg-gray-500/10'],
  ['bg-brand-500/5', 'bg-gray-500/5'],
  ['bg-brand-100', 'bg-gray-200'],
  ['bg-brand-50', 'bg-gray-100'],
  ['bg-brand-600/20', 'bg-gray-800/20'],
  ['shadow-lg shadow-brand-600/20', 'shadow-lg'],
  ['shadow-lg shadow-brand-500/25', 'shadow-lg'],
  ['shadow-brand-600/20', 'shadow-gray-800/20'],
  ['border-brand-500', 'border-gray-500'],
  ['border-brand-200/50', 'border-gray-300'],
  ['border-brand-700/50', 'border-gray-700'],
  ['hover:border-brand-200/80 dark:hover:border-brand-800/80', 'hover:border-gray-300 dark:hover:border-gray-700'],
  ['hover:bg-brand-600/20 hover:text-brand-400 hover:border-brand-500/30', 'hover:bg-gray-200 hover:text-gray-600 hover:border-gray-500'],
  ['ring-brand-500', 'ring-gray-900'],
  ['focus:ring-brand-500/20 focus:border-brand-500', 'focus:ring-gray-900/20 focus:border-gray-900'],
  ['focus:ring-brand-500/40 focus:ring-offset-2 dark:focus:ring-offset-surface-900', 'focus:ring-gray-900/40 focus:ring-offset-2 dark:focus:ring-offset-gray-900'],
  ['focus:ring-brand-500/40', 'focus:ring-gray-900/40'],
  ['group-hover:text-brand-600 dark:group-hover:text-brand-400', 'group-hover:text-gray-900 dark:group-hover:text-gray-400'],
  ['hover:shadow-xl hover:shadow-brand-600/30', 'hover:shadow-lg'],
  ['hover:shadow-xl hover:shadow-brand-600/40', 'hover:shadow-lg'],
  ['shadow-brand-600/25', 'shadow-gray-800/25'],
  ['shadow-brand-600/30', 'shadow-gray-800/30'],
  ['shadow-brand-600/20', 'shadow-gray-800/20'],

  // surface- -> gray- (most common patterns)
  ['text-surface-900 dark:text-white', 'text-gray-900 dark:text-gray-100'],
  ['text-surface-900 dark:text-gray-100', 'text-gray-900 dark:text-gray-100'],
  ['text-surface-500 dark:text-surface-400', 'text-gray-500 dark:text-gray-400'],
  ['text-surface-500', 'text-gray-500'],
  ['text-surface-600 dark:text-surface-400', 'text-gray-600 dark:text-gray-400'],
  ['text-surface-600', 'text-gray-600'],
  ['text-surface-700 dark:text-surface-300', 'text-gray-700 dark:text-gray-300'],
  ['text-surface-700', 'text-gray-700'],
  ['text-surface-400', 'text-gray-400'],
  ['text-surface-300 dark:text-surface-600', 'text-gray-300 dark:text-gray-600'],
  ['text-surface-300', 'text-gray-300'],
  ['text-surface-200 dark:text-surface-200', 'text-gray-200'],
  ['bg-surface-50 dark:bg-surface-950', 'bg-gray-50 dark:bg-gray-950'],
  ['bg-surface-50 dark:bg-surface-900', 'bg-gray-50 dark:bg-gray-900'],
  ['bg-surface-50', 'bg-gray-50'],
  ['bg-surface-100 dark:bg-surface-800', 'bg-gray-100 dark:bg-gray-800'],
  ['bg-surface-100', 'bg-gray-100'],
  ['bg-surface-100/50 dark:bg-surface-800/50', 'bg-gray-100/50 dark:bg-gray-800/50'],
  ['bg-surface-200 dark:bg-surface-700', 'bg-gray-200 dark:bg-gray-700'],
  ['bg-surface-200', 'bg-gray-200'],
  ['bg-surface-300', 'bg-gray-300'],
  ['bg-surface-800', 'bg-gray-800'],
  ['bg-surface-800/50', 'bg-gray-800/50'],
  ['bg-surface-900 dark:bg-surface-900', 'bg-gray-900'],
  ['bg-surface-900', 'bg-gray-900'],
  ['bg-surface-900/50 dark:bg-surface-900/30', 'bg-gray-900/50 dark:bg-gray-900/30'],
  ['border-surface-200 dark:border-surface-700', 'border-gray-200 dark:border-gray-700'],
  ['border-surface-200', 'border-gray-200'],
  ['border-surface-100 dark:border-surface-800', 'border-gray-100 dark:border-gray-800'],
  ['border-surface-200/80', 'border-gray-200'],
  ['border-surface-800/80', 'border-gray-800'],
  ['border-surface-300 dark:hover:border-surface-600', 'border-gray-300 dark:hover:border-gray-600'],
  ['hover:bg-surface-50 dark:hover:bg-surface-800/50', 'hover:bg-gray-50 dark:hover:bg-gray-800/50'],
  ['hover:bg-surface-50', 'hover:bg-gray-50'],
  ['hover:bg-surface-100 dark:hover:bg-surface-800', 'hover:bg-gray-100 dark:hover:bg-gray-800'],
  ['hover:bg-surface-100', 'hover:bg-gray-100'],
  ['hover:bg-surface-200 dark:hover:bg-surface-700', 'hover:bg-gray-200 dark:hover:bg-surface-700'],
  ['hover:bg-surface-900/30', 'hover:bg-gray-900/30'],
  ['hover:bg-surface-50/50 dark:hover:bg-surface-900/30', 'hover:bg-gray-50/50 dark:hover:bg-gray-900/30'],
  ['hover:shadow-lg hover:shadow-brand-600/20', 'hover:shadow-lg'],
  ['hover:text-surface-600 dark:hover:text-surface-300', 'hover:text-gray-600 dark:hover:text-gray-300'],
  ['hover:text-surface-700 dark:hover:text-surface-300', 'hover:text-gray-700 dark:hover:text-gray-300'],
  ['group-hover:text-surface-200', 'group-hover:text-gray-200'],
  ['divide-surface-100 dark:divide-surface-800', 'divide-gray-100 dark:divide-gray-800'],
  ['divide-surface-200 dark:divide-surface-800', 'divide-gray-200 dark:divide-gray-800'],
  ['dark:focus:ring-offset-surface-900', 'dark:focus:ring-offset-gray-900'],
  ['dark:bg-surface-900', 'dark:bg-gray-900'],
  ['dark:bg-surface-800', 'dark:bg-gray-800'],
  ['dark:bg-surface-700', 'dark:bg-gray-700'],
  ['dark:bg-surface-900/80', 'dark:bg-gray-900/80'],
  ['dark:border-surface-800/80', 'dark:border-gray-800'],
  ['dark:border-surface-700', 'dark:border-gray-700'],
  ['dark:hover:bg-surface-800', 'dark:hover:bg-gray-800'],
  ['dark:hover:bg-surface-700', 'dark:hover:bg-gray-700'],

  // border-surface (standalone)
  ['border-surface-200/50', 'border-gray-200/50'],
  ['border-surface-200', 'border-gray-200'],
  ['border-surface-300', 'border-gray-300'],
];

const files = walk(srcDir);
let total = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;

  for (const [oldStr, newStr] of replacements) {
    // Escape special regex chars in oldStr
    const escaped = oldStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(escaped, 'g');
    const c2 = content.replace(re, newStr);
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
