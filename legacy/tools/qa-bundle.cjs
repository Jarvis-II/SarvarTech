const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
let content = '(function () { const modules = {}; const cache = {};\n';
function walk(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const file = path.join(directory, entry.name);
        if (entry.isDirectory()) { walk(file); continue; }
        if (!/\.(js|jsx)$/.test(file)) continue;
        const id = path.relative(path.join(root, 'src'), file).replace(/\\/g, '/').replace(/\.jsx$/, '.js');
        const compiled = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
            compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
            fileName: entry.name,
        }).outputText;
        content += `modules[${JSON.stringify(id)}] = function(require, module, exports, location) {\n${compiled}\n};\n`;
    }
}
walk(path.join(root, 'src'));
content += `function load(id) {
    if (cache[id]) return cache[id].exports;
    const module = { exports: {} }; cache[id] = module;
    function requireRelative(request) {
        const parts = id.split('/').slice(0, -1);
        for (const part of request.split('/')) {
            if (part === '..') parts.pop();
            else if (part !== '.') parts.push(part);
        }
        return load(parts.join('/'));
    }
    modules[id](requireRelative, module, module.exports, window.TEST_LOCATION);
    return module.exports;
}
load(window.TEST_ENTRY || 'main.js'); })();`;
fs.writeFileSync(path.join(root, 'tests', 'qa-bundle.js'), content);
