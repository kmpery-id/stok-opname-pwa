import{a as b}from"./db-DUNbsmuN.js";import{a as O,s as T}from"./sn.service-CtVMJ7Jq.js";import{o as h,c as l,s as m}from"./types-DICQF8JY.js";import"./better-sqlite3-C1kj80_D.js";import"./exceljs.min-DQ8T48yy.js";import"./excel-Dn2uaWg3.js";function _(a){const e=a?.trim();return e||null}function L(a){return a.trim().replace(/[^a-zA-Z0-9_\-]+/g," ").split(/\s+/).filter(Boolean).map(e=>`${e}*`).join(" ")}function A(a={}){const e=b(),t=a.q?.trim(),o=_(a.kode_gudang),n=a.kode_departemen?.map(c=>_(c)).filter(Boolean),s=Math.max(1,Number.isFinite(a.page)?Number(a.page):1),r=["is_active = 1"],d=[];if(t&&t.length>=3){const c=`%${t}%`;r.push(`(
      kode_barang LIKE ?
      OR nama_barang LIKE ?
      OR kode_departemen LIKE ?
      OR nama_departemen LIKE ?
      OR kode_gudang LIKE ?
      OR nama_gudang LIKE ?
      OR EXISTS (
        SELECT 1 FROM barang_sn s
        WHERE s.is_active = 1 AND s.kode_barang = barang.kode_barang AND s.kode_gudang IS barang.kode_gudang AND s.sn LIKE ?
      )
      OR EXISTS (
        SELECT 1 FROM barang_barcode bb
        WHERE bb.is_active = 1 AND bb.kode_barang = barang.kode_barang AND bb.barcode LIKE ?
      )
    )`),d.push(c,c,c,c,c,c,c,c)}o&&(r.push("kode_gudang = ?"),d.push(o)),n?.length&&(r.push(`kode_departemen IN (${n.map(()=>"?").join(", ")})`),d.push(...n));const g=r.join(" AND "),i=e.prepare(`SELECT COUNT(*) as total FROM barang WHERE ${g}`).get(...d).total,p=Number.isFinite(a.pageSize)?Number(a.pageSize):10,u=p===0?Math.max(1,i):Math.min(100,Math.max(10,p)),E=Math.max(1,Math.ceil(i/u)),R=Math.min(s,E),f=(R-1)*u,N=e.prepare(`SELECT * FROM barang
       WHERE ${g}
       ORDER BY updated_at DESC, id DESC
       LIMIT ? OFFSET ?`).all(...d,u,f);return{rows:D(N),pagination:{page:R,pageSize:u,total:i,totalPages:E}}}function D(a){if(a.length===0)return a.map(r=>({...r,barcodes:[]}));const e=[...new Set(a.map(r=>r.kode_barang))],t=e.map(()=>"?").join(", "),o=b().prepare(`SELECT kode_barang, barcode
       FROM barang_barcode
       WHERE is_active = 1
         AND kode_barang IN (${t})
       ORDER BY updated_at DESC, id DESC`).all(...e),n=new Map;for(const r of o)n.set(r.kode_barang,[...n.get(r.kode_barang)??[],r.barcode]);const s=O(a);return a.map(r=>({...r,barcodes:n.get(r.kode_barang)??[],sns:s.get(T(r))??[]}))}function C(a,e,t,o){const n=a.trim();if(n.length<3)return[];const s=b(),r=["b.is_active = 1"],d=[];t&&(r.push("b.kode_gudang = ?"),d.push(t));const g=r.join(" AND "),i=`${n.replace(/[%_]/g,"")}%`,p=s.prepare(`SELECT b.*, s.sn AS matched_sn, CASE WHEN s.sn = ? COLLATE NOCASE THEN 1 ELSE 0 END AS match_exact
       FROM barang_sn s
       JOIN barang b ON b.kode_barang = s.kode_barang AND b.kode_gudang IS s.kode_gudang
       WHERE s.is_active = 1 AND s.sn LIKE ? AND ${g}
       ORDER BY match_exact DESC, s.sn
       LIMIT ?`).all(n,i,...d,e),u=s.prepare(`SELECT b.*, bb.barcode AS matched_barcode, CASE WHEN bb.barcode = ? COLLATE NOCASE THEN 1 ELSE 0 END AS match_exact
       FROM barang_barcode bb
       JOIN barang b ON b.kode_barang = bb.kode_barang
       WHERE bb.is_active = 1 AND bb.barcode LIKE ? AND ${g}
       ORDER BY match_exact DESC, bb.barcode
       LIMIT ?`).all(n,i,...d,e);return[...p,...u].sort((E,R)=>Number(R.match_exact??0)-Number(E.match_exact??0))}function I(a,e=20,t,o){const n=b(),s=L(a),r=_(t),d=C(a,e,r);if(!s)return d.slice(0,e);const g=["barang_fts MATCH ?","b.is_active = 1"],i=[s];r&&(g.push("b.kode_gudang = ?"),i.push(r)),i.push(e);const p=n.prepare(`SELECT b.*
       FROM barang_fts f
       JOIN barang b ON b.id = f.rowid
       WHERE ${g.join(" AND ")}
       ORDER BY rank
       LIMIT ?`).all(...i),u=new Set(d.map(E=>E.id));return[...d,...p.filter(E=>!u.has(E.id))].slice(0,e)}function k(a){return b().prepare("SELECT * FROM barang WHERE id = ?").get(a)}function M(a){const t=b().prepare(`INSERT INTO barang (
        kode_barang, nama_barang, saldo_awal, saldo, stok_masuk, stok_keluar,
        kode_departemen, nama_departemen, kode_gudang, nama_gudang, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(a.kode_barang.trim(),a.nama_barang.trim(),a.saldo_awal,a.saldo,a.stok_masuk,a.stok_keluar,_(a.kode_departemen),_(a.nama_departemen),_(a.kode_gudang),_(a.nama_gudang),a.is_active);return k(Number(t.lastInsertRowid))}function H(a,e){if(!k(a))return null;const o=[],n=[];for(const[s,r]of Object.entries(e))r!==void 0&&(o.push(`${s} = ?`),n.push(typeof r=="string"?_(r)??"":r));return o.push("updated_at = CURRENT_TIMESTAMP"),n.push(a),b().prepare(`UPDATE barang SET ${o.join(", ")} WHERE id = ?`).run(...n),k(a)}function v(a){const e=b(),t=k(a);return t?(e.transaction(()=>{const n=e.prepare("SELECT DISTINCT session_id FROM stok_opname_item WHERE barang_id = ?").all(a);e.prepare("DELETE FROM stok_update_log WHERE barang_id = ?").run(a),e.prepare("DELETE FROM stok_opname_item WHERE barang_id = ?").run(a),e.prepare("DELETE FROM barang WHERE id = ?").run(a),e.prepare("DELETE FROM barang_sn WHERE kode_barang = ? AND kode_gudang IS ?").run(t.kode_barang,t.kode_gudang??null),e.prepare("SELECT COUNT(*) AS total FROM barang WHERE kode_barang = ?").get(t.kode_barang).total===0&&e.prepare("DELETE FROM barang_barcode WHERE kode_barang = ?").run(t.kode_barang);const r=e.prepare(`
      SELECT
        COUNT(*) AS total_barang,
        SUM(CASE WHEN status != 'BELUM_DICEK' THEN 1 ELSE 0 END) AS total_dicek
      FROM stok_opname_item
      WHERE session_id = ?
    `),d=e.prepare("UPDATE stok_opname_session SET total_barang = ?, total_dicek = ? WHERE id = ?");for(const g of n){const i=r.get(g.session_id);d.run(i.total_barang,i.total_dicek??0,g.session_id)}})(),!0):!1}function B(){return b().prepare(`SELECT kode_gudang, nama_gudang
       FROM barang
       WHERE is_active = 1
         AND kode_gudang IS NOT NULL
         AND TRIM(kode_gudang) != ''
       GROUP BY kode_gudang, nama_gudang
       ORDER BY nama_gudang COLLATE NOCASE, kode_gudang COLLATE NOCASE`).all()}function y(){return b().prepare(`SELECT kode_departemen, nama_departemen
       FROM barang
       WHERE is_active = 1
         AND kode_departemen IS NOT NULL
         AND TRIM(kode_departemen) != ''
       GROUP BY kode_departemen, nama_departemen
       ORDER BY nama_departemen COLLATE NOCASE, kode_departemen COLLATE NOCASE`).all()}const S=h({kode_barang:m().trim().min(1,"Kode barang wajib diisi"),nama_barang:m().trim().min(1,"Nama barang wajib diisi"),saldo_awal:l.number().default(0),saldo:l.number().default(0),stok_masuk:l.number().default(0),stok_keluar:l.number().default(0),kode_departemen:m().trim().optional().nullable(),nama_departemen:m().trim().optional().nullable(),kode_gudang:m().trim().optional().nullable(),nama_gudang:m().trim().optional().nullable(),is_active:l.number().int().min(0).max(1).default(1)}),F=S.partial().extend({kode_barang:m().trim().min(1).optional(),nama_barang:m().trim().min(1).optional()});async function j(a){a.get("/api/barang",async e=>{const{q:t,kode_gudang:o,kode_departemen:n,page:s,pageSize:r}=e.query;return{data:A({q:t,kode_gudang:o,kode_departemen:Array.isArray(n)?n:n?n.split(",").map(d=>d.trim()).filter(Boolean):void 0,page:s?Number(s):void 0,pageSize:r?Number(r):void 0})}}),a.get("/api/barang/search",async e=>{const{q:t,limit:o,kode_gudang:n}=e.query,s=t?.trim()??"";return s.length<3?{data:[]}:{data:I(s,o?Number(o):20,n)}}),a.get("/api/barang/options/gudang",async()=>({data:B()})),a.get("/api/barang/options/departemen",async()=>({data:y()})),a.get("/api/barang/:id",async(e,t)=>{const{id:o}=e.params,n=k(Number(o));return n?{data:n}:t.code(404).send({message:"Barang tidak ditemukan"})}),a.post("/api/barang",async(e,t)=>{const o=S.safeParse(e.body);if(!o.success)return t.code(400).send({message:"Data barang tidak valid",errors:o.error.flatten()});try{const n=M(o.data);return t.code(201).send({data:n})}catch(n){if(n instanceof Error&&n.message.includes("UNIQUE"))return t.code(409).send({message:"Kombinasi kode barang dan kode gudang sudah digunakan"});throw n}}),a.put("/api/barang/:id",async(e,t)=>{const{id:o}=e.params,n=F.safeParse(e.body);if(!n.success)return t.code(400).send({message:"Data barang tidak valid",errors:n.error.flatten()});try{const s=H(Number(o),n.data);return s?{data:s}:t.code(404).send({message:"Barang tidak ditemukan"})}catch(s){if(s instanceof Error&&s.message.includes("UNIQUE"))return t.code(409).send({message:"Kombinasi kode barang dan kode gudang sudah digunakan"});throw s}}),a.delete("/api/barang/:id",async(e,t)=>{const{id:o}=e.params;return v(Number(o))?{ok:!0}:t.code(404).send({message:"Barang tidak ditemukan"})})}export{j as barangRoutes};
