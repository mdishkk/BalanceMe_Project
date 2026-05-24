const DB_KEY = 'balanceme_users_db';
const SESSION_KEY = 'balanceme_session';
const THEME_PREF = 'balanceme_theme';

export function registerUser(name, email, password) {
    const db = JSON.parse(localStorage.getItem(DB_KEY)) || [];

    if (db.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        return { success: false, msg: "Ця пошта вже зареєстрована!" };
    }

    if (db.find(u => u.name.toLowerCase() === name.toLowerCase())) {
        return { success: false, msg: "Це ім'я вже зайняте!" };
    }

    const newUser = {
        name, email, password,
        history: [],
        customMoods: [],
        settings: { reminders: false }
    };
    db.push(newUser);
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    return { success: true };
}

export function loginUser(name, password) {
    const db = JSON.parse(localStorage.getItem(DB_KEY)) || [];
    const user = db.find(u => u.name === name && u.password === password);
    if (user) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(user));
        return { success: true, user };
    }
    return { success: false, msg: "Невірне ім'я або пароль!" };
}

export function getCurrentUser() {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
}

function syncUser(user) {
    const db = JSON.parse(localStorage.getItem(DB_KEY)) || [];
    const idx = db.findIndex(u => u.name === user.name);
    if (idx !== -1) {
        db[idx] = user;
        localStorage.setItem(DB_KEY, JSON.stringify(db));
        localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    }
}

export function saveMoodEntry(entry) {
    const user = getCurrentUser();
    if (user) { user.history.push(entry); syncUser(user); }
}

export function addCustomMood(label, emoji) {
    const user = getCurrentUser();
    if (user) { user.customMoods.push({ label, emoji }); syncUser(user); }
}

export function updateSettings(settings) {
    const user = getCurrentUser();
    if (user) { user.settings = { ...user.settings, ...settings }; syncUser(user); }
}

export function logout() { localStorage.removeItem(SESSION_KEY); }
export function saveTheme(mode) { localStorage.setItem(THEME_PREF, mode); }
export function getTheme() { return localStorage.getItem(THEME_PREF) || 'light-mode'; }