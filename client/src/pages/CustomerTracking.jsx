import { useState } from 'react';
import { apiFetch } from '../utils/api';
import {
  Search,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  ClipboardCheck,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import './CustomerTracking.css';

function CustomerTracking() {
  const [returnId, setReturnId] = useState('');
  const [returnData, setReturnData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const trackingSteps = ['Scheduled', 'Picked Up', 'In Transit', 'Delivered'];

  const stepIcons = [ClipboardCheck, Package, Truck, CheckCircle2];

  const trackReturn = async event => {
    event.preventDefault();

    if (!returnId.trim()) {
      setError('Please enter your Return ID.');
      return;
    }

    setLoading(true);
    setError('');
    setReturnData(null);

    try {
      const response = await apiFetch(
        `/api/returns/${encodeURIComponent(returnId.trim())}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Return request not found.');
      }

      const record = data.return || data;

      if (!record || !record.returnId) {
        throw new Error('Return request not found.');
      }

      setReturnData(record);
    } catch (err) {
      setError(err.message || 'Unable to fetch tracking details.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = date => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const currentStep = returnData
    ? trackingSteps.indexOf(returnData.pickupStatus)
    : -1;

  return (
    <div className="customer-tracking-page">
      <section className="tracking-hero">
        <div className="tracking-hero-content">
          <span className="tracking-eyebrow">
            <Sparkles size={15} />
            RETURNLOOP CUSTOMER EXPERIENCE
          </span>

          <h1>
            Your Return,
            <br />
            Made Simple.
          </h1>

          <p>
            Stay updated on your return journey. Track your package and follow
            every step until it reaches its destination.
          </p>

          <div className="tracking-hero-features">
            <span>
              <ShieldCheck size={17} /> Secure Tracking
            </span>
            <span>
              <RefreshCw size={17} /> Easy Returns
            </span>
          </div>
        </div>

        <div className="tracking-hero-art">
          <div className="tracking-art-circle"></div>
          <div className="tracking-art-box">
            <Package size={104} strokeWidth={1.3} />
          </div>
          <div className="tracking-art-small tracking-art-small-one">
            <Truck size={25} />
          </div>
          <div className="tracking-art-small tracking-art-small-two">
            <CheckCircle2 size={25} />
          </div>
          <div className="tracking-art-sparkle sparkle-one">✦</div>
          <div className="tracking-art-sparkle sparkle-two">✧</div>
        </div>
      </section>

      <section className="tracking-search-section">
        <div className="tracking-search-heading">
          <span className="tracking-section-icon">
            <Package size={23} />
          </span>
          <div>
            <h2>Where is your return?</h2>
            <p>Enter your Return ID to discover the latest tracking updates.</p>
          </div>
        </div>

        <form onSubmit={trackReturn} className="customer-tracking-form">
          <div className="tracking-input-wrapper">
            <Search size={20} />
            <input
              type="text"
              placeholder="Enter Return ID (Example: RET1001)"
              value={returnId}
              onChange={e => setReturnId(e.target.value)}
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? (
              <RefreshCw size={18} className="tracking-spin" />
            ) : (
              <Search size={18} />
            )}
            {loading ? 'Searching...' : 'Track My Return'}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>

        {error && (
          <div className="customer-tracking-error">
            <Clock size={19} />
            {error}
          </div>
        )}
      </section>

      {returnData && (
        <section className="customer-tracking-results">
          <div className="tracking-result-heading">
            <div>
              <span className="tracking-result-label">
                YOUR RETURN REFERENCE
              </span>
              <h2>{returnData.returnId}</h2>
              <p>Here is the latest update on your return.</p>
            </div>

            <span className="tracking-main-status">
              {returnData.pickupStatus || 'Not Scheduled'}
            </span>
          </div>

          <div className="tracking-product-banner">
            <div className="tracking-product-icon">
              <Package size={35} />
            </div>
            <div>
              <span>RETURNING PRODUCT</span>
              <h3>{returnData.productName}</h3>
              <p>Order ID: {returnData.orderId}</p>
            </div>
          </div>

          <div className="tracking-detail-grid">
            <div className="tracking-detail-card">
              <span>Customer</span>
              <strong>{returnData.customerName}</strong>
            </div>

            <div className="tracking-detail-card">
              <span>Return Request</span>
              <strong>{returnData.status}</strong>
            </div>

            <div className="tracking-detail-card">
              <span>Tracking ID</span>
              <strong>{returnData.trackingId || 'Not assigned yet'}</strong>
            </div>

            <div className="tracking-detail-card">
              <span>Pickup Partner</span>
              <strong>{returnData.pickupPartner || 'Not assigned yet'}</strong>
            </div>

            <div className="tracking-detail-card">
              <span>Pickup Date</span>
              <strong>{formatDate(returnData.pickupDate)}</strong>
            </div>

            <div className="tracking-detail-card">
              <span>Delivery Date</span>
              <strong>{formatDate(returnData.deliveryDate)}</strong>
            </div>
          </div>

          <div className="tracking-progress-card">
            <div className="tracking-progress-heading">
              <div>
                <span className="tracking-result-label">
                  LIVE RETURN UPDATES
                </span>
                <h3>Pickup & Delivery Journey</h3>
                <p>Follow your package through every stage.</p>
              </div>
              <div className="tracking-progress-icon">
                <Truck size={25} />
              </div>
            </div>

            {currentStep === -1 ? (
              <div className="tracking-not-scheduled">
                <Clock size={25} />
                <div>
                  <strong>Pickup not scheduled yet</strong>
                  <span>
                    Your return is registered. Pickup information will appear
                    here once it has been scheduled.
                  </span>
                </div>
              </div>
            ) : (
              <div className="tracking-timeline">
                {trackingSteps.map((step, index) => {
                  const Icon = stepIcons[index];
                  const isCompleted = index <= currentStep;
                  const isCurrent = index === currentStep;

                  return (
                    <div
                      className={`tracking-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
                      key={step}
                    >
                      <div className="tracking-step-icon">
                        <Icon size={22} />
                      </div>

                      <div className="tracking-step-content">
                        <strong>{step}</strong>
                        <span>
                          {index === 0
                            ? formatDate(returnData.pickupDate)
                            : index === 3
                              ? formatDate(returnData.deliveryDate)
                              : isCompleted
                                ? 'Completed'
                                : 'Waiting'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {returnData.deliveryDate && (
            <div className="tracking-delivery-message">
              <CheckCircle2 size={23} />
              <div>
                <strong>Return journey completed!</strong>
                <span>
                  Your return was marked as delivered on{' '}
                  {formatDate(returnData.deliveryDate)}.
                </span>
              </div>
            </div>
          )}

          <div className="tracking-order-info">
            <MapPin size={19} />
            <span>ReturnLoop is keeping your return journey organised.</span>
            <ShieldCheck size={19} />
          </div>
        </section>
      )}
    </div>
  );
}

export default CustomerTracking;
