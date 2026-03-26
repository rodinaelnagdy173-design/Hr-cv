const fs = require('fs');
const path = require('path');

const colorMap = {
  '#EA580C': 'blue-600',
  '#FFEDD5': 'blue-50',
  '#F3F4F6': 'slate-100',
  '#E5E7EB': 'slate-200',
  '#D1D5DB': 'slate-300',
  '#9CA3AF': 'slate-400',
  '#6B7280': 'slate-500',
  '#4B5563': 'slate-600',
  '#334155': 'slate-700',
  '#1E293B': 'slate-800',
  '#0F172A': 'slate-900',
  '#0B1121': 'slate-950',
  '#151E32': 'slate-900',
  '#23314B': 'slate-800',
  '#5A6B47': 'blue-800',
  '#93E9BE': 'blue-400',
  '#F9FAFB': 'slate-50',
  '#FFFFFF': 'white'
};

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  // Replace bg-[#HEX], text-[#HEX], border-[#HEX], etc.
  for (const [hex, twClass] of Object.entries(colorMap)) {
    const regex = new RegExp(`(bg|text|border|ring|fill|stroke)-\\[${hex}\\]`, 'gi');
    if (regex.test(content)) {
      content = content.replace(regex, (match, prefix) => `${prefix}-${twClass}`);
      modified = true;
    }
    
    // Also replace raw hex codes in style tags or other places if needed, but let's stick to Tailwind classes first
    const rawRegex = new RegExp(`\\[${hex}\\]`, 'gi');
    if (rawRegex.test(content)) {
        content = content.replace(rawRegex, twClass);
        modified = true;
    }
  }

  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${filePath}`);
  }
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walkDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      processFile(fullPath);
    }
  }
}

walkDir(path.join(__dirname, 'src'));
