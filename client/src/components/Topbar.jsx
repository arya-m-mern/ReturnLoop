import { Search, Bell, ChevronDown, Menu, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Topbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <h2>Dashboard Overview</h2>
        <p>Welcome back! Here's what's happening today.</p>
      </div>

      <div className="topbar-actions">
        <button className="mobile-menu">
          <Menu size={22} />
        </button>

        <div className="search-box">
          <Search size={18} />
          <input type="text" placeholder="Search anything..." />
        </div>

        <button className="notification-button">
          <Bell size={21} />
          <i></i>
        </button>

        <div className="topbar-user">
          <div className="topbar-avatar">
            {user?.name?.charAt(0).toUpperCase() || 'A'}
          </div>

          <div className="topbar-user-info">
            <strong>{user?.name || 'Admin User'}</strong>
            <span>{user?.role || 'Admin'}</span>
          </div>

          <ChevronDown size={17} />

          <button className="topbar-logout" onClick={logout} title="Logout">
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
