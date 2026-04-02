const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        const fullPath = path.resolve(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(fullPath));
        } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
            results.push(fullPath);
        }
    });
    return results;
}

const files = walk(path.join(__dirname, 'src'));
let changedFiles = [];

files.forEach(f => {
    let content = fs.readFileSync(f, 'utf8');
    let newContent = content
        .replace(/text-\[9px\]/g, 'text-xs')
        .replace(/\btext-xs\b/g, 'text-sm')
        .replace(/text-slate-500/g, 'text-slate-200')
        .replace(/text-slate-400/g, 'text-slate-200')
        .replace(/uppercase tracking-widest/g, 'uppercase tracking-widest font-black');
    
    if (content !== newContent) {
        fs.writeFileSync(f, newContent);
        changedFiles.push(f);
    }
});

console.log(`Changed ${changedFiles.length} files:`);
changedFiles.forEach(f => console.log(f));
