import AdminDashboard from './AdminDashboard';
import StaffDashboard from './StaffDashboard';
import Login from './pages/Login';
import CustomerPortal from './pages/CustomerPortal';
import { useAuth } from './context/AuthContext';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="auth-loading">Loading ReturnLoop...</div>;
  }

  if (!user) {
    return <Login />;
  }

  if (user.role === 'customer') {
    return <CustomerPortal />;
  }

  if (user.role === 'staff') {
    return <StaffDashboard />;
  }

  return <AdminDashboard />;
}

export default App;
