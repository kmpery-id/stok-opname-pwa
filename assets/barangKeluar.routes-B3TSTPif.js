import{E as l}from"./exceljs.min-DQ8T48yy.js";import{a as u}from"./db-DUNbsmuN.js";import"./better-sqlite3-C1kj80_D.js";const m="PAREPARE";function s(a,n=1){return!a||Number.isNaN(a)?n:Math.max(1,Math.floor(a))}function i(a){const n=["is_active = 1","kode_gudang = ?","stok_keluar > 0"],r=[m];if(a.q?.trim()){const e=`%${a.q.trim()}%`;n.push("(kode_barang LIKE ? OR nama_barang LIKE ? OR kode_departemen LIKE ? OR nama_departemen LIKE ? OR kode_gudang LIKE ? OR nama_gudang LIKE ?)"),r.push(e,e,e,e,e,e)}return a.departemen?.length&&(n.push(`kode_departemen IN (${a.departemen.map(()=>"?").join(", ")})`),r.push(...a.departemen)),{where:n.join(" AND "),values:r}}function c(a={}){const n=u(),r=s(a.page),e=i(a),t=n.prepare(`SELECT
        COUNT(*) AS total_items,
        COALESCE(SUM(stok_keluar), 0) AS total_qty_keluar,
        COUNT(DISTINCT kode_departemen) AS total_departemen
       FROM barang
       WHERE ${e.where}`).get(...e.values),o=Number.isFinite(a.pageSize)?Number(a.pageSize):10,d=o===0?Math.max(1,t.total_items):Math.min(100,s(o,10)),g=Math.max(1,Math.ceil(t.total_items/d)),p=Math.min(r,g),_=n.prepare(`SELECT
        id,
        kode_barang,
        nama_barang,
        kode_departemen,
        nama_departemen,
        kode_gudang,
        nama_gudang,
        stok_keluar,
        saldo
       FROM barang
       WHERE ${e.where}
       ORDER BY stok_keluar DESC, nama_barang COLLATE NOCASE ASC
       LIMIT ? OFFSET ?`).all(...e.values,d,(p-1)*d),k=n.prepare(`SELECT kode_departemen, nama_departemen
       FROM barang
       WHERE is_active = 1
         AND kode_gudang = ?
         AND kode_departemen IS NOT NULL
         AND TRIM(kode_departemen) != ''
       GROUP BY kode_departemen, nama_departemen
       ORDER BY nama_departemen COLLATE NOCASE, kode_departemen COLLATE NOCASE`).all(m);return{source_gudang:m,summary:t,pagination:{page:p,pageSize:d,totalRows:t.total_items,totalPages:g},departemen_options:k,rows:_}}async function E(a={}){const n=i(a),r=u().prepare(`SELECT
        id,
        kode_barang,
        nama_barang,
        kode_departemen,
        nama_departemen,
        kode_gudang,
        nama_gudang,
        stok_keluar,
        saldo
       FROM barang
       WHERE ${n.where}
       ORDER BY stok_keluar DESC, nama_barang COLLATE NOCASE ASC`).all(...n.values),e=new l.Workbook,t=e.addWorksheet("Barang Keluar");t.columns=[{header:"Kode Barang",key:"kode_barang",width:18},{header:"Nama Barang",key:"nama_barang",width:42},{header:"Kode Departemen",key:"kode_departemen",width:18},{header:"Nama Departemen",key:"nama_departemen",width:28},{header:"Kode Gudang",key:"kode_gudang",width:16},{header:"Nama Gudang",key:"nama_gudang",width:22},{header:"Stok Keluar",key:"stok_keluar",width:16},{header:"Saldo",key:"saldo",width:14}],t.getRow(1).font={bold:!0},t.views=[{state:"frozen",ySplit:1}];for(const o of r)t.addRow({kode_barang:o.kode_barang,nama_barang:o.nama_barang,kode_departemen:o.kode_departemen??"",nama_departemen:o.nama_departemen??"",kode_gudang:o.kode_gudang??"",nama_gudang:o.nama_gudang??"",stok_keluar:o.stok_keluar,saldo:o.saldo});return Buffer.from(await e.xlsx.writeBuffer())}function h(){return`rekap-barang-keluar-parepare-${new Date().toISOString().slice(0,10)}.xlsx`}async function O(a){function n(r){const e=r;return{q:e.q,departemen:Array.isArray(e.departemen)?e.departemen:e.departemen?e.departemen.split(",").map(t=>t.trim()).filter(Boolean):void 0,page:e.page?Number(e.page):void 0,pageSize:e.pageSize?Number(e.pageSize):void 0}}a.get("/api/barang-keluar",async r=>({data:c(n(r.query))})),a.get("/api/barang-keluar/export",async(r,e)=>{const t=await E(n(r.query));return e.header("Content-Type","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet").header("Content-Disposition",`attachment; filename="${h()}"`).send(t)})}export{O as barangKeluarRoutes};
