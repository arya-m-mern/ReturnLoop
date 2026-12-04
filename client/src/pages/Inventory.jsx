import { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import {
  Package,
  Boxes,
  AlertTriangle,
  XCircle,
  Search,
  Plus,
  Minus,
  X,
} from 'lucide-react';

const demoProducts = [
  {
    _id: 'demo-1',
    name: 'Wireless Headphones',
    sku: 'WH-1001',
    category: 'Electronics',
    stock: 45,
    price: 2499,
  },
  {
    _id: 'demo-2',
    name: 'Smart Watch',
    sku: 'SW-1002',
    category: 'Electronics',
    stock: 8,
    price: 3999,
  },
  {
    _id: 'demo-3',
    name: 'Running Shoes',
    sku: 'RS-1003',
    category: 'Fashion',
    stock: 32,
    price: 1999,
  },
  {
    _id: 'demo-4',
    name: 'Laptop Bag',
    sku: 'LB-1004',
    category: 'Accessories',
    stock: 0,
    price: 1299,
  },
];

function Inventory() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [offlineMode, setOfflineMode] = useState(false);
  const [updatingIds, setUpdatingIds] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: 'Electronics',
    stock: '',
    price: '',
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await apiFetch('/api/inventory');
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to load inventory');
      }

      setProducts(data.products);
      setOfflineMode(false);
      setError('');
    } catch (err) {
      if (err instanceof TypeError) {
        setProducts(demoProducts);
        setOfflineMode(true);
        setError('');
      } else {
        setError(err.message || 'Unable to load inventory');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const updateStock = async (id, change) => {
    if (offlineMode) {
      setProducts(current =>
        current.map(product =>
          product._id === id
            ? { ...product, stock: Math.max(0, product.stock + change) }
            : product
        )
      );
      return;
    }

    try {
      setError('');
      setUpdatingIds(current => [...current, id]);

      const response = await apiFetch(`/api/inventory/${id}/stock`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ change }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to update stock');
      }

      setProducts(current =>
        current.map(product => (product._id === id ? data.product : product))
      );
    } catch (err) {
      setError(err.message || 'Unable to update stock');
    } finally {
      setUpdatingIds(current => current.filter(item => item !== id));
    }
  };

  const handleFormChange = e => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const addProduct = async e => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');

      const response = await apiFetch('/api/inventory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          sku: formData.sku,
          category: formData.category,
          stock: Number(formData.stock),
          price: Number(formData.price),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to add product');
      }

      setProducts(current => [...current, data.product]);

      setFormData({
        name: '',
        sku: '',
        category: 'Electronics',
        stock: '',
        price: '',
      });

      setShowForm(false);
    } catch (err) {
      setError(err.message || 'Unable to add product');
    } finally {
      setSaving(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.sku.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = category === 'All' || product.category === category;

    return matchesSearch && matchesCategory;
  });

  const totalProducts = products.length;
  const inStock = products.filter(p => p.stock >= 10).length;
  const lowStock = products.filter(p => p.stock > 0 && p.stock < 10).length;
  const outOfStock = products.filter(p => p.stock === 0).length;

  const getStatus = stock => {
    if (stock === 0) return 'Out of Stock';
    if (stock < 10) return 'Low Stock';
    return 'In Stock';
  };

  return (
    <div className="inventory-page">
      <div className="inventory-heading">
        <div>
          <h2>Inventory Management</h2>
          <p>Monitor and manage your product stock.</p>
        </div>

        <button
          className="inventory-add-button"
          onClick={() => {
            setError('');
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {offlineMode && (
        <div
          style={{
            padding: '12px 16px',
            marginBottom: '18px',
            borderRadius: '10px',
            background: '#fff7e6',
            color: '#9a6700',
            border: '1px solid #ffe0a3',
            fontSize: '13px',
          }}
        >
          Demo Mode: Inventory changes are temporary and will not be saved to
          MongoDB.
        </div>
      )}

      {error && <div className="inventory-error">{error}</div>}

      <div className="inventory-stats">
        <div className="inventory-stat-card">
          <Package />
          <div>
            <p>Total Products</p>
            <h3>{totalProducts}</h3>
          </div>
        </div>

        <div className="inventory-stat-card">
          <Boxes />
          <div>
            <p>In Stock</p>
            <h3>{inStock}</h3>
          </div>
        </div>

        <div className="inventory-stat-card">
          <AlertTriangle />
          <div>
            <p>Low Stock</p>
            <h3>{lowStock}</h3>
          </div>
        </div>

        <div className="inventory-stat-card">
          <XCircle />
          <div>
            <p>Out of Stock</p>
            <h3>{outOfStock}</h3>
          </div>
        </div>
      </div>

      <div className="inventory-table-card">
        <div className="inventory-table-heading">
          <div>
            <h3>All Products</h3>
            <p>View and update product stock.</p>
          </div>

          <div className="inventory-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="inventory-filters">
          {['All', 'Electronics', 'Fashion', 'Accessories'].map(item => (
            <button
              key={item}
              className={category === item ? 'active' : ''}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="inventory-table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>SKU</th>
                <th>CATEGORY</th>
                <th>PRICE</th>
                <th>STOCK</th>
                <th>STATUS</th>
                <th>UPDATE STOCK</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="inventory-empty">
                    Loading inventory...
                  </td>
                </tr>
              ) : (
                <>
                  {filteredProducts.map(product => (
                    <tr key={product._id}>
                      <td className="inventory-product-name">{product.name}</td>
                      <td>{product.sku}</td>
                      <td>{product.category}</td>
                      <td>₹{Number(product.price).toLocaleString('en-IN')}</td>
                      <td>{product.stock}</td>
                      <td>
                        <span
                          className={`inventory-status ${
                            product.stock === 0
                              ? 'out'
                              : product.stock < 10
                                ? 'low'
                                : 'good'
                          }`}
                        >
                          {getStatus(product.stock)}
                        </span>
                      </td>
                      <td>
                        <div className="stock-actions">
                          <button
                            onClick={() => updateStock(product._id, -1)}
                            disabled={
                              product.stock === 0 ||
                              updatingIds.includes(product._id)
                            }
                            title="Decrease stock"
                          >
                            <Minus size={15} />
                          </button>

                          <button
                            onClick={() => updateStock(product._id, 1)}
                            disabled={updatingIds.includes(product._id)}
                            title="Increase stock"
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan="7" className="inventory-empty">
                        No products found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div
          className="inventory-modal-overlay"
          onClick={() => !saving && setShowForm(false)}
        >
          <div className="inventory-modal" onClick={e => e.stopPropagation()}>
            <div className="inventory-modal-heading">
              <div>
                <h3>Add New Product</h3>
                <p>Enter the details of your new product.</p>
              </div>

              <button
                type="button"
                className="inventory-modal-close"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={addProduct}>
              <div className="inventory-form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter product name"
                  value={formData.name}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="inventory-form-group">
                <label>Product SKU</label>
                <input
                  type="text"
                  name="sku"
                  placeholder="Example: WH-1007"
                  value={formData.sku}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="inventory-form-group">
                <label>Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleFormChange}
                  required
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>

              <div className="inventory-form-row">
                <div className="inventory-form-group">
                  <label>Stock Quantity</label>
                  <input
                    type="number"
                    name="stock"
                    placeholder="0"
                    min="0"
                    step="1"
                    value={formData.stock}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="inventory-form-group">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    name="price"
                    placeholder="0"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={handleFormChange}
                    required
                  />
                </div>
              </div>

              <div className="inventory-modal-actions">
                <button
                  type="button"
                  className="inventory-cancel-button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inventory-save-button"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventory;
