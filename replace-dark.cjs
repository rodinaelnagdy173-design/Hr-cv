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

  // Backgrounds
  content = content.replace(/dark:bg-gray-950/g, 'dark:bg-slate-100');
  content = content.replace(/dark:bg-gray-900\/50/g, 'dark:bg-slate-100/50');
  content = content.replace(/dark:bg-gray-900/g, 'dark:bg-slate-100');
  content = content.replace(/dark:bg-gray-800\/50/g, 'dark:bg-white/50');
  content = content.replace(/dark:bg-gray-800\/30/g, 'dark:bg-white/30');
  content = content.replace(/dark:bg-gray-800/g, 'dark:bg-white');
  content = content.replace(/dark:bg-gray-700/g, 'dark:bg-slate-50');
  content = content.replace(/dark:hover:bg-gray-800\/50/g, 'dark:hover:bg-slate-50/50');
  content = content.replace(/dark:hover:bg-gray-800/g, 'dark:hover:bg-slate-50');
  content = content.replace(/dark:hover:bg-gray-700/g, 'dark:hover:bg-slate-100');
  content = content.replace(/dark:hover:bg-gray-600/g, 'dark:hover:bg-slate-200');
  content = content.replace(/dark:focus:bg-gray-900/g, 'dark:focus:bg-slate-100');
  
  // Text
  content = content.replace(/dark:text-white/g, 'dark:text-slate-900');
  content = content.replace(/dark:text-gray-100/g, 'dark:text-slate-900');
  content = content.replace(/dark:text-gray-200/g, 'dark:text-slate-800');
  content = content.replace(/dark:text-gray-300/g, 'dark:text-slate-700');
  content = content.replace(/dark:text-gray-400/g, 'dark:text-slate-600');
  content = content.replace(/dark:text-gray-500/g, 'dark:text-slate-500');
  content = content.replace(/dark:hover:text-gray-300/g, 'dark:hover:text-slate-700');
  content = content.replace(/dark:hover:text-gray-200/g, 'dark:hover:text-slate-800');
  content = content.replace(/dark:hover:text-white/g, 'dark:hover:text-slate-900');
  
  // Borders
  content = content.replace(/dark:border-gray-800/g, 'dark:border-slate-200');
  content = content.replace(/dark:border-gray-700\/50/g, 'dark:border-slate-200/50');
  content = content.replace(/dark:border-gray-700/g, 'dark:border-slate-200');
  content = content.replace(/dark:border-gray-600/g, 'dark:border-slate-300');
  content = content.replace(/dark:focus:border-emerald-500/g, 'dark:focus:border-blue-500');
  
  // Accents & Primary (emerald -> blue)
  content = content.replace(/dark:text-emerald-400/g, 'dark:text-blue-500');
  content = content.replace(/dark:text-emerald-300/g, 'dark:text-blue-400');
  content = content.replace(/dark:bg-emerald-500\/10/g, 'dark:bg-blue-900/10');
  content = content.replace(/dark:bg-emerald-500\/20/g, 'dark:bg-blue-900/20');
  content = content.replace(/dark:bg-emerald-500\/5/g, 'dark:bg-blue-900/5');
  content = content.replace(/dark:border-emerald-500\/20/g, 'dark:border-blue-900/20');
  content = content.replace(/dark:border-emerald-500\/50/g, 'dark:border-blue-900/50');
  content = content.replace(/dark:border-emerald-400/g, 'dark:border-blue-500');
  content = content.replace(/dark:hover:border-emerald-500\/50/g, 'dark:hover:border-blue-900/50');
  
  content = content.replace(/dark:emerald-500/g, 'dark:blue-900');
  content = content.replace(/dark:emerald-400/g, 'dark:blue-500');
  content = content.replace(/dark:emerald-600/g, 'dark:blue-800');

  fs.writeFileSync(file, content);
});
console.log('Dark mode colors updated successfully.');
