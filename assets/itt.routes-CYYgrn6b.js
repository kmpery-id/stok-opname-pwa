import{a as u}from"./db-DUNbsmuN.js";import{E as S}from"./exceljs.min-DQ8T48yy.js";import"./better-sqlite3-C1kj80_D.js";const g="PAREPARE",k="PARESHOWROOM";function i(e,t=1){return!e||Number.isNaN(e)?t:Math.max(1,Math.floor(e))}function O(e){const t=["1 = 1"],r=[];if(e.q?.trim()){const o=`%${e.q.trim()}%`;t.push("(kode_barang LIKE ? OR nama_barang LIKE ? OR kode_departemen LIKE ? OR nama_departemen LIKE ?)"),r.push(o,o,o,o)}return e.kode_departemen_from?.trim()&&(t.push("kode_departemen >= ?"),r.push(e.kode_departemen_from.trim())),e.kode_departemen_to?.trim()&&(t.push("kode_departemen <= ?"),r.push(e.kode_departemen_to.trim())),e.kode_departemen?.length&&(t.push(`kode_departemen IN (${e.kode_departemen.map(()=>"?").join(", ")})`),r.push(...e.kode_departemen)),e.kode_gudang_from?.trim()&&(t.push("kode_gudang_source >= ?"),r.push(e.kode_gudang_from.trim())),e.kode_gudang_to?.trim()&&(t.push("kode_gudang_source <= ?"),r.push(e.kode_gudang_to.trim())),e.status?.trim()&&e.status!=="SEMUA"&&(t.push("status_itt = ?"),r.push(e.status.trim())),{cte:`
    WITH itt AS (
      SELECT
        p.kode_barang,
        p.nama_barang,
        p.kode_departemen,
        p.nama_departemen,
        p.kode_gudang AS kode_gudang_source,
        s.kode_gudang AS kode_gudang_display,
        p.saldo AS saldo_parepare,
        s.saldo AS saldo_pareshowroom,
        CASE
          WHEN s.id IS NULL THEN 'TIDAK_ADA_DI_SHOWROOM'
          WHEN s.saldo = 0 THEN 'SALDO_SHOWROOM_KOSONG'
          WHEN s.saldo < 0 THEN 'SALDO_SHOWROOM_MINUS'
        END AS status_itt
      FROM barang p
      LEFT JOIN barang s
        ON s.kode_barang = p.kode_barang
       AND s.kode_gudang = ?
       AND s.is_active = 1
      WHERE p.kode_gudang = ?
        AND p.is_active = 1
        AND p.saldo > 0
        AND (s.id IS NULL OR s.saldo <= 0)
    )
  `,where:t.join(" AND "),values:[k,g,...r]}}function c(e={}){const t=u(),r=i(e.page),a=O(e),o=t.prepare(`${a.cte}
       SELECT *
       FROM itt
       WHERE ${a.where}
       ORDER BY kode_departemen COLLATE NOCASE, nama_barang COLLATE NOCASE, kode_barang COLLATE NOCASE`).all(...a.values),n=o.length,m=Number.isFinite(e.pageSize)?Number(e.pageSize):10,_=m===0?Math.max(1,n):Math.min(100,i(m,10)),p=Math.max(1,Math.ceil(n/_)),s=Math.min(r,p),h=o.slice((s-1)*_,s*_);return{source_gudang:g,display_gudang:k,page:s,pageSize:_,total:n,totalPages:p,summary:{total_itt:n,tidak_ada_di_showroom:o.filter(d=>d.status_itt==="TIDAK_ADA_DI_SHOWROOM").length,saldo_showroom_kosong:o.filter(d=>d.status_itt==="SALDO_SHOWROOM_KOSONG").length,saldo_showroom_minus:o.filter(d=>d.status_itt==="SALDO_SHOWROOM_MINUS").length},rows:h}}async function A(e={}){const t=O(e),r=u().prepare(`${t.cte}
       SELECT *
       FROM itt
       WHERE ${t.where}
       ORDER BY kode_departemen COLLATE NOCASE, nama_barang COLLATE NOCASE, kode_barang COLLATE NOCASE`).all(...t.values),a=new S.Workbook,o=a.addWorksheet("ITT");o.columns=[{header:"Kode Barang",key:"kode_barang",width:18},{header:"Nama Barang",key:"nama_barang",width:42},{header:"Kode Departemen",key:"kode_departemen",width:18},{header:"Nama Departemen",key:"nama_departemen",width:28},{header:"Saldo PAREPARE",key:"saldo_parepare",width:18},{header:"Saldo PARESHOWROOM",key:"saldo_pareshowroom",width:22},{header:"Status ITT",key:"status_itt",width:28}],o.getRow(1).font={bold:!0},o.views=[{state:"frozen",ySplit:1}];for(const n of r)o.addRow({kode_barang:n.kode_barang,nama_barang:n.nama_barang,kode_departemen:n.kode_departemen??"",nama_departemen:n.nama_departemen??"",saldo_parepare:n.saldo_parepare,saldo_pareshowroom:n.saldo_pareshowroom??"",status_itt:E(n.status_itt)});return Buffer.from(await a.xlsx.writeBuffer())}function E(e){return e==="TIDAK_ADA_DI_SHOWROOM"?"Tidak Ada di Showroom":e==="SALDO_SHOWROOM_KOSONG"?"Saldo Showroom Kosong":"Saldo Showroom Minus"}async function R(e){function t(r){const a=r;return{q:a.q,kode_departemen_from:a.kode_departemen_from,kode_departemen_to:a.kode_departemen_to,kode_departemen:Array.isArray(a.kode_departemen)?a.kode_departemen:a.kode_departemen?a.kode_departemen.split(",").map(o=>o.trim()).filter(Boolean):void 0,kode_gudang_from:a.kode_gudang_from,kode_gudang_to:a.kode_gudang_to,status:a.status,page:a.page?Number(a.page):void 0,pageSize:a.pageSize?Number(a.pageSize):void 0}}e.get("/api/itt",async r=>({data:c(t(r.query))})),e.get("/api/itt/export",async(r,a)=>{const o=await A(t(r.query));return a.header("Content-Type","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet").header("Content-Disposition",'attachment; filename="itt-filtered.xlsx"').send(o)})}export{R as ittRoutes};
