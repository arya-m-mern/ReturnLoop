import { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { Search, ShoppingBag, Eye, Download } from 'lucide-react';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await apiFetch('/api/orders');
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Failed to load orders');
        }

        setOrders(data.orders);
      } catch (err) {
        setError(err.message || 'Unable to connect to the server');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const filteredOrders = orders.filter(order => {
    const matchesSearch =
      `${order.orderId} ${order.customerName} ${order.productName} ${order.customerEmail}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter = filter === 'All' || order.orderStatus === filter;

    return matchesSearch && matchesFilter;
  });

  const formatDate = date => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };
  const exportOrders = () => {
    if (orders.length === 0) {
      alert('No orders available to export.');
      return;
    }

    const headers = [
      'Order ID',
      'Customer Name',
      'Customer Email',
      'Product',
      'Order Date',
      'Amount',
      'Payment',
      'Status',
    ];

    const rows = orders.map(order => [
      order.orderId,
      order.customerName,
      order.customerEmail,
      order.productName,
      formatDate(order.orderDate),
      order.price,
      'Not recorded',
      order.orderStatus,
    ]);

    const csvContent = [headers, ...rows]
      .map(row =>
        row
          .map(value => `"${String(value ?? '').replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n');

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'ReturnLoop_Orders.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  const totalOrders = orders.length;
  const deliveredOrders = orders.filter(
    order => order.orderStatus === 'Delivered'
  ).length;
  const processingOrders = orders.filter(
    order => order.orderStatus === 'Processing'
  ).length;
  const shippedOrders = orders.filter(
    order => order.orderStatus === 'Shipped'
  ).length;

  return (
    <div className="orders-page">
      <div className="orders-heading">
        <div>
          <h2>Orders Management</h2>
          <p>View and manage all customer orders.</p>
        </div>

        <button className="orders-export" onClick={exportOrders}>
          <Download size={17} />
          Export Orders
        </button>
      </div>

      <div className="orders-summary">
        <div className="orders-summary-card">
          <ShoppingBag size={23} />
          <div>
            <span>Total Orders</span>
            <h3>{totalOrders}</h3>
          </div>
        </div>

        <div className="orders-summary-card">
          <ShoppingBag size={23} />
          <div>
            <span>Delivered</span>
            <h3>{deliveredOrders}</h3>
          </div>
        </div>

        <div className="orders-summary-card">
          <ShoppingBag size={23} />
          <div>
            <span>Processing</span>
            <h3>{processingOrders}</h3>
          </div>
        </div>

        <div className="orders-summary-card">
          <ShoppingBag size={23} />
          <div>
            <span>Shipped</span>
            <h3>{shippedOrders}</h3>
          </div>
        </div>
      </div>

      <div className="orders-table-panel">
        <div className="orders-toolbar">
          <div>
            <h3>All Orders</h3>
            <p>Recent customer purchases</p>
          </div>

          <div className="orders-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search orders..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="orders-filters">
          {['All', 'Delivered', 'Processing', 'Shipped', 'Cancelled'].map(
            item => (
              <button
                key={item}
                className={filter === item ? 'selected' : ''}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            )
          )}
        </div>

        <div className="orders-table-scroll">
          <table className="orders-table">
            <thead>
              <tr>
                <th>ORDER ID</th>
                <th>CUSTOMER</th>
                <th>PRODUCT</th>
                <th>DATE</th>
                <th>AMOUNT</th>
                <th>PAYMENT</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="orders-empty">
                    Loading orders...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="8" className="orders-empty">
                    {error}
                  </td>
                </tr>
              ) : filteredOrders.length > 0 ? (
                filteredOrders.map(order => (
                  <tr key={order._id}>
                    <td className="order-id">{order.orderId}</td>

                    <td>
                      <strong>{order.customerName}</strong>
                      <small className="order-email">
                        {order.customerEmail}
                      </small>
                    </td>

                    <td>{order.productName}</td>
                    <td>{formatDate(order.orderDate)}</td>
                    <td className="order-amount">
                      ₹{Number(order.price).toLocaleString('en-IN')}
                    </td>

                    <td>
                      <span className="order-badge unpaid">Not recorded</span>
                    </td>

                    <td>
                      <span
                        className={`order-badge ${order.orderStatus.toLowerCase()}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    <td>
                      <button
                        className="order-view"
                        title="View order"
                        onClick={() =>
                          alert(
                            `Order: ${order.orderId}\nCustomer: ${order.customerName}\nEmail: ${order.customerEmail}\nProduct: ${order.productName}\nAmount: ₹${order.price}\nStatus: ${order.orderStatus}`
                          )
                        }
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="orders-empty">
                    No matching orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="orders-bottom">
          Showing {filteredOrders.length} of {orders.length} orders
        </div>
      </div>
    </div>
  );
}

export default Orders;
