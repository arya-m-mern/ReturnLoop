import { useState } from 'react';
import { LogOut, RefreshCw } from 'lucide-react';
import CustomerTracking from './CustomerTracking';
import CustomerReturnRequest from './CustomerReturnRequest';
import CustomerReturnHistory from './CustomerReturnHistory';
import { useAuth } from '../context/AuthContext';

function CustomerPortal() {
  const { user, logout } = useAuth();
  const [historyRefresh, setHistoryRefresh] = useState(0);

  return (
    <div className="customer-portal">
      <header className="customer-portal-header">
        <div className="customer-portal-brand">
          <RefreshCw size={24} />
          <strong>ReturnLoop</strong>
        </div>

        <div className="customer-portal-user">
          <span>Welcome, {user?.name}</span>
          <button onClick={logout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <main className="customer-portal-content">
        <CustomerReturnRequest
          user={user}
          onReturnSubmitted={() => setHistoryRefresh(value => value + 1)}
        />
        <CustomerReturnHistory key={historyRefresh} />
        <CustomerTracking />
      </main>
    </div>
  );
}

export default CustomerPortal;
