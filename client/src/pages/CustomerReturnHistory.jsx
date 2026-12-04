import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { History, RefreshCw, Package, Clock3 } from 'lucide-react';
import './CustomerReturnHistory.css';

function CustomerReturnHistory() {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReturns = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await apiFetch('/api/returns');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load return history.');
      }

      setReturns(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Unable to load return history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReturns();
  }, [loadReturns]);

  const formatDate = date => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusClass = status =>
    `history-status history-${(status || 'unknown').toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <section className="customer-history">
      <div className="customer-history-header">
        <div className="customer-history-title">
          <div className="customer-history-icon">
            <History size={25} />
          </div>
          <div>
            <h2>My Return History</h2>
            <p>View and track all your previous return requests.</p>
          </div>
        </div>

        <button
          className="customer-history-refresh"
          onClick={loadReturns}
          disabled={loading}
          type="button"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="customer-history-message">
          Loading your return history...
        </div>
      ) : error ? (
        <div className="customer-history-error">{error}</div>
      ) : returns.length === 0 ? (
        <div className="customer-history-empty">
          <Package size={35} />
          <h3>No return requests yet</h3>
          <p>Your submitted return requests will appear here.</p>
        </div>
      ) : (
        <div className="customer-history-list">
          {returns.map(item => (
            <article
              className="customer-history-item"
              key={item._id || item.returnId}
            >
              <div className="customer-history-item-top">
                <div>
                  <span className="customer-history-id">{item.returnId}</span>
                  <h3>{item.productName}</h3>
                  <p>Order ID: {item.orderId}</p>
                </div>

                <span className={getStatusClass(item.status)}>
                  {item.status}
                </span>
              </div>

              <div className="customer-history-details">
                <div>
                  <Clock3 size={16} />
                  <span>
                    Requested: {formatDate(item.returnDate || item.createdAt)}
                  </span>
                </div>

                <div>
                  <Package size={16} />
                  <span>Pickup: {item.pickupStatus || 'Not Scheduled'}</span>
                </div>
              </div>

              <div className="customer-history-footer">
                <span>Refund Status</span>
                <span className={getStatusClass(item.refundStatus)}>
                  {item.refundStatus || 'Not Started'}
                </span>
              </div>

              {item.trackingId && (
                <p className="customer-history-tracking">
                  Tracking ID: <strong>{item.trackingId}</strong>
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default CustomerReturnHistory;
