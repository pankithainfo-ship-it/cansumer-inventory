import { useState } from 'react'
import { Modal } from './Ui.jsx'

const today = new Date().toISOString().slice(0, 10)

export function ProductForm({ product, onSave, onClose }) {
  const [form, setForm] = useState(() => product ? { ...product, mrp: product.mrp ?? product.price, gstRate: product.gstRate ?? 18, warranty: product.warranty || '' } : { id: `PRD-${Date.now().toString().slice(-6)}`, barcode: '', name: '', category: 'Electronics', description: '', image: '', purchase: '', price: '', mrp: '', gstRate: 18, warranty: '', quantity: '', sold: 0, supplier: '', min: 5, status: 'Active', icon: '📦', manufacturingDate: '', expiryDate: '' })
  const [error, setError] = useState('')
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const submit = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.price || form.quantity === '') return setError('Product name, selling price, and quantity are required.')
    if (Number(form.price) <= 0 || Number(form.quantity) < 0 || Number(form.purchase || 0) < 0) return setError('Prices must be positive and quantity cannot be negative.')
    if (Number(form.quantity) < Number(form.sold || 0)) return setError('Total quantity cannot be less than the quantity already sold.')
    if (Number(form.gstRate) < 0 || Number(form.gstRate) > 100 || (form.mrp && Number(form.mrp) < Number(form.price))) return setError('GST must be between 0 and 100%, and MRP cannot be below the selling price.')
    onSave({ ...form, name: form.name.trim(), price: Number(form.price), mrp: Number(form.mrp || form.price), gstRate: Number(form.gstRate), purchase: Number(form.purchase || 0), quantity: Number(form.quantity), min: Number(form.min || 0), sold: Number(form.sold || 0), id: form.id })
  }
  return <form className="form-body" onSubmit={submit}>
    <div className="form-grid">
      <label className="field"><span>Product ID</span><input value={form.id} readOnly /></label>
      <label className="field"><span>Available stock</span><input value={Math.max(0, Number(form.quantity || 0) - Number(form.sold || 0))} readOnly /></label>
      <label className="field span-2"><span>Product name <b>*</b></span><input autoFocus value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="e.g. Studio Headphones" required /></label>
      <label className="field span-2"><span>Barcode</span><input value={form.barcode || ''} onChange={(e) => update('barcode', e.target.value.trim())} placeholder="Scan or enter a barcode (optional)" /></label>
      <label className="field"><span>Category</span><select value={form.category} onChange={(e) => update('category', e.target.value)}>{['Electronics', 'Accessories', 'Home & Living', 'Beauty', 'Clothing', 'Other'].map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="field"><span>Status</span><select value={form.status} onChange={(e) => update('status', e.target.value)}><option>Active</option><option>Inactive</option></select></label>
      <label className="field"><span>Selling price <b>*</b></span><div className="input-prefix"><i>₹</i><input type="number" min="0.01" step="0.01" value={form.price} onChange={(e) => update('price', e.target.value)} placeholder="0.00" required /></div></label>
      <label className="field"><span>MRP</span><div className="input-prefix"><i>₹</i><input type="number" min="0" step="0.01" value={form.mrp} onChange={(e) => update('mrp', e.target.value)} placeholder="Same as selling price" /></div></label>
      <label className="field"><span>Purchase price</span><div className="input-prefix"><i>₹</i><input type="number" min="0" step="0.01" value={form.purchase} onChange={(e) => update('purchase', e.target.value)} placeholder="0.00" /></div></label>
      <label className="field"><span>GST rate (%)</span><input type="number" min="0" max="100" step="0.01" value={form.gstRate} onChange={(e) => update('gstRate', e.target.value)} /></label>
      <label className="field"><span>Warranty period</span><input value={form.warranty} onChange={(e) => update('warranty', e.target.value)} placeholder="e.g. 1 Year" /></label>
      <label className="field"><span>Total quantity <b>*</b></span><input type="number" min="0" value={form.quantity} onChange={(e) => update('quantity', e.target.value)} placeholder="0" required /></label>
      <label className="field"><span>Minimum stock level</span><input type="number" min="0" value={form.min} onChange={(e) => update('min', e.target.value)} /></label>
      <label className="field span-2"><span>Supplier name</span><input value={form.supplier} onChange={(e) => update('supplier', e.target.value)} placeholder="Supplier or vendor" /></label>
      <label className="field"><span>Manufacturing date</span><input type="date" value={form.manufacturingDate || ''} onChange={(e) => update('manufacturingDate', e.target.value)} /></label>
      <label className="field"><span>Expiry date</span><input type="date" value={form.expiryDate || ''} onChange={(e) => update('expiryDate', e.target.value)} /></label>
      <label className="field span-2"><span>Product image URL</span><input type="url" value={form.image || ''} onChange={(e) => update('image', e.target.value)} placeholder="https://example.com/product-image.jpg" /></label>
      <label className="field span-2"><span>Description</span><textarea rows="3" value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="A short product description" /></label>
    </div>
    {error && <p className="form-error">{error}</p>}
    <footer className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary">{product ? 'Save changes' : 'Add product'}</button></footer>
  </form>
}

export function CustomerForm({ customer, onSave, onClose }) {
  const [form, setForm] = useState(() => customer || { id: `CUS-${Date.now().toString().slice(-6)}`, name: '', email: '', mobile: '', city: '', state: '', pinCode: '', address: '', registered: today })
  const [error, setError] = useState('')
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const submit = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.mobile.trim()) return setError('Customer name and mobile number are required.')
    onSave({ ...form, name: form.name.trim(), id: form.id })
  }
  return <form className="form-body" onSubmit={submit}><div className="form-grid">
    <label className="field span-2"><span>Customer ID</span><input value={form.id} readOnly /></label>
    <label className="field span-2"><span>Full name <b>*</b></span><input autoFocus value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Customer name" required /></label>
    <label className="field"><span>Mobile number <b>*</b></span><input value={form.mobile} onChange={(e) => update('mobile', e.target.value)} placeholder="+1 (555) 000-0000" required /></label>
    <label className="field"><span>Email address</span><input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="name@email.com" /></label>
    <label className="field"><span>City</span><input value={form.city} onChange={(e) => update('city', e.target.value)} placeholder="City" /></label>
    <label className="field"><span>State</span><input value={form.state || ''} onChange={(e) => update('state', e.target.value)} placeholder="State" /></label>
    <label className="field"><span>PIN code</span><input inputMode="numeric" value={form.pinCode || ''} onChange={(e) => update('pinCode', e.target.value)} placeholder="Postal code" /></label>
    <label className="field"><span>Registration date</span><input type="date" value={form.registered} onChange={(e) => update('registered', e.target.value)} /></label>
    <label className="field span-2"><span>Billing address</span><input value={form.address} onChange={(e) => update('address', e.target.value)} placeholder="Street address" /></label>
  </div>{error && <p className="form-error">{error}</p>}<footer className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary">{customer ? 'Save changes' : 'Add customer'}</button></footer></form>
}

export function VendorForm({ vendor, onSave, onClose }) {
  const [form, setForm] = useState(() => vendor || {
    id: `VEN${Date.now().toString().slice(-6)}`,
    name: '',
    companyName: '',
    contactPerson: '',
    mobile: '',
    email: '',
    address: '',
    city: '',
    state: '',
    gstNumber: '',
    products: '',
    paymentTerms: 'Net 30',
    bankDetails: '',
    status: 'Active',
    registered: today,
  })
  const [error, setError] = useState('')
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const submit = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.companyName.trim() || !form.mobile.trim()) {
      return setError('Vendor name, company name, and mobile number are required.')
    }
    onSave({ ...form, name: form.name.trim(), companyName: form.companyName.trim(), id: form.id })
  }
  return <form className="form-body" onSubmit={submit}>
    <div className="form-grid">
      <label className="field"><span>Vendor ID</span><input value={form.id} readOnly /></label>
      <label className="field"><span>Vendor status</span><select value={form.status} onChange={(event) => update('status', event.target.value)}><option>Active</option><option>Inactive</option></select></label>
      <label className="field"><span>Vendor name <b>*</b></span><input autoFocus value={form.name} onChange={(event) => update('name', event.target.value)} required placeholder="Vendor name" /></label>
      <label className="field"><span>Company name <b>*</b></span><input value={form.companyName} onChange={(event) => update('companyName', event.target.value)} required placeholder="Business or company name" /></label>
      <label className="field"><span>Contact person</span><input value={form.contactPerson} onChange={(event) => update('contactPerson', event.target.value)} placeholder="Primary contact" /></label>
      <label className="field"><span>Mobile number <b>*</b></span><input value={form.mobile} onChange={(event) => update('mobile', event.target.value)} required placeholder="Mobile number" /></label>
      <label className="field span-2"><span>Email address</span><input type="email" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder="vendor@example.com" /></label>
      <label className="field span-2"><span>Business address</span><input value={form.address} onChange={(event) => update('address', event.target.value)} placeholder="Street address" /></label>
      <label className="field"><span>City</span><input value={form.city} onChange={(event) => update('city', event.target.value)} placeholder="City" /></label>
      <label className="field"><span>State</span><input value={form.state} onChange={(event) => update('state', event.target.value)} placeholder="State" /></label>
      <label className="field"><span>GST number</span><input value={form.gstNumber} onChange={(event) => update('gstNumber', event.target.value.toUpperCase())} placeholder="GST registration number" /></label>
      <label className="field"><span>Payment terms</span><select value={form.paymentTerms} onChange={(event) => update('paymentTerms', event.target.value)}>{['Cash on delivery', 'Net 15', 'Net 30', 'Net 45', 'Online payment', 'Bank transfer'].map((term) => <option key={term}>{term}</option>)}</select></label>
      <label className="field span-2"><span>Products / services supplied</span><input value={form.products} onChange={(event) => update('products', event.target.value)} placeholder="Products or services" /></label>
      <label className="field span-2"><span>Bank details</span><input value={form.bankDetails} onChange={(event) => update('bankDetails', event.target.value)} placeholder="Bank name and account reference" /></label>
      <label className="field"><span>Registration date</span><input type="date" value={form.registered} onChange={(event) => update('registered', event.target.value)} /></label>
    </div>
    {error && <p className="form-error">{error}</p>}
    <footer className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary">{vendor ? 'Save changes' : 'Add vendor'}</button></footer>
  </form>
}

export function AdjustmentModal({ product, products, onSave, onClose }) {
  const [productId, setProductId] = useState(product?.id || '')
  const [type, setType] = useState('in')
  const [quantity, setQuantity] = useState('')
  const [reason, setReason] = useState('New stock')
  const [error, setError] = useState('')
  const selectedProduct = products.find((item) => item.id === productId)
  const available = selectedProduct ? selectedProduct.quantity - selectedProduct.sold : 0
  const submit = (event) => {
    event.preventDefault()
    if (!productId || Number(quantity) <= 0) return setError('Choose a product and enter a quantity greater than zero.')
    if (type === 'out' && Number(quantity) > available) return setError(`Only ${available} units are currently available.`)
    onSave({ productId, type, quantity: Number(quantity), reason })
  }
  return <Modal title="Stock adjustment" subtitle="Record stock coming in or going out." onClose={onClose}><form className="form-body" onSubmit={submit}><div className="adjust-toggle"><button type="button" className={type === 'in' ? 'selected' : ''} onClick={() => setType('in')}>Stock in</button><button type="button" className={type === 'out' ? 'selected' : ''} onClick={() => setType('out')}>Stock out</button></div><div className="form-grid"><label className="field span-2"><span>Product</span><select value={productId} onChange={(e) => setProductId(e.target.value)}><option value="">Choose a product...</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.quantity - p.sold} available)</option>)}</select></label><label className="field"><span>Quantity</span><input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="0" /></label><label className="field"><span>Reason</span><select value={reason} onChange={(e) => setReason(e.target.value)}>{(type === 'in' ? ['New stock', 'Customer return', 'Stock correction'] : ['Damaged goods', 'Internal use', 'Stock correction']).map((item) => <option key={item}>{item}</option>)}</select></label></div>{error && <p className="form-error">{error}</p>}<footer className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary">Save adjustment</button></footer></form></Modal>
}

