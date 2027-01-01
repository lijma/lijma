'use strict';
const rows=[['R-101','2026-12-03','Ready'],['R-102','2026-12-18','Ready'],['R-099','2026-11-25','Archived']];
const visibleRows=rows.filter(row=>row[1].startsWith('2026-12'));
document.getElementById('export').addEventListener('click',()=>{
  const exported=rows; // Deliberate fictional V1 defect: ignores the selected period.
  const text='id,date,status\n'+exported.map(row=>row.join(',')).join('\n')+'\n';
  const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='fictional-december-report.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  document.getElementById('status').textContent='CSV prepared ('+exported.length+' records).';
});
