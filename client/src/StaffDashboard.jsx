import { useEffect, useState } from 'react';
import { apiFetch } from './utils/api';
import { ShoppingBag, RotateCcw, CheckCircle2, Wallet } from 'lucide-react';
import ReturnRequests from './pages/ReturnRequests';
import ReturnManagement from './pages/ReturnManagement';
import Orders from './pages/Orders';
import Inventory from './pages/Inventory';
import CustomerTracking from './pages/CustomerTracking';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import StatCard from './components/StatCard';

function StaffDashboard() {
  const [activePage, setActivePage] = useState('Dashboard');
  const [totalOrders, setTotalOrders] = useState(0);
  const [returns, setReturns] = useState([]);
  const [dashboardError, setDashboardError] = useState('');

  useEffect(() => {
    const handleNavigation = event => {
      setActivePage(event.detail);
    };

    window.addEventListener('navigate-to-page', handleNavigation);

    return () => {
      window.removeEventListener('navigate-to-page', handleNavigation);
    };
  }, []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [ordersResponse, returnsResponse] = await Promise.all([
          apiFetch('/api/orders'),
          apiFetch('/api/returns'),
        ]);

        const ordersData = await ordersResponse.json();
        const returnsData = await returnsResponse.json();

        if (!ordersResponse.ok || !ordersData.success) {
          throw new Error(ordersData.message || 'Unable to load orders');
        }

        if (!returnsResponse.ok || !returnsData.success) {
          throw new Error(returnsData.message || 'Unable to load returns');
        }

        setTotalOrders(ordersData.count);
        setReturns(returnsData.returns);
      } catch (error) {
        setDashboardError(error.message);
      }
    };

    fetchDashboardData();
  }, []);

  const resolvedReturns = returns.filter(item =>
    ['Approved', 'Rejected', 'Refunded'].includes(item.status)
  ).length;

  const processedRefunds = returns.filter(
    item => item.refundStatus === 'Completed'
  ).length;

  const stats = [
    {
      title: 'Total Orders',
      value: totalOrders.toLocaleString('en-IN'),
      change: 'Live database',
      icon: ShoppingBag,
      color: 'purple',
    },
    {
      title: 'Return Requests',
      value: returns.length.toLocaleString('en-IN'),
      change: 'Live database',
      icon: RotateCcw,
      color: 'orange',
    },
    {
      title: 'Resolved Returns',
      value: resolvedReturns.toLocaleString('en-IN'),
      change: 'Live database',
      icon: CheckCircle2,
      color: 'green',
    },
    {
      title: 'Refunds Processed',
      value: processedRefunds.toLocaleString('en-IN'),
      change: 'Live database',
      icon: Wallet,
      color: 'blue',
    },
  ];

  const renderPage = () => {
    if (activePage === 'Orders') return <Orders />;
    if (activePage === 'Return Requests') return <ReturnRequests />;
    if (activePage === 'Return Management') return <ReturnManagement />;
    if (activePage === 'Inventory') return <Inventory />;
    if (activePage === 'Customer Tracking') return <CustomerTracking />;

    return (
      <>
        <section className="stats-grid">
          {stats.map(stat => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </section>

        {dashboardError && <p>Dashboard error: {dashboardError}</p>}
      </>
    );
  };

  return (
    <div className="dashboard-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        role="staff"
      />

      <main className="main-content">
        <Topbar />

        <div className="dashboard-content">
          {renderPage()}

          <footer className="dashboard-footer">
            © 2026 ReturnLoop. Smart Returns. Better Business.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default StaffDashboard;
