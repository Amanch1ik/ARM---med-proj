-- ============================================================
--  АРМ «Медицинские услуги» — схема базы данных
--  СУБД: SQLite 3 (через sql.js)
-- ============================================================

PRAGMA foreign_keys = ON;

-- Справочник специальностей врачей
CREATE TABLE IF NOT EXISTS specialties (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL UNIQUE,
    description TEXT
);

-- Врачи клиники
CREATE TABLE IF NOT EXISTS doctors (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name      TEXT    NOT NULL,
    specialty_id   INTEGER NOT NULL,
    category       TEXT,                 -- высшая / 1 / 2 категория
    experience     INTEGER DEFAULT 0,    -- стаж в годах
    phone          TEXT,
    email          TEXT,
    room           TEXT,                 -- кабинет
    photo_url      TEXT,
    hired_at       TEXT DEFAULT (date('now')),
    FOREIGN KEY (specialty_id) REFERENCES specialties(id)
);

-- Пациенты
CREATE TABLE IF NOT EXISTS patients (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name     TEXT    NOT NULL,
    birth_date    TEXT    NOT NULL,
    gender        TEXT CHECK (gender IN ('М','Ж')),
    phone         TEXT    NOT NULL,
    email         TEXT,
    address       TEXT,
    passport      TEXT,
    insurance_no  TEXT,                  -- номер полиса ОМС
    registered_at TEXT DEFAULT (datetime('now','localtime'))
);

-- Медицинские услуги (прайс-лист)
CREATE TABLE IF NOT EXISTS services (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    code        TEXT UNIQUE,             -- внутренний код услуги, напр. K01.02
    name        TEXT NOT NULL,
    category    TEXT NOT NULL,           -- терапия / диагностика / стоматология / др.
    description TEXT,
    price       REAL NOT NULL CHECK (price >= 0),
    duration    INTEGER DEFAULT 30,      -- длительность приёма, минут
    warranty    INTEGER DEFAULT 0        -- срок гарантии, дней (для стоматологии и т.п.)
);

-- Медикаменты (склад)
CREATE TABLE IF NOT EXISTS medicines (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    manufacturer  TEXT,
    dosage        TEXT,                  -- 500 мг, 5 мл и т.п.
    unit          TEXT DEFAULT 'уп.',    -- единица измерения
    price         REAL NOT NULL CHECK (price >= 0),
    stock_qty     INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
    min_stock     INTEGER DEFAULT 10,    -- порог для предупреждения
    expiry_date   TEXT                   -- срок годности
);

-- Расписание работы врачей по дням недели
CREATE TABLE IF NOT EXISTS schedule (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    doctor_id  INTEGER NOT NULL,
    weekday    INTEGER NOT NULL CHECK (weekday BETWEEN 1 AND 7),  -- 1=Пн ... 7=Вс
    start_time TEXT NOT NULL,            -- HH:MM
    end_time   TEXT NOT NULL,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

-- Приёмы (записи пациентов)
CREATE TABLE IF NOT EXISTS visits (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id  INTEGER NOT NULL,
    doctor_id   INTEGER NOT NULL,
    service_id  INTEGER NOT NULL,
    visit_date  TEXT NOT NULL,           -- YYYY-MM-DD
    visit_time  TEXT NOT NULL,           -- HH:MM
    status      TEXT NOT NULL DEFAULT 'запланирован'
                CHECK (status IN ('запланирован','завершён','отменён')),
    diagnosis   TEXT,
    notes       TEXT,
    created_at  TEXT DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id)  REFERENCES doctors(id),
    FOREIGN KEY (service_id) REFERENCES services(id)
);

-- Назначения медикаментов (рецепты), связанные с приёмом
CREATE TABLE IF NOT EXISTS prescriptions (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    visit_id     INTEGER NOT NULL,
    medicine_id  INTEGER NOT NULL,
    quantity     INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    instructions TEXT,                   -- «по 1 таб 3 раза в день, 7 дней»
    FOREIGN KEY (visit_id)    REFERENCES visits(id)    ON DELETE CASCADE,
    FOREIGN KEY (medicine_id) REFERENCES medicines(id)
);

-- Индексы для ускорения частых выборок
CREATE INDEX IF NOT EXISTS idx_visits_date     ON visits(visit_date);
CREATE INDEX IF NOT EXISTS idx_visits_patient  ON visits(patient_id);
CREATE INDEX IF NOT EXISTS idx_visits_doctor   ON visits(doctor_id);
CREATE INDEX IF NOT EXISTS idx_schedule_doctor ON schedule(doctor_id);
CREATE INDEX IF NOT EXISTS idx_patients_phone  ON patients(phone);
