#!/usr/bin/env node
// Builds the single-file game: src/index.html with src/css/style.css and every
// src/js/*.js (in file-name order) inlined. Output: dist/index.html.
// usage: node build.js [out file]
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, 'src');
const OUT = process.argv[2] || path.join(__dirname, 'dist', 'index.html');
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');

const css = read('css/style.css');
const jsFiles = fs.readdirSync(path.join(SRC, 'js')).filter(f => f.endsWith('.js')).sort();
const js = jsFiles.map(f => read('js/' + f)).join('');

let html = read('index.html');
const swap = (marker, text) => {
  if (!html.includes(marker)) throw new Error('missing ' + marker + ' in src/index.html');
  html = html.replace(marker, () => text);
};
swap('<!-- build:css -->', '<style>\n' + css + '</style>');
// the game runs inside one block so its top-level names stay out of window
swap('<!-- build:js -->', '<script>\n{\n' + js + '}\n</script>');
if (/<\/script>/i.test(js)) throw new Error('a JS file contains </script>');

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html);
console.log(`built ${path.relative(process.cwd(), OUT)} (${(html.length / 1024).toFixed(1)} KB, ${jsFiles.length} JS files)`);
