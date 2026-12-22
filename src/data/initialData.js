export const initialProducts = [
  { id: 'PRD-1024', name: 'Studio Headphones', category: 'Electronics', description: 'Wireless over-ear headphones with active noise cancellation.', purchase: 82, price: 149, quantity: 48, sold: 31, supplier: 'Soundhouse Co.', min: 10, status: 'Active', color: 'lavender', icon: '🎧' },
  { id: 'PRD-1023', name: 'Everyday Backpack', category: 'Accessories', description: 'Lightweight recycled canvas backpack for daily use.', purchase: 38, price: 89, quantity: 36, sold: 18, supplier: 'Field & Form', min: 8, status: 'Active', color: 'sand', icon: '🎒' },
  { id: 'PRD-1022', name: 'Ceramic Pour-over', category: 'Home & Living', description: 'Hand-finished ceramic coffee dripper.', purchase: 14, price: 38, quantity: 24, sold: 21, supplier: 'Clay Studio', min: 6, status: 'Active', color: 'mint', icon: '☕' },
  { id: 'PRD-1021', name: 'Linen Table Set', category: 'Home & Living', description: 'A naturally textured linen tablecloth and napkin set.', purchase: 32, price: 74, quantity: 30, sold: 12, supplier: 'Loom & Line', min: 8, status: 'Active', color: 'peach', icon: '🧺' },
  { id: 'PRD-1020', name: 'Leather Card Holder', category: 'Accessories', description: 'Slim full-grain leather card wallet.', purchase: 18, price: 46, quantity: 42, sold: 38, supplier: 'Field & Form', min: 10, status: 'Active', color: 'rose', icon: '👛' },
  { id: 'PRD-1019', name: 'Travel Tumbler', category: 'Home & Living', description: 'Double-wall insulated stainless steel tumbler.', purchase: 12, price: 32, quantity: 60, sold: 25, supplier: 'Good Goods', min: 12, status: 'Active', color: 'blue', icon: '🥤' },
  { id: 'PRD-1018', name: 'Desk Lamp Mini', category: 'Electronics', description: 'Compact dimmable lamp with a warm LED bulb.', purchase: 27, price: 68, quantity: 18, sold: 17, supplier: 'Bright Works', min: 5, status: 'Active', color: 'yellow', icon: '💡' },
  { id: 'PRD-1017', name: 'Botanical Candle', category: 'Home & Living', description: 'Hand-poured soy wax candle, cedar and fig.', purchase: 9, price: 26, quantity: 50, sold: 16, supplier: 'Slow Sunday', min: 10, status: 'Active', color: 'lavender', icon: '🕯️' },
]

export const initialCustomers = [
  { id: 'CUS-2048', name: 'Sophie Chen', email: 'sophie.chen@email.com', mobile: '+1 (415) 555-0182', city: 'San Francisco', address: '184 Hayes Street', registered: '2025-03-12' },
  { id: 'CUS-2047', name: 'Oliver James', email: 'oliver.j@email.com', mobile: '+1 (212) 555-0144', city: 'New York', address: '72 Spring Street', registered: '2025-04-04' },
  { id: 'CUS-2046', name: 'Amara Okafor', email: 'amara.okafor@email.com', mobile: '+1 (312) 555-0191', city: 'Chicago', address: '21 North State', registered: '2025-04-11' },
  { id: 'CUS-2045', name: 'Noah Williams', email: 'noah.w@email.com', mobile: '+1 (206) 555-0127', city: 'Seattle', address: '540 Pine Street', registered: '2025-05-01' },
  { id: 'CUS-2044', name: 'Mia Patel', email: 'mia.patel@email.com', mobile: '+1 (512) 555-0165', city: 'Austin', address: '803 East 6th', registered: '2025-05-09' },
]

const today = new Date().toISOString().slice(0, 10)

export const initialSales = [
  { id: 'INV-2084', customerId: 'CUS-2048', customer: 'Sophie Chen', date: today, total: 238, payment: 'Card', items: [{ productId: 'PRD-1024', name: 'Studio Headphones', quantity: 1, price: 149 }, { productId: 'PRD-1020', name: 'Leather Card Holder', quantity: 2, price: 46 }] },
  { id: 'INV-2083', customerId: 'CUS-2047', customer: 'Oliver James', date: today, total: 178, payment: 'Cash', items: [{ productId: 'PRD-1023', name: 'Everyday Backpack', quantity: 2, price: 89 }] },
  { id: 'INV-2082', customerId: 'CUS-2046', customer: 'Amara Okafor', date: today, total: 112, payment: 'Card', items: [{ productId: 'PRD-1021', name: 'Linen Table Set', quantity: 1, price: 74 }, { productId: 'PRD-1019', name: 'Travel Tumbler', quantity: 1, price: 32 }] },
  { id: 'INV-2081', customerId: 'CUS-2045', customer: 'Noah Williams', date: today, total: 149, payment: 'Transfer', items: [{ productId: 'PRD-1024', name: 'Studio Headphones', quantity: 1, price: 149 }] },
]

export const navigation = [
  { label: 'Overview', icon: 'grid', group: 'Workspace' },
  { label: 'Products', icon: 'box', group: 'Workspace' },
  { label: 'Customers', icon: 'users', group: 'Workspace' },
  { label: 'Inventory', icon: 'layers', group: 'Workspace' },
  { label: 'Sales', icon: 'receipt', group: 'Workspace' },
  { label: 'Invoices', icon: 'receipt', group: 'Workspace' },
  { label: 'Reports', icon: 'chart', group: 'Insights' },
  { label: 'Settings', icon: 'settings', group: 'Insights' },
]
