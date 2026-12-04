import { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import {
  Search,
  CheckCircle,
  XCircle,
  Clock,
  RotateCcw,
  PlusCircle,
  X,
} from 'lucide-react';

function ReturnRequests() {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState('');

  const [formData, setFormData] = useState({
    orderId: '',
    customerName: '',
    customerEmail: '',
    productName: '',
    reason: '',
    description: '',
  });

  const fetchRequests = async () => {
    setLoading(true);

    try {
      const response = await apiFetch('/api/returns');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load return requests');
      }

      const returnList = Array.isArray(data)
        ? data
        : Array.isArray(data.returns)
          ? data.returns
          : [];

      setRequests(returnList);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to connect to the server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleInputChange = e => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const createReturn = async e => {
    e.preventDefault();
    setSaving(true);
    setFormMessage('');

    try {
      const newReturn = {
        returnId: `RET${Date.now()}`,
        ...formData,
      };

      const response = await apiFetch('/api/returns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newReturn),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create return request');
      }

      setFormMessage('Return request created successfully!');

      setFormData({
        orderId: '',
        customerName: '',
        customerEmail: '',
        productName: '',
        reason: '',
        description: '',
      });

      setShowForm(false);
      await fetchRequests();
    } catch (err) {
      setFormMessage(err.message || 'Unable to create return request');
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const response = await apiFetch(`/api/returns/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update return status');
      }

      setRequests(previous =>
        previous.map(request =>
          request.returnId === id ? { ...request, ...data } : request
        )
      );
    } catch (err) {
      alert(err.message || 'Unable to update status');
    }
  };

  const formatDate = date => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const filteredRequests = requests.filter(request => {
    const matchesSearch =
      `${request.returnId} ${request.customerName} ${request.productName} ${request.reason}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter = filter === 'All' || request.status === filter;

    return matchesSearch && matchesFilter;
  });

  const pendingCount = requests.filter(
    request => request.status === 'Pending'
  ).length;

  const approvedCount = requests.filter(
    request => request.status === 'Approved'
  ).length;

  const rejectedCount = requests.filter(
    request => request.status === 'Rejected'
  ).length;

  return (
    <div className="return-requests-page">
      <div className="return-requests-heading">
        <div>
          <h2>Return Requests</h2>
          <p>Review, approve and manage customer return requests.</p>
        </div>

        <button
          className="create-return-button"
          onClick={() => {
            setShowForm(!showForm);
            setFormMessage('');
          }}
        >
          {showForm ? <X size={18} /> : <PlusCircle size={18} />}
          {showForm ? 'Close Form' : 'Create Return'}
        </button>
      </div>

      {formMessage && <div className="return-form-message">{formMessage}</div>}

      {showForm && (
        <div className="return-form-panel">
          <div className="return-form-heading">
            <div>
              <h3>Create New Return</h3>
              <p>Enter the customer and product details.</p>
            </div>
            <button onClick={() => setShowForm(false)}>
              <X size={20} />
            </button>
          </div>

          <form onSubmit={createReturn}>
            <div className="return-form-grid">
              <div className="return-form-field">
                <label>Order ID</label>
                <input
                  name="orderId"
                  value={formData.orderId}
                  onChange={handleInputChange}
                  placeholder="Example: ORD1002"
                  required
                />
              </div>

              <div className="return-form-field">
                <label>Customer Name</label>
                <input
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleInputChange}
                  placeholder="Enter customer name"
                  required
                />
              </div>

              <div className="return-form-field">
                <label>Customer Email</label>
                <input
                  type="email"
                  name="customerEmail"
                  value={formData.customerEmail}
                  onChange={handleInputChange}
                  placeholder="customer@example.com"
                  required
                />
              </div>

              <div className="return-form-field">
                <label>Product Name</label>
                <input
                  name="productName"
                  value={formData.productName}
                  onChange={handleInputChange}
                  placeholder="Enter product name"
                  required
                />
              </div>

              <div className="return-form-field">
                <label>Return Reason</label>
                <select
                  name="reason"
                  value={formData.reason}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select a reason</option>
                  <option value="Damaged">Damaged</option>
                  <option value="Wrong Product">Wrong Product</option>
                  <option value="Defective">Defective</option>
                  <option value="Size Issue">Size Issue</option>
                  <option value="Not as Described">Not as Described</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="return-form-field">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Explain the return reason"
                  rows="3"
                />
              </div>
            </div>

            <div className="return-form-actions">
              <button
                type="button"
                className="return-cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="create-return-button"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Submit Return'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="return-request-stats">
        <div className="request-stat-card">
          <RotateCcw />
          <div>
            <span>Total Requests</span>
            <h3>{requests.length}</h3>
          </div>
        </div>

        <div className="request-stat-card">
          <Clock />
          <div>
            <span>Pending</span>
            <h3>{pendingCount}</h3>
          </div>
        </div>

        <div className="request-stat-card">
          <CheckCircle />
          <div>
            <span>Approved</span>
            <h3>{approvedCount}</h3>
          </div>
        </div>

        <div className="request-stat-card">
          <XCircle />
          <div>
            <span>Rejected</span>
            <h3>{rejectedCount}</h3>
          </div>
        </div>
      </div>

      <div className="return-request-panel">
        <div className="request-toolbar">
          <div>
            <h3>All Return Requests</h3>
            <p>Customer return applications</p>
          </div>

          <div className="request-search">
            <Search size={17} />
            <input
              placeholder="Search requests..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="request-filters">
          {['All', 'Pending', 'Approved', 'Rejected'].map(item => (
            <button
              key={item}
              className={filter === item ? 'selected' : ''}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="request-table-scroll">
          <table className="request-table">
            <thead>
              <tr>
                <th>RETURN ID</th>
                <th>CUSTOMER</th>
                <th>PRODUCT</th>
                <th>REASON</th>
                <th>DATE</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="request-empty">
                    Loading return requests...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="8" className="request-empty">
                    {error}
                  </td>
                </tr>
              ) : filteredRequests.length > 0 ? (
                filteredRequests.map(request => (
                  <tr key={request._id || request.returnId}>
                    <td className="request-id">{request.returnId}</td>
                    <td>{request.customerName}</td>
                    <td>{request.productName}</td>
                    <td>{request.reason}</td>
                    <td>{formatDate(request.returnDate)}</td>
                    <td>Not recorded</td>

                    <td>
                      <span
                        className={`request-badge ${(request.status || 'Pending').toLowerCase()}`}
                      >
                        {request.status || 'Pending'}
                      </span>
                    </td>

                    <td>
                      {request.status === 'Pending' ? (
                        <div className="request-actions">
                          <button
                            className="approve-button"
                            onClick={() =>
                              updateStatus(request.returnId, 'Approved')
                            }
                            title="Approve request"
                          >
                            <CheckCircle size={16} />
                          </button>

                          <button
                            className="reject-button"
                            onClick={() =>
                              updateStatus(request.returnId, 'Rejected')
                            }
                            title="Reject request"
                          >
                            <XCircle size={16} />
                          </button>
                        </div>
                      ) : (
                        <span className="request-completed">Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="request-empty">
                    No matching requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="request-footer">
          Showing {filteredRequests.length} of {requests.length} return requests
        </div>
      </div>
    </div>
  );
}

export default ReturnRequests;
