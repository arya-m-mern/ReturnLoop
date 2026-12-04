import { useState } from 'react';
import { apiFetch } from '../utils/api';
import { PackagePlus, Send, CheckCircle2 } from 'lucide-react';
import './CustomerReturnRequest.css';

function CustomerReturnRequest({ user, onReturnSubmitted }) {
  const [formData, setFormData] = useState({
    orderId: '',
    productName: '',
    reason: '',
    description: '',
    condition: 'Not Inspected',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = event => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async event => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!user?.name || !user?.email) {
      setError('Please log in again to submit your return.');
      return;
    }

    setLoading(true);

    try {
      const returnId = `RET${Date.now()}`;

      const response = await apiFetch('/api/returns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          returnId,
          orderId: formData.orderId.trim(),
          customerName: user.name,
          customerEmail: user.email,
          productName: formData.productName.trim(),
          reason: formData.reason,
          description: formData.description.trim(),
          condition: formData.condition,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to submit return request.');
      }

      const savedReturn = data.return || data;

      setSuccess(
        `Your return request was submitted! Your Return ID is ${savedReturn.returnId}. Please save this ID to track your return.`
      );
      onReturnSubmitted?.();
      setFormData({
        orderId: '',
        productName: '',
        reason: '',
        description: '',
        condition: 'Not Inspected',
      });
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="customer-return-request">
      <div className="customer-return-title">
        <div className="customer-return-icon">
          <PackagePlus size={25} />
        </div>
        <div>
          <h2>Request a Product Return</h2>
          <p>Tell us what you would like to return.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="customer-return-form">
        <div className="customer-return-fields">
          <label>
            Customer Name
            <input value={user?.name || ''} readOnly />
          </label>

          <label>
            Customer Email
            <input value={user?.email || ''} readOnly />
          </label>

          <label>
            Order ID
            <input
              name="orderId"
              value={formData.orderId}
              onChange={handleChange}
              placeholder="Example: ORD1001"
              required
            />
          </label>

          <label>
            Product Name
            <input
              name="productName"
              value={formData.productName}
              onChange={handleChange}
              placeholder="Enter product name"
              required
            />
          </label>

          <label>
            Reason for Return
            <select
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              required
            >
              <option value="">Select a reason</option>
              <option value="Damaged">Damaged Product</option>
              <option value="Wrong Item">Wrong Item Received</option>
              <option value="Wrong Size">Wrong Size</option>
              <option value="Defective">Defective Product</option>
              <option value="Not as Described">Not as Described</option>
              <option value="Changed Mind">Changed My Mind</option>
              <option value="Other">Other</option>
            </select>
          </label>

          <label>
            Product Condition
            <select
              name="condition"
              value={formData.condition}
              onChange={handleChange}
              required
            >
              <option value="Not Inspected">Not Inspected</option>
              <option value="Good">Good</option>
              <option value="Damaged">Damaged</option>
            </select>
          </label>

          <label className="customer-return-description">
            Description
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the reason for your return..."
              rows="4"
            />
          </label>
        </div>

        <button type="submit" disabled={loading}>
          <Send size={17} />
          {loading ? 'Submitting...' : 'Submit Return Request'}
        </button>
      </form>

      {error && <div className="customer-return-error">{error}</div>}

      {success && (
        <div className="customer-return-success">
          <CheckCircle2 size={21} />
          <span>{success}</span>
        </div>
      )}
    </section>
  );
}

export default CustomerReturnRequest;
