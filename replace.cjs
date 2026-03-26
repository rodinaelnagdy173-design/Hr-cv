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
  
  // Replace slate with gray to match #F9FAFB and #111827
  content = content.replace(/slate-/g, 'gray-');
  
  // Replace indigo with emerald to match #10B981 (emerald-500) and #059669 (emerald-600)
  content = content.replace(/indigo-600/g, 'emerald-500');
  content = content.replace(/indigo-700/g, 'emerald-600');
  content = content.replace(/indigo-/g, 'emerald-');
  
  fs.writeFileSync(file, content);
});
console.log('Colors updated successfully.');
