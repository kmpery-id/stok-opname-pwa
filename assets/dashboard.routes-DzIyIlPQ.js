import{a as n}from"./db-DUNbsmuN.js";import"./better-sqlite3-C1kj80_D.js";function r(){const e=n(),t=e.prepare(`SELECT
        COUNT(*) AS total_barang_aktif
       FROM barang
       WHERE is_active = 1
         AND saldo > 0`).get(),s=e.prepare(`SELECT COUNT(*) AS barang_selisih_count
       FROM stok_opname_item i
       JOIN stok_opname_session s ON s.id = i.session_id
       WHERE i.selisih != 0
         AND s.id = (
           SELECT id
           FROM stok_opname_session
           WHERE status = 'APPLIED'
           ORDER BY applied_at DESC, id DESC
           LIMIT 1
         )`).get(),a=e.prepare(`SELECT
        SUM(CASE WHEN status = 'BERJALAN' THEN 1 ELSE 0 END) AS total_sesi_berjalan,
        COUNT(*) AS total_sesi
       FROM stok_opname_session`).get(),d=e.prepare(`SELECT id, nama_sesi, status, created_at
       FROM stok_opname_session
       ORDER BY created_at DESC, id DESC
       LIMIT 1`).get();return{total_barang_aktif:t.total_barang_aktif,barang_selisih_count:s.barang_selisih_count??0,total_sesi_berjalan:a.total_sesi_berjalan??0,total_sesi:a.total_sesi,sesi_terakhir:d??null}}function _(){return n().prepare(`SELECT
        i.id,
        i.barang_id,
        b.kode_barang,
        b.nama_barang,
        i.saldo_snapshot,
        i.stok_fisik,
        i.selisih,
        i.status,
        i.catatan,
        i.checked_at,
        b.kode_departemen,
        b.nama_departemen,
        b.kode_gudang,
        b.nama_gudang,
        s.nama_sesi
       FROM stok_opname_item i
       JOIN barang b ON b.id = i.barang_id
       JOIN stok_opname_session s ON s.id = i.session_id
       WHERE i.selisih != 0
         AND s.id = (
           SELECT id
           FROM stok_opname_session
           WHERE status = 'APPLIED'
           ORDER BY applied_at DESC, id DESC
           LIMIT 1
         )
       ORDER BY ABS(i.selisih) DESC, b.kode_gudang, b.kode_barang`).all()}function g(e){return n().prepare(`WITH target_barang AS (
        SELECT
          id,
          kode_barang,
          nama_barang,
          saldo,
          kode_departemen,
          nama_departemen,
          kode_gudang,
          nama_gudang
        FROM barang
        WHERE id = ?
       )
       SELECT
        COALESCE(i.id, -s.id) AS id,
        tb.id AS barang_id,
        tb.kode_barang,
        tb.nama_barang,
        i.saldo_snapshot,
        i.stok_fisik,
        i.selisih,
        COALESCE(i.status, 'BELUM_DICEK') AS status,
        i.catatan,
        i.checked_at,
        tb.kode_departemen,
        tb.nama_departemen,
        tb.kode_gudang,
        tb.nama_gudang,
        s.nama_sesi,
        s.created_at AS session_created_at
       FROM target_barang tb
       JOIN stok_opname_session s
         ON (s.kode_gudang IS NULL OR s.kode_gudang = '' OR s.kode_gudang = tb.kode_gudang)
        AND (s.kode_departemen IS NULL OR s.kode_departemen = '' OR s.kode_departemen = tb.kode_departemen)
       LEFT JOIN stok_opname_item i ON i.session_id = s.id AND i.barang_id = tb.id
       ORDER BY COALESCE(i.checked_at, s.created_at) DESC, i.id DESC`).all(e)}function b(){return n().prepare(`SELECT *
       FROM barang
       WHERE is_active = 1
         AND saldo > 0
       ORDER BY updated_at DESC, id DESC`).all()}function E(){return n().prepare(o("WHERE s.status = 'BERJALAN'")).all()}function k(){return n().prepare(o("")).all()}function u(e,t){const s=n().prepare(`SELECT id, kode_gudang, kode_departemen
       FROM stok_opname_session
       WHERE id = ?`).get(e);if(!s)return{error:"Sesi tidak ditemukan"};const a=["b.is_active = 1","b.saldo > 0"],d=[];return s.kode_gudang?.trim()&&(a.push("b.kode_gudang = ?"),d.push(s.kode_gudang.trim())),s.kode_departemen?.trim()&&(a.push("b.kode_departemen = ?"),d.push(s.kode_departemen.trim())),t==="checked"&&a.push("i.id IS NOT NULL AND i.status != 'BELUM_DICEK'"),t==="unchecked"&&a.push("(i.id IS NULL OR i.status = 'BELUM_DICEK')"),n().prepare(`SELECT
        b.id,
        b.kode_barang,
        b.nama_barang,
        b.saldo_awal,
        b.saldo,
        b.stok_masuk,
        b.stok_keluar,
        b.kode_departemen,
        b.nama_departemen,
        b.kode_gudang,
        b.nama_gudang,
        b.is_active,
        b.created_at,
        b.updated_at,
        i.stok_fisik,
        i.selisih,
        i.status,
        i.catatan,
        i.checked_at
       FROM barang b
       LEFT JOIN stok_opname_item i ON i.barang_id = b.id AND i.session_id = ?
       WHERE ${a.join(" AND ")}
       ORDER BY b.kode_gudang, b.kode_barang`).all(e,...d)}function o(e){return`
       SELECT
        s.*,
        (
          SELECT COUNT(*)
          FROM barang b
          WHERE b.is_active = 1
            AND b.saldo > 0
            AND (s.kode_gudang IS NULL OR s.kode_gudang = '' OR b.kode_gudang = s.kode_gudang)
            AND (s.kode_departemen IS NULL OR s.kode_departemen = '' OR b.kode_departemen = s.kode_departemen)
        ) AS total_barang,
        (
          SELECT COUNT(*)
          FROM stok_opname_item i
          JOIN barang b ON b.id = i.barang_id
          WHERE i.session_id = s.id
            AND i.status != 'BELUM_DICEK'
            AND b.is_active = 1
            AND b.saldo > 0
            AND (s.kode_gudang IS NULL OR s.kode_gudang = '' OR b.kode_gudang = s.kode_gudang)
            AND (s.kode_departemen IS NULL OR s.kode_departemen = '' OR b.kode_departemen = s.kode_departemen)
        ) AS total_dicek,
        MAX(
          (
            SELECT COUNT(*)
            FROM barang b
            WHERE b.is_active = 1
              AND b.saldo > 0
              AND (s.kode_gudang IS NULL OR s.kode_gudang = '' OR b.kode_gudang = s.kode_gudang)
              AND (s.kode_departemen IS NULL OR s.kode_departemen = '' OR b.kode_departemen = s.kode_departemen)
          ) - (
            SELECT COUNT(*)
            FROM stok_opname_item i
            JOIN barang b ON b.id = i.barang_id
            WHERE i.session_id = s.id
              AND i.status != 'BELUM_DICEK'
              AND b.is_active = 1
              AND b.saldo > 0
              AND (s.kode_gudang IS NULL OR s.kode_gudang = '' OR b.kode_gudang = s.kode_gudang)
              AND (s.kode_departemen IS NULL OR s.kode_departemen = '' OR b.kode_departemen = s.kode_departemen)
          ),
          0
        ) AS total_belum_dicek
       FROM stok_opname_session s
       ${e}
       ORDER BY created_at DESC, id DESC`.trim()}async function c(e){e.get("/api/dashboard/summary",async()=>({data:r()})),e.get("/api/dashboard/selisih-items",async()=>({data:_()})),e.get("/api/dashboard/barang/:barangId/opname-history",async(t,s)=>{const a=Number(t.params.barangId);return!Number.isInteger(a)||a<=0?s.code(400).send({error:"ID barang tidak valid"}):{data:g(a)}}),e.get("/api/dashboard/active-items",async()=>({data:b()})),e.get("/api/dashboard/running-sessions",async()=>({data:E()})),e.get("/api/dashboard/sessions",async()=>({data:k()})),e.get("/api/dashboard/sessions/:id/items",async(t,s)=>{const a=Number(t.params.id),d=t.query.scope??"all";if(!Number.isInteger(a)||a<=0)return s.code(400).send({error:"ID sesi tidak valid"});if(!["all","checked","unchecked"].includes(d))return s.code(400).send({error:"Scope data tidak valid"});const i=u(a,d);return"error"in i?s.code(404).send({error:i.error}):{data:i}})}export{c as dashboardRoutes};
