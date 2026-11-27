import{a as n}from"./db-DUNbsmuN.js";import"./better-sqlite3-C1kj80_D.js";function R(){n().exec(`
    CREATE TABLE IF NOT EXISTS barang (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kode_barang TEXT NOT NULL,
      nama_barang TEXT NOT NULL,
      saldo_awal REAL DEFAULT 0,
      saldo REAL DEFAULT 0,
      stok_masuk REAL DEFAULT 0,
      stok_keluar REAL DEFAULT 0,
      kode_departemen TEXT,
      nama_departemen TEXT,
      kode_gudang TEXT,
      nama_gudang TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(kode_barang, kode_gudang)
    );

    CREATE TABLE IF NOT EXISTS barang_barcode (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      barcode TEXT NOT NULL UNIQUE,
      kode_barang TEXT NOT NULL,
      tipe TEXT NOT NULL DEFAULT 'BARCODE',
      label TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS barang_sn (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sn TEXT NOT NULL UNIQUE COLLATE NOCASE,
      kode_barang TEXT NOT NULL,
      kode_gudang TEXT,
      no_dok TEXT,
      tanggal TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE VIRTUAL TABLE IF NOT EXISTS barang_fts USING fts5(
      kode_barang,
      nama_barang,
      kode_departemen,
      nama_departemen,
      kode_gudang,
      nama_gudang,
      content='barang',
      content_rowid='id'
    );

    CREATE TRIGGER IF NOT EXISTS barang_ai AFTER INSERT ON barang BEGIN
      INSERT INTO barang_fts(rowid, kode_barang, nama_barang, kode_departemen, nama_departemen, kode_gudang, nama_gudang)
      VALUES (new.id, new.kode_barang, new.nama_barang, new.kode_departemen, new.nama_departemen, new.kode_gudang, new.nama_gudang);
    END;

    CREATE TRIGGER IF NOT EXISTS barang_ad AFTER DELETE ON barang BEGIN
      INSERT INTO barang_fts(barang_fts, rowid, kode_barang, nama_barang, kode_departemen, nama_departemen, kode_gudang, nama_gudang)
      VALUES ('delete', old.id, old.kode_barang, old.nama_barang, old.kode_departemen, old.nama_departemen, old.kode_gudang, old.nama_gudang);
    END;

    CREATE TRIGGER IF NOT EXISTS barang_au AFTER UPDATE ON barang BEGIN
      INSERT INTO barang_fts(barang_fts, rowid, kode_barang, nama_barang, kode_departemen, nama_departemen, kode_gudang, nama_gudang)
      VALUES ('delete', old.id, old.kode_barang, old.nama_barang, old.kode_departemen, old.nama_departemen, old.kode_gudang, old.nama_gudang);
      INSERT INTO barang_fts(rowid, kode_barang, nama_barang, kode_departemen, nama_departemen, kode_gudang, nama_gudang)
      VALUES (new.id, new.kode_barang, new.nama_barang, new.kode_departemen, new.nama_departemen, new.kode_gudang, new.nama_gudang);
    END;

    CREATE TABLE IF NOT EXISTS stok_opname_session (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama_sesi TEXT NOT NULL,
      kode_gudang TEXT,
      nama_gudang TEXT,
      kode_departemen TEXT,
      nama_departemen TEXT,
      catatan TEXT,
      status TEXT DEFAULT 'BERJALAN',
      total_barang INTEGER DEFAULT 0,
      total_dicek INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      finalized_at TEXT,
      applied_at TEXT
    );

    CREATE TABLE IF NOT EXISTS stok_opname_item (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      barang_id INTEGER NOT NULL,
      saldo_snapshot REAL DEFAULT 0,
      stok_masuk_snapshot REAL,
      stok_keluar_snapshot REAL,
      stok_fisik REAL DEFAULT 0,
      selisih REAL DEFAULT 0,
      status TEXT,
      catatan TEXT,
      checked_at TEXT,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(session_id, barang_id),
      FOREIGN KEY(session_id) REFERENCES stok_opname_session(id),
      FOREIGN KEY(barang_id) REFERENCES barang(id)
    );

    CREATE TABLE IF NOT EXISTS stok_opname_sn (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      barang_id INTEGER NOT NULL,
      sn TEXT NOT NULL COLLATE NOCASE,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(session_id, sn),
      FOREIGN KEY(session_id) REFERENCES stok_opname_session(id),
      FOREIGN KEY(barang_id) REFERENCES barang(id)
    );

    CREATE TABLE IF NOT EXISTS stok_update_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      barang_id INTEGER NOT NULL,
      saldo_sebelum REAL,
      saldo_sesudah REAL,
      selisih REAL,
      sumber TEXT,
      session_id INTEGER,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(barang_id) REFERENCES barang(id)
    );

    CREATE TABLE IF NOT EXISTS import_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tipe_import TEXT,
      filename TEXT,
      total_rows INTEGER,
      success_count INTEGER,
      failed_count INTEGER,
      duplicate_count INTEGER,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS backup_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT,
      tipe_backup TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_barang_kode ON barang(kode_barang);
    CREATE INDEX IF NOT EXISTS idx_barang_gudang ON barang(kode_gudang);
    CREATE INDEX IF NOT EXISTS idx_barang_active ON barang(is_active);
    CREATE INDEX IF NOT EXISTS idx_barang_barcode_kode ON barang_barcode(kode_barang);
    CREATE INDEX IF NOT EXISTS idx_barang_barcode_active ON barang_barcode(is_active);
    CREATE INDEX IF NOT EXISTS idx_barang_sn_barang ON barang_sn(kode_barang, kode_gudang);
    CREATE INDEX IF NOT EXISTS idx_barang_sn_active ON barang_sn(is_active);
    CREATE INDEX IF NOT EXISTS idx_opname_session_status ON stok_opname_session(status);
    CREATE INDEX IF NOT EXISTS idx_opname_item_session ON stok_opname_item(session_id);
    CREATE INDEX IF NOT EXISTS idx_opname_sn_session_barang ON stok_opname_sn(session_id, barang_id);
  `),a("stok_opname_session","kode_gudang","TEXT"),a("stok_opname_session","nama_gudang","TEXT"),a("stok_opname_session","kode_departemen","TEXT"),a("stok_opname_session","nama_departemen","TEXT"),a("stok_opname_item","stok_masuk_snapshot","REAL"),a("stok_opname_item","stok_keluar_snapshot","REAL")}function a(E,T,_){const e=n();e.prepare(`PRAGMA table_info(${E})`).all().some(d=>d.name===T)||e.exec(`ALTER TABLE ${E} ADD COLUMN ${T} ${_}`)}export{R as initSchema};
