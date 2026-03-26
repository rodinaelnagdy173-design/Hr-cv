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

  // Fix the glitch
  content = content.replace(/dark:bg-\[#F3E8FF\]0\/10/g, 'dark:bg-[#8B5CF6]/10');
  content = content.replace(/dark:bg-\[#F3E8FF\]0\/20/g, 'dark:bg-[#8B5CF6]/20');
  content = content.replace(/dark:bg-\[#F3E8FF\]0\/5/g, 'dark:bg-[#8B5CF6]/5');
  
  // Also clean up any other potential glitches
  content = content.replace(/dark:text-\[#7C3AED\]/g, 'dark:text-[#8B5CF6]');
  content = content.replace(/dark:border-\[#7C3AED\]\/20/g, 'dark:border-[#8B5CF6]/20');

  fs.writeFileSync(file, content);
});
console.log('Fixed glitches.');
