/* ============================================================
 *  АРМ «Медицинские услуги» — общая логика страниц
 * ============================================================ */

// Подсветить активный пункт меню (по имени файла)
function highlightActiveNav() {
    const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.site-nav .nav-link[href]').forEach(a => {
        const href = a.getAttribute('href').toLowerCase();
        if (href === page || (page === '' && href === 'index.html')) {
            a.classList.add('active');
        }
    });
}

// Форматирование даты в человеческий вид: 2026-05-11 -> 11.05.2026
function fmtDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}.${m}.${y}`;
}

// Возраст по дате рождения
function ageFrom(birthIso) {
    if (!birthIso) return '';
    const b = new Date(birthIso);
    const now = new Date();
    let age = now.getFullYear() - b.getFullYear();
    const m = now.getMonth() - b.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;
    return age;
}

// Цена с разделением тысяч и суффиксом «сом»
function fmtPrice(value) {
    if (value == null) return '';
    return Number(value).toLocaleString('ru-RU') + ' сом';
}

// Простое уведомление поверх страницы
function notify(message, type = 'success') {
    const colors = {
        success: '#2a9d8f',
        error:   '#e63946',
        info:    '#0d7c8b'
    };
    const box = document.createElement('div');
    box.style.cssText = `
        position: fixed; top: 80px; right: 20px; z-index: 9999;
        background: ${colors[type] || colors.info}; color: #fff;
        padding: 12px 18px; border-radius: 8px;
        box-shadow: 0 6px 20px rgba(0,0,0,.18);
        font-weight: 500; max-width: 340px;
        animation: slidein .3s ease;`;
    box.textContent = message;
    document.body.appendChild(box);
    setTimeout(() => { box.style.opacity = '0'; box.style.transition = 'opacity .3s'; }, 4000);
    setTimeout(() => box.remove(), 4400);
}

// Подтверждение через confirm
function confirmAction(msg) {
    return window.confirm(msg);
}

// Анимация счётчиков (для главной)
function animateCounters() {
    document.querySelectorAll('.num[data-count]').forEach(el => {
        const target = parseInt(el.dataset.count, 10) || 0;
        const suffix = el.dataset.suffix || '';
        let current = 0;
        const step = Math.max(1, Math.ceil(target / 60));
        const timer = setInterval(() => {
            current = Math.min(current + step, target);
            el.textContent = current + suffix;
            if (current >= target) clearInterval(timer);
        }, 20);
    });
}

// Заполнить <select> опциями из массива {value, label}
function fillSelect(selectEl, items, placeholder) {
    selectEl.innerHTML = '';
    if (placeholder) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = placeholder;
        selectEl.appendChild(opt);
    }
    items.forEach(it => {
        const opt = document.createElement('option');
        opt.value = it.value;
        opt.textContent = it.label;
        selectEl.appendChild(opt);
    });
}

// Сброс БД (для кнопки в меню)
async function resetDatabase() {
    if (!confirmAction('Сбросить базу к начальному состоянию? Все внесённые изменения будут потеряны.')) return;
    await DB.reset();
    notify('База данных сброшена', 'success');
    setTimeout(() => location.reload(), 800);
}

document.addEventListener('DOMContentLoaded', () => {
    highlightActiveNav();
});
