// npm install && npm run build — тек JSX кодын өзгерткеннен кейін.
const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
function build(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const input = path.join(directory, entry.name);
        if (entry.isDirectory()) { build(input); continue; }
        if (!/\.(jsx|js)$/.test(entry.name)) continue;
        const relative = path.relative(path.join(root, 'src'), input).replace(/\.jsx$/, '.js');
        const output = path.join(root, 'site', 'assets', 'js', relative);
        const result = ts.transpileModule(fs.readFileSync(input, 'utf8'), {
            compilerOptions: {
                jsx: ts.JsxEmit.React,
                target: ts.ScriptTarget.ES2020,
                module: ts.ModuleKind.ES2020,
                removeComments: false,
            },
            fileName: entry.name,
            reportDiagnostics: true,
        });
        const errors = (result.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error);
        if (errors.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(errors, {
            getCurrentDirectory: () => root, getCanonicalFileName: f => f, getNewLine: () => '\n',
        }));
        fs.mkdirSync(path.dirname(output), { recursive: true });
        fs.writeFileSync(output, `// Source: src/${path.relative(path.join(root, 'src'), input)}\n${result.outputText}`);
    }
}
build(path.join(root, 'src'));
console.log('Ready: site/index.html');
