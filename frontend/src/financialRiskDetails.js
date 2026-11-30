export const WARRANTY_SYSTEMS = [
  'Structure','Roof','Windows and doors','HVAC','Water heater','Solar panels','Battery storage','Major appliances','Waterproofing / envelope','Other major equipment'
];

export function parseWarrantyRecords(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string' || value.length > 10000) return [];
  try {
    const records=JSON.parse(value);
    return Array.isArray(records) ? records.slice(0,20).filter(record=>record && typeof record === 'object' && !Array.isArray(record)) : [];
  } catch { return []; }
}

const SYSTEM_WEIGHT = {
  Structure:5, Roof:5, 'Windows and doors':3, HVAC:3, 'Water heater':2,
  'Solar panels':3, 'Battery storage':3, 'Major appliances':1,
  'Waterproofing / envelope':4, 'Other major equipment':1
};

export function insurancePoints(value='') {
  if (/verified insurer discount/i.test(value) || /verified insurance discount/i.test(value)) return 15;
  if (/inspection|qualifying documentation/i.test(value)) return 8;
  return 0;
}

export function warrantyPoints(records=[]) {
  const total=(Array.isArray(records) ? records : []).reduce((sum,record) => {
    if (record?.status !== 'active' || record?.transferability === 'no') return sum;
    const years=Math.max(0,Number(record.remainingYears)||0);
    if (!years) return sum;
    const remaining=years >= 10 ? 1 : years >= 5 ? .75 : .4;
    const coverage={'parts-labor':1,workmanship:.8,product:.65,parts:.6,performance:.35,unknown:.25}[record.coverage] ?? .25;
    const transferable={verified:1,unknown:.5}[record.transferability] ?? 0;
    const proration={nonprorated:1,prorated:.5,unknown:.7}[record.proration] ?? .7;
    const documentation=record.documented ? 1 : .25;
    return sum + (SYSTEM_WEIGHT[record.system] || 1) * remaining * coverage * transferable * proration * documentation;
  },0);
  return Math.min(15,Math.round(total));
}

export function warrantySummary(records=[]) {
  const active=(Array.isArray(records) ? records : []).filter(record=>record?.status === 'active' && Number(record.remainingYears)>0);
  if (!active.length) return 'No active warranties documented';
  const transferable=active.filter(record=>record.transferability === 'verified').length;
  const longest=Math.max(...active.map(record=>Number(record.remainingYears)||0));
  return `${active.length} active ${active.length === 1 ? 'warranty' : 'warranties'} · ${transferable} transferable · coverage up to ${longest} ${longest === 1 ? 'year' : 'years'}`;
}

export function windMitigationSignals(home={}) {
  const signals=[];
  if (/metal/i.test(home.roof||'')) signals.push('Metal roof covering — verify code rating and installation documentation');
  else if (/impact/i.test(home.roof||'')) signals.push('Impact-rated roof covering');
  if (/third nail/i.test(home.windProtection||'')) signals.push('Third nail roof-to-wall connection');
  else if (/load path|clip|strap|wrap|roof.to.wall/i.test(home.windProtection||'')) signals.push(home.windProtection);
  if (/FORTIFIED/i.test(home.fortified||'')) signals.push(`${home.fortified} designation`);
  if (/impact|storm shutter|opening protection/i.test(home.windows||'')) signals.push('Impact-rated openings or storm shutters');
  return signals;
}
