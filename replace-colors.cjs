const fs = require('fs');
const path = require('path');

const replacements = {
  // Backgrounds
  '#F8FAFC': '#F3F4F6', // Light background -> gray-100
  '#0B0B1F': '#111827', // Dark background -> gray-900
  '#1E1B4B': '#1F2937', // Dark card -> gray-800
  '#2D2A6B': '#374151', // Dark hover -> gray-700
  '#4D4A9B': '#4B5563', // Dark active -> gray-600
  
  // Accents (Violet/Purple)
  '#7C3AED': '#111827', // light primary
  '#8B5CF6': '#F9FAFB', // dark primary
  '#6D28D9': '#111827',
  '#F3E8FF': '#E5E7EB',
  '#EDE9FE': '#D1D5DB',
  
  // Tailwind classes
  'blue-600': 'gray-900',
  'blue-400': 'gray-400',
  'blue-300': 'gray-300',
  'blue-200': 'gray-200',
  'blue-100': 'gray-100',
  'blue-50': 'gray-50',
  'blue-900': 'gray-900',
  'blue-950': 'gray-950',
  
  'purple-600': 'gray-900',
  'purple-400': 'gray-400',
  'purple-500': 'gray-500',
  'purple-50': 'gray-50',
  'purple-950': 'gray-950',
  
  'indigo-600': 'gray-900',
  'indigo-500': 'gray-500',
  'indigo-400': 'gray-400',
  'indigo-100': 'gray-100',
  'indigo-50': 'gray-50',
  
  'violet-600': 'gray-900',
  'violet-500': 'gray-500',
  'violet-400': 'gray-400',
  'violet-100': 'gray-100',
  'violet-50': 'gray-50',
  
  'cyan-600': 'gray-900',
  'cyan-500': 'gray-500',
  'cyan-400': 'gray-400',
  'cyan-100': 'gray-100',
  'cyan-50': 'gray-50',
  
  'sky-600': 'gray-900',
  'sky-500': 'gray-500',
  'sky-400': 'gray-400',
  'sky-100': 'gray-100',
  'sky-50': 'gray-50',
};

function processDirectory(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts') || fullPath.endsWith('.css')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let originalContent = content;
      
      for (const [search, replace] of Object.entries(replacements)) {
        // Use regex for global replacement
        const regex = new RegExp(search, 'g');
        content = content.replace(regex, replace);
      }
      
      if (content !== originalContent) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

processDirectory('./src');
