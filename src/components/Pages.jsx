import { useMemo, useState } from 'react'
import { Icon, Avatar, Modal, ProductThumb, PageHeading, EmptyState } from './Ui.jsx'

const today = new Date().toISOString().slice(0, 10)
const money = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value || 0)
const readStore = (key, fallback) => {
  try {
    const saved = localStorage.getItem(`stockroom-${key}`)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

export function Dashboard({ products, customers, sales, setPage }) {
  const [todayLabel] = useState(() => new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase())
  const available = products.reduce((sum, product) => sum + Math.max(0, product.quantity - product.sold), 0)
  const lowStock = products.filter((product) => product.quantity - product.sold <= product.min)
  const todaySales = sales.filter((sale) => sale.date === today).reduce((sum, sale) => sum + sale.total, 0)
  const totalSales = sales.reduce((sum, sale) => sum + sale.total, 0)
  const stats = [
    { label: 'Total products', value: products.length, change: '+4.8%', icon: 'box', color: 'purple', note: 'vs. last month' },
    { label: 'Total customers', value: customers.length.toLocaleString(), change: '+12.2%', icon: 'users', color: 'blue', note: 'vs. last month' },
    { label: 'Available stock', value: available.toLocaleString(), change: `${lowStock.length} low`, icon: 'layers', color: 'green', note: 'units across catalog' },
    { label: 'Revenue this month', value: money(totalSales || 12480), change: '+8.4%', icon: 'chart', color: 'orange', note: `${money(todaySales)} today` },
  ]
  const bars = [40, 62, 48, 73, 56, 83, 68, 51, 79, 58, 91, 72]
  return <div className="page-content dashboard-page">
    <div className="page-heading"><div><span className="eyebrow">{todayLabel}</span><h1>Good morning, Alex <span className="wave">✦</span></h1><p>Here’s what’s happening with your store today.</p></div><button className="button button-primary" onClick={() => setPage('Invoices')}><Icon name="plus" /> Create invoice</button></div>
    <div className="stats-grid">{stats.map((stat) => <article className="stat-card" key={stat.label}><div className="stat-top"><span className={`stat-icon ${stat.color}`}><Icon name={stat.icon} /></span><span className="stat-change">{stat.change.startsWith('+') ? <><Icon name="arrow" size={13} /> {stat.change}</> : stat.change}</span></div><p>{stat.label}</p><div className="stat-bottom"><strong>{stat.value}</strong><span>{stat.note}</span></div></article>)}</div>
    <div className="dashboard-grid">
      <section className="panel sales-panel"><div className="panel-heading"><div><h2>Sales overview</h2><p>A look at your store’s performance</p></div><select className="select-small"><option>Last 12 months</option><option>Last 30 days</option></select></div>
        <div className="chart-summary"><strong>{money(totalSales || 48250)}</strong><span className="trend-up">↑ 8.4%</span><small>vs. previous period</small></div>
        <div className="bar-chart" aria-label="Sales chart showing monthly revenue"><div className="chart-y-labels"><span>₹8k</span><span>₹6k</span><span>₹4k</span><span>₹2k</span><span>₹0</span></div><div className="chart-plot"><div className="chart-grid-lines"><i /><i /><i /><i /><i /></div><div className="bars">{bars.map((bar, index) => <div className="bar-column" key={index}><span className={`bar ${index === 10 ? 'bar-highlight' : ''}`} style={{ height: `${bar}%` }} /><small>{['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'][index]}</small></div>)}</div></div></div>
      </section>
      <section className="panel inventory-panel"><div className="panel-heading"><div><h2>Inventory health</h2><p>Current stock status</p></div><button className="text-button" onClick={() => setPage('Inventory')}>View all <span>→</span></button></div><div className="donut-wrap"><div className="donut-chart"><div><strong>{available}</strong><span>units in stock</span></div></div><div className="donut-legend"><div><i className="legend-dot green-dot" /><span>In stock</span><b>{products.filter((p) => p.quantity - p.sold > p.min).length}</b></div><div><i className="legend-dot yellow-dot" /><span>Low stock</span><b>{lowStock.length}</b></div><div><i className="legend-dot red-dot" /><span>Out of stock</span><b>{products.filter((p) => p.quantity - p.sold <= 0).length}</b></div></div></div><div className="inventory-tip"><span>✦</span> Keep an eye on products running low.</div></section>
      <section className="panel products-panel"><div className="panel-heading"><div><h2>Recently added</h2><p>Your latest products</p></div><button className="text-button" onClick={() => setPage('Products')}>See all <span>→</span></button></div><div className="recent-products">{products.slice(0, 4).map((product) => <div className="recent-product" key={product.id}><ProductThumb product={product} /><div className="recent-product-name"><strong>{product.name}</strong><span>{product.category}</span></div><b>{money(product.price)}</b></div>)}</div></section>
      <section className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Your latest transactions</p></div><button className="text-button" onClick={() => setPage('Invoices')}>View all <span>→</span></button></div><div className="activity-list">{sales.slice(0, 4).map((sale) => <div className="activity-item" key={sale.id}><Avatar name={sale.customer} /><div className="activity-customer"><strong>{sale.customer}</strong><span>{sale.id} · {sale.payment}</span></div><div className="activity-amount"><strong>{money(sale.total)}</strong><span>{sale.date === today ? 'Today' : sale.date}</span></div></div>)}</div></section>
      {lowStock.length > 0 && <section className="panel low-stock-panel"><div className="panel-heading"><div><h2>Needs attention</h2><p>Products below their minimum stock</p></div><button className="text-button" onClick={() => setPage('Inventory')}>Manage stock <span>→</span></button></div><div className="low-stock-list">{lowStock.slice(0, 3).map((product) => <div className="low-stock-row" key={product.id}><ProductThumb product={product} /><span>{product.name}</span><b>{product.quantity - product.sold} left</b><span className="badge badge-warning">Low stock</span></div>)}</div></section>}
    </div>
  </div>
}

export function ProductsPage({ products, customers, onEdit, onDelete, onAdd, onSale }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [sort, setSort] = useState('Newest')
  const [page, setCurrentPage] = useState(1)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [saleProduct, setSaleProduct] = useState(null)
  const pageSize = 6
  const filtered = useMemo(() => {
    const matches = products.filter((product) => `${product.name} ${product.id}`.toLowerCase().includes(query.toLowerCase()) && (category === 'All categories' || product.category === category))
    return matches.sort((a, b) => sort === 'Price: low to high' ? a.price - b.price : sort === 'Price: high to low' ? b.price - a.price : b.id.localeCompare(a.id))
  }, [products, query, category, sort])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize)
  return <div className="page-content"><PageHeading eyebrow="CATALOG" title="Products" description="Manage your products, pricing, and availability." action={<button className="button button-primary" onClick={onAdd}><Icon name="plus" /> Add product</button>} />
    <section className="panel table-panel"><div className="table-toolbar"><div className="search-field"><Icon name="search" /><input value={query} onChange={(e) => { setQuery(e.target.value); setCurrentPage(1) }} placeholder="Search products..." /></div><div className="toolbar-filters"><select value={category} onChange={(e) => { setCategory(e.target.value); setCurrentPage(1) }}><option>All categories</option>{[...new Set(products.map((p) => p.category))].map((item) => <option key={item}>{item}</option>)}</select><select value={sort} onChange={(e) => { setSort(e.target.value); setCurrentPage(1) }}><option>Newest</option><option>Price: low to high</option><option>Price: high to low</option></select></div></div>
      <div className="table-scroll"><table><thead><tr><th>Product</th><th>Product ID</th><th>Category</th><th>Price</th><th>Available</th><th>Status</th><th /></tr></thead><tbody>{visible.map((product) => { const stock = product.quantity - product.sold; return <tr key={product.id}><td><div className="table-product"><ProductThumb product={product} /><span><strong>{product.name}</strong><small>{product.supplier || 'No supplier'}</small></span></div></td><td className="muted-cell">{product.id}</td><td>{product.category}</td><td className="strong-cell">{money(product.price)}</td><td><span className={stock <= product.min ? 'stock-low' : ''}>{stock} units</span></td><td><span className={`badge ${product.status === 'Active' ? 'badge-success' : 'badge-neutral'}`}><i />{product.status}</span></td><td><div className="row-actions"><button className="button button-primary button-sm" disabled={stock <= 0 || product.status !== 'Active'} onClick={() => setSaleProduct(product)}>Sell</button><button aria-label={`View ${product.name}`} onClick={() => setSelectedProduct(product)}><Icon name="eye" size={16} /></button><button aria-label={`Edit ${product.name}`} onClick={() => onEdit(product)}><Icon name="edit" size={16} /></button><button aria-label={`Delete ${product.name}`} onClick={() => onDelete(product)}><Icon name="trash" size={16} /></button></div></td></tr> })}</tbody></table>
      {visible.length === 0 && <EmptyState title="No products found" message="Try a different search or add your first product." />}
      </div><div className="table-footer"><span>Showing <b>{filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> products</span><div className="pagination"><button disabled={page <= 1} onClick={() => setCurrentPage(page - 1)}>←</button><span>Page {page} of {pages}</span><button disabled={page >= pages} onClick={() => setCurrentPage(page + 1)}>→</button></div></div>
    </section>
    {selectedProduct && <Modal title={selectedProduct.name} subtitle={`Product details · ${selectedProduct.id}`} onClose={() => setSelectedProduct(null)}><div className="product-details"><ProductThumb product={selectedProduct} large /><div><span className={`badge ${selectedProduct.status === 'Active' ? 'badge-success' : 'badge-neutral'}`}>{selectedProduct.status}</span><p>{selectedProduct.description || 'No description provided.'}</p><dl><div><dt>Category</dt><dd>{selectedProduct.category}</dd></div><div><dt>Selling price</dt><dd>{money(selectedProduct.price)}</dd></div><div><dt>Available stock</dt><dd>{selectedProduct.quantity - selectedProduct.sold} units</dd></div><div><dt>Supplier</dt><dd>{selectedProduct.supplier || '—'}</dd></div></dl></div></div></Modal>}
    {saleProduct && <ProductSaleModal product={saleProduct} products={products} customers={customers} onSale={onSale} onClose={() => setSaleProduct(null)} />}
  </div>
}

function ProductSaleModal({ product, products, customers, onSale, onClose }) {
  const [barcode, setBarcode] = useState(product.barcode || product.id)
  const [productId, setProductId] = useState(product.id)
  const [quantity, setQuantity] = useState(1)
  const [customerId, setCustomerId] = useState('')
  const [payment, setPayment] = useState('Cash')
  const [paymentStatus, setPaymentStatus] = useState('Paid')
  const [error, setError] = useState('')
  const selectedProduct = products.find((item) => item.id === productId)
  const available = selectedProduct ? selectedProduct.quantity - selectedProduct.sold : 0
  const total = (selectedProduct?.price || 0) * Number(quantity || 0)
  const updateBarcode = (value) => {
    setBarcode(value)
    const match = products.find((item) => item.barcode === value.trim() || item.id === value.trim())
    setProductId(match?.id || '')
  }
  const submit = (event) => {
    event.preventDefault()
    if (!selectedProduct) return setError('Scan a valid barcode or choose a product.')
    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) return setError('Enter a quantity greater than zero.')
    if (Number(quantity) > available) return setError(`Only ${available} units are currently available.`)
    const customer = customers.find((item) => item.id === customerId)
    onSale({
      id: `INV-${Date.now().toString().slice(-6)}`,
      customerId: customer?.id || null,
      customer: customer?.name || 'Walk-in customer',
      date: today,
      subtotal: total,
      discount: 0,
      tax: 0,
      total: Math.round(total * 100) / 100,
      payment,
      paymentStatus,
      items: [{ productId: selectedProduct.id, name: selectedProduct.name, quantity: Number(quantity), price: selectedProduct.price }],
    })
    onClose()
  }
  return <Modal title="Sell product" subtitle="Scan a barcode or choose a product to complete this sale." onClose={onClose}>
    <form className="form-body" onSubmit={submit}>
      <div className="form-grid">
        <label className="field span-2"><span>Barcode / product ID</span><input autoFocus value={barcode} onChange={(event) => updateBarcode(event.target.value)} placeholder="Scan or type a barcode" /></label>
        <label className="field span-2"><span>Product</span><select value={productId} onChange={(event) => { const next = products.find((item) => item.id === event.target.value); setProductId(event.target.value); setBarcode(next?.barcode || next?.id || '') }}><option value="">Choose a product...</option>{products.filter((item) => item.status === 'Active' && item.quantity > item.sold).map((item) => <option key={item.id} value={item.id}>{item.name} · {item.quantity - item.sold} available</option>)}</select></label>
        <label className="field"><span>Quantity</span><input type="number" min="1" max={available} value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label>
        <label className="field"><span>Available stock</span><input value={available} readOnly /></label>
        <label className="field span-2"><span>Customer</span><select value={customerId} onChange={(event) => setCustomerId(event.target.value)}><option value="">Walk-in customer</option>{customers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label className="field"><span>Payment method</span><select value={payment} onChange={(event) => setPayment(event.target.value)}><option>Cash</option><option>Card</option><option>Transfer</option><option>Other</option></select></label>
        <label className="field"><span>Payment status</span><select value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)}><option>Paid</option><option>Pending</option></select></label>
        <div className="sale-total"><span>Total</span><strong>{money(total)}</strong></div>
      </div>
      {error && <p className="form-error">{error}</p>}
      <footer className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={!selectedProduct}>Complete sale</button></footer>
    </form>
  </Modal>
}

export function CustomersPage({ customers, sales, onAdd, onEdit, onDelete }) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const filtered = customers.filter((customer) => `${customer.name} ${customer.mobile} ${customer.id}`.toLowerCase().includes(query.toLowerCase()))
  return <div className="page-content"><PageHeading eyebrow="RELATIONSHIPS" title="Customers" description="Get to know the people behind your business." action={<button className="button button-primary" onClick={onAdd}><Icon name="plus" /> Add customer</button>} />
    <div className="customer-summary"><div className="panel customer-summary-card"><span className="summary-icon blue"><Icon name="users" /></span><div><small>Total customers</small><strong>{customers.length}</strong></div><span className="trend-up">↑ 12.2%</span></div><div className="panel customer-summary-card"><span className="summary-icon purple"><Icon name="chart" /></span><div><small>Returning customers</small><strong>{customers.filter((c) => sales.filter((sale) => sale.customerId === c.id).length > 1).length || Math.min(3, customers.length)}</strong></div><span className="summary-hint">this month</span></div><div className="panel customer-summary-card"><span className="summary-icon green"><Icon name="receipt" /></span><div><small>Average order value</small><strong>{money(sales.length ? sales.reduce((a, s) => a + s.total, 0) / sales.length : 0)}</strong></div><span className="summary-hint">all time</span></div></div>
    <section className="panel table-panel"><div className="table-toolbar"><div><h2>All customers</h2><p className="toolbar-subtitle">A complete list of your customers</p></div><div className="search-field"><Icon name="search" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search customers..." /></div></div><div className="table-scroll"><table><thead><tr><th>Customer</th><th>Customer ID</th><th>Phone</th><th>Location</th><th>Orders</th><th>Added on</th><th /></tr></thead><tbody>{filtered.map((customer) => { const orders = sales.filter((sale) => sale.customerId === customer.id); return <tr key={customer.id}><td><div className="table-customer"><Avatar name={customer.name} /><span><strong>{customer.name}</strong><small>{customer.email}</small></span></div></td><td className="muted-cell">{customer.id}</td><td>{customer.mobile}</td><td>{customer.city || '—'}</td><td><button className="inline-link" onClick={() => setSelected(customer)}>{orders.length} orders</button></td><td>{customer.registered || today}</td><td><div className="row-actions"><button aria-label={`Edit ${customer.name}`} onClick={() => onEdit(customer)}><Icon name="edit" size={16} /></button><button aria-label={`Delete ${customer.name}`} onClick={() => onDelete(customer)}><Icon name="trash" size={16} /></button></div></td></tr> })}</tbody></table>{filtered.length === 0 && <EmptyState title="No customers found" message="Try searching by another name or phone number." />}</div></section>
    {selected && <Modal title={selected.name} subtitle={`Purchase history · ${selected.id}`} onClose={() => setSelected(null)}><div className="history-list">{sales.filter((sale) => sale.customerId === selected.id).map((sale) => <div key={sale.id}><span><b>{sale.id}</b><small>{sale.date} · {sale.items.length} items</small></span><strong>{money(sale.total)}</strong></div>)}{sales.filter((sale) => sale.customerId === selected.id).length === 0 && <p className="empty-note">No purchases yet.</p>}</div></Modal>}
  </div>
}

export function VendorsPage({ vendors, products, onAdd, onEdit, onDelete }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All vendors')
  const [selected, setSelected] = useState(null)
  const filtered = vendors.filter((vendor) => {
    const searchText = `${vendor.id} ${vendor.name} ${vendor.companyName} ${vendor.contactPerson} ${vendor.mobile} ${vendor.email} ${vendor.city}`.toLowerCase()
    return searchText.includes(query.trim().toLowerCase()) && (status === 'All vendors' || vendor.status === status)
  })
  const suppliedProducts = selected
    ? products.filter((product) => [selected.companyName, selected.name].some((supplier) => supplier && product.supplier?.toLowerCase() === supplier.toLowerCase()))
    : []

  return <div className="page-content">
    <PageHeading eyebrow="SUPPLIER DIRECTORY" title="Vendors" description="Manage supplier contacts, payment terms, and supplied products." action={<button className="button button-primary" onClick={onAdd}><Icon name="plus" /> Add vendor</button>} />
    <div className="customer-summary">
      <div className="panel customer-summary-card"><span className="summary-icon blue"><Icon name="users" /></span><div><small>Total vendors</small><strong>{vendors.length}</strong></div></div>
      <div className="panel customer-summary-card"><span className="summary-icon green"><Icon name="box" /></span><div><small>Active vendors</small><strong>{vendors.filter((vendor) => vendor.status === 'Active').length}</strong></div></div>
      <div className="panel customer-summary-card"><span className="summary-icon orange"><Icon name="receipt" /></span><div><small>Products supplied</small><strong>{new Set(products.map((product) => product.supplier).filter(Boolean)).size}</strong></div></div>
    </div>
    <section className="panel table-panel">
      <div className="table-toolbar">
        <div><h2>All vendors</h2><p className="toolbar-subtitle">Vendor contacts and supply information</p></div>
        <div className="toolbar-filters">
          <div className="search-field"><Icon name="search" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, ID, or company..." /></div>
          <select aria-label="Filter vendors by status" value={status} onChange={(event) => setStatus(event.target.value)}><option>All vendors</option><option>Active</option><option>Inactive</option></select>
        </div>
      </div>
      <div className="table-scroll"><table><thead><tr><th>Vendor / company</th><th>Vendor ID</th><th>Mobile</th><th>City</th><th>Products / services</th><th>Payment terms</th><th>Status</th><th /></tr></thead>
        <tbody>{filtered.map((vendor) => <tr key={vendor.id}>
          <td><div className="table-customer"><Avatar name={vendor.companyName} /><span><strong>{vendor.companyName}</strong><small>{vendor.contactPerson || vendor.name}</small></span></div></td>
          <td className="muted-cell">{vendor.id}</td><td>{vendor.mobile}</td><td>{vendor.city || '—'}</td>
          <td className="vendor-products-cell">{vendor.products || 'Not specified'}</td><td>{vendor.paymentTerms || '—'}</td>
          <td><span className={`badge ${vendor.status === 'Active' ? 'badge-success' : 'badge-neutral'}`}><i />{vendor.status}</span></td>
          <td><div className="row-actions"><button aria-label={`View ${vendor.companyName}`} onClick={() => setSelected(vendor)}><Icon name="eye" size={16} /></button><button aria-label={`Edit ${vendor.companyName}`} onClick={() => onEdit(vendor)}><Icon name="edit" size={16} /></button><button aria-label={`Delete ${vendor.companyName}`} onClick={() => onDelete(vendor)}><Icon name="trash" size={16} /></button></div></td>
        </tr>)}</tbody>
      </table>
      {filtered.length === 0 && <EmptyState title="No vendors found" message="Try a different search or add your first vendor." />}
      </div>
    </section>
    {selected && <Modal title={selected.companyName} subtitle={`Vendor details · ${selected.id}`} onClose={() => setSelected(null)}>
      <div className="vendor-details">
        <div className="vendor-detail-top"><Avatar name={selected.companyName} /><div><strong>{selected.name}</strong><span>{selected.contactPerson || 'Contact person not provided'}</span></div><span className={`badge ${selected.status === 'Active' ? 'badge-success' : 'badge-neutral'}`}>{selected.status}</span></div>
        <dl className="vendor-detail-grid">
          <div><dt>Mobile number</dt><dd>{selected.mobile || '—'}</dd></div><div><dt>Email address</dt><dd>{selected.email || '—'}</dd></div>
          <div><dt>Address</dt><dd>{[selected.address, selected.city, selected.state].filter(Boolean).join(', ') || '—'}</dd></div><div><dt>GST number</dt><dd>{selected.gstNumber || '—'}</dd></div>
          <div><dt>Payment terms</dt><dd>{selected.paymentTerms || '—'}</dd></div><div><dt>Bank details</dt><dd>{selected.bankDetails || '—'}</dd></div>
          <div><dt>Registration date</dt><dd>{selected.registered || '—'}</dd></div><div><dt>Products / services</dt><dd>{selected.products || '—'}</dd></div>
        </dl>
        <div className="vendor-supplies"><h3>Products supplied</h3>{suppliedProducts.length ? suppliedProducts.map((product) => <div key={product.id}><ProductThumb product={product} /><span><b>{product.name}</b><small>{product.id} · {product.quantity} units received</small></span><strong>{money(product.purchase)}</strong></div>) : <p>No catalog products are linked to this vendor yet.</p>}</div>
      </div>
    </Modal>}
  </div>
}

export function InventoryPage({ products, onAdjust }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All stock')
  const filtered = products.filter((p) => {
    const available = p.quantity - p.sold
    const stockStatus = available <= 0 ? 'Out of stock' : available <= p.min ? 'Low stock' : 'In stock'
    return `${p.name} ${p.id}`.toLowerCase().includes(query.toLowerCase()) && (status === 'All stock' || stockStatus === status)
  })
  const available = products.reduce((sum, p) => sum + p.quantity - p.sold, 0)
  const low = products.filter((p) => p.quantity - p.sold > 0 && p.quantity - p.sold <= p.min).length
  const out = products.filter((p) => p.quantity - p.sold <= 0).length
  return <div className="page-content"><PageHeading eyebrow="STOCK CONTROL" title="Inventory" description="Track stock levels and stay ahead of replenishment." action={<button className="button button-primary" onClick={() => onAdjust(null)}><Icon name="plus" /> Stock adjustment</button>} />
    <div className="inventory-cards"><div className="panel inventory-stat"><span className="summary-icon green"><Icon name="layers" /></span><div><small>Total available units</small><strong>{available.toLocaleString()}</strong></div></div><div className="panel inventory-stat"><span className="summary-icon orange"><Icon name="bell" /></span><div><small>Low stock products</small><strong>{low}</strong></div><span className="badge badge-warning">Needs reorder</span></div><div className="panel inventory-stat"><span className="summary-icon red"><Icon name="box" /></span><div><small>Out of stock</small><strong>{out}</strong></div><span className="badge badge-danger">Action needed</span></div></div>
    <section className="panel table-panel"><div className="table-toolbar"><div><h2>Stock levels</h2><p className="toolbar-subtitle">Available stock = total quantity − sold quantity</p></div><div className="toolbar-filters"><div className="search-field"><Icon name="search" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search inventory..." /></div><select value={status} onChange={(e) => setStatus(e.target.value)}><option>All stock</option><option>In stock</option><option>Low stock</option><option>Out of stock</option></select></div></div>
      <div className="table-scroll"><table><thead><tr><th>Product</th><th>Category</th><th>Purchase price</th><th>Selling price</th><th>Total</th><th>Sold</th><th>Available</th><th>Stock status</th><th /></tr></thead><tbody>{filtered.map((product) => { const qty = product.quantity - product.sold; const state = qty <= 0 ? 'Out of stock' : qty <= product.min ? 'Low stock' : 'In stock'; return <tr key={product.id}><td><div className="table-product"><ProductThumb product={product} /><span><strong>{product.name}</strong><small>{product.id}</small></span></div></td><td>{product.category}</td><td>{money(product.purchase)}</td><td className="strong-cell">{money(product.price)}</td><td>{product.quantity}</td><td>{product.sold}</td><td className={qty <= product.min ? 'stock-low' : 'strong-cell'}>{qty}</td><td><span className={`badge ${state === 'In stock' ? 'badge-success' : state === 'Low stock' ? 'badge-warning' : 'badge-danger'}`}><i />{state}</span></td><td><button className="button button-quiet button-sm" onClick={() => onAdjust(product)}>Adjust</button></td></tr> })}</tbody></table>{filtered.length === 0 && <EmptyState title="No stock matches" message="Adjust your filters and try again." />}</div></section>
  </div>
}

export function BillingPage({ products, customers, sales, onSale, onAddCustomer }) {
  const [invoiceDate] = useState(() => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }))
  const [invoiceNumber, setInvoiceNumber] = useState(() => `INV-${Date.now().toString().slice(-6)}`)
  const [invoiceSearch, setInvoiceSearch] = useState('')
  const [invoiceDateFilter, setInvoiceDateFilter] = useState('')
  const [invoicePage, setInvoicePage] = useState(1)
  const [customerId, setCustomerId] = useState('')
  const [items, setItems] = useState([{ productId: '', quantity: 1 }])
  const [discount, setDiscount] = useState(0)
  const [tax, setTax] = useState(8)
  const [payment, setPayment] = useState('Card')
  const [paymentStatus, setPaymentStatus] = useState('Paid')
  const [message, setMessage] = useState('')
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const activeCustomer = customers.find((customer) => customer.id === customerId)
  const matchingInvoices = sales.filter((sale) => {
    const search = invoiceSearch.trim().toLowerCase()
    const matchesSearch = !search || `${sale.id} ${sale.customer} ${sale.date}`.toLowerCase().includes(search)
    return matchesSearch && (!invoiceDateFilter || sale.date === invoiceDateFilter)
  })
  const invoicePageSize = 5
  const invoicePageCount = Math.max(1, Math.ceil(matchingInvoices.length / invoicePageSize))
  const visibleInvoices = matchingInvoices.slice((invoicePage - 1) * invoicePageSize, invoicePage * invoicePageSize)
  const lineTotal = (line) => (products.find((p) => p.id === line.productId)?.price || 0) * Number(line.quantity || 0)
  const subtotal = items.reduce((sum, line) => sum + lineTotal(line), 0)
  const grandTotal = subtotal - Number(discount || 0) + (subtotal - Number(discount || 0)) * Number(tax || 0) / 100
  const updateLine = (index, key, value) => setItems((current) => current.map((line, i) => i === index ? { ...line, [key]: value } : line))
  const submit = (event) => {
    event.preventDefault()
    if (!activeCustomer) return setMessage('Select a customer before creating an invoice.')
    if (items.some((line) => !line.productId || Number(line.quantity) <= 0)) return setMessage('Choose a product and enter a quantity for each line.')
    if (Number(discount) < 0 || Number(discount) > subtotal) return setMessage('Discount must be between zero and the subtotal.')
    const quantities = items.reduce((acc, line) => ({ ...acc, [line.productId]: (acc[line.productId] || 0) + Number(line.quantity) }), {})
    const unavailable = Object.entries(quantities).find(([id, quantity]) => quantity > (products.find((p) => p.id === id)?.quantity || 0) - (products.find((p) => p.id === id)?.sold || 0))
    if (unavailable) return setMessage(`Not enough stock for ${products.find((p) => p.id === unavailable[0])?.name}.`)
    const saleItems = items.map((line) => {
      const product = products.find((p) => p.id === line.productId)
      return { productId: product.id, name: product.name, quantity: Number(line.quantity), price: product.price }
    })
    onSale({ id: invoiceNumber, customerId, customer: activeCustomer.name, date: today, subtotal, discount: Number(discount), tax: Number(tax), total: Math.round(grandTotal * 100) / 100, payment, paymentStatus, items: saleItems })
    setItems([{ productId: '', quantity: 1 }]); setDiscount(0); setMessage('Invoice saved and stock updated.')
    setInvoiceNumber(`INV-${(Date.now() + 1).toString().slice(-6)}`)
  }
  return <div className="page-content"><PageHeading eyebrow="CHECKOUT" title="Create invoice" description="Build an invoice and update your stock in one step." action={<span className="invoice-number"><span>INVOICE</span> {invoiceNumber}</span>} />
    <form className="billing-layout" onSubmit={submit}><div className="billing-main">
      <section className="panel billing-section"><div className="section-title"><span className="number-badge">01</span><div><h2>Customer details</h2><p>Choose who this invoice is for</p></div></div><div className="customer-select-row"><label className="field"><span>Select customer</span><select value={customerId} onChange={(e) => setCustomerId(e.target.value)}><option value="">Choose a customer...</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.mobile}</option>)}</select></label><button className="button button-quiet" type="button" onClick={onAddCustomer}><Icon name="plus" /> New customer</button></div>{activeCustomer && <div className="selected-customer"><Avatar name={activeCustomer.name} /><div><strong>{activeCustomer.name}</strong><span>{activeCustomer.email || activeCustomer.mobile} · {activeCustomer.address || activeCustomer.city}</span></div></div>}</section>
      <section className="panel billing-section"><div className="section-title"><span className="number-badge">02</span><div><h2>Products & services</h2><p>Add items to this invoice</p></div></div><div className="invoice-lines"><div className="invoice-line-head"><span>Product</span><span>Available</span><span>Qty</span><span>Amount</span><span /></div>{items.map((line, index) => { const product = products.find((p) => p.id === line.productId); return <div className="invoice-line" key={index}><select aria-label="Select product" value={line.productId} onChange={(e) => updateLine(index, 'productId', e.target.value)}><option value="">Choose a product...</option>{products.filter((p) => p.status === 'Active').map((p) => <option key={p.id} value={p.id}>{p.name} · {money(p.price)}</option>)}</select><span className="available-cell">{product ? product.quantity - product.sold : '—'}</span><input aria-label="Quantity" type="number" min="1" max={product ? product.quantity - product.sold : undefined} value={line.quantity} onChange={(e) => updateLine(index, 'quantity', e.target.value)} /><strong>{money(lineTotal(line))}</strong><button type="button" className="remove-line" aria-label="Remove item" onClick={() => setItems((current) => current.length > 1 ? current.filter((_, i) => i !== index) : [{ productId: '', quantity: 1 }])}><Icon name="trash" size={16} /></button></div> })}</div><button className="add-line" type="button" onClick={() => setItems((current) => [...current, { productId: '', quantity: 1 }])}><Icon name="plus" size={16} /> Add another product</button></section>
      <section className="panel billing-section"><div className="section-title"><span className="number-badge">03</span><div><h2>Payment details</h2><p>Choose how your customer is paying</p></div></div><div className="payment-fields"><label className="field"><span>Payment method</span><select value={payment} onChange={(e) => setPayment(e.target.value)}><option>Card</option><option>Cash</option><option>Transfer</option><option>Other</option></select></label><label className="field"><span>Payment status</span><select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}><option>Paid</option><option>Pending</option></select></label></div></section>
    </div><aside className="panel invoice-summary"><div className="summary-heading"><h2>Invoice summary</h2><span className="badge badge-neutral">Draft</span></div><div className="summary-date"><span>Invoice date</span><b>{invoiceDate}</b></div><div className="summary-calculations"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><label><span>Discount</span><div className="input-prefix"><i>₹</i><input type="number" min="0" max={subtotal} value={discount} onChange={(e) => setDiscount(e.target.value)} /></div></label><label><span>Tax rate</span><div className="input-suffix"><input type="number" min="0" max="100" value={tax} onChange={(e) => setTax(e.target.value)} /><i>%</i></div></label><div className="tax-line"><span>Tax amount</span><b>{money((subtotal - Number(discount || 0)) * Number(tax || 0) / 100)}</b></div></div><div className="grand-total"><span>Total due</span><strong>{money(grandTotal)}</strong></div>{message && <p className={`billing-message ${message.startsWith('Invoice') ? 'success-message' : ''}`}>{message}</p>}<button className="button button-primary button-full" type="submit" disabled={!items.some((item) => item.productId)}><Icon name="receipt" /> Save & complete invoice</button><p className="invoice-footnote">Inventory is automatically updated when you complete an invoice.</p></aside></form>
    <section className="panel recent-invoices"><div className="invoice-list-toolbar"><div><h2>Recent invoices</h2><p>Your latest customer transactions</p></div><div className="invoice-filters"><label className="search-field"><Icon name="search" /><input value={invoiceSearch} onChange={(event) => { setInvoiceSearch(event.target.value); setInvoicePage(1) }} placeholder="Search name, invoice ID, or date" /></label><label className="invoice-date-filter"><span>Date</span><input aria-label="Filter invoices by date" type="date" value={invoiceDateFilter} onChange={(event) => { setInvoiceDateFilter(event.target.value); setInvoicePage(1) }} /></label></div></div><div className="table-scroll"><table><thead><tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Payment</th><th>Amount</th><th /></tr></thead><tbody>{visibleInvoices.map((sale) => <tr key={sale.id}><td className="strong-cell">{sale.id}</td><td>{sale.customer}</td><td>{sale.date}</td><td>{sale.payment}</td><td className="strong-cell">{money(sale.total)}</td><td><button className="row-link" onClick={() => setSelectedInvoice(sale)}><Icon name="print" size={16} /> View / print</button></td></tr>)}</tbody></table>{visibleInvoices.length === 0 && <EmptyState title="No invoices found" message="Try a different name, invoice ID, or date." />}</div><div className="table-footer"><span>Showing <b>{matchingInvoices.length ? (invoicePage - 1) * invoicePageSize + 1 : 0}–{Math.min(invoicePage * invoicePageSize, matchingInvoices.length)}</b> of <b>{matchingInvoices.length}</b> invoices</span><div className="pagination"><button aria-label="Previous invoice page" disabled={invoicePage <= 1} onClick={() => setInvoicePage(invoicePage - 1)}>←</button><span>Page {invoicePage} of {invoicePageCount}</span><button aria-label="Next invoice page" disabled={invoicePage >= invoicePageCount} onClick={() => setInvoicePage(invoicePage + 1)}>→</button></div></div></section>
    {selectedInvoice && <Modal title="Invoice" subtitle={selectedInvoice.id} onClose={() => setSelectedInvoice(null)}><div className="print-invoice"><div className="print-invoice-head"><span className="brand-mark"><span /></span><div><b>Stockroom Studio</b><small>Invoice {selectedInvoice.id}</small></div></div><div className="print-customer"><span>BILLED TO</span><b>{selectedInvoice.customer}</b><small>{selectedInvoice.date} · {selectedInvoice.payment}</small></div><div className="print-items">{selectedInvoice.items.map((item, index) => <div key={`${item.productId}-${index}`}><span>{item.name} × {item.quantity}</span><b>{money(item.price * item.quantity)}</b></div>)}</div><div className="print-total"><span>Total paid</span><strong>{money(selectedInvoice.total)}</strong></div><p className="print-thanks">Thank you for your business.</p><button className="button button-primary button-full no-print" onClick={() => window.print()}><Icon name="print" /> Print or save as PDF</button></div></Modal>}
  </div>
}

export function ReportsPage({ products, customers, sales }) {
  const [period, setPeriod] = useState('This year')
  const [reportDate] = useState(() => new Date())
  const startOfPeriod = new Date(reportDate)
  if (period === 'This year') startOfPeriod.setMonth(0, 1)
  if (period === 'This month') startOfPeriod.setDate(1)
  if (period === 'This week') startOfPeriod.setDate(reportDate.getDate() - 6)
  if (period === 'Today') startOfPeriod.setHours(0, 0, 0, 0)
  startOfPeriod.setHours(0, 0, 0, 0)
  const reportSales = period === 'All time' ? sales : sales.filter((sale) => new Date(`${sale.date}T00:00:00`).getTime() >= startOfPeriod.getTime() && new Date(`${sale.date}T00:00:00`).getTime() <= reportDate.getTime())
  const revenue = reportSales.reduce((sum, sale) => sum + sale.total, 0)
  const bestSellers = products.map((product) => ({ ...product, soldUnits: reportSales.reduce((sum, sale) => sum + sale.items.filter((item) => item.productId === product.id).reduce((total, item) => total + item.quantity, 0), 0) })).sort((a, b) => b.soldUnits - a.soldUnits).slice(0, 5)
  const downloadCsv = () => {
    const rows = [['Invoice', 'Customer', 'Date', 'Payment', 'Total'], ...reportSales.map((sale) => [sale.id, sale.customer, sale.date, sale.payment, sale.total])]
    const csv = rows.map((row) => row.map((field) => `"${String(field).replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const link = document.createElement('a'); link.href = url; link.download = 'stockroom-sales-report.csv'; link.click(); URL.revokeObjectURL(url)
  }
  return <div className="page-content"><PageHeading eyebrow="BUSINESS INTELLIGENCE" title="Reports" description="Understand your sales, customers, and inventory." action={<button className="button button-quiet" onClick={downloadCsv}><Icon name="download" /> Export report</button>} />
    <div className="report-period"><span>Reporting period</span><select value={period} onChange={(e) => setPeriod(e.target.value)}><option>Today</option><option>This week</option><option>This month</option><option>This year</option><option>All time</option></select><span className="period-hint">Showing data for {period.toLowerCase()}</span></div>
    <div className="report-stats"><div className="panel report-stat"><span>Total revenue</span><strong>{money(revenue)}</strong><small>For {period.toLowerCase()}</small></div><div className="panel report-stat"><span>Invoices completed</span><strong>{reportSales.length}</strong><small>Across all payment methods</small></div><div className="panel report-stat"><span>Average order value</span><strong>{money(reportSales.length ? revenue / reportSales.length : 0)}</strong><small>Per completed invoice</small></div><div className="panel report-stat"><span>Active customers</span><strong>{new Set(reportSales.map((s) => s.customerId)).size}</strong><small>Customers with purchases</small></div></div>
    <div className="report-grid"><section className="panel sales-panel"><div className="panel-heading"><div><h2>Sales performance</h2><p>Revenue trend throughout the year</p></div><span className="trend-up">Selected period</span></div><div className="chart-summary"><strong>{money(revenue)}</strong><small>total revenue</small></div><div className="bar-chart report-chart"><div className="chart-y-labels"><span>₹8k</span><span>₹6k</span><span>₹4k</span><span>₹2k</span><span>₹0</span></div><div className="chart-plot"><div className="chart-grid-lines"><i /><i /><i /><i /><i /></div><div className="bars">{[38, 55, 45, 70, 53, 78, 64, 48, 73, 58, 87, 67].map((bar, index) => <div className="bar-column" key={index}><span className={`bar ${index === 10 ? 'bar-highlight' : ''}`} style={{ height: `${bar}%` }} /><small>{['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'][index]}</small></div>)}</div></div></div></section><section className="panel best-sellers"><div className="panel-heading"><div><h2>Best-selling products</h2><p>Top performers by units sold</p></div></div>{bestSellers.map((product, index) => <div className="best-seller-row" key={product.id}><span className="rank">{String(index + 1).padStart(2, '0')}</span><ProductThumb product={product} /><span className="best-product-name"><b>{product.name}</b><small>{product.category}</small></span><span className="best-sold"><b>{product.soldUnits}</b><small>units</small></span></div>)}</section></div>
    <section className="panel table-panel report-transactions"><div className="panel-heading"><div><h2>Sales transactions</h2><p>Daily sales, invoices, and payment details</p></div><button className="text-button" onClick={downloadCsv}><Icon name="download" size={15} /> Download CSV</button></div><div className="table-scroll"><table><thead><tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Items</th><th>Payment</th><th>Total</th></tr></thead><tbody>{reportSales.map((sale) => <tr key={sale.id}><td className="strong-cell">{sale.id}</td><td>{sale.customer}</td><td>{sale.date}</td><td>{sale.items.reduce((sum, item) => sum + item.quantity, 0)} items</td><td>{sale.payment}</td><td className="strong-cell">{money(sale.total)}</td></tr>)}</tbody></table></div></section>
    <div className="report-footnote">Customer report: {customers.length} registered customers · Inventory report: {products.length} active products</div>
  </div>
}

export function SettingsPage() {
  const [business, setBusiness] = useState(() => readStore('business', { name: 'Stockroom Studio', email: 'hello@stockroom.co', currency: 'INR', tax: 8 }))
  const [saved, setSaved] = useState(false)
  const save = (event) => { event.preventDefault(); localStorage.setItem('stockroom-business', JSON.stringify(business)); setSaved(true); window.setTimeout(() => setSaved(false), 2500) }
  return <div className="page-content"><PageHeading eyebrow="PREFERENCES" title="Settings" description="Manage your business details and preferences." /><form className="panel settings-panel" onSubmit={save}><div className="settings-title"><span className="summary-icon purple"><Icon name="settings" /></span><div><h2>Business profile</h2><p>These details are used on your invoices and reports.</p></div></div><div className="form-grid"><label className="field span-2"><span>Business name</span><input value={business.name} onChange={(e) => setBusiness({ ...business, name: e.target.value })} /></label><label className="field span-2"><span>Business email</span><input type="email" value={business.email} onChange={(e) => setBusiness({ ...business, email: e.target.value })} /></label><label className="field"><span>Currency</span><select value={business.currency} onChange={(e) => setBusiness({ ...business, currency: e.target.value })}><option>USD</option><option>EUR</option><option>GBP</option><option>INR</option></select></label><label className="field"><span>Default tax rate (%)</span><input type="number" min="0" max="100" value={business.tax} onChange={(e) => setBusiness({ ...business, tax: e.target.value })} /></label></div><div className="settings-save"><span>{saved ? 'Your settings have been saved.' : 'Changes are saved to this browser.'}</span><button className="button button-primary">Save changes</button></div></form></div>
}

