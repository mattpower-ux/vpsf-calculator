const categoryName = product => typeof product.category === 'string' && product.category.trim() ? product.category.trim() : 'Other Products';
const categoryId = product => categoryName(product).toLowerCase();

export function catalogCategories(products) {
  const groups = new Map();
  for (const product of products) {
    const id = categoryId(product);
    if (!groups.has(id)) groups.set(id, { id, label: categoryName(product), count: 0 });
    groups.get(id).count++;
  }
  return [...groups.values()].sort((a,b) => a.label.localeCompare(b.label));
}

export function productsInCategory(products, category) {
  return category ? products.filter(product => categoryId(product) === category) : products;
}

export function recommendationCategory(rec) {
  return {'resilience-siding':'siding','heating-boiler':'condensing boiler','energy-water-heating':'water heating','water-fixtures':'fixtures','roof-risk':'roofing','health-ventilation':'ventilation','water-irrigation':'irrigation'}[rec.id] || null;
}
export function searchProducts(products, query) {
  const words = String(query || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
  return products.filter(p => words.every(word => [p.name,p.brand,p.product,p.category,p.description,p.summary].filter(Boolean).join(' ').toLowerCase().includes(word)));
}

// Editorial first placement applies only while the catalog marks this item Priority.
export function compareProductPlacement(a, b) {
  const featured = p => p.id === 'trane-15-single-stage-heat-pump-with-weatherguard' && p.weight === 'Priority';
  const rank = p => ({Priority:0,Standard:1,Downgrade:2}[p.weight] ?? 1);
  return Number(featured(b))-Number(featured(a)) || Number(!!b.isSponsored)-Number(!!a.isSponsored) || rank(a)-rank(b) || Number(b.id==='james-hardie-plank' && !!b.isSponsored)-Number(a.id==='james-hardie-plank' && !!a.isSponsored);
}

export function focusedProducts(products, category, {all = false} = {}) {
  const selected = productsInCategory(products, category);
  if (!category && !all) return selected;
  const sorted = [...selected].sort(compareProductPlacement);
  return all ? sorted : sorted.slice(0,10);
}
