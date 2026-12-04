import { Search, MoreHorizontal, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';

const getStatusClass = status => {
  const value = (status || '').toLowerCase();

  if (value.includes('approve')) return 'approved';
  if (value.includes('pending') || value.includes('review')) return 'pending';
  if (value.includes('refund')) return 'refunded';
  if (value.includes('reject')) return 'rejected';

  return 'default';
};

const RecentReturns = () => {
  const [search, setSearch] = useState('');
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReturns = async () => {
      try {
        const response = await apiFetch('/api/returns');
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load returns');
        }

        const returnList = Array.isArray(data) ? data : data.returns || [];
        setReturns(returnList);
      } catch (err) {
        setError(err.message || 'Unable to connect to server');
      } finally {
        setLoading(false);
      }
    };

    fetchReturns();
  }, []);

  const filtered = returns.filter(item =>
    `${item.returnId || ''} ${item.customerName || ''} ${item.productName || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const formatDate = date => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const openAllReturns = () => {
    window.dispatchEvent(
      new CustomEvent('navigate-to-page', {
        detail: 'Return Requests',
      })
    );
  };

  return (
    <section className="panel recent-panel">
      <div className="panel-heading recent-heading">
        <div>
          <h3>Recent Return Requests</h3>
          <p>Track and manage your latest return activity</p>
        </div>

        <button className="view-all-button" onClick={openAllReturns}>
          View all <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="table-search">
        <Search size={17} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search returns..."
        />
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>RETURN ID</th>
              <th>CUSTOMER</th>
              <th>PRODUCT</th>
              <th>REASON</th>
              <th>DATE</th>
              <th>STATUS</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="empty-row">
                  Loading returns...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="7" className="empty-row">
                  {error}
                </td>
              </tr>
            ) : filtered.length > 0 ? (
              filtered.slice(0, 5).map(item => (
                <tr key={item._id}>
                  <td className="return-id">{item.returnId}</td>
                  <td>{item.customerName}</td>
                  <td>{item.productName}</td>
                  <td>{item.reason}</td>
                  <td>{formatDate(item.returnDate)}</td>
                  <td>
                    <span
                      className={`status status-${getStatusClass(item.status)}`}
                    >
                      <span className="status-dot"></span>
                      {item.status || 'Unknown'}
                    </span>
                  </td>
                  <td>
                    <button className="row-menu" aria-label="More options">
                      <MoreHorizontal size={19} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="empty-row">
                  No matching returns found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default RecentReturns;
