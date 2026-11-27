import{a as E,p as f,f as L,g as T}from"./db-DUNbsmuN.js";function k(a){const s=a?.trim();return s||null}function R(a,s){return s==="REVIEW"?"REVIEW":a===0?"COCOK":a>0?"LEBIH":"KURANG"}const l=`CASE
  WHEN i.stok_masuk_snapshot IS NULL OR i.stok_keluar_snapshot IS NULL THEN b.saldo
  WHEN i.stok_fisik IN (
    i.saldo_snapshot,
    i.saldo_snapshot + (COALESCE(b.stok_masuk, 0) - COALESCE(i.stok_masuk_snapshot, 0)),
    i.saldo_snapshot - (COALESCE(b.stok_keluar, 0) - COALESCE(i.stok_keluar_snapshot, 0)),
    i.saldo_snapshot
      + (COALESCE(b.stok_masuk, 0) - COALESCE(i.stok_masuk_snapshot, 0))
      - (COALESCE(b.stok_keluar, 0) - COALESCE(i.stok_keluar_snapshot, 0))
  ) THEN i.stok_fisik
  ELSE i.saldo_snapshot
    + (COALESCE(b.stok_masuk, 0) - COALESCE(i.stok_masuk_snapshot, 0))
    - (COALESCE(b.stok_keluar, 0) - COALESCE(i.stok_keluar_snapshot, 0))
END`,m=`CASE
  WHEN stok_opname_item.stok_masuk_snapshot IS NULL OR stok_opname_item.stok_keluar_snapshot IS NULL THEN b.saldo
  WHEN stok_opname_item.stok_fisik IN (
    stok_opname_item.saldo_snapshot,
    stok_opname_item.saldo_snapshot + (COALESCE(b.stok_masuk, 0) - COALESCE(stok_opname_item.stok_masuk_snapshot, 0)),
    stok_opname_item.saldo_snapshot - (COALESCE(b.stok_keluar, 0) - COALESCE(stok_opname_item.stok_keluar_snapshot, 0)),
    stok_opname_item.saldo_snapshot
      + (COALESCE(b.stok_masuk, 0) - COALESCE(stok_opname_item.stok_masuk_snapshot, 0))
      - (COALESCE(b.stok_keluar, 0) - COALESCE(stok_opname_item.stok_keluar_snapshot, 0))
  ) THEN stok_opname_item.stok_fisik
  ELSE stok_opname_item.saldo_snapshot
    + (COALESCE(b.stok_masuk, 0) - COALESCE(stok_opname_item.stok_masuk_snapshot, 0))
    - (COALESCE(b.stok_keluar, 0) - COALESCE(stok_opname_item.stok_keluar_snapshot, 0))
END`,O="b.saldo + i.selisih";function g(a){const s=E(),t=s.prepare(`SELECT
        COUNT(*) AS total_barang,
        SUM(CASE WHEN status != 'BELUM_DICEK' THEN 1 ELSE 0 END) AS total_dicek
       FROM stok_opname_item
       WHERE session_id = ?`).get(a);s.prepare("UPDATE stok_opname_session SET total_barang = ?, total_dicek = ? WHERE id = ?").run(t.total_barang,t.total_dicek??0,a)}function y(){return E().prepare(`SELECT *
       FROM stok_opname_session
       ORDER BY created_at DESC, id DESC`).all()}function p(a){return E().prepare("SELECT * FROM stok_opname_session WHERE id = ?").get(a)}function B(a){const s=E().prepare(`INSERT INTO stok_opname_session (
        nama_sesi, kode_gudang, nama_gudang, kode_departemen, nama_departemen, catatan, status
      ) VALUES (?, ?, ?, ?, ?, ?, 'BERJALAN')`).run(a.nama_sesi.trim(),k(a.kode_gudang),k(a.nama_gudang),k(a.kode_departemen),k(a.nama_departemen),k(a.catatan));return p(Number(s.lastInsertRowid))}function A(a){const s=p(a);return s?s.status!=="BERJALAN"?{ok:!1,reason:"Sesi ini sudah tidak bisa diedit"}:{ok:!0}:{ok:!1,reason:"Sesi tidak ditemukan"}}function C(a,s){const t=p(a),e=k(t?.kode_gudang);return e&&k(s.kode_gudang)!==e?{ok:!1,reason:`Barang tidak sesuai dengan gudang sesi SO. Sesi ini untuk gudang ${e}.`}:{ok:!0}}function M(a,s={}){const t=E(),e=["i.session_id = ?"],n=[a],{filter:o,query:i,kode_gudang_from:_,kode_gudang_to:d,kode_departemen_from:r,kode_departemen_to:u,kode_departemen:S}=s;if(o&&o!=="SEMUA"&&(o==="SELISIH"?e.push("i.selisih != 0"):(e.push("i.status = ?"),n.push(o))),i?.trim()){const b=`%${i.trim()}%`;e.push("(b.kode_barang LIKE ? OR b.nama_barang LIKE ? OR b.kode_gudang LIKE ? OR b.nama_gudang LIKE ? OR b.nama_departemen LIKE ?)"),n.push(b,b,b,b,b)}_?.trim()&&(e.push("b.kode_gudang >= ?"),n.push(_.trim())),d?.trim()&&(e.push("b.kode_gudang <= ?"),n.push(d.trim())),r?.trim()&&(e.push("b.kode_departemen >= ?"),n.push(r.trim())),u?.trim()&&(e.push("b.kode_departemen <= ?"),n.push(u.trim()));const h=S?.map(b=>b.trim()).filter(Boolean)??[];h.length>0&&(e.push(`b.kode_departemen IN (${h.map(()=>"?").join(", ")})`),n.push(...h));const N=t.prepare(`SELECT
        i.*,
        b.kode_barang,
        b.nama_barang,
        b.kode_departemen,
        b.nama_departemen,
        b.kode_gudang,
        b.nama_gudang
       FROM stok_opname_item i
       JOIN barang b ON b.id = i.barang_id
       WHERE ${e.join(" AND ")}
       ORDER BY i.updated_at DESC, i.id DESC`).all(...n);return H(a,N)}function H(a,s){if(s.length===0)return s.map(i=>({...i,sns:[]}));const t=E(),e=[...new Set(s.map(i=>i.barang_id))],n=new Map,o=400;for(let i=0;i<e.length;i+=o){const _=e.slice(i,i+o),d=t.prepare(`SELECT b.id AS barang_id, s.sn,
           EXISTS(SELECT 1 FROM stok_opname_sn os WHERE os.session_id = ? AND os.sn = s.sn) AS counted
         FROM barang b
         JOIN barang_sn s ON s.kode_barang = b.kode_barang AND s.kode_gudang IS b.kode_gudang AND s.is_active = 1
         WHERE b.id IN (${_.map(()=>"?").join(", ")})
         ORDER BY counted ASC, s.sn`).all(a,..._);for(const r of d)n.set(r.barang_id,[...n.get(r.barang_id)??[],{sn:r.sn,counted:r.counted}])}return s.map(i=>({...i,sns:n.get(i.barang_id)??[]}))}function D(a){const s=M(a);return{total_item:s.length,cocok:s.filter(t=>t.status==="COCOK").length,lebih:s.filter(t=>t.status==="LEBIH").length,kurang:s.filter(t=>t.status==="KURANG").length,belum_dicek:s.filter(t=>t.status==="BELUM_DICEK").length,review:s.filter(t=>t.status==="REVIEW").length,total_selisih_plus:s.filter(t=>t.selisih>0).reduce((t,e)=>t+e.selisih,0),total_selisih_minus:s.filter(t=>t.selisih<0).reduce((t,e)=>t+e.selisih,0)}}function P(a){const s=p(a);if(!s)return{error:"Sesi tidak ditemukan"};if(s.status!=="BERJALAN")return{error:"Hanya sesi BERJALAN yang bisa dicek snapshot"};const t=E().prepare(`SELECT
        i.id AS item_id,
        i.barang_id,
        b.kode_barang,
        b.nama_barang,
        b.kode_departemen,
        b.nama_departemen,
        b.kode_gudang,
        b.nama_gudang,
        i.saldo_snapshot,
        i.stok_masuk_snapshot,
        i.stok_keluar_snapshot,
        b.saldo AS saldo_master,
        b.stok_masuk AS stok_masuk_master,
        b.stok_keluar AS stok_keluar_master,
        ${l} AS saldo_relevan,
        ${l} - i.saldo_snapshot AS perubahan_saldo,
        i.stok_fisik,
        i.selisih AS selisih_lama,
        i.stok_fisik - ${l} AS selisih_baru,
        i.status AS status_lama,
        i.catatan,
        i.checked_at,
        i.updated_at
       FROM stok_opname_item i
       JOIN barang b ON b.id = i.barang_id
       WHERE i.session_id = ?
         AND (
          i.saldo_snapshot != ${l}
          OR COALESCE(i.stok_masuk_snapshot, 0) != COALESCE(b.stok_masuk, 0)
          OR COALESCE(i.stok_keluar_snapshot, 0) != COALESCE(b.stok_keluar, 0)
         )
       ORDER BY b.kode_gudang, b.kode_barang`).all(a);return{session:s,total_changed:t.length,rows:t.map(e=>({...e,status_baru:R(e.selisih_baru,e.status_lama==="REVIEW"?"REVIEW":void 0)}))}}function $(a,s={}){const t=p(a);if(!t)return{error:"Sesi tidak ditemukan"};if(t.status!=="BERJALAN")return{error:"Hanya sesi BERJALAN yang bisa difinalisasi"};const e=E();s.updateSnapshot&&e.prepare(`UPDATE stok_opname_item
       SET
        saldo_snapshot = (
          SELECT ${m}
          FROM barang b
          WHERE b.id = stok_opname_item.barang_id
        ),
        stok_masuk_snapshot = (
          SELECT COALESCE(b.stok_masuk, 0)
          FROM barang b
          WHERE b.id = stok_opname_item.barang_id
        ),
        stok_keluar_snapshot = (
          SELECT COALESCE(b.stok_keluar, 0)
          FROM barang b
          WHERE b.id = stok_opname_item.barang_id
        ),
        selisih = stok_fisik - (
          SELECT ${m}
          FROM barang b
          WHERE b.id = stok_opname_item.barang_id
        ),
        status = CASE
          WHEN status = 'REVIEW' THEN 'REVIEW'
          WHEN stok_fisik - (
            SELECT ${m}
            FROM barang b
            WHERE b.id = stok_opname_item.barang_id
          ) = 0 THEN 'COCOK'
          WHEN stok_fisik - (
            SELECT ${m}
            FROM barang b
            WHERE b.id = stok_opname_item.barang_id
          ) > 0 THEN 'LEBIH'
          ELSE 'KURANG'
        END,
        updated_at = CURRENT_TIMESTAMP
       WHERE session_id = ?
         AND (
          saldo_snapshot != (
            SELECT ${m}
            FROM barang b
            WHERE b.id = stok_opname_item.barang_id
          )
          OR COALESCE(stok_masuk_snapshot, 0) != (
            SELECT COALESCE(b.stok_masuk, 0)
            FROM barang b
            WHERE b.id = stok_opname_item.barang_id
          )
          OR COALESCE(stok_keluar_snapshot, 0) != (
            SELECT COALESCE(b.stok_keluar, 0)
            FROM barang b
            WHERE b.id = stok_opname_item.barang_id
          )
         )`).run(a);const n=k(t.kode_gudang),o=k(t.kode_departemen),i=e.prepare(`INSERT OR IGNORE INTO stok_opname_item (
        session_id, barang_id, saldo_snapshot, stok_masuk_snapshot, stok_keluar_snapshot, stok_fisik, selisih, status, catatan, checked_at, updated_at
      )
       SELECT
        ?,
        b.id,
        b.saldo,
        b.stok_masuk,
        b.stok_keluar,
        0,
        0 - b.saldo,
        'BELUM_DICEK',
        'Auto finalisasi: barang saldo > 0 belum diinput.',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
       FROM barang b
       WHERE b.is_active = 1
        AND b.saldo > 0
        AND (? IS NULL OR b.kode_gudang = ?)
        AND (? IS NULL OR b.kode_departemen = ?)
        AND NOT EXISTS (
          SELECT 1
          FROM stok_opname_item i
          WHERE i.session_id = ? AND i.barang_id = b.id
        )`).run(a,n,n,o,o,a).changes,_=D(a);return _.total_item===0?{error:"Sesi belum punya item SO"}:(e.prepare("UPDATE stok_opname_session SET status = 'FINAL', finalized_at = CURRENT_TIMESTAMP WHERE id = ?").run(a),g(a),{session:p(a),generated_missing_items:i,summary:_})}function w(a){const s=p(a);if(!s)return{error:"Sesi tidak ditemukan"};if(!["FINAL","APPLIED"].includes(s.status))return{error:"Sesi SO hanya bisa dihapus setelah difinalisasi"};const t=E();return t.transaction(()=>{t.prepare("DELETE FROM stok_opname_item WHERE session_id = ?").run(a),t.prepare("DELETE FROM stok_opname_sn WHERE session_id = ?").run(a),t.prepare("DELETE FROM stok_opname_session WHERE id = ?").run(a)})(),{deleted:!0}}function v(a){const s=p(a);return s?s.status!=="FINAL"?{error:"Hanya sesi FINAL yang bisa direvisi"}:(E().prepare("UPDATE stok_opname_session SET status = 'BERJALAN', finalized_at = NULL WHERE id = ?").run(a),p(a)):{error:"Sesi tidak ditemukan"}}function I(a){const s=p(a);if(!s)return{error:"Sesi tidak ditemukan"};if(s.status!=="FINAL")return{error:"Hanya sesi FINAL yang bisa dipakai untuk update stok global"};const t=E().prepare(`SELECT
        i.id AS item_id,
        i.barang_id,
        i.stok_fisik,
        i.saldo_snapshot,
        i.stok_masuk_snapshot,
        i.stok_keluar_snapshot,
        i.selisih,
        i.status,
        i.catatan,
        i.checked_at,
        b.kode_barang,
        b.nama_barang,
        b.kode_gudang,
        b.nama_gudang,
        b.saldo AS saldo_sekarang,
        ${O} AS saldo_target,
        (${O} - b.saldo) AS perubahan
       FROM stok_opname_item i
       JOIN barang b ON b.id = i.barang_id
       WHERE i.session_id = ?
       ORDER BY b.kode_gudang, b.kode_barang`).all(a);return{session:s,total_item:t.length,review_count:t.filter(e=>e.status==="REVIEW").length,unchecked_count:t.filter(e=>e.status==="BELUM_DICEK").length,changed_count:t.filter(e=>e.perubahan!==0).length,rows:t}}async function K(a){const s=I(a);if("error"in s)return s;if(s.session.status!=="FINAL")return{error:"Hanya sesi FINAL yang bisa apply stok global"};if(s.total_item===0)return{error:"Sesi belum punya item SO"};if(s.unchecked_count>0)return{error:`Masih ada ${s.unchecked_count} item BELUM_DICEK. Isi atau koreksi dulu sebelum update stok global.`};const t=await W(a),e=E();let n=0;const o=e.prepare("UPDATE barang SET saldo = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"),i=e.prepare(`INSERT INTO stok_update_log (barang_id, saldo_sebelum, saldo_sesudah, selisih, sumber, session_id)
     VALUES (?, ?, ?, ?, 'SO_APPLY', ?)`),_=e.prepare("UPDATE stok_opname_session SET status = 'APPLIED', applied_at = CURRENT_TIMESTAMP WHERE id = ?");return e.transaction(()=>{for(const r of s.rows)r.saldo_sekarang!==r.saldo_target&&(o.run(r.saldo_target,r.barang_id),i.run(r.barang_id,r.saldo_sekarang,r.saldo_target,r.saldo_target-r.saldo_sekarang,a),n+=1);_.run(a)})(),{applied:!0,updated_count:n,backup_file:t.filename,backup_path:t.path,session:p(a)}}async function W(a){const s=E(),t=f.resolve(process.cwd(),"backups");L.mkdirSync(t,{recursive:!0});const e=new Date().toISOString().replace(/[:.]/g,"-"),n=`stok-opname-before-apply-session-${a}-${e}.db`,o=f.join(t,n);if(await s.backup(o),s.prepare("INSERT INTO backup_log (filename, tipe_backup) VALUES (?, 'BEFORE_SO_APPLY')").run(n),!L.existsSync(o))throw new Error("Backup database gagal dibuat");return{filename:n,path:o,source:T()}}function U(a,s){const t=A(a);if(!t.ok)return{error:t.reason};const e=E(),n=e.prepare("SELECT id, saldo, stok_masuk, stok_keluar, kode_gudang FROM barang WHERE id = ? AND is_active = 1").get(s.barang_id);if(!n)return{error:"Barang tidak ditemukan"};const o=C(a,n);if(!o.ok)return{error:o.reason};const i=e.prepare("SELECT id, saldo_snapshot FROM stok_opname_item WHERE session_id = ? AND barang_id = ?").get(a,s.barang_id),_=i?i.saldo_snapshot:n.saldo,d=s.stok_fisik-_,r=R(d,s.status);if(i)return e.prepare(`UPDATE stok_opname_item SET
        stok_fisik = ?,
        selisih = ?,
        status = ?,
        catatan = ?,
        checked_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`).run(s.stok_fisik,d,r,k(s.catatan),i.id),g(a),c(i.id);const u=e.prepare(`INSERT INTO stok_opname_item (
        session_id, barang_id, saldo_snapshot, stok_masuk_snapshot, stok_keluar_snapshot, stok_fisik, selisih, status, catatan, checked_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`).run(a,s.barang_id,_,n.stok_masuk,n.stok_keluar,s.stok_fisik,d,r,k(s.catatan));return g(a),c(Number(u.lastInsertRowid))}function J(a,s,t){const e=A(a);if(!e.ok)return{error:e.reason};const n=E().prepare(`SELECT i.*, b.kode_gudang
       FROM stok_opname_item i
       JOIN barang b ON b.id = i.barang_id
       WHERE i.id = ? AND i.session_id = ?`).get(s,a);if(!n)return{error:"Item SO tidak ditemukan"};const o=C(a,n);if(!o.ok)return{error:o.reason};const i=t.stok_fisik??n.stok_fisik,_=i-n.saldo_snapshot,d=R(_,t.status);return E().prepare(`UPDATE stok_opname_item SET
        stok_fisik = ?,
        selisih = ?,
        status = ?,
        catatan = ?,
        checked_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`).run(i,_,d,t.catatan===void 0?n.catatan:k(t.catatan),s),g(a),c(s)}function V(a,s){const t=A(a);if(!t.ok)return{error:t.reason};const e=s.trim();if(!e)return{error:"SN wajib diisi"};const n=E(),o=n.prepare(`SELECT b.id, b.kode_barang, b.kode_gudang, s.sn
       FROM barang_sn s
       JOIN barang b ON b.kode_barang = s.kode_barang AND b.kode_gudang IS s.kode_gudang
       WHERE s.sn = ? COLLATE NOCASE AND s.is_active = 1 AND b.is_active = 1`).get(e);if(!o)return{error:`SN ${e} tidak terdaftar di master`};const i=C(a,o);if(!i.ok)return{error:`SN ${o.sn} milik gudang ${o.kode_gudang??"-"}. ${i.reason}`};const _=n.prepare("SELECT id FROM stok_opname_sn WHERE session_id = ? AND sn = ?").get(a,o.sn),d=()=>n.prepare("SELECT COUNT(*) AS total FROM stok_opname_sn WHERE session_id = ? AND barang_id = ?").get(a,o.id).total;if(_){const u=n.prepare("SELECT id FROM stok_opname_item WHERE session_id = ? AND barang_id = ?").get(a,o.id);return{status:"already",sn:o.sn,sn_count:d(),item:u?c(u.id):null}}let r;return n.transaction(()=>{const u=n.prepare("SELECT stok_fisik, status, catatan FROM stok_opname_item WHERE session_id = ? AND barang_id = ?").get(a,o.id),S=u&&u.status!=="BELUM_DICEK"&&Number(u.stok_fisik)||0;if(n.prepare("INSERT INTO stok_opname_sn (session_id, barang_id, sn) VALUES (?, ?, ?)").run(a,o.id,o.sn),r=U(a,{barang_id:o.id,stok_fisik:S+1,catatan:u?.catatan??null}),r&&typeof r=="object"&&"error"in r)throw new Error(String(r.error))})(),{status:"counted",sn:o.sn,sn_count:d(),item:r}}function c(a){return E().prepare(`SELECT
        i.*,
        b.kode_barang,
        b.nama_barang,
        b.kode_departemen,
        b.nama_departemen,
        b.kode_gudang,
        b.nama_gudang
       FROM stok_opname_item i
       JOIN barang b ON b.id = i.barang_id
       WHERE i.id = ?`).get(a)}export{K as a,B as b,V as c,w as d,p as e,$ as f,I as g,P as h,y as i,U as j,M as l,v as r,J as u};
