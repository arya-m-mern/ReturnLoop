import { useEffect, useState } from 'react';
import { ShoppingBag, RotateCcw, CheckCircle2, Wallet } from 'lucide-react';
import ReturnRequests from './pages/ReturnRequests';
import ReturnManagement from './pages/ReturnManagement';
import Orders from './pages/Orders';
import Inventory from './pages/Inventory';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import WelcomeBanner from './components/WelcomeBanner';
import StatCard from './components/StatCard';
import ReturnsChart from './components/ReturnsChart';
import ReturnReasonsChart from './components/ReturnReasonsChart';
import QuickActions from './components/QuickActions';
import RecentReturns from './components/RecentReturns';
import CustomerTracking from './pages/CustomerTracking';
import { apiFetch } from './utils/api';
function AdminDashboard() {
  const [activePage, setActivePage] = useState('Dashboard');
  useEffect(() => {
    const handleNavigation = event => {
      setActivePage(event.detail);
    };

    window.addEventListener('navigate-to-page', handleNavigation);

    return () => {
      window.removeEventListener('navigate-to-page', handleNavigation);
    };
  }, []);
  const [totalOrders, setTotalOrders] = useState(null);
  const [returns, setReturns] = useState([]);
  const [dashboardError, setDashboardError] = useState('');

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
        if (!returnsResponse.ok) {
          throw new Error(returnsData.message || 'Unable to load returns');
        }

        setTotalOrders(ordersData.count);
        setReturns(
          Array.isArray(returnsData) ? returnsData : returnsData.returns || []
        );
        setDashboardError('');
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
      value:
        totalOrders === null
          ? 'Loading...'
          : totalOrders.toLocaleString('en-IN'),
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
    if (activePage === 'Return Requests') {
      return <ReturnRequests />;
    }

    if (activePage === 'Return Management') {
      return <ReturnManagement />;
    }

    if (activePage === 'Orders') {
      return <Orders />;
    }

    if (activePage === 'Inventory') {
      return <Inventory />;
    }

    if (activePage === 'Analytics') {
      return <Analytics />;
    }

    if (activePage === 'Settings') {
      return <Settings />;
    }
    if (activePage === 'Customer Tracking') {
      return <CustomerTracking />;
    }
    if (activePage === 'Dashboard') {
      return (
        <>
          <WelcomeBanner />

          <section className="stats-grid">
            {stats.map(stat => (
              <StatCard key={stat.title} {...stat} />
            ))}
          </section>

          {dashboardError && <p>Dashboard data error: {dashboardError}</p>}

          <section className="analytics-grid">
            <ReturnsChart />
            <ReturnReasonsChart />
          </section>

          <QuickActions />
          <RecentReturns />
        </>
      );
    }

    return (
      <section className="page-placeholder">
        <h2>{activePage}</h2>
        <p>This page will be developed next.</p>
      </section>
    );
  };

  return (
    <div className="dashboard-layout">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />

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

export default AdminDashboard;
