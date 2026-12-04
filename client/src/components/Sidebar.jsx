import {
  LayoutDashboard,
  ShoppingBag,
  RotateCcw,
  ClipboardList,
  Package,
  BarChart3,
  Settings,
  LogOut,
  Recycle,
  MapPinned,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ activePage, onNavigate, role = 'admin' }) => {
  const { user, logout } = useAuth();

  const adminItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Orders', icon: ShoppingBag },
    { name: 'Return Requests', icon: RotateCcw },
    { name: 'Return Management', icon: ClipboardList },
    { name: 'Customer Tracking', icon: MapPinned },
    { name: 'Inventory', icon: Package },
    { name: 'Analytics', icon: BarChart3 },
  ];

  const staffItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Orders', icon: ShoppingBag },
    { name: 'Return Requests', icon: RotateCcw },
    { name: 'Return Management', icon: ClipboardList },
    { name: 'Customer Tracking', icon: MapPinned },
    { name: 'Inventory', icon: Package },
  ];

  const menuItems = role === 'staff' ? staffItems : adminItems;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Recycle size={27} />
        </div>
        <div>
          <h2>ReturnLoop</h2>
          <span>SMART RETURNS PLATFORM</span>
        </div>
      </div>

      <p className="menu-heading">MAIN MENU</p>

      <nav className="sidebar-menu">
        {menuItems.map(item => {
          const Icon = item.icon;

          return (
            <div
              key={item.name}
              className={`menu-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => onNavigate(item.name)}
              role="button"
              tabIndex={0}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  onNavigate(item.name);
                }
              }}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </div>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        {role === 'admin' && (
          <div
            className={`menu-item ${activePage === 'Settings' ? 'active' : ''}`}
            onClick={() => onNavigate('Settings')}
            role="button"
            tabIndex={0}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                onNavigate('Settings');
              }
            }}
          >
            <Settings size={20} />
            <span>Settings</span>
          </div>
        )}

        <div className="menu-item" onClick={logout} role="button" tabIndex={0}>
          <LogOut size={20} />
          <span>Logout</span>
        </div>

        <div className="sidebar-footer">
          <div className="footer-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <strong>{user?.name || 'ReturnLoop User'}</strong>
            <span>{role === 'staff' ? 'Staff' : 'Administrator'}</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
