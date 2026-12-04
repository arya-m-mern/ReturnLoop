import { useState } from 'react';

const getSavedSettings = () => {
  const savedSettings = localStorage.getItem('returnLoopSettings');

  if (savedSettings) {
    return JSON.parse(savedSettings);
  }

  return {
    storeName: 'ReturnLoop Store',
    email: 'support@returnloop.com',
    returnDays: '14',
    refundMethod: 'Original Payment',
  };
};

function Settings() {
  const [initialSettings] = useState(getSavedSettings);
  const [storeName, setStoreName] = useState(initialSettings.storeName);
  const [email, setEmail] = useState(initialSettings.email);
  const [returnDays, setReturnDays] = useState(initialSettings.returnDays);
  const [refundMethod, setRefundMethod] = useState(
    initialSettings.refundMethod
  );
  const [message, setMessage] = useState('');

  const handleSave = () => {
    const settings = {
      storeName,
      email,
      returnDays,
      refundMethod,
    };

    localStorage.setItem('returnLoopSettings', JSON.stringify(settings));
    setMessage('Settings saved successfully!');
  };

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <h1>Settings</h1>
        <p>Manage your store preferences and return policies.</p>
      </div>

      <div className="settings-card">
        <h2>Store Information</h2>

        <label>Store Name</label>
        <input value={storeName} onChange={e => setStoreName(e.target.value)} />

        <label>Support Email</label>
        <input value={email} onChange={e => setEmail(e.target.value)} />
      </div>

      <div className="settings-card">
        <h2>Return Policy</h2>

        <label>Return Period</label>
        <select
          value={returnDays}
          onChange={e => setReturnDays(e.target.value)}
        >
          <option value="7">7 Days</option>
          <option value="14">14 Days</option>
          <option value="30">30 Days</option>
        </select>

        <label>Default Refund Method</label>
        <select
          value={refundMethod}
          onChange={e => setRefundMethod(e.target.value)}
        >
          <option>Original Payment</option>
          <option>Store Credit</option>
          <option>Bank Transfer</option>
        </select>
      </div>

      <div className="settings-save-area">
        <button onClick={handleSave}>Save Settings</button>
        {message && <p>{message}</p>}
      </div>
    </div>
  );
}

export default Settings;
