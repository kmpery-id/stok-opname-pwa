import{a as o}from"./db-DUNbsmuN.js";import{o as l,c as p,s as u,e as f}from"./types-DICQF8JY.js";import"./better-sqlite3-C1kj80_D.js";function b(r){const a=r?.trim();return a||null}function _(r){const a=o().prepare("SELECT id, kode_barang, nama_barang FROM barang WHERE id = ?").get(r);if(!a)throw new Error("BARANG_NOT_FOUND");return a}function R(r){const a=_(r);return o().prepare(`SELECT
        bb.*,
        EXISTS(
          SELECT 1
          FROM barang b
          WHERE b.kode_barang = bb.kode_barang
            AND b.is_active = 1
        ) AS has_active_barang
       FROM barang_barcode bb
       WHERE bb.kode_barang = ?
       ORDER BY bb.is_active DESC, bb.updated_at DESC, bb.id DESC`).all(a.kode_barang)}function h(r,a){const d=_(r),e=a.barcode.trim(),n=o().prepare(`INSERT INTO barang_barcode (barcode, kode_barang, tipe, label, is_active)
       VALUES (?, ?, ?, ?, ?)`).run(e,d.kode_barang,a.tipe,b(a.label),a.is_active??1);return s(Number(n.lastInsertRowid))}function k(r,a){const d=s(r);if(!d)return null;const e=[],n=[];return a.barcode!==void 0&&(e.push("barcode = ?"),n.push(a.barcode.trim())),a.tipe!==void 0&&(e.push("tipe = ?"),n.push(a.tipe)),a.label!==void 0&&(e.push("label = ?"),n.push(b(a.label))),a.is_active!==void 0&&(e.push("is_active = ?"),n.push(a.is_active)),e.length===0?d:(e.push("updated_at = CURRENT_TIMESTAMP"),n.push(r),o().prepare(`UPDATE barang_barcode SET ${e.join(", ")} WHERE id = ?`).run(...n),s(r))}function B(r){return o().prepare("DELETE FROM barang_barcode WHERE id = ?").run(r).changes>0}function N(r,a){const d=r.trim(),e=b(a),n=["bb.barcode = ?","bb.is_active = 1","b.is_active = 1"],t=[d];e&&(n.push("b.kode_gudang = ?"),t.push(e));const c=o().prepare(`SELECT b.*, bb.barcode AS matched_barcode, bb.tipe AS barcode_tipe
       FROM barang_barcode bb
       JOIN barang b ON b.kode_barang = bb.kode_barang
       WHERE ${n.join(" AND ")}
       ORDER BY b.kode_gudang COLLATE NOCASE, b.id
       LIMIT 20`).all(...t);if(c.length>0)return c;const i=["s.sn = ? COLLATE NOCASE","s.is_active = 1","b.is_active = 1"],g=[d];return e&&(i.push("b.kode_gudang = ?"),g.push(e)),o().prepare(`SELECT b.*, s.sn AS matched_sn, 'SN' AS barcode_tipe
       FROM barang_sn s
       JOIN barang b ON b.kode_barang = s.kode_barang AND b.kode_gudang IS s.kode_gudang
       WHERE ${i.join(" AND ")}
       LIMIT 20`).all(...g)}function E(r){return o().prepare(`SELECT bb.*, (
        SELECT b.nama_barang
        FROM barang b
        WHERE b.kode_barang = bb.kode_barang
        ORDER BY b.is_active DESC, b.id
        LIMIT 1
      ) AS nama_barang
      FROM barang_barcode bb
      WHERE bb.barcode = ?`).get(r.trim())}function s(r){return o().prepare("SELECT * FROM barang_barcode WHERE id = ?").get(r)}const m=l({barcode:u().trim().min(1,"Barcode wajib diisi"),tipe:f(["BARCODE","QR"]).default("BARCODE"),label:u().trim().optional().nullable(),is_active:p.number().int().min(0).max(1).default(1)}),O=m.partial();async function v(r){r.get("/api/barang/:barangId/barcodes",async(a,d)=>{try{return{data:R(Number(a.params.barangId))}}catch(e){if(e instanceof Error&&e.message==="BARANG_NOT_FOUND")return d.code(404).send({message:"Barang tidak ditemukan"});throw e}}),r.post("/api/barang/:barangId/barcodes",async(a,d)=>{const e=m.safeParse(a.body);if(!e.success)return d.code(400).send({message:"Data barcode tidak valid",errors:e.error.flatten()});try{return d.code(201).send({data:h(Number(a.params.barangId),e.data)})}catch(n){if(n instanceof Error&&n.message==="BARANG_NOT_FOUND")return d.code(404).send({message:"Barang tidak ditemukan"});if(n instanceof Error&&n.message.includes("UNIQUE"))return d.code(409).send({message:"Barcode sudah digunakan oleh barang lain",owner:E(e.data.barcode)});throw n}}),r.put("/api/barang/barcodes/:id",async(a,d)=>{const e=O.safeParse(a.body);if(!e.success)return d.code(400).send({message:"Data barcode tidak valid",errors:e.error.flatten()});try{const n=k(Number(a.params.id),e.data);return n?{data:n}:d.code(404).send({message:"Barcode tidak ditemukan"})}catch(n){if(n instanceof Error&&n.message.includes("UNIQUE")){const t=e.data.barcode??"";return d.code(409).send({message:"Barcode sudah digunakan oleh barang lain",owner:t?E(t):void 0})}throw n}}),r.delete("/api/barang/barcodes/:id",async(a,d)=>B(Number(a.params.id))?{ok:!0}:d.code(404).send({message:"Barcode tidak ditemukan"})),r.get("/api/barang/barcodes/lookup",async(a,d)=>{const e=a.query.barcode?.trim();return e?{data:N(e,a.query.kode_gudang)}:d.code(400).send({message:"Barcode wajib diisi"})})}export{v as barcodeRoutes};
