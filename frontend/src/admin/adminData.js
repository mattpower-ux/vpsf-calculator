export function filterProducts(products, pillar, query) {
 const text=query.trim().toLowerCase();
 return products.filter(p => (pillar==='All'||p.pillar===pillar) && `${p.brand} ${p.product} ${p.category||''}`.toLowerCase().includes(text));
}
export function csvText(headers, rows) {
 const cell=value=>{let s=String(value??''); if (/^[\s]*[=+@-]/.test(s)) s="'"+s; return '"'+s.replaceAll('"','""')+'"';};
 return [headers,...rows].map(row=>row.map(cell).join(',')).join('\r\n');
}
export function downloadCsv(name, headers, rows) {
 const url=URL.createObjectURL(new Blob(['\uFEFF'+csvText(headers,rows)],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a'); a.href=url; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function screenLabel(screen, saved) {
 return ({29:'Superior analysis',30:'Analysis depth'})[screen] || saved || `Screen ${screen}`;
}
export async function settleAdminReads(reads) {
 const names=Object.keys(reads), results=await Promise.allSettled(names.map(name=>Promise.resolve().then(reads[name])));
 const data={},errors=[];let unauthorized=false;
 results.forEach((result,i)=>{if(result.status==='fulfilled') data[names[i]]=result.value;
 else {errors.push(`${names[i]}: ${result.reason.message}`); unauthorized ||= result.reason.status===401;}});
 return {data,errors,unauthorized};
}
