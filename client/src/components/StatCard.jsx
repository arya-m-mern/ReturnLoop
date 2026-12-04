import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const StatCard = ({ title, value, change, icon: Icon, color, trend }) => (
  <article className="stat-card">
    <div className="stat-top">
      <span>{title}</span>
      <div className={`stat-icon ${color}`}>
        <Icon size={21} />
      </div>
    </div>

    <h2>{value}</h2>

    <div className="stat-footer">
      <span className={trend === 'down' ? 'trend-down' : 'trend-up'}>
        {trend === 'down' ? (
          <ArrowDownRight size={15} />
        ) : (
          <ArrowUpRight size={15} />
        )}
        {change}
      </span>
      <span>vs. last month</span>
    </div>
  </article>
);

export default StatCard;
