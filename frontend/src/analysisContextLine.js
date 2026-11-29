export function analysisContextText(home={}){
  const address=[home.address,home.city,home.state,home.zip].filter(value=>String(value||'').trim()).join(', ');
  return address;
}
