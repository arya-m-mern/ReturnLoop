import { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import {
  Search,
  PackageCheck,
  ClipboardCheck,
  Wallet,
  Truck,
  MapPin,
  Calendar,
  X,
  Save,
} from 'lucide-react';

function ReturnManagement() {
  const [returns, setReturns] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState('');
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [pickupDraft, setPickupDraft] = useState({});
  const [savingPickup, setSavingPickup] = useState(false);

  useEffect(() => {
    const fetchReturns = async () => {
      try {
        const response = await apiFetch('/api/returns');
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load returns');
        }

        const returnList = Array.isArray(data)
          ? data
          : Array.isArray(data.returns)
            ? data.returns
            : [];

        setReturns(returnList);
        setError('');
      } catch (err) {
        setError(err.message || 'Unable to connect to the server');
      } finally {
        setLoading(false);
      }
    };

    fetchReturns();
  }, []);

  const updateReturn = async (id, field, value) => {
    const fieldNames = {
      condition: 'condition',
      inspection: 'inspectionStatus',
      refund: 'refundStatus',
    };

    try {
      const response = await apiFetch(`/api/returns/${id}/management`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          [fieldNames[field]]: value,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update return');
      }

      setReturns(previous =>
        previous.map(item =>
          item.returnId === id ? { ...item, ...data } : item
        )
      );
    } catch (err) {
      alert(err.message || 'Unable to update return');
    }
  };

  const getDateInputValue = date => {
    if (!date) return '';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return '';

    return `${parsedDate.getFullYear()}-${String(parsedDate.getMonth() + 1).padStart(2, '0')}-${String(parsedDate.getDate()).padStart(2, '0')}`;
  };

  const formatDate = date => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const openPickupForm = item => {
    setSelectedReturn(item);
    setPickupDraft({
      pickupDate: getDateInputValue(item.pickupDate),
      pickupPartner: item.pickupPartner || '',
      pickupPersonName: item.pickupPersonName || '',
      pickupPersonPhone: item.pickupPersonPhone || '',
      deliveryPartner: item.deliveryPartner || '',
      deliveryPersonName: item.deliveryPersonName || '',
      deliveryPersonPhone: item.deliveryPersonPhone || '',
      pickupStatus: item.pickupStatus || 'Scheduled',
    });
  };

  const closePickupForm = () => {
    if (savingPickup) return;

    setSelectedReturn(null);
    setPickupDraft({});
  };

  const updatePickupDraft = (field, value) => {
    setPickupDraft(previous => ({
      ...previous,
      [field]: value,
    }));
  };

  const savePickupDetails = async () => {
    const phoneRegex = /^[6-9]\d{9}$/;

    if (
      (pickupDraft.pickupPersonPhone &&
        !phoneRegex.test(pickupDraft.pickupPersonPhone.trim())) ||
      (pickupDraft.deliveryPersonPhone &&
        !phoneRegex.test(pickupDraft.deliveryPersonPhone.trim()))
    ) {
      alert('Please enter valid 10-digit Indian mobile numbers.');
      return;
    }
    if (!selectedReturn) return;

    if (!pickupDraft.pickupDate || !pickupDraft.pickupPartner.trim()) {
      alert('Please select a pickup date and enter a pickup partner.');
      return;
    }

    if (
      new Date(`${pickupDraft.pickupDate}T00:00:00`) <
      new Date(new Date().toDateString())
    ) {
      alert('Pickup date cannot be in the past.');
      return;
    }

    setSavingPickup(true);

    try {
      const response = await apiFetch(
        `/api/returns/${selectedReturn.returnId}/pickup`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...pickupDraft,
            pickupPartner: pickupDraft.pickupPartner.trim(),
            pickupStatus:
              pickupDraft.pickupStatus === 'Not Scheduled'
                ? 'Scheduled'
                : pickupDraft.pickupStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to save pickup details');
      }

      setReturns(previous =>
        previous.map(item =>
          item.returnId === selectedReturn.returnId
            ? { ...item, ...data }
            : item
        )
      );

      setSelectedReturn(null);
      setPickupDraft({});
      alert('Pickup and delivery details saved successfully!');
    } catch (err) {
      alert(err.message || 'Unable to save pickup details');
    } finally {
      setSavingPickup(false);
    }
  };

  const updatePickupStatus = async (id, value) => {
    setUpdating(id);

    const updates = {
      pickupStatus: value,
    };

    if (value === 'Delivered') {
      updates.deliveryDate = new Date().toISOString();
    }

    try {
      const response = await apiFetch(`/api/returns/${id}/pickup`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update pickup status');
      }

      setReturns(previous =>
        previous.map(item =>
          item.returnId === id ? { ...item, ...data } : item
        )
      );
    } catch (err) {
      alert(err.message || 'Unable to update pickup status');
    } finally {
      setUpdating('');
    }
  };

  const filteredReturns = returns.filter(item =>
    `${item.returnId} ${item.customerName} ${item.productName} ${item.trackingId || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const completed = returns.filter(
    item => item.inspectionStatus === 'Completed'
  ).length;

  const pending = returns.filter(
    item => item.inspectionStatus === 'Pending'
  ).length;

  const processing = returns.filter(
    item => item.refundStatus === 'Processing'
  ).length;

  const scheduled = returns.filter(
    item => item.pickupStatus === 'Scheduled'
  ).length;

  return (
    <div className="return-management-page">
      <div className="management-heading">
        <div>
          <h2>Return Management</h2>
          <p>
            Manage returned products, inspections, refunds and pickup tracking.
          </p>
        </div>
      </div>

      <div className="management-stats">
        <div className="management-stat-card">
          <PackageCheck size={24} />
          <div>
            <span>Total Returns</span>
            <h3>{returns.length}</h3>
          </div>
        </div>

        <div className="management-stat-card">
          <ClipboardCheck size={24} />
          <div>
            <span>Inspected</span>
            <h3>{completed}</h3>
          </div>
        </div>

        <div className="management-stat-card">
          <ClipboardCheck size={24} />
          <div>
            <span>Pending Inspection</span>
            <h3>{pending}</h3>
          </div>
        </div>

        <div className="management-stat-card">
          <Wallet size={24} />
          <div>
            <span>Refund Processing</span>
            <h3>{processing}</h3>
          </div>
        </div>

        <div className="management-stat-card">
          <Truck size={24} />
          <div>
            <span>Pickups Scheduled</span>
            <h3>{scheduled}</h3>
          </div>
        </div>
      </div>

      <div className="management-panel">
        <div className="management-toolbar">
          <div>
            <h3>Returned Products</h3>
            <p>Inspect products and update refund and pickup progress.</p>
          </div>

          <div className="management-search">
            <Search size={17} />
            <input
              placeholder="Search returns or tracking ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="management-table-scroll">
          <table className="management-table">
            <thead>
              <tr>
                <th>RETURN ID</th>
                <th>CUSTOMER</th>
                <th>PRODUCT</th>
                <th>DATE</th>
                <th>CONDITION</th>
                <th>INSPECTION</th>
                <th>REFUND STATUS</th>
                <th>PICKUP TRACKING</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="management-empty">
                    Loading returns...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="8" className="management-empty">
                    {error}
                  </td>
                </tr>
              ) : filteredReturns.length > 0 ? (
                filteredReturns.map(item => (
                  <tr key={item._id || item.returnId}>
                    <td className="management-id">{item.returnId}</td>
                    <td>{item.customerName}</td>
                    <td>{item.productName}</td>
                    <td>{formatDate(item.returnDate)}</td>

                    <td>
                      <select
                        value={item.condition || 'Not Inspected'}
                        onChange={e =>
                          updateReturn(
                            item.returnId,
                            'condition',
                            e.target.value
                          )
                        }
                      >
                        <option>Not Inspected</option>
                        <option>Good</option>
                        <option>Damaged</option>
                      </select>
                    </td>

                    <td>
                      <select
                        value={item.inspectionStatus || 'Pending'}
                        onChange={e =>
                          updateReturn(
                            item.returnId,
                            'inspection',
                            e.target.value
                          )
                        }
                      >
                        <option>Pending</option>
                        <option>Completed</option>
                      </select>
                    </td>

                    <td>
                      <select
                        value={item.refundStatus || 'Not Started'}
                        onChange={e =>
                          updateReturn(item.returnId, 'refund', e.target.value)
                        }
                      >
                        <option>Not Started</option>
                        <option>Processing</option>
                        <option>Completed</option>
                        <option>Rejected</option>
                      </select>
                    </td>

                    <td>
                      <div className="management-pickup-summary">
                        <div className="pickup-tracking-id">
                          <MapPin size={14} />
                          <span>{item.trackingId || 'Not assigned'}</span>
                        </div>

                        <span className="pickup-status-label">
                          {item.pickupStatus || 'Not Scheduled'}
                        </span>

                        {item.pickupDate && (
                          <span className="pickup-tracking-date">
                            {formatDate(item.pickupDate)}
                          </span>
                        )}

                        <button
                          type="button"
                          className="manage-pickup-button"
                          onClick={() => openPickupForm(item)}
                        >
                          {item.pickupDate
                            ? 'Manage Pickup'
                            : 'Schedule Pickup'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="management-empty">
                    No matching returns found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="management-footer">
          Showing {filteredReturns.length} of {returns.length} returns
        </div>
      </div>

      {selectedReturn && (
        <div className="pickup-modal-overlay" onClick={closePickupForm}>
          <div className="pickup-modal" onClick={e => e.stopPropagation()}>
            <div className="pickup-modal-header">
              <div>
                <h2>Pickup & Delivery Details</h2>
                <p>
                  {selectedReturn.returnId} · {selectedReturn.customerName}
                </p>
              </div>

              <button
                type="button"
                className="pickup-modal-close"
                onClick={closePickupForm}
                disabled={savingPickup}
                aria-label="Close pickup form"
              >
                <X size={20} />
              </button>
            </div>

            <div className="pickup-modal-body">
              <div className="pickup-modal-section">
                <h3>
                  <Truck size={18} />
                  Pickup Information
                </h3>

                <div className="pickup-modal-grid">
                  <label>
                    Pickup Date
                    <input
                      type="date"
                      min={getDateInputValue(new Date())}
                      value={pickupDraft.pickupDate || ''}
                      onChange={e =>
                        updatePickupDraft('pickupDate', e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Pickup Partner
                    <input
                      type="text"
                      placeholder="Enter pickup partner"
                      value={pickupDraft.pickupPartner || ''}
                      onChange={e =>
                        updatePickupDraft('pickupPartner', e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Pickup Person Name
                    <input
                      type="text"
                      placeholder="Enter pickup person's name"
                      value={pickupDraft.pickupPersonName || ''}
                      onChange={e =>
                        updatePickupDraft('pickupPersonName', e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Pickup Person Phone
                    <input
                      type="tel"
                      placeholder="Enter pickup phone"
                      value={pickupDraft.pickupPersonPhone || ''}
                      onChange={e =>
                        updatePickupDraft('pickupPersonPhone', e.target.value)
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="pickup-modal-section">
                <h3>
                  <MapPin size={18} />
                  Delivery Information
                </h3>

                <div className="pickup-modal-grid">
                  <label>
                    Delivery Partner
                    <input
                      type="text"
                      placeholder="Enter delivery partner"
                      value={pickupDraft.deliveryPartner || ''}
                      onChange={e =>
                        updatePickupDraft('deliveryPartner', e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Delivery Person Name
                    <input
                      type="text"
                      placeholder="Enter delivery person's name"
                      value={pickupDraft.deliveryPersonName || ''}
                      onChange={e =>
                        updatePickupDraft('deliveryPersonName', e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Delivery Person Phone
                    <input
                      type="tel"
                      placeholder="Enter delivery phone"
                      value={pickupDraft.deliveryPersonPhone || ''}
                      onChange={e =>
                        updatePickupDraft('deliveryPersonPhone', e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Pickup Status
                    <select
                      value={pickupDraft.pickupStatus || 'Scheduled'}
                      onChange={e =>
                        updatePickupDraft('pickupStatus', e.target.value)
                      }
                    >
                      <option>Scheduled</option>
                      <option>Picked Up</option>
                      <option>In Transit</option>
                      <option>Delivered</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="pickup-modal-tracking">
                <span>Tracking ID</span>
                <strong>
                  {selectedReturn.trackingId || 'Assigned when scheduled'}
                </strong>
                {selectedReturn.deliveryDate && (
                  <span>
                    Delivered: {formatDate(selectedReturn.deliveryDate)}
                  </span>
                )}
              </div>
            </div>

            <div className="pickup-modal-footer">
              <button
                type="button"
                className="pickup-cancel-button"
                onClick={closePickupForm}
                disabled={savingPickup}
              >
                Cancel
              </button>

              <button
                type="button"
                className="pickup-save-button"
                onClick={savePickupDetails}
                disabled={savingPickup}
              >
                <Save size={17} />
                {savingPickup ? 'Saving...' : 'Save Details'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReturnManagement;
