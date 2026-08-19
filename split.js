const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const styleStart = html.indexOf('<style>') + 7;
const styleEnd = html.indexOf('</style>');
const css = html.slice(styleStart, styleEnd).trim();
fs.writeFileSync('style.css', css);

const scriptStart = html.indexOf('<script>') + 8;
const scriptEnd = html.indexOf('</script>');
const js = html.slice(scriptStart, scriptEnd).trim();

const engineStart = js.indexOf('// =====================================================================\n        // SECTION 1:');
const appStart = js.indexOf('// =====================================================================\n        // SECTION 3:');
const engineJs = js.slice(engineStart, appStart).trim();
const appJs = js.slice(appStart).trim();

if (!fs.existsSync('coworker_files')) fs.mkdirSync('coworker_files');
fs.writeFileSync('coworker_files/engine.js', engineJs);
fs.writeFileSync('coworker_files/app.js', appJs);

const newHtml = html.replace(/<style>[\s\S]*?<\/style>/, '<link rel="stylesheet" href="style.css">')
    .replace(/<script>[\s\S]*?<\/script>/, '<script src="coworker_files/engine.js"></script>\n    <script src="coworker_files/app.js"></script>');
fs.writeFileSync('index.html', newHtml);
console.log('Split successful!');
