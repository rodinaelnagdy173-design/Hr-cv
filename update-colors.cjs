const fs = require('fs');
const path = require('path');

function walkSync(currentDirPath, callback) {
    fs.readdirSync(currentDirPath).forEach(function (name) {
        var filePath = path.join(currentDirPath, name);
        var stat = fs.statSync(filePath);
        if (stat.isFile()) {
            callback(filePath, stat);
        } else if (stat.isDirectory()) {
            walkSync(filePath, callback);
        }
    });
}

walkSync('./src', function(filePath) {
    if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts')) return;
    
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    // Replace #5A6B47 with #EA580C (Orange 600)
    let newContent = content.replace(/([a-z0-9-:]*)\[#5A6B47\]/gi, (match, prefix) => {
        if (prefix.includes('dark:')) return match;
        modified = true;
        return match.replace('#5A6B47', '#EA580C');
    });

    // Replace #4A5839 with #C2410C (Orange 700)
    newContent = newContent.replace(/([a-z0-9-:]*)\[#4A5839\]/gi, (match, prefix) => {
        if (prefix.includes('dark:')) return match;
        modified = true;
        return match.replace('#4A5839', '#C2410C');
    });

    // Replace #E6F9F0 with #FFEDD5 (Orange 100)
    newContent = newContent.replace(/([a-z0-9-:]*)\[#E6F9F0\]/gi, (match, prefix) => {
        if (prefix.includes('dark:')) return match;
        modified = true;
        return match.replace('#E6F9F0', '#FFEDD5');
    });

    if (modified) {
        fs.writeFileSync(filePath, newContent, 'utf8');
        console.log(`Updated ${filePath}`);
    }
});
