import React, { useEffect, useState } from 'react';
import { LayoutDashboard, Package, ShoppingCart, Truck, Users, LogOut, Printer } from 'lucide-react';
import api from './api';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [tab, setTab] = useState('dashboard');

  const [email, setEmail] = useState('admin@Victus.com');
  const [password, setPassword] = useState('admin123');
  const [loginError, setLoginError] = useState('');

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [movements, setMovements] = useState([]);
  const [search, setSearch] = useState('');

  // Forms
  const [newProd, setNewProd] = useState({ name: '', sku: '', category_id: 1, supplier_id: 1, purchase_price: '', selling_price: '', available_stock: 0, min_stock_level: 5, description: '' });
  const [editingProdId, setEditingProdId] = useState(null);
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [newSup, setNewSup] = useState({ name: '', company_name: '', contact_number: '', email: '', address: '', status: 'active' });
  const [editingSupId, setEditingSupId] = useState(null);
  const [supSearch, setSupSearch] = useState('');
  const [selectedCustHistory, setSelectedCustHistory] = useState(null);
  const [newCust, setNewCust] = useState({ name: '', mobile_number: '', email: '', address: '' });
  const [orderForm, setOrderForm] = useState({ customer_id: '', discount: 0, items: [{ product_id: '', quantity: 1 }] });
  const [invoice, setInvoice] = useState(null);
  const [stockModal, setStockModal] = useState(null); // { product, type: 'stock_in' | 'manual_reduction' }
  const [stockForm, setStockForm] = useState({
    quantity: '',
    supplier_id: '',
    transaction_date: new Date().toISOString().split('T')[0],
    remarks: '',
  });
  const [repFrom, setRepFrom] = useState('');
  const [repTo, setRepTo] = useState('');
  const [repStatus, setRepStatus] = useState('all');
  const loadAll = async () => {
    try {
      const [p, c, s, cu, o, m] = await Promise.all([
        api.get('/products'),
        api.get('/products/categories'),
        api.get('/suppliers'),
        api.get('/customers'),
        api.get('/orders'),
        api.get('/products/movements/all'),
      ]);
      setProducts(p.data);
      setCategories(c.data);
      setSuppliers(s.data);
      setCustomers(cu.data);
      setOrders(o.data);
      setMovements(m.data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  };

  useEffect(() => {
    if (user) loadAll();
  }, [user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
    } catch (err) {
      setLoginError(err.response?.data?.error || 'Login failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setInvoice(null);
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingProdId) {
        await api.put(`/products/${editingProdId}`, newProd);
        setEditingProdId(null);
      } else {
        await api.post('/products', newProd);
      }
      setNewProd({ name: '', sku: '', category_id: categories[0]?.id || 1, supplier_id: suppliers[0]?.id || 1, purchase_price: '', selling_price: '', available_stock: 0, min_stock_level: 5, description: '' });
      loadAll();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save product');
    }
  };

  const startEditProduct = (p) => {
    setEditingProdId(p.id);
    setNewProd({
      name: p.name,
      sku: p.sku,
      category_id: p.category_id,
      supplier_id: p.supplier_id,
      purchase_price: p.purchase_price,
      selling_price: p.selling_price,
      available_stock: p.available_stock,
      min_stock_level: p.min_stock_level,
      description: p.description || '',
      status: p.status || 'active',
    });
  };

 const toggleProductStatus = async (p) => {
    const nextStatus = p.status === 'active' ? 'inactive' : 'active';
    if (!window.confirm(`Mark "${p.name}" as ${nextStatus.toUpperCase()}?`)) return;
    try {
      await api.patch(`/products/${p.id}/status`, { status: nextStatus });
      loadAll();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update status');
    }
  };

 const openStockModal = (product, type) => {
    setStockModal({ product, type });
    setStockForm({
      quantity: '',
      supplier_id: product.supplier_id || (suppliers[0]?.id || ''),
      transaction_date: new Date().toISOString().split('T')[0],
      remarks: '',
    });
  };

  const submitStockAdjustment = async (e) => {
    e.preventDefault();
    if (!stockModal) return;
    if (stockModal.type === 'manual_reduction' && !stockForm.remarks.trim()) {
      alert('Please enter a reason for manual stock reduction.');
      return;
    }
    try {
      await api.post(`/products/${stockModal.product.id}/stock`, {
        movement_type: stockModal.type,
        quantity: Number(stockForm.quantity),
        supplier_id: stockModal.type === 'stock_in' ? stockForm.supplier_id : undefined,
        transaction_date: stockForm.transaction_date,
        remarks: stockForm.remarks.trim(),
      });
      setStockModal(null);
      loadAll();
    } catch (err) {
      alert(err.response?.data?.error || 'Stock update failed');
    }
  };

  const saveSupplier = async (e) => {
    e.preventDefault();
    try {
      if (editingSupId) {
        await api.put(`/suppliers/${editingSupId}`, newSup);
        setEditingSupId(null);
      } else {
        await api.post('/suppliers', newSup);
      }
      setNewSup({ name: '', company_name: '', contact_number: '', email: '', address: '', status: 'active' });
      loadAll();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save supplier');
    }
  };

  const startEditSupplier = (s) => {
    setEditingSupId(s.id);
    setNewSup({
      name: s.name || '',
      company_name: s.company_name || '',
      contact_number: s.contact_number || '',
      email: s.email || '',
      address: s.address || '',
      status: s.status || 'active',
    });
  };

  const addCustomer = async (e) => {
    e.preventDefault();
    try {
      await api.post('/customers', newCust);
      setNewCust({ name: '', mobile_number: '', email: '', address: '' });
      loadAll();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add customer');
    }
  };

  const createOrder = async (e) => {
    e.preventDefault();
    try {
      const validItems = orderForm.items.filter((i) => i.product_id && i.quantity > 0);
      await api.post('/orders', {
        customer_id: Number(orderForm.customer_id),
        discount: Number(orderForm.discount) || 0,
        items: validItems.map((i) => ({ product_id: Number(i.product_id), quantity: Number(i.quantity) })),
      });
      setOrderForm({ customer_id: '', discount: 0, items: [{ product_id: '', quantity: 1 }] });
      loadAll();
      alert('Order created in PENDING status!');
    } catch (err) {
      alert(err.response?.data?.error || 'Order creation failed');
    }
  };

  const updateOrderStatus = async (id, status) => {
    const confirmMsg =
      status === 'cancelled'
        ? 'Are you sure you want to CANCEL this order? (Confirmed order stock will be restored.)'
        : `Are you sure you want to mark this order as ${status.toUpperCase()}?`;
    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await api.put(`/orders/${id}/status`, { status });
      alert(res.data.message);
      loadAll();
    } catch (err) {
      alert(err.response?.data?.error || 'Status update failed');
    }
  };

  const viewInvoice = async (id) => {
    try {
      const res = await api.get(`/orders/${id}`);
      setInvoice(res.data);
    } catch (err) {
      alert('Could not load invoice');
    }
  };

  const printOnlyInvoice = () => {
    const el = document.getElementById('printable-invoice');
    if (!el) return;
    const win = window.open('', '_blank', 'width=800,height=600');
    win.document.write(`
      <html>
        <head>
          <title>Invoice - ${invoice.invoice_number || invoice.order_number}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background: #f8fafc; }
            .no-print { display: none !important; }
          </style>
        </head>
        <body>${el.innerHTML}</body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  const downloadCsv = async (type) => {
    try {
      const res = await api.get(`/reports/${type}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}_report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to download report');
    }
  };

  if (!user) {
    return (
      <div className="login-wrap">
        <form className="login-card" onSubmit={handleLogin}>
          <h1>Victus Inventory</h1>
          <p>Order & Stock Management System</p>
          {loginError && <div className="error-msg">{loginError}</div>}
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="btn btn-primary" style={{ width: '100%', padding: '0.65rem' }}>Login</button>
          <div className="demo-box">
            <strong>Demo Accounts:</strong><br />
            Admin: admin@Victus.com / admin123<br />
            Staff: staff@Victus.com / staff123
          </div>
        </form>
      </div>
    );
  }

  const lowStockProducts = products.filter((p) => p.available_stock <= p.min_stock_level);
  const totalSales = orders
    .filter((o) => ['confirmed', 'completed'].includes(o.status))
    .reduce((sum, o) => sum + Number(o.payable_amount), 0);
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCat = catFilter === 'all' || String(p.category_id) === String(catFilter);
    const matchesStatus = statusFilter === 'all' || (p.status || 'active') === statusFilter;
    return matchesSearch && matchesCat && matchesStatus;
  });

  // Dashboard KPI Calculations (database-driven)
  const totalStockUnits = products.reduce((sum, p) => sum + Number(p.available_stock || 0), 0);
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const completedSalesRevenue = orders
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => sum + Number(o.payable_amount || 0), 0);

  // Dynamic Daily Sales Chart Data (last 7 active order dates)
  const salesByDate = {};
  orders
    .filter((o) => ['confirmed', 'completed'].includes(o.status))
    .forEach((o) => {
      const dateStr = o.created_at
        ? new Date(o.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
        : 'Today';
      salesByDate[dateStr] = (salesByDate[dateStr] || 0) + Number(o.payable_amount || 0);
    });
  const chartData = Object.entries(salesByDate).slice(-7);
  const maxSale = Math.max(...chartData.map(([, val]) => val), 1);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h2>Victus WMS</h2>
        <button className={`nav-btn ${tab === 'dashboard' ? 'active' : ''}`} onClick={() => setTab('dashboard')}>
          <LayoutDashboard size={18} /> Dashboard
        </button>
        <button className={`nav-btn ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>
          <Package size={18} /> Products & Stock
        </button>
        <button className={`nav-btn ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>
          <ShoppingCart size={18} /> Orders & Invoices
        </button>
        <button className={`nav-btn ${tab === 'suppliers' ? 'active' : ''}`} onClick={() => setTab('suppliers')}>
          <Truck size={18} /> Suppliers
        </button>
        <button className={`nav-btn ${tab === 'customers' ? 'active' : ''}`} onClick={() => setTab('customers')}>
          <Users size={18} /> Customers
        </button>
        {user.role === 'admin' && (
          <button className={`nav-btn ${tab === 'reports' ? 'active' : ''}`} onClick={() => setTab('reports')}>
            <Package size={18} /> Reports
          </button>
        )}

        <div className="sidebar-footer">
          <div className="user-badge">{user.name} ({user.role.toUpperCase()})</div>
          <button className="nav-btn" onClick={handleLogout} style={{ width: '100%' }}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <main className="main">
        {tab === 'dashboard' && (
          <>
            <div className="topbar">
              <h1>Dashboard Overview</h1>
              {user?.role === 'admin' && (
                <div>
                  <button className="btn btn-primary btn-sm" onClick={() => downloadCsv('stock')}>
                    Download Stock CSV
                  </button>
                  <button className="btn btn-success btn-sm" onClick={() => downloadCsv('sales')}>
                    Download Sales CSV
                  </button>
                </div>
              )}
            </div>

            {/* KPI Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
              <div className="card" style={{ marginBottom: 0, padding: '1rem' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Total Products</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{products.length}</div>
              </div>
              <div className="card" style={{ marginBottom: 0, padding: '1rem' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Total Customers</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{customers.length}</div>
              </div>
              <div className="card" style={{ marginBottom: 0, padding: '1rem' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Stock Units</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{totalStockUnits}</div>
              </div>
              <div className="card" style={{ marginBottom: 0, padding: '1rem' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Total Orders</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{orders.length}</div>
              </div>
              <div className="card" style={{ marginBottom: 0, padding: '1rem' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Pending Orders</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#d97706' }}>{pendingOrdersCount}</div>
              </div>
              <div className="card" style={{ marginBottom: 0, padding: '1rem' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Completed Revenue</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#16a34a' }}>₹{completedSalesRevenue.toFixed(2)}</div>
              </div>
            </div>

            {/* Dynamic Daily Sales Chart */}
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Daily Sales Overview</h3>
              {chartData.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>No confirmed or completed orders yet.</p>
              ) : (
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1.25rem', height: '180px', paddingTop: '1rem', borderBottom: '1px solid #e2e8f0' }}>
                  {chartData.map(([date, amount]) => (
                    <div key={date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '4px' }}>
                        ₹{amount.toFixed(0)}
                      </span>
                      <div
                        style={{
                          width: '100%',
                          maxWidth: '48px',
                          height: `${Math.max((amount / maxSale) * 120, 12)}px`,
                          background: '#2563eb',
                          borderRadius: '4px 4px 0 0',
                          transition: 'height 0.3s ease',
                        }}
                      />
                      <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '6px' }}>{date}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <h3 style={{ marginBottom: '0.75rem' }}>Low Stock Alert Items</h3>
              {lowStockProducts.length === 0 ? (
                <p style={{ color: '#16a34a' }}>All products have sufficient stock.</p>
              ) : (
                <table>
                  <thead><tr><th>Product</th><th>SKU</th><th>Available</th><th>Min Level</th></tr></thead>
                  <tbody>
                    {lowStockProducts.map((p) => (
                      <tr key={p.id}><td>{p.name}</td><td>{p.sku}</td><td><span className="badge badge-low">{p.available_stock}</span></td><td>{p.min_stock_level}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="card">
              <h3 style={{ marginBottom: '0.75rem' }}>Recent Stock Movements (Audit Trail)</h3>
              <table>
                <thead><tr><th>Date</th><th>Product</th><th>Type</th><th>Prev</th><th>Qty</th><th>Updated</th><th>User</th><th>Remarks</th></tr></thead>
                <tbody>
                  {movements.slice(0, 10).map((m) => (
                    <tr key={m.id}>
                      <td>{new Date(m.movement_date).toLocaleString()}</td>
                      <td>{m.product_name}</td>
                      <td>{m.movement_type}</td>
                      <td>{m.previous_qty}</td>
                      <td>{m.movement_qty}</td>
                      <td><strong>{m.updated_qty}</strong></td>
                      <td>{m.user_name}</td>
                      <td>{m.remarks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'products' && (
          <>
            <div className="topbar">
              <h1>Products & Stock</h1>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <input placeholder="Search name or SKU..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: '200px', margin: 0 }} />
                <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} style={{ width: '160px', margin: 0 }}>
                  <option value="all">All Categories</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: '140px', margin: 0 }}>
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            {user.role === 'admin' && (
              <form className="card" onSubmit={saveProduct}>
                <h3 style={{ marginBottom: '0.75rem' }}>
                  {editingProdId ? 'Edit Product (Admin Only)' : 'Add New Product (Admin Only)'}
                </h3>
                <div className="form-row">
                  <div><label>Name</label><input required value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} /></div>
                  <div><label>SKU</label><input required value={newProd.sku} onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })} /></div>
                  <div>
                    <label>Category</label>
                    <select value={newProd.category_id} onChange={(e) => setNewProd({ ...newProd, category_id: e.target.value })}>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label>Supplier</label>
                    <select value={newProd.supplier_id} onChange={(e) => setNewProd({ ...newProd, supplier_id: e.target.value })}>
                      {suppliers.map((s) => <option key={s.id} value={s.id}>{s.company_name}</option>)}
                    </select>
                  </div>
                  <div><label>Purchase Price</label><input type="number" min="0" required value={newProd.purchase_price} onChange={(e) => setNewProd({ ...newProd, purchase_price: e.target.value })} /></div>
                  <div><label>Selling Price</label><input type="number" min="0" required value={newProd.selling_price} onChange={(e) => setNewProd({ ...newProd, selling_price: e.target.value })} /></div>
                  {!editingProdId && (
                    <div><label>Initial Stock</label><input type="number" min="0" required value={newProd.available_stock} onChange={(e) => setNewProd({ ...newProd, available_stock: e.target.value })} /></div>
                  )}
                  <div><label>Min Stock Level</label><input type="number" min="0" required value={newProd.min_stock_level} onChange={(e) => setNewProd({ ...newProd, min_stock_level: e.target.value })} /></div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label>Description (Optional)</label>
                    <input value={newProd.description} onChange={(e) => setNewProd({ ...newProd, description: e.target.value })} placeholder="Short product details..." />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-primary">{editingProdId ? 'Update Product' : 'Add Product'}</button>
                  {editingProdId && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingProdId(null);
                        setNewProd({ name: '', sku: '', category_id: categories[0]?.id || 1, supplier_id: suppliers[0]?.id || 1, purchase_price: '', selling_price: '', available_stock: 0, min_stock_level: 5, description: '' });
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            )}

            <div className="card">
              <table>
                <thead>
                  <tr>
                    <th>SKU</th><th>Name</th><th>Category</th><th>Supplier</th><th>Selling ₹</th><th>Stock</th><th>Status</th>
                    {user.role === 'admin' && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td>{p.sku}</td>
                      <td>
                        <strong>{p.name}</strong>
                        {p.description && <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{p.description}</div>}
                      </td>
                      <td>{p.category_name}</td>
                      <td>{p.supplier_name}</td>
                      <td>₹{Number(p.selling_price).toFixed(2)}</td>
                      <td>
                        {p.available_stock <= p.min_stock_level
                          ? <span className="badge badge-low">{p.available_stock} (LOW)</span>
                          : p.available_stock}
                      </td>
                      <td>
                        <span className={`badge ${p.status === 'inactive' ? 'badge-cancelled' : 'badge-completed'}`}>
                          {(p.status || 'active').toUpperCase()}
                        </span>
                      </td>
                      {user.role === 'admin' && (
                        <td style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => startEditProduct(p)}>Edit</button>
                          <button className="btn btn-success btn-sm" onClick={() => openStockModal(p, 'stock_in')}>+ In</button>
                          <button className="btn btn-danger btn-sm" onClick={() => openStockModal(p, 'manual_reduction')}>- Reduce</button>
                          <button className="btn btn-secondary btn-sm" onClick={() => toggleProductStatus(p)}>
                            {p.status === 'inactive' ? 'Activate' : 'Deactivate'}
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'orders' && (
          <>
            <div className="topbar"><h1>Orders & Invoices</h1></div>
            <form className="card" onSubmit={createOrder}>
              <h3 style={{ marginBottom: '0.75rem' }}>Create New Order</h3>
              <div className="form-row">
                <div>
                  <label>Customer</label>
                  <select required value={orderForm.customer_id} onChange={(e) => setOrderForm({ ...orderForm, customer_id: e.target.value })}>
                    <option value="">-- Select Customer --</option>
                    {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.mobile_number})</option>)}
                  </select>
                </div>
                <div>
                  <label>Discount (₹)</label>
                  <input type="number" min="0" value={orderForm.discount} onChange={(e) => setOrderForm({ ...orderForm, discount: e.target.value })} />
                </div>
              </div>
              {orderForm.items.map((item, idx) => (
                <div className="form-row" key={idx}>
                  <div>
                    <label>Product #{idx + 1}</label>
                    <select required value={item.product_id} onChange={(e) => {
                      const items = [...orderForm.items];
                      items[idx].product_id = e.target.value;
                      setOrderForm({ ...orderForm, items });
                    }}>
                      <option value="">-- Select Product --</option>
                      {products
  .filter((p) => (p.status || 'active') === 'active')
  .map((p) => <option key={p.id} value={p.id}>{p.name} (₹{p.selling_price} | Stock: {p.available_stock})</option>)}
                    </select>
                  </div>
                  <div>
                    <label>Quantity</label>
                    <input type="number" min="1" required value={item.quantity} onChange={(e) => {
                      const items = [...orderForm.items];
                      items[idx].quantity = e.target.value;
                      setOrderForm({ ...orderForm, items });
                    }} />
                  </div>
                </div>
              ))}
              <button type="button" className="btn btn-secondary btn-sm" style={{ marginRight: '0.5rem' }}
                onClick={() => setOrderForm({ ...orderForm, items: [...orderForm.items, { product_id: '', quantity: 1 }] })}>
                + Add Another Item
              </button>
              <button className="btn btn-primary">Create Pending Order</button>
            </form>

            <div className="card">
              <table>
                <thead><tr><th>Order #</th><th>Invoice #</th><th>Customer</th><th>Payable</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td><strong>{o.order_number}</strong></td>
                      <td>{o.invoice_number || '-'}</td>
                      <td>{o.customer_name}</td>
                      <td>₹{Number(o.payable_amount).toFixed(2)}</td>
                      <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                      <td>
                        {o.status === 'pending' && (
                          <>
                            <button className="btn btn-primary btn-sm" onClick={() => updateOrderStatus(o.id, 'confirmed')}>Confirm</button>
                            <button className="btn btn-danger btn-sm" onClick={() => updateOrderStatus(o.id, 'cancelled')}>Cancel</button>
                          </>
                        )}
                        {o.status === 'confirmed' && (
                          <>
                            <button className="btn btn-success btn-sm" onClick={() => updateOrderStatus(o.id, 'completed')}>Complete</button>
                            <button className="btn btn-danger btn-sm" onClick={() => updateOrderStatus(o.id, 'cancelled')}>Cancel & Restore</button>
                          </>
                        )}
                          {['confirmed', 'completed'].includes(o.status) && (
  <button className="btn btn-secondary btn-sm" onClick={() => viewInvoice(o.id)}>Invoice</button>
                         )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'suppliers' && (
          <>
            <div className="topbar">
              <h1>Suppliers</h1>
              <input
                placeholder="Search company, name or phone..."
                value={supSearch}
                onChange={(e) => setSupSearch(e.target.value)}
                style={{ width: '260px', margin: 0 }}
              />
            </div>

            {user.role === 'admin' && (
              <form className="card" onSubmit={saveSupplier}>
                <h3 style={{ marginBottom: '0.75rem' }}>
                  {editingSupId ? 'Edit Supplier (Admin Only)' : 'Add Supplier (Admin Only)'}
                </h3>
                <div className="form-row">
                  <div><label>Contact Name</label><input required value={newSup.name} onChange={(e) => setNewSup({ ...newSup, name: e.target.value })} /></div>
                  <div><label>Company Name</label><input required value={newSup.company_name} onChange={(e) => setNewSup({ ...newSup, company_name: e.target.value })} /></div>
                  <div><label>Contact Number</label><input required value={newSup.contact_number} onChange={(e) => setNewSup({ ...newSup, contact_number: e.target.value })} /></div>
                  <div><label>Email</label><input value={newSup.email} onChange={(e) => setNewSup({ ...newSup, email: e.target.value })} /></div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label>Address</label>
                    <input value={newSup.address} onChange={(e) => setNewSup({ ...newSup, address: e.target.value })} placeholder="Full supplier address..." />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-primary">{editingSupId ? 'Update Supplier' : 'Add Supplier'}</button>
                  {editingSupId && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingSupId(null);
                        setNewSup({ name: '', company_name: '', contact_number: '', email: '', address: '', status: 'active' });
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            )}

            <div className="card">
              <table>
                <thead>
                  <tr>
                    <th>Company</th><th>Contact Name</th><th>Phone</th><th>Email</th><th>Address</th><th>Status</th>
                    {user.role === 'admin' && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {suppliers
                    .filter((s) =>
                      `${s.company_name} ${s.name} ${s.contact_number}`.toLowerCase().includes(supSearch.toLowerCase())
                    )
                    .map((s) => (
                      <tr key={s.id}>
                        <td><strong>{s.company_name}</strong></td>
                        <td>{s.name}</td>
                        <td>{s.contact_number}</td>
                        <td>{s.email}</td>
                        <td>{s.address || '-'}</td>
                        <td>{s.status}</td>
                        {user.role === 'admin' && (
                          <td>
                            <button className="btn btn-secondary btn-sm" onClick={() => startEditSupplier(s)}>
                              Edit
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'customers' && (
          <>
            <div className="topbar"><h1>Customers</h1></div>
            <form className="card" onSubmit={addCustomer}>
              <h3 style={{ marginBottom: '0.75rem' }}>Add Customer</h3>
              <div className="form-row">
                <div><label>Name</label><input required value={newCust.name} onChange={(e) => setNewCust({ ...newCust, name: e.target.value })} /></div>
                <div><label>Mobile</label><input required value={newCust.mobile_number} onChange={(e) => setNewCust({ ...newCust, mobile_number: e.target.value })} /></div>
                <div><label>Email</label><input value={newCust.email} onChange={(e) => setNewCust({ ...newCust, email: e.target.value })} /></div>
                <div><label>Address</label><input value={newCust.address} onChange={(e) => setNewCust({ ...newCust, address: e.target.value })} /></div>
              </div>
              <button className="btn btn-primary">Add Customer</button>
            </form>
            <div className="card">
              <table>
                <thead><tr><th>Name</th><th>Mobile</th><th>Email</th><th>Address</th><th>Orders</th></tr></thead>
                <tbody>
                  {customers.map((c) => {
                    const custOrders = orders.filter((o) => o.customer_id === c.id);
                    return (
                      <tr key={c.id}>
                        <td><strong>{c.name}</strong></td>
                        <td>{c.mobile_number}</td>
                        <td>{c.email}</td>
                        <td>{c.address}</td>
                        <td>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setSelectedCustHistory({ customer: c, orders: custOrders })}
                          >
                            View History ({custOrders.length})
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {selectedCustHistory && (
              <div className="modal-overlay" onClick={() => setSelectedCustHistory(null)}>
                <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                  <h3 style={{ marginBottom: '0.5rem' }}>
                    Order History — {selectedCustHistory.customer.name}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1rem' }}>
                    {selectedCustHistory.customer.mobile_number} | {selectedCustHistory.customer.address || 'No address'}
                  </p>
                  {selectedCustHistory.orders.length === 0 ? (
                    <p style={{ color: '#64748b' }}>Is customer ka abhi tak koi order nahi hai.</p>
                  ) : (
                    <table>
                      <thead><tr><th>Order #</th><th>Date</th><th>Payable ₹</th><th>Status</th></tr></thead>
                      <tbody>
                        {selectedCustHistory.orders.map((o) => (
                          <tr key={o.id}>
                            <td>{o.order_number}</td>
                            <td>{o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN') : '-'}</td>
                            <td>₹{Number(o.payable_amount).toFixed(2)}</td>
                            <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                    <button className="btn btn-secondary" onClick={() => setSelectedCustHistory(null)}>Close</button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        {tab === 'reports' && user.role === 'admin' && (() => {
          const filteredRepOrders = orders.filter((o) => {
            const oDate = o.created_at ? new Date(o.created_at).toISOString().split('T')[0] : '';
            const afterFrom = !repFrom || (oDate && oDate >= repFrom);
            const beforeTo = !repTo || (oDate && oDate <= repTo);
            const matchesStatus = repStatus === 'all' || o.status === repStatus;
            return afterFrom && beforeTo && matchesStatus;
          });
          const completedRepOrders = filteredRepOrders.filter((o) => o.status === 'completed');
          const completedRepValue = completedRepOrders.reduce((s, o) => s + Number(o.payable_amount || 0), 0);
          const outOfStockProducts = products.filter((p) => Number(p.available_stock) === 0);

          return (
            <>
              <div className="topbar">
                <h1>Reports</h1>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-primary btn-sm" onClick={() => downloadCsv('stock')}>Download Stock CSV</button>
                  <button className="btn btn-success btn-sm" onClick={() => downloadCsv('sales')}>Download Sales CSV</button>
                </div>
              </div>

              {/* Sales Report */}
              <div className="card">
                <h3 style={{ marginBottom: '0.75rem' }}>Sales Report</h3>
                <div className="form-row" style={{ marginBottom: '1rem' }}>
                  <div><label>From Date</label><input type="date" value={repFrom} onChange={(e) => setRepFrom(e.target.value)} /></div>
                  <div><label>To Date</label><input type="date" value={repTo} onChange={(e) => setRepTo(e.target.value)} /></div>
                  <div>
                    <label>Status</label>
                    <select value={repStatus} onChange={(e) => setRepStatus(e.target.value)}>
                      <option value="all">All</option>
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
                <p style={{ marginBottom: '0.75rem', fontSize: '0.95rem' }}>
                  <strong>Total Completed Orders:</strong> {completedRepOrders.length} &nbsp;|&nbsp;
                  <strong>Completed Sales Value:</strong> ₹{completedRepValue.toFixed(2)}
                </p>
                <table>
                  <thead><tr><th>Order #</th><th>Date</th><th>Customer</th><th>Payable ₹</th><th>Status</th></tr></thead>
                  <tbody>
                    {filteredRepOrders.map((o) => (
                      <tr key={o.id}>
                        <td>{o.order_number}</td>
                        <td>{o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN') : '-'}</td>
                        <td>{o.customer_name}</td>
                        <td>₹{Number(o.payable_amount).toFixed(2)}</td>
                        <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Inventory Report */}
              <div className="card">
                <h3 style={{ marginBottom: '0.75rem' }}>Inventory Report (Stock Summary)</h3>
                <p style={{ marginBottom: '0.75rem', fontSize: '0.95rem' }}>
                  <strong>Low-Stock Items:</strong> {lowStockProducts.length} &nbsp;|&nbsp;
                  <strong>Out-of-Stock Items:</strong> {outOfStockProducts.length}
                </p>
                <table>
                  <thead><tr><th>Product</th><th>SKU</th><th>Available</th><th>Min Level</th><th>Status</th></tr></thead>
                  <tbody>
                    {products.map((p) => {
                      const stock = Number(p.available_stock);
                      const label = stock === 0 ? 'OUT OF STOCK' : stock <= p.min_stock_level ? 'LOW STOCK' : 'IN STOCK';
                      const cls = stock === 0 ? 'badge-cancelled' : stock <= p.min_stock_level ? 'badge-low' : 'badge-completed';
                      return (
                        <tr key={p.id}>
                          <td>{p.name}</td>
                          <td>{p.sku}</td>
                          <td>{stock}</td>
                          <td>{p.min_stock_level}</td>
                          <td><span className={`badge ${cls}`}>{label}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Stock Movement History */}
              <div className="card">
                <h3 style={{ marginBottom: '0.75rem' }}>Stock Movement History</h3>
                <table>
                  <thead><tr><th>Date</th><th>Product</th><th>Type</th><th>Prev</th><th>Qty</th><th>Updated</th><th>User</th><th>Remarks</th></tr></thead>
                  <tbody>
                    {movements.map((m) => (
                      <tr key={m.id}>
                        <td>{new Date(m.movement_date).toLocaleString()}</td>
                        <td>{m.product_name}</td>
                        <td>{m.movement_type}</td>
                        <td>{m.previous_qty}</td>
                        <td>{m.movement_qty}</td>
                        <td><strong>{m.updated_qty}</strong></td>
                        <td>{m.user_name}</td>
                        <td>{m.remarks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          );
        })()}
        {stockModal && (
          <div className="modal-overlay" onClick={() => setStockModal(null)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <h3 style={{ marginBottom: '0.5rem' }}>
                {stockModal.type === 'stock_in' ? 'Stock In (Receive Inventory)' : 'Manual Stock Reduction'}
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1rem' }}>
                Product: <strong>{stockModal.product.name}</strong> ({stockModal.product.sku}) | Current Stock: <strong>{stockModal.product.available_stock}</strong>
              </p>

              <form onSubmit={submitStockAdjustment}>
                {stockModal.type === 'stock_in' && (
                  <div style={{ marginBottom: '0.75rem' }}>
                    <label>Supplier</label>
                    <select
                      required
                      value={stockForm.supplier_id}
                      onChange={(e) => setStockForm({ ...stockForm, supplier_id: e.target.value })}
                    >
                      <option value="">-- Select Supplier --</option>
                      {suppliers.map((s) => (
                        <option key={s.id} value={s.id}>{s.company_name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div style={{ marginBottom: '0.75rem' }}>
                  <label>{stockModal.type === 'stock_in' ? 'Received Quantity' : 'Reduction Quantity'}</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={stockForm.quantity}
                    onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })}
                  />
                </div>

                <div style={{ marginBottom: '0.75rem' }}>
                  <label>Transaction Date</label>
                  <input
                    type="date"
                    required
                    value={stockForm.transaction_date}
                    onChange={(e) => setStockForm({ ...stockForm, transaction_date: e.target.value })}
                  />
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label>
                    {stockModal.type === 'manual_reduction' ? 'Reason / Remarks (Required)' : 'Remarks (Optional)'}
                  </label>
                  <input
                    type="text"
                    required={stockModal.type === 'manual_reduction'}
                    placeholder={stockModal.type === 'manual_reduction' ? 'e.g., Damaged in transit, expired...' : 'Optional notes...'}
                    value={stockForm.remarks}
                    onChange={(e) => setStockForm({ ...stockForm, remarks: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                  <button type="submit" className={`btn ${stockModal.type === 'stock_in' ? 'btn-success' : 'btn-danger'}`}>
                    {stockModal.type === 'stock_in' ? 'Add Stock' : 'Reduce Stock'}
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setStockModal(null)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {invoice && (
          <div className="modal-overlay" onClick={() => setInvoice(null)}>
            <div id="printable-invoice" className="modal-box" onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div>
                  <h2>Victus Private Limited</h2>
                  <p style={{ fontSize: '0.85rem', color: '#64748b' }}>Order Invoice</p>
                </div>
                <div style={{ textAlign: 'right', fontSize: '0.85rem' }}>
                  <strong>Order:</strong> {invoice.order_number}<br />
                  <strong>Invoice:</strong> {invoice.invoice_number || 'PENDING'}<br />
                  <strong>Date:</strong> {invoice.created_at ? new Date(invoice.created_at).toLocaleDateString('en-IN') : '-'}<br />
                  <strong>Status:</strong> {invoice.status.toUpperCase()}
                </div>
              </div>
              <p style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>
                <strong>Bill To:</strong> {invoice.customer_name} | {invoice.mobile_number}<br />
                {invoice.customer_address}
              </p>
              <table>
                <thead><tr><th>Product</th><th>SKU</th><th>Qty</th><th>Unit ₹</th><th>Amount ₹</th></tr></thead>
                <tbody>
                  {invoice.items.map((it) => (
                    <tr key={it.id}>
                      <td>{it.product_name}</td>
                      <td>{it.sku}</td>
                      <td>{it.quantity}</td>
                      <td>₹{Number(it.unit_price).toFixed(2)}</td>
                      <td>₹{Number(it.line_amount).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ textAlign: 'right', marginTop: '1rem', fontSize: '0.95rem' }}>
                Subtotal: ₹{Number(invoice.subtotal).toFixed(2)}<br />
                Discount: ₹{Number(invoice.discount).toFixed(2)}<br />
                <strong>Total Payable: ₹{Number(invoice.payable_amount).toFixed(2)}</strong>
              </div>
              <div className="no-print" style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button className="btn btn-primary" onClick={printOnlyInvoice}><Printer size={15} /> Print Invoice</button>
                <button className="btn btn-secondary" onClick={() => setInvoice(null)}>Close</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}