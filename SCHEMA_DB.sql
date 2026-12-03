-- TABEL USER
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'staf' CHECK (role IN ('owner', 'staf')),
  status TEXT NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif', 'nonaktif')),
  no_hp TEXT,
  avatar_url TEXT,
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Index untuk mempercepat pencarian saat login
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
-- TABEL KATEGORI PRODUK
CREATE TABLE IF NOT EXISTS kategori_produk (
    id_kategori INTEGER PRIMARY KEY AUTOINCREMENT,
    nama_kategori TEXT NOT NULL UNIQUE,
    keterangan TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- TABEL PRODUK 
CREATE TABLE IF NOT EXISTS produk (
    id_produk INTEGER PRIMARY KEY AUTOINCREMENT,
    kode_produk TEXT NOT NULL UNIQUE,
    id_kategori INTEGER NOT NULL,
    nama_produk TEXT NOT NULL,
    foto_produk TEXT,
    stok REAL NOT NULL DEFAULT 0 CHECK (stok >= 0),
    stok_minimum REAL NOT NULL DEFAULT 0 CHECK (stok_minimum >= 0),
    satuan TEXT NOT NULL DEFAULT 'pcs',
    harga_beli INTEGER NOT NULL DEFAULT 0 CHECK (harga_beli >= 0),
    harga_jual INTEGER NOT NULL DEFAULT 0 CHECK (harga_jual >= 0),
    keterangan TEXT,
    status TEXT NOT NULL DEFAULT 'aktif'
        CHECK (status IN ('aktif', 'non-aktif')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_kategori)
        REFERENCES kategori_produk(id_kategori)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- TABEL SHIFT KASIR
CREATE TABLE IF NOT EXISTS shift_kasir (
    id_shift INTEGER PRIMARY KEY AUTOINCREMENT,
    id_user INTEGER NOT NULL,
    modal_awal INTEGER NOT NULL DEFAULT 0 CHECK (modal_awal >= 0),
    total_penjualan INTEGER NOT NULL DEFAULT 0,
    total_pengeluaran INTEGER NOT NULL DEFAULT 0,
    total_kas_seharusnya INTEGER NOT NULL DEFAULT 0,
    total_kas_aktual INTEGER,
    selisih_kas INTEGER,
    waktu_buka TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    waktu_tutup TEXT,
    status TEXT NOT NULL DEFAULT 'terbuka'
        CHECK (status IN ('terbuka', 'ditutup')),
    catatan TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_user)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CHECK (
        (status = 'terbuka' AND waktu_tutup IS NULL)
        OR
        (status = 'ditutup' AND waktu_tutup IS NOT NULL)
    )
);

-- TABEL TRANSAKSI
CREATE TABLE IF NOT EXISTS transaksi (
    id_transaksi INTEGER PRIMARY KEY AUTOINCREMENT,
    kode_transaksi TEXT NOT NULL UNIQUE,
    id_user INTEGER NOT NULL,
    id_shift INTEGER,
    subtotal INTEGER NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
    diskon INTEGER NOT NULL DEFAULT 0 CHECK (diskon >= 0),
    total INTEGER NOT NULL DEFAULT 0 CHECK (total >= 0),
    jumlah_bayar INTEGER NOT NULL DEFAULT 0 CHECK (jumlah_bayar >= 0),
    kembalian INTEGER NOT NULL DEFAULT 0 CHECK (kembalian >= 0),
    status_transaksi TEXT NOT NULL DEFAULT 'selesai'
        CHECK (status_transaksi IN ('selesai', 'dibatalkan')),
    catatan TEXT,
    tanggal_transaksi TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_user)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    FOREIGN KEY (id_shift)
        REFERENCES shift_kasir(id_shift)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CHECK (diskon <= subtotal),
    CHECK (total = subtotal - diskon)
);

-- TABEL DETAIL TRANSAKSI
CREATE TABLE IF NOT EXISTS detail_transaksi (
    id_detail INTEGER PRIMARY KEY AUTOINCREMENT,
    id_transaksi INTEGER NOT NULL,
    id_produk INTEGER NOT NULL,
    nama_produk TEXT NOT NULL,
    kode_produk TEXT NOT NULL,
    harga_beli INTEGER NOT NULL DEFAULT 0 CHECK (harga_beli >= 0),
    harga_jual INTEGER NOT NULL DEFAULT 0 CHECK (harga_jual >= 0),
    jumlah REAL NOT NULL CHECK (jumlah > 0),
    satuan TEXT NOT NULL,
    diskon INTEGER NOT NULL DEFAULT 0 CHECK (diskon >= 0),
    subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_transaksi)
        REFERENCES transaksi(id_transaksi)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    FOREIGN KEY (id_produk)
        REFERENCES produk(id_produk)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- TABEL PEMBAYARAN
CREATE TABLE IF NOT EXISTS pembayaran (
    id_pembayaran INTEGER PRIMARY KEY AUTOINCREMENT,
    id_transaksi INTEGER NOT NULL,
    metode_pembayaran TEXT NOT NULL
        CHECK (metode_pembayaran IN ('tunai', 'transfer', 'qris')),
    jumlah INTEGER NOT NULL CHECK (jumlah > 0),
    referensi TEXT,
    status TEXT NOT NULL DEFAULT 'berhasil'
        CHECK (status IN ('berhasil', 'gagal')),
    tanggal_pembayaran TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_transaksi)
        REFERENCES transaksi(id_transaksi)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- TABEL KATEGORI PENGELUARAN
CREATE TABLE IF NOT EXISTS kategori_pengeluaran (
    id_kategori_pengeluaran INTEGER PRIMARY KEY AUTOINCREMENT,
    nama_kategori TEXT NOT NULL UNIQUE,
    keterangan TEXT,
    status TEXT NOT NULL DEFAULT 'aktif'
        CHECK (status IN ('aktif', 'non-aktif')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- TABEL PENGELUARAN
CREATE TABLE IF NOT EXISTS pengeluaran (
    id_pengeluaran INTEGER PRIMARY KEY AUTOINCREMENT,
    kode_pengeluaran TEXT NOT NULL UNIQUE,
    id_user INTEGER NOT NULL,
    id_kategori_pengeluaran INTEGER,
    nama_pengeluaran TEXT NOT NULL,
    jumlah INTEGER NOT NULL CHECK (jumlah > 0),
    metode_pembayaran TEXT NOT NULL DEFAULT 'tunai'
        CHECK (metode_pembayaran IN ('tunai', 'transfer', 'qris')),
    tanggal_pengeluaran TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    keterangan TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_user)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    FOREIGN KEY (id_kategori_pengeluaran)
        REFERENCES kategori_pengeluaran(id_kategori_pengeluaran)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- TABEL RIWAYAT STOK
CREATE TABLE IF NOT EXISTS riwayat_stok (
    id_riwayat_stok INTEGER PRIMARY KEY AUTOINCREMENT,
    id_produk INTEGER NOT NULL,
    id_user INTEGER NOT NULL,
    jenis_pergerakan TEXT NOT NULL
        CHECK (jenis_pergerakan IN ('masuk', 'keluar', 'penyesuaian')),
    sumber TEXT NOT NULL
        CHECK (sumber IN (
            'penjualan',
            'pembelian',
            'manual',
            'pembatalan',
            'stok_opname'
        )),
    id_referensi INTEGER,
    stok_sebelum REAL NOT NULL,
    jumlah REAL NOT NULL CHECK (jumlah > 0),
    stok_sesudah REAL NOT NULL,
    keterangan TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_produk)
        REFERENCES produk(id_produk)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    FOREIGN KEY (id_user)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CHECK (stok_sebelum >= 0),
    CHECK (stok_sesudah >= 0)
);

-- TABEL LOG AKTIVITAS
CREATE TABLE IF NOT EXISTS log_aktivitas (
    id_log INTEGER PRIMARY KEY AUTOINCREMENT,
    id_user INTEGER,
    aktivitas TEXT NOT NULL,
    tabel_terkait TEXT,
    id_referensi INTEGER,
    deskripsi TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_user)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE SET NULL
);

-- TABEL PENGATURAN
CREATE TABLE IF NOT EXISTS pengaturan (
    id_pengaturan INTEGER PRIMARY KEY CHECK (id_pengaturan = 1),
    nama_toko TEXT NOT NULL DEFAULT 'Angkringan',
    alamat TEXT,
    nomor_telepon TEXT,
    logo TEXT,
    format_nomor_transaksi TEXT NOT NULL DEFAULT 'TRX',
    pajak REAL NOT NULL DEFAULT 0 CHECK (pajak >= 0 AND pajak <= 100),
    pajak_aktif INTEGER NOT NULL DEFAULT 0
        CHECK (pajak_aktif IN (0, 1)),
    pesan_struk TEXT,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- INDEXING TABEL TABEL 
-- Index produk
CREATE INDEX IF NOT EXISTS idx_produk_kategori
ON produk(id_kategori);

CREATE INDEX IF NOT EXISTS idx_produk_nama
ON produk(nama_produk);

CREATE INDEX IF NOT EXISTS idx_produk_status
ON produk(status);

CREATE INDEX IF NOT EXISTS idx_produk_stok
ON produk(stok, stok_minimum);

-- Index transaksi
CREATE INDEX IF NOT EXISTS idx_transaksi_tanggal
ON transaksi(tanggal_transaksi);

CREATE INDEX IF NOT EXISTS idx_transaksi_user
ON transaksi(id_user);

CREATE INDEX IF NOT EXISTS idx_transaksi_shift
ON transaksi(id_shift);

CREATE INDEX IF NOT EXISTS idx_transaksi_status
ON transaksi(status_transaksi);

-- Index detail transaksi
CREATE INDEX IF NOT EXISTS idx_detail_transaksi
ON detail_transaksi(id_transaksi);

CREATE INDEX IF NOT EXISTS idx_detail_produk
ON detail_transaksi(id_produk);

-- Index pembayaran
CREATE INDEX IF NOT EXISTS idx_pembayaran_transaksi
ON pembayaran(id_transaksi);

CREATE INDEX IF NOT EXISTS idx_pembayaran_tanggal
ON pembayaran(tanggal_pembayaran);

CREATE INDEX IF NOT EXISTS idx_pembayaran_status
ON pembayaran(status);

-- Index pengeluaran
CREATE INDEX IF NOT EXISTS idx_pengeluaran_tanggal
ON pengeluaran(tanggal_pengeluaran);

CREATE INDEX IF NOT EXISTS idx_pengeluaran_user
ON pengeluaran(id_user);

CREATE INDEX IF NOT EXISTS idx_pengeluaran_kategori
ON pengeluaran(id_kategori_pengeluaran);

-- Index riwayat stok
CREATE INDEX IF NOT EXISTS idx_riwayat_produk
ON riwayat_stok(id_produk);

CREATE INDEX IF NOT EXISTS idx_riwayat_tanggal
ON riwayat_stok(created_at);

CREATE INDEX IF NOT EXISTS idx_riwayat_referensi
ON riwayat_stok(sumber, id_referensi);

-- Index log aktivitas
CREATE INDEX IF NOT EXISTS idx_log_user
ON log_aktivitas(id_user);

CREATE INDEX IF NOT EXISTS idx_log_tanggal
ON log_aktivitas(created_at);

-- MENCEGAH KASIR MEMBUKA SHIFT LEBIH DARI SATU KALI
CREATE UNIQUE INDEX IF NOT EXISTS idx_shift_satu_shift_aktif
ON shift_kasir(id_user)
WHERE status = 'terbuka';

-- Mencegah detail transaksi ditambahkan ke transaksi yang dibatalkan
CREATE TRIGGER IF NOT EXISTS trg_detail_transaksi_valid
BEFORE INSERT ON detail_transaksi
BEGIN
    SELECT CASE
        WHEN (
            SELECT status_transaksi
            FROM transaksi
            WHERE id_transaksi = NEW.id_transaksi
        ) != 'selesai'
        THEN RAISE(ABORT, 'Transaksi tidak valid')
    END;
END;

-- MENCEGAH PEMBAYARAN DITAMBAHKAN KE TRANSAKSI YANG DIBATALKAN
CREATE TRIGGER IF NOT EXISTS trg_pembayaran_valid
BEFORE INSERT ON pembayaran
BEGIN
    SELECT CASE
        WHEN (
            SELECT status_transaksi
            FROM transaksi
            WHERE id_transaksi = NEW.id_transaksi
        ) != 'selesai'
        THEN RAISE(ABORT, 'Transaksi sudah dibatalkan')
    END;
END;

-- MENCEGAH PERUBAHAN SHIF YANG TIDAK VALID
CREATE TRIGGER IF NOT EXISTS trg_shift_status_valid
BEFORE UPDATE OF status ON shift_kasir
WHEN OLD.status = 'ditutup' AND NEW.status != 'ditutup'
BEGIN
    SELECT RAISE(ABORT, 'Shift yang sudah ditutup tidak dapat dibuka kembali');
END;

-- MENCEGAH PERUBAHAN TRANSAKSI YANG DIBATALKAN
CREATE TRIGGER IF NOT EXISTS trg_transaksi_batal
BEFORE UPDATE ON transaksi
WHEN OLD.status_transaksi = 'dibatalkan'
AND NEW.status_transaksi != 'dibatalkan'
BEGIN
    SELECT RAISE(ABORT, 'Transaksi yang dibatalkan tidak dapat diaktifkan kembali');
END;