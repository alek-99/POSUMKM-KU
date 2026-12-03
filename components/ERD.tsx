"use client";

import React, { useMemo, useState } from "react";
type ColumnBadge = "PK" | "FK" | "UK" | "NN" | "CHK";

interface ColumnDef {
  name: string;
  type: string;
  badges?: ColumnBadge[];
  note?: string;
}

interface TableNode {
  id: string;
  title: string;
  group: "Master & Sistem" | "Kasir & Transaksi" | "Stok & Pengeluaran";
  x: number;
  y: number;
  columns: ColumnDef[];
}

interface RelationEdge {
  id: string;
  fromTable: string;
  fromCol: string;
  toTable: string;
  toCol: string;
  cardinality: "1:N" | "0..1:N";
  onDelete: "RESTRICT" | "SET NULL";
  onUpdate: "CASCADE";
}

const TABLES: TableNode[] = [
  // Kolom kiri: Master & Sistem
  {
    id: "users",
    title: "users",
    group: "Master & Sistem",
    x: 40,
    y: 40,
    columns: [
      { name: "id", type: "INTEGER", badges: ["PK"] },
      { name: "nama", type: "TEXT", badges: ["NN"] },
      { name: "email", type: "TEXT", badges: ["NN", "UK"] },
      { name: "password", type: "TEXT", badges: ["NN"] },
      { name: "role", type: "TEXT", badges: ["NN", "CHK"], note: "'owner' | 'staf'" },
      { name: "status", type: "TEXT", badges: ["NN", "CHK"], note: "'aktif' | 'nonaktif'" },
      { name: "no_hp", type: "TEXT" },
      { name: "avatar_url", type: "TEXT" },
      { name: "last_login_at", type: "TEXT" },
      { name: "created_at", type: "TEXT", badges: ["NN"] },
      { name: "updated_at", type: "TEXT", badges: ["NN"] },
    ],
  },
  {
    id: "pengaturan",
    title: "pengaturan",
    group: "Master & Sistem",
    x: 40,
    y: 340,
    columns: [
      { name: "id_pengaturan", type: "INTEGER", badges: ["PK", "CHK"], note: "= 1 (singleton)" },
      { name: "nama_toko", type: "TEXT", badges: ["NN"], note: "default 'Angkringan'" },
      { name: "alamat", type: "TEXT" },
      { name: "nomor_telepon", type: "TEXT" },
      { name: "logo", type: "TEXT" },
      { name: "format_nomor_transaksi", type: "TEXT", badges: ["NN"] },
      { name: "pajak", type: "REAL", badges: ["NN", "CHK"], note: "0..100" },
      { name: "pajak_aktif", type: "INTEGER", badges: ["NN", "CHK"], note: "0 | 1" },
      { name: "pesan_struk", type: "TEXT" },
      { name: "updated_at", type: "TEXT", badges: ["NN"] },
    ],
  },
  {
    id: "log_aktivitas",
    title: "log_aktivitas",
    group: "Master & Sistem",
    x: 40,
    y: 670,
    columns: [
      { name: "id_log", type: "INTEGER", badges: ["PK"] },
      { name: "id_user", type: "INTEGER", badges: ["FK"], note: "ON DELETE SET NULL" },
      { name: "aktivitas", type: "TEXT", badges: ["NN"] },
      { name: "tabel_terkait", type: "TEXT" },
      { name: "id_referensi", type: "INTEGER" },
      { name: "deskripsi", type: "TEXT" },
      { name: "created_at", type: "TEXT", badges: ["NN"] },
    ],
  },
  {
    id: "kategori_produk",
    title: "kategori_produk",
    group: "Master & Sistem",
    x: 40,
    y: 940,
    columns: [
      { name: "id_kategori", type: "INTEGER", badges: ["PK"] },
      { name: "nama_kategori", type: "TEXT", badges: ["NN", "UK"] },
      { name: "keterangan", type: "TEXT" },
      { name: "created_at", type: "TEXT", badges: ["NN"] },
      { name: "updated_at", type: "TEXT", badges: ["NN"] },
    ],
  },

  // Kolom tengah: Kasir & Transaksi
  {
    id: "shift_kasir",
    title: "shift_kasir",
    group: "Kasir & Transaksi",
    x: 430,
    y: 40,
    columns: [
      { name: "id_shift", type: "INTEGER", badges: ["PK"] },
      { name: "id_user", type: "INTEGER", badges: ["NN", "FK", "UK"], note: "1 shift terbuka/user" },
      { name: "modal_awal", type: "INTEGER", badges: ["NN", "CHK"], note: ">= 0" },
      { name: "total_penjualan", type: "INTEGER", badges: ["NN"] },
      { name: "total_pengeluaran", type: "INTEGER", badges: ["NN"] },
      { name: "total_kas_seharusnya", type: "INTEGER", badges: ["NN"] },
      { name: "total_kas_aktual", type: "INTEGER" },
      { name: "selisih_kas", type: "INTEGER" },
      { name: "waktu_buka", type: "TEXT", badges: ["NN"] },
      { name: "waktu_tutup", type: "TEXT", badges: ["CHK"] },
      { name: "status", type: "TEXT", badges: ["NN", "CHK"], note: "'terbuka' | 'ditutup'" },
      { name: "catatan", type: "TEXT" },
      { name: "created_at", type: "TEXT", badges: ["NN"] },
      { name: "updated_at", type: "TEXT", badges: ["NN"] },
    ],
  },
  {
    id: "transaksi",
    title: "transaksi",
    group: "Kasir & Transaksi",
    x: 430,
    y: 490,
    columns: [
      { name: "id_transaksi", type: "INTEGER", badges: ["PK"] },
      { name: "kode_transaksi", type: "TEXT", badges: ["NN", "UK"] },
      { name: "id_user", type: "INTEGER", badges: ["NN", "FK"] },
      { name: "id_shift", type: "INTEGER", badges: ["FK"], note: "nullable" },
      { name: "subtotal", type: "INTEGER", badges: ["NN", "CHK"], note: ">= 0" },
      { name: "diskon", type: "INTEGER", badges: ["NN", "CHK"], note: "0..subtotal" },
      { name: "total", type: "INTEGER", badges: ["NN", "CHK"], note: "= subtotal - diskon" },
      { name: "jumlah_bayar", type: "INTEGER", badges: ["NN", "CHK"], note: ">= 0" },
      { name: "kembalian", type: "INTEGER", badges: ["NN", "CHK"], note: ">= 0" },
      { name: "status_transaksi", type: "TEXT", badges: ["NN", "CHK"], note: "'selesai' | 'dibatalkan'" },
      { name: "catatan", type: "TEXT" },
      { name: "tanggal_transaksi", type: "TEXT", badges: ["NN"] },
      { name: "created_at", type: "TEXT", badges: ["NN"] },
      { name: "updated_at", type: "TEXT", badges: ["NN"] },
    ],
  },
  {
    id: "pembayaran",
    title: "pembayaran",
    group: "Kasir & Transaksi",
    x: 430,
    y: 940,
    columns: [
      { name: "id_pembayaran", type: "INTEGER", badges: ["PK"] },
      { name: "id_transaksi", type: "INTEGER", badges: ["NN", "FK"] },
      { name: "metode_pembayaran", type: "TEXT", badges: ["NN", "CHK"], note: "'tunai' | 'transfer' | 'qris'" },
      { name: "jumlah", type: "INTEGER", badges: ["NN", "CHK"], note: "> 0" },
      { name: "referensi", type: "TEXT" },
      { name: "status", type: "TEXT", badges: ["NN", "CHK"], note: "'berhasil' | 'gagal'" },
      { name: "tanggal_pembayaran", type: "TEXT", badges: ["NN"] },
      { name: "created_at", type: "TEXT", badges: ["NN"] },
    ],
  },

  // Kolom kanan: Stok & Pengeluaran
  {
    id: "produk",
    title: "produk",
    group: "Stok & Pengeluaran",
    x: 820,
    y: 40,
    columns: [
      { name: "id_produk", type: "INTEGER", badges: ["PK"] },
      { name: "kode_produk", type: "TEXT", badges: ["NN", "UK"] },
      { name: "id_kategori", type: "INTEGER", badges: ["NN", "FK"] },
      { name: "nama_produk", type: "TEXT", badges: ["NN"] },
      { name: "foto_produk", type: "TEXT" },
      { name: "stok", type: "REAL", badges: ["NN", "CHK"], note: ">= 0" },
      { name: "stok_minimum", type: "REAL", badges: ["NN", "CHK"], note: ">= 0" },
      { name: "satuan", type: "TEXT", badges: ["NN"], note: "default 'pcs'" },
      { name: "harga_beli", type: "INTEGER", badges: ["NN", "CHK"], note: ">= 0" },
      { name: "harga_jual", type: "INTEGER", badges: ["NN", "CHK"], note: ">= 0" },
      { name: "keterangan", type: "TEXT" },
      { name: "status", type: "TEXT", badges: ["NN", "CHK"], note: "'aktif' | 'non-aktif'" },
      { name: "created_at", type: "TEXT", badges: ["NN"] },
      { name: "updated_at", type: "TEXT", badges: ["NN"] },
    ],
  },
  {
    id: "detail_transaksi",
    title: "detail_transaksi",
    group: "Stok & Pengeluaran",
    x: 820,
    y: 490,
    columns: [
      { name: "id_detail", type: "INTEGER", badges: ["PK"] },
      { name: "id_transaksi", type: "INTEGER", badges: ["NN", "FK"] },
      { name: "id_produk", type: "INTEGER", badges: ["NN", "FK"] },
      { name: "nama_produk", type: "TEXT", badges: ["NN"], note: "snapshot" },
      { name: "kode_produk", type: "TEXT", badges: ["NN"], note: "snapshot" },
      { name: "harga_beli", type: "INTEGER", badges: ["NN", "CHK"], note: "snapshot >= 0" },
      { name: "harga_jual", type: "INTEGER", badges: ["NN", "CHK"], note: "snapshot >= 0" },
      { name: "jumlah", type: "REAL", badges: ["NN", "CHK"], note: "> 0" },
      { name: "satuan", type: "TEXT", badges: ["NN"] },
      { name: "diskon", type: "INTEGER", badges: ["NN", "CHK"], note: ">= 0" },
      { name: "subtotal", type: "INTEGER", badges: ["NN", "CHK"], note: ">= 0" },
      { name: "created_at", type: "TEXT", badges: ["NN"] },
    ],
  },
  {
    id: "riwayat_stok",
    title: "riwayat_stok",
    group: "Stok & Pengeluaran",
    x: 820,
    y: 860,
    columns: [
      { name: "id_riwayat_stok", type: "INTEGER", badges: ["PK"] },
      { name: "id_produk", type: "INTEGER", badges: ["NN", "FK"] },
      { name: "id_user", type: "INTEGER", badges: ["NN", "FK"] },
      { name: "jenis_pergerakan", type: "TEXT", badges: ["NN", "CHK"], note: "'masuk'|'keluar'|'penyesuaian'" },
      { name: "sumber", type: "TEXT", badges: ["NN", "CHK"], note: "penjualan/pembelian/..." },
      { name: "id_referensi", type: "INTEGER" },
      { name: "stok_sebelum", type: "REAL", badges: ["NN", "CHK"], note: ">= 0" },
      { name: "jumlah", type: "REAL", badges: ["NN", "CHK"], note: "> 0" },
      { name: "stok_sesudah", type: "REAL", badges: ["NN", "CHK"], note: ">= 0" },
      { name: "keterangan", type: "TEXT" },
      { name: "created_at", type: "TEXT", badges: ["NN"] },
    ],
  },
  {
    id: "kategori_pengeluaran",
    title: "kategori_pengeluaran",
    group: "Stok & Pengeluaran",
    x: 1210,
    y: 40,
    columns: [
      { name: "id_kategori_pengeluaran", type: "INTEGER", badges: ["PK"] },
      { name: "nama_kategori", type: "TEXT", badges: ["NN", "UK"] },
      { name: "keterangan", type: "TEXT" },
      { name: "status", type: "TEXT", badges: ["NN", "CHK"], note: "'aktif' | 'non-aktif'" },
      { name: "created_at", type: "TEXT", badges: ["NN"] },
      { name: "updated_at", type: "TEXT", badges: ["NN"] },
    ],
  },
  {
    id: "pengeluaran",
    title: "pengeluaran",
    group: "Stok & Pengeluaran",
    x: 1210,
    y: 340,
    columns: [
      { name: "id_pengeluaran", type: "INTEGER", badges: ["PK"] },
      { name: "kode_pengeluaran", type: "TEXT", badges: ["NN", "UK"] },
      { name: "id_user", type: "INTEGER", badges: ["NN", "FK"] },
      { name: "id_kategori_pengeluaran", type: "INTEGER", badges: ["FK"], note: "nullable" },
      { name: "nama_pengeluaran", type: "TEXT", badges: ["NN"] },
      { name: "jumlah", type: "INTEGER", badges: ["NN", "CHK"], note: "> 0" },
      { name: "metode_pembayaran", type: "TEXT", badges: ["NN", "CHK"], note: "'tunai'|'transfer'|'qris'" },
      { name: "tanggal_pengeluaran", type: "TEXT", badges: ["NN"] },
      { name: "keterangan", type: "TEXT" },
      { name: "created_at", type: "TEXT", badges: ["NN"] },
      { name: "updated_at", type: "TEXT", badges: ["NN"] },
    ],
  },
];

const RELATIONS: RelationEdge[] = [
  { id: "r1", fromTable: "shift_kasir", fromCol: "id_user", toTable: "users", toCol: "id", cardinality: "1:N", onDelete: "RESTRICT", onUpdate: "CASCADE" },
  { id: "r2", fromTable: "transaksi", fromCol: "id_user", toTable: "users", toCol: "id", cardinality: "1:N", onDelete: "RESTRICT", onUpdate: "CASCADE" },
  { id: "r3", fromTable: "transaksi", fromCol: "id_shift", toTable: "shift_kasir", toCol: "id_shift", cardinality: "0..1:N", onDelete: "RESTRICT", onUpdate: "CASCADE" },
  { id: "r4", fromTable: "detail_transaksi", fromCol: "id_transaksi", toTable: "transaksi", toCol: "id_transaksi", cardinality: "1:N", onDelete: "RESTRICT", onUpdate: "CASCADE" },
  { id: "r5", fromTable: "detail_transaksi", fromCol: "id_produk", toTable: "produk", toCol: "id_produk", cardinality: "1:N", onDelete: "RESTRICT", onUpdate: "CASCADE" },
  { id: "r6", fromTable: "pembayaran", fromCol: "id_transaksi", toTable: "transaksi", toCol: "id_transaksi", cardinality: "1:N", onDelete: "RESTRICT", onUpdate: "CASCADE" },
  { id: "r7", fromTable: "produk", fromCol: "id_kategori", toTable: "kategori_produk", toCol: "id_kategori", cardinality: "1:N", onDelete: "RESTRICT", onUpdate: "CASCADE" },
  { id: "r8", fromTable: "pengeluaran", fromCol: "id_user", toTable: "users", toCol: "id", cardinality: "1:N", onDelete: "RESTRICT", onUpdate: "CASCADE" },
  { id: "r9", fromTable: "pengeluaran", fromCol: "id_kategori_pengeluaran", toTable: "kategori_pengeluaran", toCol: "id_kategori_pengeluaran", cardinality: "0..1:N", onDelete: "RESTRICT", onUpdate: "CASCADE" },
  { id: "r10", fromTable: "riwayat_stok", fromCol: "id_produk", toTable: "produk", toCol: "id_produk", cardinality: "1:N", onDelete: "RESTRICT", onUpdate: "CASCADE" },
  { id: "r11", fromTable: "riwayat_stok", fromCol: "id_user", toTable: "users", toCol: "id", cardinality: "1:N", onDelete: "RESTRICT", onUpdate: "CASCADE" },
  { id: "r12", fromTable: "log_aktivitas", fromCol: "id_user", toTable: "users", toCol: "id", cardinality: "0..1:N", onDelete: "SET NULL", onUpdate: "CASCADE" },
];

const TABLE_WIDTH = 310;
const HEADER_HEIGHT = 40;
const ROW_HEIGHT = 24;
const PADDING_BOTTOM = 10;

function getTableHeight(table: TableNode): number {
  return HEADER_HEIGHT + table.columns.length * ROW_HEIGHT + PADDING_BOTTOM;
}

function getColumnAnchor(
  table: TableNode,
  colName: string,
  side: "left" | "right"
): { x: number; y: number } {
  const idx = Math.max(
    0,
    table.columns.findIndex((c) => c.name === colName)
  );
  const y = table.y + HEADER_HEIGHT + idx * ROW_HEIGHT + ROW_HEIGHT / 2;
  const x = side === "left" ? table.x : table.x + TABLE_WIDTH;
  return { x, y };
}

function buildConnectorPath(
  from: { x: number; y: number },
  to: { x: number; y: number }
): string {
  const dx = Math.abs(to.x - from.x);
  const offset = Math.max(45, Math.min(130, dx * 0.45));
  const c1x = from.x + (to.x >= from.x ? offset : -offset);
  const c2x = to.x + (to.x >= from.x ? -offset : offset);
  return `M ${from.x} ${from.y} C ${c1x} ${from.y}, ${c2x} ${to.y}, ${to.x} ${to.y}`;
}

const BADGE_STYLES: Record<ColumnBadge, string> = {
  PK: "bg-amber-100 text-amber-800 border-amber-300",
  FK: "bg-sky-100 text-sky-800 border-sky-300",
  UK: "bg-purple-100 text-purple-800 border-purple-300",
  NN: "bg-slate-100 text-slate-700 border-slate-300",
  CHK: "bg-emerald-100 text-emerald-800 border-emerald-300",
};

const GROUP_HEADER_STYLES: Record<TableNode["group"], string> = {
  "Master & Sistem": "bg-slate-800 text-white",
  "Kasir & Transaksi": "bg-indigo-700 text-white",
  "Stok & Pengeluaran": "bg-teal-700 text-white",
};

export const ERD: React.FC = () => {
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [hoveredRelationId, setHoveredRelationId] = useState<string | null>(null);
  const [groupFilter, setGroupFilter] = useState<string>("ALL");

  const tableMap = useMemo(() => {
    const map = new Map<string, TableNode>();
    TABLES.forEach((t) => map.set(t.id, t));
    return map;
  }, []);

  const relatedTableIds = useMemo(() => {
    if (!selectedTableId) return new Set<string>();
    const set = new Set<string>([selectedTableId]);
    RELATIONS.forEach((r) => {
      if (r.fromTable === selectedTableId) set.add(r.toTable);
      if (r.toTable === selectedTableId) set.add(r.fromTable);
    });
    return set;
  }, [selectedTableId]);

  const canvasWidth = 1560;
  const canvasHeight = useMemo(() => {
    let maxY = 1200;
    TABLES.forEach((t) => {
      maxY = Math.max(maxY, t.y + getTableHeight(t) + 60);
    });
    return maxY;
  }, []);

  const activeRelation = useMemo(
    () => RELATIONS.find((r) => r.id === hoveredRelationId) ?? null,
    [hoveredRelationId]
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 md:p-6 space-y-4">
      {/* Header & Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight">
            Entity Relationship Diagram (ERD) — Sistem Kasir & Stok
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            SQLite Schema • Klik tabel untuk menyorot relasi terkait, arahkan kursor ke garis relasi untuk melihat detail FK.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", "Master & Sistem", "Kasir & Transaksi", "Stok & Pengeluaran"] as const).map(
            (g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroupFilter(g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  groupFilter === g
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                }`}
              >
                {g === "ALL" ? "Semua Grup (12)" : g}
              </button>
            )
          )}
          {selectedTableId && (
            <button
              type="button"
              onClick={() => setSelectedTableId(null)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100"
            >
              Reset Sorotan ({selectedTableId})
            </button>
          )}
        </div>
      </div>

      {/* Legend & Triggers */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-700 mr-1">Badge:</span>
          {(["PK", "FK", "UK", "NN", "CHK"] as ColumnBadge[]).map((b) => (
            <span
              key={b}
              className={`px-1.5 py-0.5 rounded border font-mono text-[10px] font-semibold ${BADGE_STYLES[b]}`}
            >
              {b}
            </span>
          ))}
          <span className="text-slate-500 ml-1">
            PK=Primary Key, FK=Foreign Key, UK=Unique, NN=Not Null, CHK=Check
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm text-xs">
          <span className="font-semibold text-slate-700">Unique Index Khusus: </span>
          <code className="text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
            idx_shift_satu_shift_aktif
          </code>{" "}
          pada <code className="font-mono">shift_kasir(id_user)</code> WHERE{" "}
          <code className="font-mono">status = &apos;terbuka&apos;</code>.
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm text-xs">
          <span className="font-semibold text-slate-700">Trigger Integritas (4): </span>
          Cegah detail/pembayaran pada transaksi batal, cegah buka ulang shift tertutup, cegah aktifkan ulang transaksi batal.
        </div>
      </div>

      {/* Active Relation Bar */}
      {activeRelation && (
        <div className="bg-sky-50 border border-sky-200 text-sky-900 rounded-xl px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-semibold">Relasi: </span>
            <code className="font-mono font-semibold">
              {activeRelation.fromTable}.{activeRelation.fromCol}
            </code>{" "}
            <span className="px-1.5 py-0.5 rounded bg-sky-200/70 font-semibold">
              {activeRelation.cardinality}
            </span>{" "}
            <code className="font-mono font-semibold">
              {activeRelation.toTable}.{activeRelation.toCol}
            </code>
          </div>
          <div className="font-mono text-[11px] text-sky-800">
            ON UPDATE {activeRelation.onUpdate} • ON DELETE {activeRelation.onDelete}
          </div>
        </div>
      )}

      {/* Diagram Canvas */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-auto">
        <div
          className="relative"
          style={{ width: `${canvasWidth}px`, height: `${canvasHeight}px` }}
        >
          {/* SVG Connectors */}
          <svg
            width={canvasWidth}
            height={canvasHeight}
            className="absolute inset-0 pointer-events-none"
          >
            <defs>
              <marker
                id="arrow-fk"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0284c7" />
              </marker>
              <marker
                id="arrow-fk-dim"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#cbd5e1" />
              </marker>
            </defs>

            {RELATIONS.map((rel) => {
              const fromT = tableMap.get(rel.fromTable);
              const toT = tableMap.get(rel.toTable);
              if (!fromT || !toT) return null;

              const visible =
                groupFilter === "ALL" ||
                (fromT.group === groupFilter && toT.group === groupFilter) ||
                fromT.group === groupFilter ||
                toT.group === groupFilter;

              const isHighlighted =
                hoveredRelationId === rel.id ||
                (selectedTableId !== null &&
                  (rel.fromTable === selectedTableId || rel.toTable === selectedTableId));

              const isDimmed =
                !visible ||
                (selectedTableId !== null && !isHighlighted) ||
                (hoveredRelationId !== null && hoveredRelationId !== rel.id);

              const fromSide: "left" | "right" =
                fromT.x <= toT.x ? "right" : "left";
              const toSide: "left" | "right" =
                fromT.x <= toT.x ? "left" : "right";

              const start = getColumnAnchor(fromT, rel.fromCol, fromSide);
              const end = getColumnAnchor(toT, rel.toCol, toSide);
              const d = buildConnectorPath(start, end);

              return (
                <g
                  key={rel.id}
                  className="pointer-events-auto cursor-pointer"
                  onMouseEnter={() => setHoveredRelationId(rel.id)}
                  onMouseLeave={() => setHoveredRelationId(null)}
                >
                  {/* Hit area lebih lebar agar mudah di-hover */}
                  <path d={d} fill="none" stroke="transparent" strokeWidth={12} />
                  <path
                    d={d}
                    fill="none"
                    stroke={isHighlighted ? "#0284c7" : isDimmed ? "#e2e8f0" : "#64748b"}
                    strokeWidth={isHighlighted ? 2.5 : 1.5}
                    strokeDasharray={rel.onDelete === "SET NULL" ? "5 4" : undefined}
                    markerEnd={isDimmed ? "url(#arrow-fk-dim)" : "url(#arrow-fk)"}
                    opacity={isDimmed ? 0.35 : 1}
                  />
                </g>
              );
            })}
          </svg>

          {/* Table Cards */}
          {TABLES.map((table) => {
            const height = getTableHeight(table);
            const matchesGroup = groupFilter === "ALL" || table.group === groupFilter;
            const isSelected = selectedTableId === table.id;
            const isRelated = relatedTableIds.has(table.id);
            const isFaded =
              !matchesGroup || (selectedTableId !== null && !isRelated);

            return (
              <div
                key={table.id}
                onClick={() =>
                  setSelectedTableId((prev) => (prev === table.id ? null : table.id))
                }
                style={{
                  left: `${table.x}px`,
                  top: `${table.y}px`,
                  width: `${TABLE_WIDTH}px`,
                  minHeight: `${height}px`,
                }}
                className={`absolute rounded-xl border bg-white shadow-sm transition-opacity cursor-pointer overflow-hidden ${
                  isSelected
                    ? "border-sky-600 ring-2 ring-sky-300 z-20"
                    : isRelated
                    ? "border-sky-400 z-10"
                    : "border-slate-300 hover:border-slate-400 z-10"
                } ${isFaded ? "opacity-30" : "opacity-100"}`}
              >
                <div
                  className={`px-3 py-2 flex items-center justify-between ${
                    GROUP_HEADER_STYLES[table.group]
                  }`}
                >
                  <span className="font-mono text-xs font-bold tracking-wide">
                    {table.title}
                  </span>
                  <span className="text-[10px] opacity-85">{table.group}</span>
                </div>

                <div className="divide-y divide-slate-100">
                  {table.columns.map((col) => (
                    <div
                      key={col.name}
                      style={{ height: `${ROW_HEIGHT}px` }}
                      className="px-2.5 flex items-center justify-between gap-1.5 text-[11px]"
                    >
                      <div className="flex items-center gap-1 min-w-0">
                        <span
                          className={`font-mono truncate ${
                            col.badges?.includes("PK")
                              ? "font-bold text-slate-900"
                              : col.badges?.includes("FK")
                              ? "font-medium text-sky-900"
                              : "text-slate-700"
                          }`}
                        >
                          {col.name}
                        </span>
                        {col.note && (
                          <span
                            title={col.note}
                            className="text-[10px] text-slate-400 truncate hidden sm:inline"
                          >
                            {col.note}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <span className="font-mono text-[10px] text-slate-400">
                          {col.type}
                        </span>
                        {col.badges?.slice(0, 2).map((badge) => (
                          <span
                            key={badge}
                            className={`px-1 rounded border font-mono text-[9px] font-semibold leading-tight ${BADGE_STYLES[badge]}`}
                          >
                            {badge}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ERD;