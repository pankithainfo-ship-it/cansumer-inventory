import { useState } from 'react'
import { Icon, PageHeading } from './Ui.jsx'

const today = new Date().toISOString().slice(0, 10)
const money = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value || 0)
const newInvoiceNumber = (sales) => `INV-${new Date().getFullYear()}-${String(sales.length + 1).padStart(3, '0')}`
const emptyCustomer = { name: '', mobile: '', email: '', address: '', gstIn: '' }
const newLine = () => ({ productId: '', barcode: '', serial: '', warranty: '', quantity: 1, mrp: 0, price: 0, gstRate: 18 })

export function SalesPage({ products, customers, sales, onSale }) {
  const [invoiceNumber, setInvoiceNumber] = useState(() => newInvoiceNumber(sales))
  const [orderDate, setOrderDate] = useState(today)
  const [channel, setChannel] = useState('In-Store / Counter')
  const [salesperson, setSalesperson] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [customer, setCustomer] = useState(emptyCustomer)
  const [items, setItems] = useState([newLine()])
  const [discount, setDiscount] = useState('0')
  const [charges, setCharges] = useState('0')
  const [taxType, setTaxType] = useState('CGST + SGST')
  const [payment, setPayment] = useState('UPI')
  const [paymentStatus, setPaymentStatus] = useState('Paid in Full')
  const [advance, setAdvance] = useState('0')
  const [transactionId, setTransactionId] = useState('')
  const [customerSignature, setCustomerSignature] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [error, setError] = useState('')

  const subtotal = items.reduce((sum, line) => sum + Number(line.price || 0) * Number(line.quantity || 0), 0)
  const discountAmount = Number(discount || 0)
  const discountFactor = subtotal ? (subtotal - discountAmount) / subtotal : 0
  const taxAmount = items.reduce((sum, line) => sum + Number(line.price || 0) * Number(line.quantity || 0) * Number(line.gstRate || 0) / 100, 0) * discountFactor
  const cgst = taxType === 'CGST + SGST' ? taxAmount / 2 : 0
  const sgst = taxType === 'CGST + SGST' ? taxAmount / 2 : 0
  const igst = taxType === 'IGST' ? taxAmount : 0
  const deliveryCharges = Number(charges || 0)
  const total = Math.round((subtotal - discountAmount + taxAmount + deliveryCharges) * 100) / 100
  const paidAmount = paymentStatus === 'Paid in Full' ? total : paymentStatus === 'Partial Advance' ? Number(advance || 0) : 0

  const updateLine = (index, updates) => setItems((current) => current.map((line, lineIndex) => lineIndex === index ? { ...line, ...updates } : line))
  const applyProduct = (index, product) => updateLine(index, {
    productId: product.id,
    barcode: product.barcode || product.id,
    serial: '',
    warranty: product.warranty || '',
    mrp: Number(product.mrp || product.price),
    price: Number(product.price),
    gstRate: Number(product.gstRate ?? 18),
  })
  const scanBarcode = (index, value) => {
    const barcode = value.trim()
    const match = products.find((product) => product.barcode === barcode || product.id === barcode)
    updateLine(index, match ? {
      productId: match.id,
      barcode: value,
      serial: '',
      warranty: match.warranty || '',
      mrp: Number(match.mrp || match.price),
      price: Number(match.price),
      gstRate: Number(match.gstRate ?? 18),
    } : { productId: '', barcode: value })
  }
  const selectCustomer = (id) => {
    setCustomerId(id)
    const selected = customers.find((item) => item.id === id)
    setCustomer(selected ? {
      name: selected.name || '',
      mobile: selected.mobile || '',
      email: selected.email || '',
      address: selected.address || '',
      gstIn: selected.gstIn || '',
    } : emptyCustomer)
  }

  const submit = (event) => {
    event.preventDefault()
    setError('')
    if (!customer.name.trim() || !customer.mobile.trim()) return setError('Customer name and phone number are required.')
    if (!items.length || items.some((line) => !line.productId || !Number.isInteger(Number(line.quantity)) || Number(line.quantity) <= 0)) return setError('Add a valid product and quantity for each order line.')
    if (items.some((line) => Number(line.price) <= 0 || Number(line.mrp) < Number(line.price) || Number(line.gstRate) < 0 || Number(line.gstRate) > 100)) return setError('Selling prices must be positive, MRP cannot be below the selling price, and GST rates must be between 0 and 100%.')
    if (discountAmount < 0 || discountAmount > subtotal) return setError('Discount must be between zero and the subtotal.')
    if (!Number.isFinite(deliveryCharges) || deliveryCharges < 0) return setError('Delivery and installation charges cannot be negative.')
    if (items.some((line) => !products.some((product) => product.id === line.productId && product.status === 'Active'))) return setError('Remove products that are no longer active.')
    const quantities = items.reduce((result, line) => ({ ...result, [line.productId]: (result[line.productId] || 0) + Number(line.quantity) }), {})
    const unavailableId = Object.keys(quantities).find((id) => {
      const product = products.find((item) => item.id === id)
      return !product || quantities[id] > product.quantity - product.sold
    })
    if (unavailableId) return setError(`Not enough stock for ${products.find((item) => item.id === unavailableId)?.name || 'a selected product'}.`)
    if (paymentStatus === 'Partial Advance' && (!Number(advance) || Number(advance) <= 0 || Number(advance) >= total)) return setError('Enter an advance amount greater than zero and less than the grand total.')
    if (!termsAccepted) return setError('Please acknowledge the sale terms before completing the order.')

    onSale({
      id: invoiceNumber,
      customerId: customerId || null,
      customer: customer.name.trim(),
      customerData: { ...customer, name: customer.name.trim(), mobile: customer.mobile.trim() },
      date: orderDate,
      channel,
      salesperson: salesperson.trim(),
      subtotal,
      discount: discountAmount,
      tax: taxAmount,
      cgst,
      sgst,
      igst,
      taxType,
      charges: deliveryCharges,
      total,
      payment,
      paymentStatus: paymentStatus === 'Paid in Full' ? 'Paid' : paymentStatus === 'Partial Advance' ? 'Partial' : 'Pending',
      paymentLabel: paymentStatus,
      paidAmount,
      balanceDue: Math.max(0, total - paidAmount),
      transactionId: transactionId.trim(),
      termsAccepted,
      customerSignature: customerSignature.trim(),
      items: items.map((line) => {
        const product = products.find((item) => item.id === line.productId)
        return {
          productId: product.id,
          name: product.name,
          barcode: line.barcode || product.barcode || product.id,
          category: product.category,
          serial: line.serial.trim(),
          warranty: line.warranty.trim(),
          quantity: Number(line.quantity),
          mrp: Number(line.mrp),
          price: Number(line.price),
          gstRate: Number(line.gstRate),
        }
      }),
    })
    setInvoiceNumber(newInvoiceNumber([...sales, {}]))
    setOrderDate(today)
    setChannel('In-Store / Counter')
    setSalesperson('')
    setCustomerId('')
    setCustomer(emptyCustomer)
    setItems([newLine()])
    setDiscount('0')
    setCharges('0')
    setTaxType('CGST + SGST')
    setPayment('UPI')
    setPaymentStatus('Paid in Full')
    setAdvance('0')
    setTransactionId('')
    setCustomerSignature('')
    setTermsAccepted(false)
  }

  return <div className="page-content sales-page">
    <PageHeading eyebrow="WORKSPACE · CHECKOUT" title="Sales" description="Create a retail or wholesale sales order and update stock when it is completed." action={<span className="invoice-number"><span>ORDER / INVOICE</span>{invoiceNumber}</span>} />
    <form className="sales-form" onSubmit={submit}>
      <section className="panel sales-section">
        <div className="section-title"><span className="number-badge">01</span><div><h2>Order details</h2><p>Choose the order date, sales channel, and salesperson.</p></div></div>
        <div className="form-grid">
          <label className="field"><span>Order / invoice number</span><input value={invoiceNumber} readOnly /></label>
          <label className="field"><span>Order date</span><input type="date" value={orderDate} onChange={(event) => setOrderDate(event.target.value)} required /></label>
          <label className="field"><span>Sales channel</span><select value={channel} onChange={(event) => setChannel(event.target.value)}><option>In-Store / Counter</option><option>Online / App</option><option>B2B / Wholesale</option></select></label>
          <label className="field"><span>Salesperson / counter ID</span><input value={salesperson} onChange={(event) => setSalesperson(event.target.value)} placeholder="Name or staff ID" /></label>
        </div>
      </section>

      <section className="panel sales-section">
        <div className="section-title"><span className="number-badge">02</span><div><h2>Customer & billing information</h2><p>Enter customer details for the invoice and billing record.</p></div></div>
        <div className="form-grid">
          <label className="field span-2"><span>Existing customer (optional)</span><select value={customerId} onChange={(event) => selectCustomer(event.target.value)}><option value="">Enter a new customer</option>{customers.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.mobile}</option>)}</select></label>
          <label className="field"><span>Customer / business name <b>*</b></span><input value={customer.name} onChange={(event) => setCustomer((current) => ({ ...current, name: event.target.value }))} placeholder="Full name or business name" required /></label>
          <label className="field"><span>Phone number (WhatsApp / SMS) <b>*</b></span><input type="tel" value={customer.mobile} onChange={(event) => setCustomer((current) => ({ ...current, mobile: event.target.value }))} placeholder="+91 98765 43210" required /></label>
          <label className="field"><span>Email address</span><input type="email" value={customer.email} onChange={(event) => setCustomer((current) => ({ ...current, email: event.target.value }))} placeholder="customer@email.com" /></label>
          <label className="field"><span>Customer GSTIN (optional)</span><input value={customer.gstIn} onChange={(event) => setCustomer((current) => ({ ...current, gstIn: event.target.value.toUpperCase() }))} placeholder="GST registration number" /></label>
          <label className="field span-2"><span>Billing / delivery address</span><textarea rows="2" value={customer.address} onChange={(event) => setCustomer((current) => ({ ...current, address: event.target.value }))} placeholder="Street, area, city, state, PIN code" /></label>
        </div>
      </section>

      <section className="panel sales-section">
        <div className="section-title"><span className="number-badge">03</span><div><h2>Product line items</h2><p>Scan a SKU or barcode, then add serial, warranty, quantity, and GST details.</p></div></div>
        <div className="sales-items-scroll"><table className="sales-items-table"><thead><tr><th>S.No</th><th>SKU / Barcode</th><th>Product name & category</th><th>Serial / IMEI</th><th>Warranty</th><th>Qty</th><th>MRP (₹)</th><th>Selling price (₹)</th><th>GST %</th><th>Line total (₹)</th><th /></tr></thead><tbody>
          {items.map((line, index) => {
            const product = products.find((item) => item.id === line.productId)
            const lineTotal = Number(line.price || 0) * Number(line.quantity || 0)
            return <tr key={index}>
              <td>{index + 1}</td>
              <td><input aria-label={`SKU or barcode for line ${index + 1}`} value={line.barcode} onChange={(event) => scanBarcode(index, event.target.value)} placeholder="Scan / type" /></td>
              <td><select aria-label={`Product for line ${index + 1}`} value={line.productId} onChange={(event) => { const selected = products.find((item) => item.id === event.target.value); if (selected) applyProduct(index, selected); else updateLine(index, { productId: '' }) }}><option value="">Choose product...</option>{products.filter((item) => item.status === 'Active').map((item) => <option key={item.id} value={item.id}>{item.name} · {item.category} · {item.quantity - item.sold} available</option>)}</select><small>{product ? product.category : 'Select or scan a product'}</small></td>
              <td><input aria-label={`Serial or IMEI for line ${index + 1}`} value={line.serial} onChange={(event) => updateLine(index, { serial: event.target.value })} placeholder="Optional" /></td>
              <td><input aria-label={`Warranty for line ${index + 1}`} value={line.warranty} onChange={(event) => updateLine(index, { warranty: event.target.value })} placeholder="e.g. 1 Year" /></td>
              <td><input aria-label={`Quantity for line ${index + 1}`} type="number" min="1" step="1" value={line.quantity} onChange={(event) => updateLine(index, { quantity: event.target.value })} /></td>
              <td><input aria-label={`MRP for line ${index + 1}`} type="number" min="0" step="0.01" value={line.mrp} onChange={(event) => updateLine(index, { mrp: event.target.value })} /></td>
              <td><input aria-label={`Selling price for line ${index + 1}`} type="number" min="0.01" step="0.01" value={line.price} onChange={(event) => updateLine(index, { price: event.target.value })} /></td>
              <td><input aria-label={`GST rate for line ${index + 1}`} type="number" min="0" max="100" step="0.01" value={line.gstRate} onChange={(event) => updateLine(index, { gstRate: event.target.value })} /></td>
              <td className="sales-line-total">{money(lineTotal)}</td>
              <td><button type="button" className="remove-line" aria-label={`Remove line ${index + 1}`} disabled={items.length === 1} onClick={() => setItems((current) => current.length > 1 ? current.filter((_, lineIndex) => lineIndex !== index) : current)}><Icon name="trash" size={16} /></button></td>
            </tr>
          })}
        </tbody></table></div>
        <button type="button" className="add-line" onClick={() => setItems((current) => [...current, newLine()])}><Icon name="plus" size={16} /> Add product line</button>
      </section>

      <section className="panel sales-section">
        <div className="section-title"><span className="number-badge">04</span><div><h2>Payment & summary</h2><p>Review tax, discounts, extra charges, and payment details.</p></div></div>
        <div className="sales-payment-layout">
          <div className="form-grid">
            <label className="field"><span>Tax type</span><select value={taxType} onChange={(event) => setTaxType(event.target.value)}><option>CGST + SGST</option><option>IGST</option></select></label>
            <label className="field"><span>Payment mode</span><select value={payment} onChange={(event) => setPayment(event.target.value)}><option>UPI</option><option>Credit / Debit Card</option><option>Cash</option><option>EMI / Consumer Finance</option></select></label>
            <label className="field"><span>Payment status</span><select value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)}><option>Paid in Full</option><option>Cash on Delivery (COD)</option><option>Partial Advance</option></select></label>
            <label className="field"><span>Transaction / reference ID</span><input value={transactionId} onChange={(event) => setTransactionId(event.target.value)} placeholder="UPI reference / authorization code" /></label>
            {paymentStatus === 'Partial Advance' && <label className="field"><span>Advance received (₹)</span><input type="number" min="0.01" max={total} step="0.01" value={advance} onChange={(event) => setAdvance(event.target.value)} required /></label>}
            <label className="field"><span>Delivery / installation charges (₹)</span><input type="number" min="0" step="0.01" value={charges} onChange={(event) => setCharges(event.target.value)} /></label>
          </div>
          <div className="sales-summary">
            <div><span>Subtotal (excl. tax)</span><b>{money(subtotal)}</b></div>
            <label><span>Total discount / store offer</span><span className="sales-money-input">− ₹ <input aria-label="Total discount" type="number" min="0" max={subtotal} step="0.01" value={discount} onChange={(event) => setDiscount(event.target.value)} /></span></label>
            {taxType === 'CGST + SGST' ? <><div><span>CGST</span><b>{money(cgst)}</b></div><div><span>SGST</span><b>{money(sgst)}</b></div></> : <div><span>IGST</span><b>{money(igst)}</b></div>}
            <div><span>Delivery / installation</span><b>{money(deliveryCharges)}</b></div>
            <div className="sales-grand-total"><span>Grand total payable</span><strong>{money(total)}</strong></div>
            <div><span>Paid now</span><b>{money(paidAmount)}</b></div>
            <div><span>Balance due</span><b>{money(Math.max(0, total - paidAmount))}</b></div>
          </div>
        </div>
      </section>

      <section className="panel sales-section">
        <div className="section-title"><span className="number-badge">05</span><div><h2>Terms & acknowledgment</h2><p>Capture the customer's agreement and signature.</p></div></div>
        <ul className="sales-terms"><li>Electronics items carry the manufacturer warranty specified above; retain this invoice for service claims.</li><li>Goods once sold are subject to the store return / exchange policy within 7 days in original packaging.</li></ul>
        <div className="sales-acknowledgment">
          <label className="sales-terms-check"><input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} /><span>Customer acknowledges the sale terms and product details.</span></label>
          <label className="field"><span>Customer signature / name</span><input value={customerSignature} onChange={(event) => setCustomerSignature(event.target.value)} placeholder="Customer acknowledgment" /></label>
        </div>
      </section>
      {error && <p className="form-error sales-error">{error}</p>}
      <div className="sales-submit"><span>Stock levels update after this order is completed.</span><button className="button button-primary"><Icon name="receipt" /> Complete sale</button></div>
    </form>

    <section className="panel recent-invoices sales-history">
      <div className="panel-heading"><div><h2>Recent sales</h2><p>Completed orders and payment status</p></div></div>
      <div className="table-scroll"><table><thead><tr><th>Order / invoice</th><th>Customer</th><th>Date</th><th>Channel</th><th>Payment</th><th>Total</th></tr></thead><tbody>{sales.slice(0, 5).map((sale) => <tr key={sale.id}><td className="strong-cell">{sale.id}</td><td>{sale.customer}</td><td>{sale.date}</td><td>{sale.channel || '—'}</td><td>{sale.paymentLabel || sale.paymentStatus || sale.payment}</td><td className="strong-cell">{money(sale.total)}</td></tr>)}</tbody></table></div>
    </section>
  </div>
}
