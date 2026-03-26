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

  // --- Reset any previous arbitrary values to standard classes to make replacement easier ---
  content = content.replace(/\[#F8FAFC\]/g, 'slate-50');
  content = content.replace(/\[#0B0B1F\]/g, 'slate-950');
  content = content.replace(/\[#FFFFFF\]/g, 'white');
  content = content.replace(/\[#1E1B4B\]/g, 'slate-900');
  content = content.replace(/\[#2D2A6B\]/g, 'slate-800');
  content = content.replace(/\[#3D3A8B\]/g, 'slate-700');
  content = content.replace(/\[#1F2937\]/g, 'slate-900');
  content = content.replace(/\[#E5E7EB\]/g, 'slate-200');
  content = content.replace(/\[#D1D5DB\]/g, 'slate-300');
  content = content.replace(/\[#9CA3AF\]/g, 'slate-400');
  content = content.replace(/\[#7C3AED\]/g, 'blue-600');
  content = content.replace(/\[#6D28D9\]/g, 'blue-700');
  content = content.replace(/\[#8B5CF6\]/g, 'blue-500');
  content = content.replace(/\[#A78BFA\]/g, 'blue-400');
  content = content.replace(/\[#C4B5FD\]/g, 'blue-300');
  content = content.replace(/\[#F3E8FF\]/g, 'blue-50');

  // --- Now apply the exact requested palette ---

  // 1. Light Mode Backgrounds
  content = content.replace(/bg-slate-50/g, 'bg-[#F8FAFC]');
  content = content.replace(/bg-slate-100/g, 'bg-[#F1F5F9]');
  content = content.replace(/bg-white/g, 'bg-[#FFFFFF]');
  
  // 2. Dark Mode Backgrounds
  content = content.replace(/dark:bg-slate-950/g, 'dark:bg-[#0B0B1F]');
  content = content.replace(/dark:bg-slate-900/g, 'dark:bg-[#1E1B4B]');
  content = content.replace(/dark:bg-slate-800/g, 'dark:bg-[#2D2A6B]');
  content = content.replace(/dark:bg-slate-700/g, 'dark:bg-[#3D3A8B]');
  content = content.replace(/dark:bg-slate-600/g, 'dark:bg-[#4D4A9B]');
  
  // Hover Backgrounds
  content = content.replace(/hover:bg-slate-50/g, 'hover:bg-[#F8FAFC]');
  content = content.replace(/hover:bg-slate-100/g, 'hover:bg-[#F1F5F9]');
  content = content.replace(/dark:hover:bg-slate-800/g, 'dark:hover:bg-[#2D2A6B]');
  content = content.replace(/dark:hover:bg-slate-700/g, 'dark:hover:bg-[#3D3A8B]');
  content = content.replace(/dark:hover:bg-slate-600/g, 'dark:hover:bg-[#4D4A9B]');

  // Focus Backgrounds
  content = content.replace(/focus:bg-white/g, 'focus:bg-[#FFFFFF]');
  content = content.replace(/dark:focus:bg-slate-900/g, 'dark:focus:bg-[#1E1B4B]');

  // 3. Light Mode Text
  content = content.replace(/text-slate-900/g, 'text-[#1F2937]');
  content = content.replace(/text-slate-800/g, 'text-[#1F2937]');
  content = content.replace(/text-slate-700/g, 'text-[#374151]');
  content = content.replace(/text-slate-600/g, 'text-[#4B5563]');
  content = content.replace(/text-slate-500/g, 'text-[#6B7280]');
  content = content.replace(/text-slate-400/g, 'text-[#9CA3AF]');
  
  // 4. Dark Mode Text
  content = content.replace(/dark:text-white/g, 'dark:text-[#E5E7EB]');
  content = content.replace(/dark:text-slate-100/g, 'dark:text-[#E5E7EB]');
  content = content.replace(/dark:text-slate-200/g, 'dark:text-[#E5E7EB]');
  content = content.replace(/dark:text-slate-300/g, 'dark:text-[#D1D5DB]');
  content = content.replace(/dark:text-slate-400/g, 'dark:text-[#9CA3AF]');
  content = content.replace(/dark:text-slate-500/g, 'dark:text-[#6B7280]');

  // Hover Text
  content = content.replace(/hover:text-slate-800/g, 'hover:text-[#1F2937]');
  content = content.replace(/hover:text-slate-900/g, 'hover:text-[#1F2937]');
  content = content.replace(/dark:hover:text-white/g, 'dark:hover:text-[#E5E7EB]');
  content = content.replace(/dark:hover:text-slate-200/g, 'dark:hover:text-[#E5E7EB]');
  content = content.replace(/dark:hover:text-slate-300/g, 'dark:hover:text-[#D1D5DB]');

  // 5. Borders
  content = content.replace(/border-slate-100/g, 'border-[#F1F5F9]');
  content = content.replace(/border-slate-200/g, 'border-[#E5E7EB]');
  content = content.replace(/border-slate-300/g, 'border-[#D1D5DB]');
  
  content = content.replace(/dark:border-slate-800/g, 'dark:border-[#1E1B4B]');
  content = content.replace(/dark:border-slate-700/g, 'dark:border-[#2D2A6B]');
  content = content.replace(/dark:border-slate-600/g, 'dark:border-[#3D3A8B]');

  // 6. Primary Colors (Light Mode)
  content = content.replace(/bg-blue-600/g, 'bg-[#7C3AED]');
  content = content.replace(/hover:bg-blue-700/g, 'hover:bg-[#6D28D9]');
  content = content.replace(/text-blue-600/g, 'text-[#7C3AED]');
  content = content.replace(/text-blue-700/g, 'text-[#6D28D9]');
  content = content.replace(/hover:text-blue-700/g, 'hover:text-[#6D28D9]');
  content = content.replace(/border-blue-600/g, 'border-[#7C3AED]');
  content = content.replace(/border-blue-500/g, 'border-[#7C3AED]');
  content = content.replace(/focus:border-blue-500/g, 'focus:border-[#7C3AED]');
  content = content.replace(/focus:ring-blue-500/g, 'focus:ring-[#7C3AED]');
  content = content.replace(/bg-blue-50/g, 'bg-[#F3E8FF]');
  content = content.replace(/bg-blue-100/g, 'bg-[#EDE9FE]');
  content = content.replace(/text-blue-500/g, 'text-[#7C3AED]');
  content = content.replace(/hover:text-blue-500/g, 'hover:text-[#7C3AED]');

  // 7. Primary Colors (Dark Mode)
  content = content.replace(/dark:bg-blue-600/g, 'dark:bg-[#8B5CF6]');
  content = content.replace(/dark:hover:bg-blue-700/g, 'dark:hover:bg-[#7C3AED]');
  content = content.replace(/dark:text-blue-500/g, 'dark:text-[#8B5CF6]');
  content = content.replace(/dark:text-blue-400/g, 'dark:text-[#A78BFA]');
  content = content.replace(/dark:hover:text-blue-400/g, 'dark:hover:text-[#A78BFA]');
  content = content.replace(/dark:hover:text-blue-300/g, 'dark:hover:text-[#C4B5FD]');
  content = content.replace(/dark:border-blue-500/g, 'dark:border-[#8B5CF6]');
  content = content.replace(/dark:focus:border-blue-500/g, 'dark:focus:border-[#8B5CF6]');
  
  // Translucent Primary (Dark Mode)
  content = content.replace(/dark:bg-blue-500\/10/g, 'dark:bg-[#8B5CF6]/10');
  content = content.replace(/dark:bg-blue-500\/20/g, 'dark:bg-[#8B5CF6]/20');
  content = content.replace(/dark:border-blue-500\/20/g, 'dark:border-[#8B5CF6]/20');
  content = content.replace(/dark:border-blue-500\/50/g, 'dark:border-[#8B5CF6]/50');
  content = content.replace(/dark:hover:border-blue-500\/50/g, 'dark:hover:border-[#8B5CF6]/50');

  // Fix any remaining blue classes that might have been missed
  content = content.replace(/text-blue-400/g, 'text-[#8B5CF6]');
  content = content.replace(/dark:text-blue-600/g, 'dark:text-[#8B5CF6]');

  fs.writeFileSync(file, content);
});
console.log('Exact violet theme applied successfully.');
