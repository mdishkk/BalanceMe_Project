export function getAdvice(mood) {
    const list = {
        happy: "Твій стан — твоя суперсила сьогодні! Спрямуй цю енергію в те, що ти справді любиш. ✨",
        neutral: "Рівновага — ідеальний момент для творчості або твого улюбленого чаю. 🍵",
        sad: "Сум дає час на роздуми. Послухай улюблену музику, відпочинь і пам'ятай: завтра новий день. 🌙",
        anxious: "Дихай. Твоя тривога не визначає тебе. Спробуй практику 4-7-8, ти в повній безпеці. 🧘‍♀️"
    };
    return list[mood] || "Прислухайся до себе, ти точно знаєш, що тобі зараз потрібно. 🌿";
}

export function getAboutContent() {
    return `BalanceMe — це твій інтелектуальний простір спокою. Ми розробили цю систему, щоб допомогти тобі візуалізувати емоційний шлях та знаходити баланс кожного дня. Твоя приватність — наш абсолютний пріоритет: всі дані зберігаються виключно у твоєму браузері.`;
}

export function renderMoodGrid(container, customMoods, activeMood, onSelect) {
    const defaults = [
        { id: 'happy', emoji: '😊', label: 'Радість' },
        { id: 'neutral', emoji: '😐', label: 'Спокій' },
        { id: 'sad', emoji: '😢', label: 'Сум' },
        { id: 'anxious', emoji: '😰', label: 'Тривога' }
    ];
    const all = [...defaults, ...customMoods];
    container.innerHTML = '';
    all.forEach(m => {
        const id = m.id || m.label;
        const btn = document.createElement('button');
        btn.className = `mood-item-ui ${activeMood === id ? 'selected' : ''}`;
        btn.innerHTML = `<span>${m.emoji}</span> ${m.label}`;
        btn.onclick = () => onSelect(id);
        container.appendChild(btn);
    });
}

export function switchTab(id) {
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.add('hidden'));
    const target = document.getElementById(id);
    if (target) target.classList.remove('hidden');
    document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.tab === id));
}