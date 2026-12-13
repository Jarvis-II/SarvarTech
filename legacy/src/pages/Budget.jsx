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
        if (!line) return;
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
    if (total < 0) report.push(`Жетіспейтін сома: ${formatMoney(Math.abs(total))}`);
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
        if (!file) return;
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

    return (<>
        <PageTitle
            title="Бюджетті есепке алу"
            subtitle="10-нұсқа • Файлдарды өңдеу • Python"
            tag="ЗЕРТХАНАЛЫҚ ЖҰМЫС / №10"
        />
        <div className="container budget-page">
            <section className="budget-intro">
                <span className="eyebrow">ТАПСЫРМАНЫҢ МАҚСАТЫ</span>
                <h2>Табыстар мен шығындарды есептеу</h2>
                <p>budget.txt файлындағы әр жазба «санат;сома» түрінде беріледі. Оң сома — табыс, теріс сома — шығыс. Бағдарлама әр санаттың қорытынды сомасын және барлық жазбаның жалпы қалдығын есептеп, нәтижені budget_report.txt файлына жазады. Қалдық теріс болса, жетпей тұрған соманы экранға шығарады.</p>
                <div className="budget-format"><b>Мысал:</b><code>Жалақы;300000</code><code>Азық-түлік;-50000</code></div>
            </section>

            <section className="budget-workspace">
                <div className="budget-editor">
                    <div className="budget-section-heading">
                        <div><span className="eyebrow">1-ҚАДАМ</span><h2>Бастапқы файл</h2></div>
                        <span className="budget-file-label"> {fileName}</span>
                    </div>
                    <p className="small">Әр жолға бір жазба енгізіңіз. Санат пен соманың арасына нүктелі үтір (;) қойылады.</p>
                    <label className="budget-upload">
                        <span>budget.txt файлын жүктеу</span>
                        <input type="file" accept=".txt,text/plain" onChange={loadFile} />
                    </label>
                    <textarea className="budget-textarea" value={source} onChange={event => setSource(event.target.value)} spellCheck="false" aria-label="Бюджет жазбалары" />
                    <div className="button-row">
                        <button className="button" onClick={runCalculation}>Есептеу</button>
                        <button className="button button-outline" onClick={() => { setSource(SAMPLE); setFileName('budget.txt'); setResult(calculateBudget(SAMPLE)); setMessage('Үлгі деректер қалпына келтірілді.'); }}>Үлгіні қалпына келтіру</button>
                    </div>
                    {message && <p className="budget-message" role="status">{message}</p>}
                </div>

                <div className="budget-result">
                    <div className="budget-section-heading">
                        <div><span className="eyebrow">2-ҚАДАМ</span><h2>Есеп нәтижесі</h2></div>
                        <span className="budget-status"><i className="status-dot" /> Дайын</span>
                    </div>
                    <div className="budget-total-card">
                        <span>Жалпы қалдық</span>
                        <strong className={result.total < 0 ? 'budget-negative' : ''}>{totalLabel}</strong>
                        <small>{result.total < 0 ? `Жетіспейтін сома: ${formatMoney(Math.abs(result.total))}` : 'Қалдық оң мәнде'}</small>
                    </div>
                    <h3>Санаттар бойынша қорытынды</h3>
                    {result.categories.length ? <div className="budget-table-wrap">
                        <table className="budget-table">
                            <thead><tr><th>Санат</th><th>Қорытынды сома</th></tr></thead>
                            <tbody>{result.categories.map(([category, amount]) => <tr key={category}><td>{category}</td><td className={amount < 0 ? 'budget-negative' : ''}>{formatMoney(amount)}</td></tr>)}</tbody>
                        </table>
                    </div> : <p className="small">Есептеуге арналған жазба жоқ.</p>}
                    {result.errors.length > 0 && <div className="notice notice-error budget-errors"><b>Түзету қажет:</b>{result.errors.map(error => <p key={error}>{error}</p>)}</div>}
                    <div className="button-row budget-downloads">
                        <button className="button" onClick={downloadReport}>Есепті жүктеу (.txt)</button>
                    </div>
                </div>
            </section>

            <section className="budget-steps">
                <span className="eyebrow">АЛГОРИТМ</span>
                <h2>Бағдарлама қалай жұмыс істейді?</h2>
                <ol>
                    <li><b>Файлды ашу:</b> budget.txt файлы оқу режимінде ашылады.</li>
                    <li><b>Жолдарды оқу:</b> әр жол санат пен сомаға бөлінеді.</li>
                    <li><b>Есептеу:</b> бір санатқа тиесілі сомалар қосылады және жалпы қалдық есептеледі.</li>
                    <li><b>Есепті жазу:</b> нәтижелер budget_report.txt файлына сақталады.</li>
                    <li><b>Тексеру:</b> жалпы қалдық теріс болса, жетіспейтін сома экранға шығарылады.</li>
                </ol>
            </section>

            <section className="budget-python">
                <div className="budget-section-heading">
                    <div><span className="eyebrow">PYTHON КОДЫ</span><h2>Зертханалық жұмыстың негізгі бағдарламасы</h2></div>
                    <div className="button-row">
                        <a className="button button-outline button-small" href="assets/data/budget.txt" download>budget.txt файлын жүктеу</a>
                        <button className="button button-outline button-small" onClick={downloadPython}>Python файлын жүктеу</button>
                    </div>
                </div>
                <p className="small">Төмендегі кодты Python ортасында іске қосуға болады. Ол сайттағы интерактивті есептеумен бірдей есептеу ережесін орындайды.</p>
                <pre><code>{PYTHON_CODE}</code></pre>
            </section>

            <section className="lab-speech budget-defense">
                <span className="eyebrow">ҚОРҒАУҒА АРНАЛҒАН ТҮСІНДІРМЕ</span>
                <h2>Қысқаша қорғау мәтіні</h2>
                <p>Бұл зертханалық жұмыста Python тілінде файлдармен жұмыс істеуді қолдандым. budget.txt файлынан табыс пен шығыс туралы мәліметтерді оқимын. Әр жолда санат пен сома нүктелі үтір арқылы бөлінген. Сомаларды санат бойынша жинақтап, барлық жазбаның жалпы қалдығын есептеймін. Нәтижені budget_report.txt файлына жазамын. Егер жалпы қалдық теріс болса, экранға жетіспейтін соманы шығарамын.</p>
            </section>
        </div>
    </>);
}
