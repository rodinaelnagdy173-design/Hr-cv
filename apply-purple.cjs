const fs = require('fs');
const path = require('path');

function processDirectory(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts') || fullPath.endsWith('.css')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let originalContent = content;
      
      // Replace dark gray accents with light purple accents
      
      // Buttons and active states
      content = content.replace(/bg-\[#111827\] text-white hover:bg-\[#111827\]/g, 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED]');
      content = content.replace(/bg-\[#111827\] hover:bg-\[#111827\]/g, 'bg-[#8B5CF6] hover:bg-[#7C3AED]');
      content = content.replace(/bg-\[#111827\]/g, 'bg-[#8B5CF6]');
      
      // Text accents
      content = content.replace(/text-\[#111827\] dark:text-\[#F9FAFB\]/g, 'text-[#8B5CF6] dark:text-[#A78BFA]');
      content = content.replace(/text-\[#111827\] dark:text-\[#A78BFA\]/g, 'text-[#8B5CF6] dark:text-[#A78BFA]');
      content = content.replace(/text-\[#111827\]/g, 'text-[#8B5CF6]');
      
      // Border accents
      content = content.replace(/border-\[#111827\] dark:border-\[#111827\]/g, 'border-[#8B5CF6] dark:border-[#A78BFA]');
      content = content.replace(/border-\[#111827\]/g, 'border-[#8B5CF6]');
      
      // Active tab backgrounds
      content = content.replace(/bg-\[#E5E7EB\] dark:bg-\[#F9FAFB\]\/10 text-\[#8B5CF6\] dark:text-\[#A78BFA\]/g, 'bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 text-[#8B5CF6] dark:text-[#A78BFA]');
      content = content.replace(/bg-\[#E5E7EB\] text-\[#8B5CF6\]/g, 'bg-[#F3E8FF] text-[#8B5CF6]');
      
      // Hover states
      content = content.replace(/hover:text-\[#111827\] dark:hover:text-\[#C4B5FD\]/g, 'hover:text-[#8B5CF6] dark:hover:text-[#A78BFA]');
      content = content.replace(/hover:border-\[#111827\]\/50/g, 'hover:border-[#8B5CF6]/50');
      content = content.replace(/focus:border-\[#111827\]/g, 'focus:border-[#8B5CF6]');
      content = content.replace(/focus:ring-gray-900/g, 'focus:ring-[#8B5CF6]');
      
      // Specific replacements for the AI button and headers
      content = content.replace(/bg-\[#8B5CF6\] p-4 flex items-center justify-between text-white/g, 'bg-[#1F2937] p-4 flex items-center justify-between text-white border-b border-[#374151]');
      
      if (content !== originalContent) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

processDirectory('./src');
