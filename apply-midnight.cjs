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

      // Accents: Olive & Mint
      content = content.replace(/#8B5CF6/gi, '#5A6B47'); // Olive
      content = content.replace(/#7C3AED/gi, '#4A5839'); // Dark Olive
      content = content.replace(/#A78BFA/gi, '#93E9BE'); // Mint
      content = content.replace(/#F3E8FF/gi, '#E6F9F0'); // Light Mint
      content = content.replace(/#C4B5FD/gi, '#A7F3D0'); // Mint 300

      // Midnight Dark Mode Backgrounds
      content = content.replace(/dark:bg-\[#111827\]/gi, 'dark:bg-[#0B1121]');
      content = content.replace(/dark:bg-\[#1F2937\]/gi, 'dark:bg-[#151E32]');
      content = content.replace(/dark:border-\[#1F2937\]/gi, 'dark:border-[#23314B]');
      content = content.replace(/dark:border-\[#374151\]/gi, 'dark:border-[#334155]');
      content = content.replace(/dark:hover:bg-\[#374151\]/gi, 'dark:hover:bg-[#23314B]');
      content = content.replace(/dark:hover:bg-\[#1F2937\]/gi, 'dark:hover:bg-[#151E32]');
      content = content.replace(/dark:bg-\[#374151\]/gi, 'dark:bg-[#23314B]');
      content = content.replace(/dark:focus:bg-\[#1F2937\]/gi, 'dark:focus:bg-[#151E32]');

      // Specific hardcoded dark elements
      content = content.replace(/bg-\[#1F2937\]/g, 'bg-[#151E32]');
      content = content.replace(/border-\[#374151\]/g, 'border-[#23314B]');

      // Text colors to match Midnight (Slate)
      content = content.replace(/text-\[#1F2937\]/gi, 'text-[#0F172A]');
      content = content.replace(/text-\[#111827\]/gi, 'text-[#020617]');
      content = content.replace(/text-\[#374151\]/gi, 'text-[#1E293B]');
      content = content.replace(/text-\[#4B5563\]/gi, 'text-[#334155]');

      if (content !== originalContent) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

processDirectory('./src');
