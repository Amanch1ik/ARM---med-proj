/* ============================================================
 *  АРМ «Медицинские услуги» — обёртка над SQLite (sql.js)
 *  Хранит базу в localStorage между сессиями.
 * ============================================================ */

const DB = (() => {
    let db = null;
    let SQL = null;
    const STORAGE_KEY = 'medclinic_db_v1';

    // CDN для sql-wasm
    const SQL_JS_CDN = 'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/';

    async function fetchText(path) {
        const res = await fetch(path);
        if (!res.ok) throw new Error('Не удалось загрузить ' + path);
        return res.text();
    }

    function saveToStorage() {
        try {
            const bytes = db.export();
            // Base64 для удобства localStorage
            let bin = '';
            for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
            localStorage.setItem(STORAGE_KEY, btoa(bin));
        } catch (e) {
            console.warn('Не удалось сохранить БД в localStorage:', e);
        }
    }

    function loadFromStorage() {
        const b64 = localStorage.getItem(STORAGE_KEY);
        if (!b64) return null;
        try {
            const bin = atob(b64);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            return bytes;
        } catch (e) {
            console.warn('Не удалось восстановить БД из localStorage:', e);
            return null;
        }
    }

    async function init() {
        if (db) return db;

        SQL = await initSqlJs({ locateFile: f => SQL_JS_CDN + f });

        const stored = loadFromStorage();
        if (stored) {
            db = new SQL.Database(stored);
        } else {
            db = new SQL.Database();
            const schema = await fetchText('sql/schema.sql');
            const seed   = await fetchText('sql/seed.sql');
            db.exec(schema);
            db.exec(seed);
            saveToStorage();
        }
        return db;
    }

    // SELECT — возвращает массив объектов
    function query(sql, params = []) {
        const stmt = db.prepare(sql);
        stmt.bind(params);
        const rows = [];
        while (stmt.step()) rows.push(stmt.getAsObject());
        stmt.free();
        return rows;
    }

    // INSERT / UPDATE / DELETE — возвращает lastInsertRowid + changes
    function exec(sql, params = []) {
        const stmt = db.prepare(sql);
        stmt.bind(params);
        stmt.step();
        stmt.free();
        const lastId = db.exec('SELECT last_insert_rowid() AS id')[0].values[0][0];
        const changes = db.exec('SELECT changes() AS c')[0].values[0][0];
        saveToStorage();
        return { lastId, changes };
    }

    // Полный сброс БД к начальному состоянию
    async function reset() {
        localStorage.removeItem(STORAGE_KEY);
        db = null;
        await init();
    }

    // Скачать .sqlite-файл базы
    function downloadSqlite() {
        const bytes = db.export();
        const blob = new Blob([bytes], { type: 'application/x-sqlite3' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href = url;
        a.download = 'medclinic.sqlite';
        a.click();
        URL.revokeObjectURL(url);
    }

    return { init, query, exec, reset, downloadSqlite };
})();
