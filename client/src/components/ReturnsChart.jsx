import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';

const ReturnsChart = () => {
  const [period, setPeriod] = useState('This year');
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReturns = async () => {
      try {
        const response = await apiFetch('/api/returns');
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load returns');
        }

        const returnList = Array.isArray(data)
          ? data
          : Array.isArray(data.returns)
            ? data.returns
            : [];

        setReturns(returnList);
        setError('');
      } catch (err) {
        setError(err.message || 'Unable to connect to server');
      } finally {
        setLoading(false);
      }
    };

    fetchReturns();
  }, []);

  const now = new Date();

  const months =
    period === 'This year'
      ? Array.from({ length: 12 }, (_, index) => {
          return new Date(now.getFullYear(), index, 1);
        })
      : Array.from({ length: 6 }, (_, index) => {
          return new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
        });

  const monthlyData = months.map(month => {
    const monthReturns = returns.filter(item => {
      const date = new Date(item.returnDate);

      return (
        date.getMonth() === month.getMonth() &&
        date.getFullYear() === month.getFullYear()
      );
    });

    const resolved = monthReturns.filter(item =>
      ['Approved', 'Rejected', 'Refunded'].includes(item.status)
    ).length;

    return {
      month: month.toLocaleDateString('en-IN', { month: 'short' }),
      returns: monthReturns.length,
      resolved,
    };
  });

  return (
    <section className="panel chart-panel">
      <div className="panel-heading">
        <div>
          <h3>Returns Overview</h3>
          <p>Return request activity over time</p>
        </div>

        <select value={period} onChange={e => setPeriod(e.target.value)}>
          <option>This year</option>
          <option>Last 6 months</option>
        </select>
      </div>

      <div className="chart-legend">
        <span>
          <i className="legend-purple" /> Returns
        </span>
        <span>
          <i className="legend-green" /> Resolved
        </span>
      </div>

      <div className="chart-area">
        {loading ? (
          <p>Loading chart data...</p>
        ) : error ? (
          <p>{error}</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="returnFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7650E8" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#7650E8" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="resolvedFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#EDF0F5"
              />

              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip />

              <Area
                type="monotone"
                dataKey="returns"
                stroke="#7650E8"
                strokeWidth={3}
                fill="url(#returnFill)"
              />

              <Area
                type="monotone"
                dataKey="resolved"
                stroke="#10B981"
                strokeWidth={2.5}
                fill="url(#resolvedFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
};

export default ReturnsChart;
