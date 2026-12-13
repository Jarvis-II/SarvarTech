// Source: src/pages/Budget.jsx
import React, { useMemo, useState } from '../lib/react.js';
import { PageTitle } from '../components/Shared.js';
const SAMPLE = `Жалақы;300000
Азық-түлік;-50000
Көлік;-15000
Ойын-сауық;-20000
Жалақы;50000`;
const PYTHON_CODE = `from collections import defaultdict

income_by_category = defaultdict(float)
total_balance = 0

with open("budget.txt", "r", encoding="utf-8") as file:
    for line in file:
        line = line.strip()
        if not line:
            continue

        category, amount_text = line.split(";")
        amount = float(amount_text)

        income_by_category[category] += amount
        total_balance += amount

with open("budget_report.txt", "w", encoding="utf-8") as file:
    file.write("БЮДЖЕТ ЕСЕБІ\\n\\n")

    for category, amount in income_by_category.items():
        file.write(f"{category}: {amount:.2f} тг\\n")

    file.write(f"\\nЖалпы қалдық: {total_balance:.2f} тг\\n")

if total_balance < 0:
    print(f"Жетіспейтін сома: {-total_balance:.2f} тг")
`;
function formatMoney(value) {
    return new Intl.NumberFormat('kk-KZ', { maximumFractionDigits: 2 }).format(value) + ' ₸';
}
function calculateBudget(source) {
    const categories = new Map();
    const errors = [];
    let total = 0;
    const lines = source.split(/\r?\n/);
    lines.forEach((rawLine, index) => {
        const line = rawLine.trim();
        if (!line)
            return;
        const parts = line.split(';');
        if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) {
            errors.push(`${index + 1}-жол: «санат;сома» пішімі дұрыс емес.`);
            return;
        }
        const amount = Number(parts[1].trim().replace(',', '.'));
        if (!Number.isFinite(amount)) {
            errors.push(`${index + 1}-жол: сома сан емес.`);
            return;
        }
        const category = parts[0].trim();
        categories.set(category, (categories.get(category) || 0) + amount);
        total += amount;
    });
    const report = [
        'БЮДЖЕТ ЕСЕБІ',
        '==============================',
        ...Array.from(categories.entries()).map(([category, amount]) => `${category}: ${formatMoney(amount)}`),
        '==============================',
        `Жалпы қалдық: ${formatMoney(total)}`
    ];
    if (total < 0)
        report.push(`Жетіспейтін сома: ${formatMoney(Math.abs(total))}`);
    return { categories: Array.from(categories.entries()), total, errors, report: report.join('\n') };
}
export default function Budget() {
    const [source, setSource] = useState(SAMPLE);
    const [result, setResult] = useState(() => calculateBudget(SAMPLE));
    const [fileName, setFileName] = useState('budget.txt');
    const [message, setMessage] = useState('');
    const totalLabel = useMemo(() => result ? formatMoney(result.total) : '—', [result]);
    function runCalculation() {
        const next = calculateBudget(source);
        setResult(next);
        setMessage(next.errors.length ? 'Кейбір жолдарда қате бар. Қате тізімін тексеріңіз.' : 'Есеп сәтті орындалды.');
    }
    function loadFile(event) {
        const file = event.target.files && event.target.files[0];
        if (!file)
            return;
        const reader = new FileReader();
        reader.onload = () => {
            const content = String(reader.result || '');
            setSource(content);
            setFileName(file.name);
            const next = calculateBudget(content);
            setResult(next);
            setMessage('Файл оқылды. Нәтижені тексеріңіз.');
        };
        reader.onerror = () => setMessage('Файлды оқу мүмкін болмады.');
        reader.readAsText(file, 'UTF-8');
    }
    function downloadReport() {
        const current = calculateBudget(source);
        setResult(current);
        const blob = new Blob([current.report + '\n'], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'budget_report.txt';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        setMessage('budget_report.txt файлы дайын.');
    }
    function downloadPython() {
        const blob = new Blob([PYTHON_CODE], { type: 'text/x-python;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'budget_variant10.py';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    }
    return (React.createElement(React.Fragment, null,
        React.createElement(PageTitle, { title: "\u0411\u044E\u0434\u0436\u0435\u0442\u0442\u0456 \u0435\u0441\u0435\u043F\u043A\u0435 \u0430\u043B\u0443", subtitle: "10-\u043D\u04B1\u0441\u049B\u0430 \u2022 \u0424\u0430\u0439\u043B\u0434\u0430\u0440\u0434\u044B \u04E9\u04A3\u0434\u0435\u0443 \u2022 Python", tag: "\u0417\u0415\u0420\u0422\u0425\u0410\u041D\u0410\u041B\u042B\u049A \u0416\u04B0\u041C\u042B\u0421 / \u211610" }),
        React.createElement("div", { className: "container budget-page" },
            React.createElement("section", { className: "budget-intro" },
                React.createElement("span", { className: "eyebrow" }, "\u0422\u0410\u041F\u0421\u042B\u0420\u041C\u0410\u041D\u042B\u04A2 \u041C\u0410\u049A\u0421\u0410\u0422\u042B"),
                React.createElement("h2", null, "\u0422\u0430\u0431\u044B\u0441\u0442\u0430\u0440 \u043C\u0435\u043D \u0448\u044B\u0493\u044B\u043D\u0434\u0430\u0440\u0434\u044B \u0435\u0441\u0435\u043F\u0442\u0435\u0443"),
                React.createElement("p", null, "budget.txt \u0444\u0430\u0439\u043B\u044B\u043D\u0434\u0430\u0493\u044B \u04D9\u0440 \u0436\u0430\u0437\u0431\u0430 \u00AB\u0441\u0430\u043D\u0430\u0442;\u0441\u043E\u043C\u0430\u00BB \u0442\u04AF\u0440\u0456\u043D\u0434\u0435 \u0431\u0435\u0440\u0456\u043B\u0435\u0434\u0456. \u041E\u04A3 \u0441\u043E\u043C\u0430 \u2014 \u0442\u0430\u0431\u044B\u0441, \u0442\u0435\u0440\u0456\u0441 \u0441\u043E\u043C\u0430 \u2014 \u0448\u044B\u0493\u044B\u0441. \u0411\u0430\u0493\u0434\u0430\u0440\u043B\u0430\u043C\u0430 \u04D9\u0440 \u0441\u0430\u043D\u0430\u0442\u0442\u044B\u04A3 \u049B\u043E\u0440\u044B\u0442\u044B\u043D\u0434\u044B \u0441\u043E\u043C\u0430\u0441\u044B\u043D \u0436\u04D9\u043D\u0435 \u0431\u0430\u0440\u043B\u044B\u049B \u0436\u0430\u0437\u0431\u0430\u043D\u044B\u04A3 \u0436\u0430\u043B\u043F\u044B \u049B\u0430\u043B\u0434\u044B\u0493\u044B\u043D \u0435\u0441\u0435\u043F\u0442\u0435\u043F, \u043D\u04D9\u0442\u0438\u0436\u0435\u043D\u0456 budget_report.txt \u0444\u0430\u0439\u043B\u044B\u043D\u0430 \u0436\u0430\u0437\u0430\u0434\u044B. \u049A\u0430\u043B\u0434\u044B\u049B \u0442\u0435\u0440\u0456\u0441 \u0431\u043E\u043B\u0441\u0430, \u0436\u0435\u0442\u043F\u0435\u0439 \u0442\u04B1\u0440\u0493\u0430\u043D \u0441\u043E\u043C\u0430\u043D\u044B \u044D\u043A\u0440\u0430\u043D\u0493\u0430 \u0448\u044B\u0493\u0430\u0440\u0430\u0434\u044B."),
                React.createElement("div", { className: "budget-format" },
                    React.createElement("b", null, "\u041C\u044B\u0441\u0430\u043B:"),
                    React.createElement("code", null, "\u0416\u0430\u043B\u0430\u049B\u044B;300000"),
                    React.createElement("code", null, "\u0410\u0437\u044B\u049B-\u0442\u04AF\u043B\u0456\u043A;-50000"))),
            React.createElement("section", { className: "budget-workspace" },
                React.createElement("div", { className: "budget-editor" },
                    React.createElement("div", { className: "budget-section-heading" },
                        React.createElement("div", null,
                            React.createElement("span", { className: "eyebrow" }, "1-\u049A\u0410\u0414\u0410\u041C"),
                            React.createElement("h2", null, "\u0411\u0430\u0441\u0442\u0430\u043F\u049B\u044B \u0444\u0430\u0439\u043B")),
                        React.createElement("span", { className: "budget-file-label" },
                            " ",
                            fileName)),
                    React.createElement("p", { className: "small" }, "\u04D8\u0440 \u0436\u043E\u043B\u0493\u0430 \u0431\u0456\u0440 \u0436\u0430\u0437\u0431\u0430 \u0435\u043D\u0433\u0456\u0437\u0456\u04A3\u0456\u0437. \u0421\u0430\u043D\u0430\u0442 \u043F\u0435\u043D \u0441\u043E\u043C\u0430\u043D\u044B\u04A3 \u0430\u0440\u0430\u0441\u044B\u043D\u0430 \u043D\u04AF\u043A\u0442\u0435\u043B\u0456 \u04AF\u0442\u0456\u0440 (;) \u049B\u043E\u0439\u044B\u043B\u0430\u0434\u044B."),
                    React.createElement("label", { className: "budget-upload" },
                        React.createElement("span", null, "budget.txt \u0444\u0430\u0439\u043B\u044B\u043D \u0436\u04AF\u043A\u0442\u0435\u0443"),
                        React.createElement("input", { type: "file", accept: ".txt,text/plain", onChange: loadFile })),
                    React.createElement("textarea", { className: "budget-textarea", value: source, onChange: event => setSource(event.target.value), spellCheck: "false", "aria-label": "\u0411\u044E\u0434\u0436\u0435\u0442 \u0436\u0430\u0437\u0431\u0430\u043B\u0430\u0440\u044B" }),
                    React.createElement("div", { className: "button-row" },
                        React.createElement("button", { className: "button", onClick: runCalculation }, "\u0415\u0441\u0435\u043F\u0442\u0435\u0443"),
                        React.createElement("button", { className: "button button-outline", onClick: () => { setSource(SAMPLE); setFileName('budget.txt'); setResult(calculateBudget(SAMPLE)); setMessage('Үлгі деректер қалпына келтірілді.'); } }, "\u04AE\u043B\u0433\u0456\u043D\u0456 \u049B\u0430\u043B\u043F\u044B\u043D\u0430 \u043A\u0435\u043B\u0442\u0456\u0440\u0443")),
                    message && React.createElement("p", { className: "budget-message", role: "status" }, message)),
                React.createElement("div", { className: "budget-result" },
                    React.createElement("div", { className: "budget-section-heading" },
                        React.createElement("div", null,
                            React.createElement("span", { className: "eyebrow" }, "2-\u049A\u0410\u0414\u0410\u041C"),
                            React.createElement("h2", null, "\u0415\u0441\u0435\u043F \u043D\u04D9\u0442\u0438\u0436\u0435\u0441\u0456")),
                        React.createElement("span", { className: "budget-status" },
                            React.createElement("i", { className: "status-dot" }),
                            " \u0414\u0430\u0439\u044B\u043D")),
                    React.createElement("div", { className: "budget-total-card" },
                        React.createElement("span", null, "\u0416\u0430\u043B\u043F\u044B \u049B\u0430\u043B\u0434\u044B\u049B"),
                        React.createElement("strong", { className: result.total < 0 ? 'budget-negative' : '' }, totalLabel),
                        React.createElement("small", null, result.total < 0 ? `Жетіспейтін сома: ${formatMoney(Math.abs(result.total))}` : 'Қалдық оң мәнде')),
                    React.createElement("h3", null, "\u0421\u0430\u043D\u0430\u0442\u0442\u0430\u0440 \u0431\u043E\u0439\u044B\u043D\u0448\u0430 \u049B\u043E\u0440\u044B\u0442\u044B\u043D\u0434\u044B"),
                    result.categories.length ? React.createElement("div", { className: "budget-table-wrap" },
                        React.createElement("table", { className: "budget-table" },
                            React.createElement("thead", null,
                                React.createElement("tr", null,
                                    React.createElement("th", null, "\u0421\u0430\u043D\u0430\u0442"),
                                    React.createElement("th", null, "\u049A\u043E\u0440\u044B\u0442\u044B\u043D\u0434\u044B \u0441\u043E\u043C\u0430"))),
                            React.createElement("tbody", null, result.categories.map(([category, amount]) => React.createElement("tr", { key: category },
                                React.createElement("td", null, category),
                                React.createElement("td", { className: amount < 0 ? 'budget-negative' : '' }, formatMoney(amount))))))) : React.createElement("p", { className: "small" }, "\u0415\u0441\u0435\u043F\u0442\u0435\u0443\u0433\u0435 \u0430\u0440\u043D\u0430\u043B\u0493\u0430\u043D \u0436\u0430\u0437\u0431\u0430 \u0436\u043E\u049B."),
                    result.errors.length > 0 && React.createElement("div", { className: "notice notice-error budget-errors" },
                        React.createElement("b", null, "\u0422\u04AF\u0437\u0435\u0442\u0443 \u049B\u0430\u0436\u0435\u0442:"),
                        result.errors.map(error => React.createElement("p", { key: error }, error))),
                    React.createElement("div", { className: "button-row budget-downloads" },
                        React.createElement("button", { className: "button", onClick: downloadReport }, "\u0415\u0441\u0435\u043F\u0442\u0456 \u0436\u04AF\u043A\u0442\u0435\u0443 (.txt)")))),
            React.createElement("section", { className: "budget-steps" },
                React.createElement("span", { className: "eyebrow" }, "\u0410\u041B\u0413\u041E\u0420\u0418\u0422\u041C"),
                React.createElement("h2", null, "\u0411\u0430\u0493\u0434\u0430\u0440\u043B\u0430\u043C\u0430 \u049B\u0430\u043B\u0430\u0439 \u0436\u04B1\u043C\u044B\u0441 \u0456\u0441\u0442\u0435\u0439\u0434\u0456?"),
                React.createElement("ol", null,
                    React.createElement("li", null,
                        React.createElement("b", null, "\u0424\u0430\u0439\u043B\u0434\u044B \u0430\u0448\u0443:"),
                        " budget.txt \u0444\u0430\u0439\u043B\u044B \u043E\u049B\u0443 \u0440\u0435\u0436\u0438\u043C\u0456\u043D\u0434\u0435 \u0430\u0448\u044B\u043B\u0430\u0434\u044B."),
                    React.createElement("li", null,
                        React.createElement("b", null, "\u0416\u043E\u043B\u0434\u0430\u0440\u0434\u044B \u043E\u049B\u0443:"),
                        " \u04D9\u0440 \u0436\u043E\u043B \u0441\u0430\u043D\u0430\u0442 \u043F\u0435\u043D \u0441\u043E\u043C\u0430\u0493\u0430 \u0431\u04E9\u043B\u0456\u043D\u0435\u0434\u0456."),
                    React.createElement("li", null,
                        React.createElement("b", null, "\u0415\u0441\u0435\u043F\u0442\u0435\u0443:"),
                        " \u0431\u0456\u0440 \u0441\u0430\u043D\u0430\u0442\u049B\u0430 \u0442\u0438\u0435\u0441\u0456\u043B\u0456 \u0441\u043E\u043C\u0430\u043B\u0430\u0440 \u049B\u043E\u0441\u044B\u043B\u0430\u0434\u044B \u0436\u04D9\u043D\u0435 \u0436\u0430\u043B\u043F\u044B \u049B\u0430\u043B\u0434\u044B\u049B \u0435\u0441\u0435\u043F\u0442\u0435\u043B\u0435\u0434\u0456."),
                    React.createElement("li", null,
                        React.createElement("b", null, "\u0415\u0441\u0435\u043F\u0442\u0456 \u0436\u0430\u0437\u0443:"),
                        " \u043D\u04D9\u0442\u0438\u0436\u0435\u043B\u0435\u0440 budget_report.txt \u0444\u0430\u0439\u043B\u044B\u043D\u0430 \u0441\u0430\u049B\u0442\u0430\u043B\u0430\u0434\u044B."),
                    React.createElement("li", null,
                        React.createElement("b", null, "\u0422\u0435\u043A\u0441\u0435\u0440\u0443:"),
                        " \u0436\u0430\u043B\u043F\u044B \u049B\u0430\u043B\u0434\u044B\u049B \u0442\u0435\u0440\u0456\u0441 \u0431\u043E\u043B\u0441\u0430, \u0436\u0435\u0442\u0456\u0441\u043F\u0435\u0439\u0442\u0456\u043D \u0441\u043E\u043C\u0430 \u044D\u043A\u0440\u0430\u043D\u0493\u0430 \u0448\u044B\u0493\u0430\u0440\u044B\u043B\u0430\u0434\u044B."))),
            React.createElement("section", { className: "budget-python" },
                React.createElement("div", { className: "budget-section-heading" },
                    React.createElement("div", null,
                        React.createElement("span", { className: "eyebrow" }, "PYTHON \u041A\u041E\u0414\u042B"),
                        React.createElement("h2", null, "\u0417\u0435\u0440\u0442\u0445\u0430\u043D\u0430\u043B\u044B\u049B \u0436\u04B1\u043C\u044B\u0441\u0442\u044B\u04A3 \u043D\u0435\u0433\u0456\u0437\u0433\u0456 \u0431\u0430\u0493\u0434\u0430\u0440\u043B\u0430\u043C\u0430\u0441\u044B")),
                    React.createElement("div", { className: "button-row" },
                        React.createElement("a", { className: "button button-outline button-small", href: "assets/data/budget.txt", download: true }, "budget.txt \u0444\u0430\u0439\u043B\u044B\u043D \u0436\u04AF\u043A\u0442\u0435\u0443"),
                        React.createElement("button", { className: "button button-outline button-small", onClick: downloadPython }, "Python \u0444\u0430\u0439\u043B\u044B\u043D \u0436\u04AF\u043A\u0442\u0435\u0443"))),
                React.createElement("p", { className: "small" }, "\u0422\u04E9\u043C\u0435\u043D\u0434\u0435\u0433\u0456 \u043A\u043E\u0434\u0442\u044B Python \u043E\u0440\u0442\u0430\u0441\u044B\u043D\u0434\u0430 \u0456\u0441\u043A\u0435 \u049B\u043E\u0441\u0443\u0493\u0430 \u0431\u043E\u043B\u0430\u0434\u044B. \u041E\u043B \u0441\u0430\u0439\u0442\u0442\u0430\u0493\u044B \u0438\u043D\u0442\u0435\u0440\u0430\u043A\u0442\u0438\u0432\u0442\u0456 \u0435\u0441\u0435\u043F\u0442\u0435\u0443\u043C\u0435\u043D \u0431\u0456\u0440\u0434\u0435\u0439 \u0435\u0441\u0435\u043F\u0442\u0435\u0443 \u0435\u0440\u0435\u0436\u0435\u0441\u0456\u043D \u043E\u0440\u044B\u043D\u0434\u0430\u0439\u0434\u044B."),
                React.createElement("pre", null,
                    React.createElement("code", null, PYTHON_CODE))),
            React.createElement("section", { className: "lab-speech budget-defense" },
                React.createElement("span", { className: "eyebrow" }, "\u049A\u041E\u0420\u0492\u0410\u0423\u0492\u0410 \u0410\u0420\u041D\u0410\u041B\u0492\u0410\u041D \u0422\u04AE\u0421\u0406\u041D\u0414\u0406\u0420\u041C\u0415"),
                React.createElement("h2", null, "\u049A\u044B\u0441\u049B\u0430\u0448\u0430 \u049B\u043E\u0440\u0493\u0430\u0443 \u043C\u04D9\u0442\u0456\u043D\u0456"),
                React.createElement("p", null, "\u0411\u04B1\u043B \u0437\u0435\u0440\u0442\u0445\u0430\u043D\u0430\u043B\u044B\u049B \u0436\u04B1\u043C\u044B\u0441\u0442\u0430 Python \u0442\u0456\u043B\u0456\u043D\u0434\u0435 \u0444\u0430\u0439\u043B\u0434\u0430\u0440\u043C\u0435\u043D \u0436\u04B1\u043C\u044B\u0441 \u0456\u0441\u0442\u0435\u0443\u0434\u0456 \u049B\u043E\u043B\u0434\u0430\u043D\u0434\u044B\u043C. budget.txt \u0444\u0430\u0439\u043B\u044B\u043D\u0430\u043D \u0442\u0430\u0431\u044B\u0441 \u043F\u0435\u043D \u0448\u044B\u0493\u044B\u0441 \u0442\u0443\u0440\u0430\u043B\u044B \u043C\u04D9\u043B\u0456\u043C\u0435\u0442\u0442\u0435\u0440\u0434\u0456 \u043E\u049B\u0438\u043C\u044B\u043D. \u04D8\u0440 \u0436\u043E\u043B\u0434\u0430 \u0441\u0430\u043D\u0430\u0442 \u043F\u0435\u043D \u0441\u043E\u043C\u0430 \u043D\u04AF\u043A\u0442\u0435\u043B\u0456 \u04AF\u0442\u0456\u0440 \u0430\u0440\u049B\u044B\u043B\u044B \u0431\u04E9\u043B\u0456\u043D\u0433\u0435\u043D. \u0421\u043E\u043C\u0430\u043B\u0430\u0440\u0434\u044B \u0441\u0430\u043D\u0430\u0442 \u0431\u043E\u0439\u044B\u043D\u0448\u0430 \u0436\u0438\u043D\u0430\u049B\u0442\u0430\u043F, \u0431\u0430\u0440\u043B\u044B\u049B \u0436\u0430\u0437\u0431\u0430\u043D\u044B\u04A3 \u0436\u0430\u043B\u043F\u044B \u049B\u0430\u043B\u0434\u044B\u0493\u044B\u043D \u0435\u0441\u0435\u043F\u0442\u0435\u0439\u043C\u0456\u043D. \u041D\u04D9\u0442\u0438\u0436\u0435\u043D\u0456 budget_report.txt \u0444\u0430\u0439\u043B\u044B\u043D\u0430 \u0436\u0430\u0437\u0430\u043C\u044B\u043D. \u0415\u0433\u0435\u0440 \u0436\u0430\u043B\u043F\u044B \u049B\u0430\u043B\u0434\u044B\u049B \u0442\u0435\u0440\u0456\u0441 \u0431\u043E\u043B\u0441\u0430, \u044D\u043A\u0440\u0430\u043D\u0493\u0430 \u0436\u0435\u0442\u0456\u0441\u043F\u0435\u0439\u0442\u0456\u043D \u0441\u043E\u043C\u0430\u043D\u044B \u0448\u044B\u0493\u0430\u0440\u0430\u043C\u044B\u043D.")))));
}
