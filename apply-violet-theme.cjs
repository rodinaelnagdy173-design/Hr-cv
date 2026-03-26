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

  // --- Backgrounds ---
  // Light Mode Background
  content = content.replace(/bg-slate-50/g, 'bg-[#F8FAFC]');
  // Dark Mode Background
  content = content.replace(/dark:bg-slate-950/g, 'dark:bg-[#0B0B1F]');
  
  // Light Mode Cards
  content = content.replace(/bg-white/g, 'bg-[#FFFFFF]');
  // Dark Mode Cards
  content = content.replace(/dark:bg-slate-900/g, 'dark:bg-[#1E1B4B]');
  content = content.replace(/dark:bg-slate-800/g, 'dark:bg-[#1E1B4B]'); // Catch any remaining
  
  // Dark Mode Hover/Focus Backgrounds (Slightly lighter than #1E1B4B)
  content = content.replace(/dark:hover:bg-slate-700/g, 'dark:hover:bg-[#2D2A6B]');
  content = content.replace(/dark:hover:bg-slate-800/g, 'dark:hover:bg-[#2D2A6B]');
  content = content.replace(/dark:focus:bg-slate-900/g, 'dark:focus:bg-[#1E1B4B]');
  
  // Dark Mode Borders
  content = content.replace(/dark:border-slate-800/g, 'dark:border-[#2D2A6B]');
  content = content.replace(/dark:border-slate-700/g, 'dark:border-[#2D2A6B]');
  content = content.replace(/dark:border-slate-600/g, 'dark:border-[#3D3A8B]');

  // --- Text ---
  // Light Mode Text
  content = content.replace(/text-slate-900/g, 'text-[#1F2937]');
  content = content.replace(/text-slate-800/g, 'text-[#1F2937]');
  // Dark Mode Text
  content = content.replace(/dark:text-white/g, 'dark:text-[#E5E7EB]');
  content = content.replace(/dark:text-slate-200/g, 'dark:text-[#E5E7EB]');
  content = content.replace(/dark:text-slate-300/g, 'dark:text-[#D1D5DB]');
  content = content.replace(/dark:text-slate-400/g, 'dark:text-[#9CA3AF]');
  
  // Hover Text
  content = content.replace(/dark:hover:text-white/g, 'dark:hover:text-[#FFFFFF]');
  content = content.replace(/dark:hover:text-slate-200/g, 'dark:hover:text-[#E5E7EB]');
  content = content.replace(/dark:hover:text-slate-300/g, 'dark:hover:text-[#D1D5DB]');

  // --- Primary Colors ---
  // Light Mode Primary (Backgrounds)
  content = content.replace(/bg-blue-600/g, 'bg-[#7C3AED]');
  content = content.replace(/hover:bg-blue-700/g, 'hover:bg-[#6D28D9]');
  
  // Light Mode Primary (Text)
  content = content.replace(/text-blue-600/g, 'text-[#7C3AED]');
  content = content.replace(/hover:text-blue-700/g, 'hover:text-[#6D28D9]');
  
  // Light Mode Primary (Borders)
  content = content.replace(/border-blue-600/g, 'border-[#7C3AED]');
  content = content.replace(/focus:border-blue-500/g, 'focus:border-[#7C3AED]');
  content = content.replace(/focus:ring-blue-500/g, 'focus:ring-[#7C3AED]');

  // Dark Mode Primary (Backgrounds)
  content = content.replace(/dark:bg-blue-600/g, 'dark:bg-[#8B5CF6]');
  content = content.replace(/dark:hover:bg-blue-700/g, 'dark:hover:bg-[#7C3AED]');
  
  // Dark Mode Primary (Text)
  content = content.replace(/dark:text-blue-500/g, 'dark:text-[#8B5CF6]');
  content = content.replace(/dark:text-blue-400/g, 'dark:text-[#A78BFA]'); // Accent
  content = content.replace(/dark:hover:text-blue-400/g, 'dark:hover:text-[#A78BFA]');
  content = content.replace(/dark:hover:text-blue-300/g, 'dark:hover:text-[#C4B5FD]');
  
  // Dark Mode Primary (Borders)
  content = content.replace(/dark:border-blue-500/g, 'dark:border-[#8B5CF6]');
  content = content.replace(/dark:focus:border-blue-500/g, 'dark:focus:border-[#8B5CF6]');

  // Translucent Backgrounds
  content = content.replace(/bg-blue-50/g, 'bg-[#F3E8FF]'); // violet-100 equivalent
  content = content.replace(/dark:bg-blue-900\/10/g, 'dark:bg-[#8B5CF6]/10');
  content = content.replace(/dark:bg-blue-900\/20/g, 'dark:bg-[#8B5CF6]/20');
  content = content.replace(/dark:bg-blue-900\/5/g, 'dark:bg-[#8B5CF6]/5');
  
  // Translucent Borders
  content = content.replace(/dark:border-blue-900\/20/g, 'dark:border-[#8B5CF6]/20');
  content = content.replace(/dark:border-blue-900\/50/g, 'dark:border-[#8B5CF6]/50');
  content = content.replace(/dark:hover:border-blue-900\/50/g, 'dark:hover:border-[#8B5CF6]/50');

  fs.writeFileSync(file, content);
});
console.log('Violet theme applied successfully.');
