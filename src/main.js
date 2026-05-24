    import '../style.css';
    import Chart from 'chart.js/auto';
    import * as Storage from './storage.js';
    import * as UI from './ui.js';

    let currentMood = null;
    const pages = { landing: 'page-landing', auth: 'page-auth', app: 'page-app' };

    function navigate(id) {
        document.querySelectorAll('.screen, .app-wrap').forEach(s => s.classList.add('hidden'));
        document.getElementById(pages[id]).classList.remove('hidden');
    }

    function runInit(user) {
        document.getElementById('greeting-ui').innerText = `Вітаємо, ${user.name}! ✨`;
        document.getElementById('about-text').innerText = UI.getAboutContent();
        document.getElementById('reminders-toggle').checked = user.settings.reminders || false;

        const currentTheme = Storage.getTheme();
        document.getElementById('dark-mode-toggle').checked = (currentTheme === 'dark-mode');

        refreshMoods();
        navigate('app');
        UI.switchTab('diary-view');
    }

    function refreshMoods() {
        const user = Storage.getCurrentUser();
        const container = document.getElementById('mood-grid-container');
        UI.renderMoodGrid(container, user.customMoods, currentMood, (id) => {
            currentMood = id;
            refreshMoods();
        });
    }

    function renderNotes() {
        const user = Storage.getCurrentUser();
        const container = document.getElementById('notes-list-container');

        if (!user || !user.history || user.history.length === 0) {
            container.innerHTML = '<p class="no-notes-msg">Поки що тут порожньо. Зафіксуй свій перший стан! 🌱</p>';
            return;
        }

        const sortedHistory = [...user.history].sort((a, b) => new Date(b.date) - new Date(a.date));

        const moodEmojiMap = {
            happy: '😊 Радість',
            neutral: '😐 Спокій',
            sad: '😢 Сум',
            anxious: '😰 Тривога'
        };

        container.innerHTML = '';

        sortedHistory.forEach(entry => {
            const card = document.createElement('div');
            card.className = 'note-card';

            const dateObj = new Date(entry.date);
            const dateStr = dateObj.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' });

            let moodDisplay = moodEmojiMap[entry.mood];
            if (!moodDisplay) {
                const custom = user.customMoods.find(m => m.label === entry.mood);
                moodDisplay = custom ? `${custom.emoji} ${custom.label}` : entry.mood;
            }

            card.innerHTML = `
                <div class="note-card-header">
                    <span class="note-date-text">${dateStr}</span>
                    <span class="note-mood-indicator">${moodDisplay}</span>
                </div>
                <div class="note-body">
                    ${entry.note || "<i>Запис без коментаря</i>"}
                </div>
            `;
            container.appendChild(card);
        });
    }

    document.getElementById('btn-start').onclick = () => navigate('auth');
    document.querySelectorAll('.auth-tab-btn').forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll('.auth-tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const isLogin = btn.dataset.auth === 'login';
            document.getElementById('form-login').classList.toggle('hidden', !isLogin);
            document.getElementById('form-register').classList.toggle('hidden', isLogin);
        };
    });

    document.getElementById('btn-do-register').onclick = () => {
        const n = document.getElementById('reg-name').value.trim();
        const e = document.getElementById('reg-email').value.trim();
        const p = document.getElementById('reg-pass').value.trim();
        if (n && e && p) {
            const r = Storage.registerUser(n, e, p);
            if (r.success) runInit(Storage.loginUser(n, p).user); else alert(r.msg);
        } else { alert("Заповни всі поля!"); }
    };

    document.getElementById('btn-do-login').onclick = () => {
        const n = document.getElementById('login-name').value.trim();
        const p = document.getElementById('login-pass').value.trim();
        const r = Storage.loginUser(n, p);
        if (r.success) runInit(r.user); else alert(r.msg);
    };

    document.getElementById('btn-save').onclick = () => {
        if (!currentMood) return alert("Обери стан 😶");
        Storage.saveMoodEntry({
            mood: currentMood,
            note: document.getElementById('mood-note').value,
            date: document.getElementById('mood-date').value
        });
        document.getElementById('advice-txt').innerText = UI.getAdvice(currentMood);
        document.getElementById('advice-box').classList.remove('hidden');
        document.getElementById('mood-note').value = '';
    };

    document.getElementById('dark-mode-toggle').onchange = (e) => {
        const m = e.target.checked ? 'dark-mode' : 'light-mode';
        document.body.className = m;
        Storage.saveTheme(m);
    };

    document.getElementById('reminders-toggle').onchange = async (e) => {
        if (e.target.checked) {
            const perm = await Notification.requestPermission();
            if (perm === 'granted') new Notification("BalanceMe", { body: "Нагадування увімкнено! ✨" });
            else e.target.checked = false;
        }
        Storage.updateSettings({ reminders: e.target.checked });
    };

    document.getElementById('btn-add-mood').onclick = () => {
        const l = document.getElementById('new-mood-label').value;
        const e = document.getElementById('new-mood-emoji').value;
        if (l && e) { Storage.addCustomMood(l, e); refreshMoods(); }
    };

    document.querySelectorAll('.nav-link[data-tab]').forEach(link => {
        link.onclick = () => {
            const tabId = link.dataset.tab;
            UI.switchTab(tabId);
            if (tabId === 'stats-view') drawChart();
            if (tabId === 'notes-view') renderNotes(); // Тепер працює!
        };
    });

    let chart = null;
    function drawChart() {
        const user = Storage.getCurrentUser();
        if (!user || !user.history.length) return;
        const ctx = document.getElementById('balanceChart').getContext('2d');
        const data = [...user.history].sort((a,b) => new Date(a.date) - new Date(b.date)).slice(-7);

        if (chart) chart.destroy();
        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.map(e => `${new Date(e.date).getDate()}.${new Date(e.date).getMonth()+1}`),
                datasets: [{
                    data: data.map(e => ({ happy:4, neutral:3, sad:2, anxious:1 }[e.mood] || 3)),
                    borderColor: '#a29bfe', backgroundColor: 'rgba(162, 155, 254, 0.1)',
                    tension: 0.4, fill: true, pointRadius: 10
                }]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { min: 1, max: 4, ticks: { callback: v => ['', '😰', '😢', '😐', '😊'][v] } } }
            }
        });

        const anxiousTotal = data.filter(e => e.mood === 'anxious').length;
        const report = document.getElementById('stat-report');
        if (anxiousTotal >= 3) {
            report.innerText = "⚠️ Аналіз: Тиждень був тривожним. Спробуй дихальні вправи або відпочинок. 🧘‍♀️";
            report.style.color = "#5a5a8a";
        } else {
            report.innerText = "✅ Аналіз: Твій емоційний стан стабільний. Ти на вірному шляху! ✨";
            report.style.color = "#70757a";
        }
    }

    window.onload = () => {
        const s = Storage.getCurrentUser();
        const t = Storage.getTheme();
        document.body.className = t;
        if (t === 'dark-mode') document.getElementById('dark-mode-toggle').checked = true;
        if (s) runInit(s); else navigate('landing');
        document.getElementById('mood-date').valueAsDate = new Date();
    };

    document.getElementById('btn-logout').onclick = () => { Storage.logout(); location.reload(); };