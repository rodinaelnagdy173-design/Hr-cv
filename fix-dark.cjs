const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.css')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('./src');
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');

  // 1. Revert gray to slate
  content = content.replace(/gray-/g, 'slate-');

  // 2. Revert the broken dark mode classes from previous step
  content = content.replace(/dark:bg-slate-100\/50/g, 'dark:bg-slate-900/50');
  content = content.replace(/dark:bg-slate-100/g, 'dark:bg-slate-900');
  content = content.replace(/dark:bg-white\/50/g, 'dark:bg-slate-800/50');
  content = content.replace(/dark:bg-white\/30/g, 'dark:bg-slate-800/30');
  content = content.replace(/dark:bg-white/g, 'dark:bg-slate-800');
  content = content.replace(/dark:bg-slate-50/g, 'dark:bg-slate-800');
  
  content = content.replace(/dark:hover:bg-slate-50\/50/g, 'dark:hover:bg-slate-700/50');
  content = content.replace(/dark:hover:bg-slate-50/g, 'dark:hover:bg-slate-700');
  content = content.replace(/dark:hover:bg-slate-100/g, 'dark:hover:bg-slate-700');
  content = content.replace(/dark:hover:bg-slate-200/g, 'dark:hover:bg-slate-600');
  content = content.replace(/dark:focus:bg-slate-100/g, 'dark:focus:bg-slate-900');

  content = content.replace(/dark:text-slate-900/g, 'dark:text-white');
  content = content.replace(/dark:text-slate-800/g, 'dark:text-slate-200');
  content = content.replace(/dark:text-slate-700/g, 'dark:text-slate-300');
  content = content.replace(/dark:text-slate-600/g, 'dark:text-slate-400');
  
  content = content.replace(/dark:hover:text-slate-700/g, 'dark:hover:text-slate-300');
  content = content.replace(/dark:hover:text-slate-800/g, 'dark:hover:text-slate-200');
  content = content.replace(/dark:hover:text-slate-900/g, 'dark:hover:text-white');

  content = content.replace(/dark:border-slate-200\/50/g, 'dark:border-slate-700/50');
  content = content.replace(/dark:border-slate-200/g, 'dark:border-slate-700');
  content = content.replace(/dark:border-slate-300/g, 'dark:border-slate-600');

  // 3. Change emerald to blue
  content = content.replace(/emerald-/g, 'blue-');

  // 4. Enhance the dark mode to be "saturated and professional"
  // Use slate-950 for the absolute background, slate-900 for cards.
  content = content.replace(/dark:bg-slate-900/g, 'dark:bg-slate-950');
  content = content.replace(/dark:bg-slate-800/g, 'dark:bg-slate-900');
  content = content.replace(/dark:border-slate-700/g, 'dark:border-slate-800');
  
  // Fix any double replacements
  content = content.replace(/dark:bg-slate-950\/50/g, 'dark:bg-slate-900/50');

  // 5. Make primary buttons blue-600 for better contrast and professional look
  content = content.replace(/bg-blue-500/g, 'bg-blue-600');
  content = content.replace(/hover:bg-blue-600/g, 'hover:bg-blue-700');

  fs.writeFileSync(file, content);
});
console.log('Fixed dark mode and applied blue palette.');
