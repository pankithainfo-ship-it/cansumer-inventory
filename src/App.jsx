import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './App.css'
import { Icon, Avatar, Modal } from './components/Ui.jsx'
import { ProductForm, CustomerForm, VendorForm, AdjustmentModal } from './components/Forms.jsx'
import { Dashboard, ProductsPage, CustomersPage, VendorsPage, InventoryPage, BillingPage, ReportsPage, SettingsPage } from './components/Pages.jsx'
import { SalesPage } from './components/SalesPage.jsx'
import { initialCustomers, initialProducts, initialSales, initialVendors, navigation } from './data/initialData.js'

const readStore = (key, fallback) => {
  try {
    const saved = localStorage.getItem(`stockroom-${key}`)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function App() {
  const routerNavigate = useNavigate()
  const location = useLocation()
  const [products, setProducts] = useState(() => readStore('products', initialProducts))
  const [customers, setCustomers] = useState(() => readStore('customers', initialCustomers))
  const [vendors, setVendors] = useState(() => readStore('vendors', initialVendors))
  const [sales, setSales] = useState(() => readStore('sales', initialSales))
  const [modal, setModal] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')
  const page = location.pathname.slice(1) || 'Overview'

  useEffect(() => localStorage.setItem('stockroom-products', JSON.stringify(products)), [products])
  useEffect(() => localStorage.setItem('stockroom-customers', JSON.stringify(customers)), [customers])
  useEffect(() => localStorage.setItem('stockroom-vendors', JSON.stringify(vendors)), [vendors])
  useEffect(() => localStorage.setItem('stockroom-sales', JSON.stringify(sales)), [sales])
  const navigate = (nextPage) => { routerNavigate(nextPage === 'Overview' ? '/' : `/${nextPage}`); setMenuOpen(false) }
  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(''), 2800) }

  const saveProduct = (product) => {
    setProducts((current) => current.some((item) => item.id === product.id) ? current.map((item) => item.id === product.id ? product : item) : [product, ...current])
    setModal(null); notify(product.id && products.some((item) => item.id === product.id) ? 'Product details updated.' : 'Product added to your catalog.')
  }
  const saveCustomer = (customer) => {
    setCustomers((current) => current.some((item) => item.id === customer.id) ? current.map((item) => item.id === customer.id ? customer : item) : [customer, ...current])
    setModal(null); notify('Customer details saved.')
  }
  const saveVendor = (vendor) => {
    setVendors((current) => current.some((item) => item.id === vendor.id) ? current.map((item) => item.id === vendor.id ? vendor : item) : [vendor, ...current])
    setModal(null); notify('Vendor details saved.')
  }
  const saveSale = (sale) => {
    let completedSale = sale
    if (sale.customerData) {
      const phone = sale.customerData.mobile.replace(/\D/g, '')
      const existing = customers.find((item) => item.id === sale.customerId || (phone && (item.mobile || '').replace(/\D/g, '') === phone))
      const savedCustomer = { ...existing, ...sale.customerData, id: existing?.id || `CUS-${Date.now().toString().slice(-6)}`, registered: existing?.registered || sale.date }
      setCustomers((current) => current.some((item) => item.id === savedCustomer.id) ? current.map((item) => item.id === savedCustomer.id ? savedCustomer : item) : [savedCustomer, ...current])
      completedSale = { ...sale, customerId: savedCustomer.id, customer: savedCustomer.name }
    }
    setProducts((current) => current.map((product) => ({ ...product, sold: product.sold + sale.items.filter((item) => item.productId === product.id).reduce((sum, item) => sum + item.quantity, 0) })))
    setSales((current) => [completedSale, ...current]); notify(`Invoice ${sale.id} completed successfully.`)
  }
  const saveAdjustment = (adjustment) => {
    setProducts((current) => current.map((product) => product.id === adjustment.productId ? { ...product, quantity: adjustment.type === 'in' ? product.quantity + adjustment.quantity : product.quantity, sold: adjustment.type === 'out' ? product.sold + adjustment.quantity : product.sold } : product))
    setModal(null); notify('Stock adjustment recorded.')
  }
  const deleteProduct = (product) => {
    if (window.confirm(`Delete "${product.name}" from your catalog?`)) { setProducts((current) => current.filter((item) => item.id !== product.id)); notify('Product deleted.') }
  }
  const deleteCustomer = (customer) => {
    if (sales.some((sale) => sale.customerId === customer.id)) return notify('Customers with purchase history cannot be deleted.')
    if (window.confirm(`Delete "${customer.name}" from your customer list?`)) { setCustomers((current) => current.filter((item) => item.id !== customer.id)); notify('Customer deleted.') }
  }
  const deleteVendor = (vendor) => {
    if (window.confirm(`Delete "${vendor.companyName}" from your vendor list?`)) { setVendors((current) => current.filter((item) => item.id !== vendor.id)); notify('Vendor deleted.') }
  }
  const titles = { Overview: 'Overview', Products: 'Products', Customers: 'Customers', Inventory: 'Inventory', Sales: 'Sales', Invoices: 'Invoices', Vendors: 'Vendors', Reports: 'Reports', Settings: 'Settings' }
  const activePage = titles[page] ? page : 'Overview'

  return <div className="app-shell">
    {menuOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><span /></div><span>InventoryPro<span className="brand-period">.</span></span><button className="mobile-close icon-button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><Icon name="close" /></button></div>
      <button className="workspace-switch"><span className="workspace-avatar">I</span><span><b>InventoryProManagement</b><small>Free plan</small></span><Icon name="down" size={15} /></button>
      <nav className="side-nav" aria-label="Main navigation">{['Workspace', 'Insights'].map((group) => <div className="nav-group" key={group}><span className="nav-caption">{group}</span>{navigation.filter((item) => item.group === group).map((item) => <button key={item.label} className={`nav-item ${activePage === item.label ? 'nav-active' : ''}`} onClick={() => navigate(item.label)}><Icon name={item.icon} /><span>{item.label}</span>{item.label === 'Inventory' && products.some((p) => p.quantity - p.sold <= p.min) && <i className="nav-alert" />}</button>)}</div>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon">✳</div><strong>Need a hand?</strong><p>Visit our help center to get started.</p><button onClick={() => notify('Help center coming soon.')}>Get support <span>→</span></button></div><button className="profile-button"><Avatar name="Alex Morgan" /><span><b>Alex Morgan</b><small>Store owner</small></span><Icon name="dots" /></button><button className="logout-button" onClick={() => notify('You are already signed in.') }><Icon name="logout" /> Sign out</button></div>
    </aside>
    <main className="main-area"><header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-button" aria-label="Open menu" onClick={() => setMenuOpen(true)}><span className="hamburger" /></button><span className="breadcrumb">Workspace</span><span className="breadcrumb-separator">/</span><strong>{activePage}</strong></div><div className="topbar-right"><span className="topbar-date"><i /> Store is open</span><button className="topbar-icon icon-button" aria-label="Notifications" onClick={() => navigate('Inventory')}><Icon name="bell" /><i /></button><span className="topbar-divider" /><Avatar name="Alex Morgan" className="topbar-avatar" /></div></header>
      {activePage === 'Overview' && <Dashboard products={products} customers={customers} sales={sales} setPage={navigate} />}
      {activePage === 'Products' && <ProductsPage products={products} customers={customers} onSale={saveSale} onAdd={() => setModal({ type: 'product' })} onEdit={(product) => setModal({ type: 'product', product })} onDelete={deleteProduct} />}
      {activePage === 'Customers' && <CustomersPage customers={customers} sales={sales} onAdd={() => setModal({ type: 'customer' })} onEdit={(customer) => setModal({ type: 'customer', customer })} onDelete={deleteCustomer} />}
      {activePage === 'Inventory' && <InventoryPage products={products} onAdjust={(product) => setModal({ type: 'adjustment', product })} />}
      {activePage === 'Sales' && <SalesPage products={products} customers={customers} sales={sales} onSale={saveSale} />}
      {activePage === 'Invoices' && <BillingPage products={products} customers={customers} sales={sales} onSale={saveSale} onAddCustomer={() => setModal({ type: 'customer' })} />}
      {activePage === 'Vendors' && <VendorsPage vendors={vendors} products={products} onAdd={() => setModal({ type: 'vendor' })} onEdit={(vendor) => setModal({ type: 'vendor', vendor })} onDelete={deleteVendor} />}
      {activePage === 'Reports' && <ReportsPage products={products} customers={customers} sales={sales} />}
      {activePage === 'Settings' && <SettingsPage />}
    </main>
    {modal?.type === 'product' && <Modal title={modal.product ? 'Edit product' : 'Add a product'} subtitle="Keep your product catalog up to date." onClose={() => setModal(null)}><ProductForm product={modal.product} onSave={saveProduct} onClose={() => setModal(null)} /></Modal>}
    {modal?.type === 'customer' && <Modal title={modal.customer ? 'Edit customer' : 'Add a customer'} subtitle="Add customer details to your address book." onClose={() => setModal(null)}><CustomerForm customer={modal.customer} onSave={saveCustomer} onClose={() => setModal(null)} /></Modal>}
    {modal?.type === 'vendor' && <Modal title={modal.vendor ? 'Edit vendor' : 'Add a vendor'} subtitle="Keep supplier contact and payment information up to date." onClose={() => setModal(null)}><VendorForm vendor={modal.vendor} onSave={saveVendor} onClose={() => setModal(null)} /></Modal>}
    {modal?.type === 'adjustment' && <AdjustmentModal product={modal.product} products={products} onSave={saveAdjustment} onClose={() => setModal(null)} />}
    {toast && <div className="toast"><span>✓</span>{toast}</div>}
  </div>
}

export default App
