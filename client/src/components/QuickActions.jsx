
import { PlusCircle, ClipboardList, FileBarChart, Package } from 'lucide-react';

const actions = [
  {
    title: 'Create Return',
    subtitle: 'Start a new request',
    icon: PlusCircle,
    page: 'Return Requests',
  },
  {
    title: 'View Requests',
    subtitle: 'Manage return cases',
    icon: ClipboardList,
    page: 'Return Requests',
  },
  {
    title: 'Generate Report',
    subtitle: 'Review performance',
    icon: FileBarChart,
    page: 'Analytics',
  },
  {
    title: 'Manage Inventory',
    subtitle: 'Check stock levels',
    icon: Package,
    page: 'Inventory',
  },
];

const QuickActions = () => {
  const navigate = page => {
    window.dispatchEvent(
      new CustomEvent('navigate-to-page', {
        detail: page,
      })
    );
  };

  return (
    <section className="panel quick-panel">
      <div className="panel-heading">
        <div>
          <h3>Quick Actions</h3>
          <p>Frequently used tools</p>
        </div>
      </div>

      <div className="quick-grid">
        {actions.map((action, index) => {
          const Icon = action.icon;

          return (
            <button
              className="quick-action"
              key={action.title}
              onClick={() => navigate(action.page)}
            >
              <div className={`quick-icon quick-${index}`}>
                <Icon size={22} />
              </div>
              <div>
                <strong>{action.title}</strong>
                <span>{action.subtitle}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default QuickActions;
