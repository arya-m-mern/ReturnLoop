import { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import {
  TrendingUp,
  RotateCcw,
  Wallet,
  CheckCircle2,
  Package,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const COLORS = ['#7953cf', '#a78bfa', '#f0a6ca', '#77bfa3', '#f3c46b'];

const months = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function Analytics() {
  const [returns, setReturns] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [returnsResponse, ordersResponse] = await Promise.all([
          apiFetch('/api/returns'),
          apiFetch('/api/orders'),
        ]);

        const returnsData = await returnsResponse.json();
        const ordersData = await ordersResponse.json();

        if (!returnsResponse.ok) {
          throw new Error(returnsData.message || 'Unable to load return data.');
        }

        if (!ordersResponse.ok) {
          throw new Error(ordersData.message || 'Unable to load order data.');
        }

        setReturns(
          Array.isArray(returnsData) ? returnsData : returnsData.returns || []
        );

        setOrders(
          Array.isArray(ordersData) ? ordersData : ordersData.orders || []
        );

        setError('');
      } catch (err) {
        setError(err.message || 'Unable to load analytics data.');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const totalReturns = returns.length;

  const resolvedReturns = returns.filter(item =>
    ['Approved', 'Rejected', 'Refunded'].includes(item.status)
  ).length;

  const refundCount = returns.filter(item =>
    ['Processing', 'Completed'].includes(item.refundStatus)
  ).length;

  const pendingReturns = returns.filter(
    item => item.status === 'Pending'
  ).length;

  const approvedReturns = returns.filter(
    item => item.status === 'Approved'
  ).length;

  const rejectedReturns = returns.filter(
    item => item.status === 'Rejected'
  ).length;

  const completedRefunds = returns.filter(
    item => item.refundStatus === 'Completed'
  ).length;

  const returnRate = orders.length
    ? Math.min((totalReturns / orders.length) * 100, 100).toFixed(1)
    : 'N/A';

  const currentYear = new Date().getFullYear();

  const monthlyData = months.map((month, index) => ({
    month,
    returns: returns.filter(item => {
      const date = new Date(item.returnDate);

      return (
        !Number.isNaN(date.getTime()) &&
        date.getFullYear() === currentYear &&
        date.getMonth() === index
      );
    }).length,
  }));

  const reasonCounts = returns.reduce((result, item) => {
    const reason = item.reason?.trim() || 'Other';
    result[reason] = (result[reason] || 0) + 1;
    return result;
  }, {});

  const reasonData = Object.entries(reasonCounts).map(([name, value]) => ({
    name,
    value,
  }));

  const productCounts = returns.reduce((result, item) => {
    const name = item.productName || 'Unknown Product';
    result[name] = (result[name] || 0) + 1;
    return result;
  }, {});

  const topProducts = Object.entries(productCounts)
    .map(([name, count]) => ({
      name,
      returns: count,
      rate: totalReturns
        ? `${((count / totalReturns) * 100).toFixed(1)}%`
        : '0%',
    }))
    .sort((a, b) => b.returns - a.returns)
    .slice(0, 5);

  if (loading) {
    return <div className="analytics-page">Loading analytics...</div>;
  }

  return (
    <div className="analytics-page">
      <div className="analytics-heading">
        <div>
          <h2>Analytics Overview</h2>
          <p>Track returns, refunds and business performance.</p>
        </div>
        <span className="analytics-period">Live Report · {currentYear}</span>
      </div>

      {error && <p>{error}</p>}

      <div className="analytics-stats">
        <div className="analytics-stat-card">
          <div className="analytics-icon purple">
            <RotateCcw />
          </div>
          <div>
            <p>Total Returns</p>
            <h3>{totalReturns}</h3>
            <span>Live return records</span>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-icon green">
            <CheckCircle2 />
          </div>
          <div>
            <p>Resolved Returns</p>
            <h3>{resolvedReturns}</h3>
            <span>
              {totalReturns
                ? `${((resolvedReturns / totalReturns) * 100).toFixed(1)}% resolution rate`
                : 'No return records yet'}
            </span>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-icon orange">
            <Wallet />
          </div>
          <div>
            <p>Refunds Processing or Completed</p>
            <h3>{refundCount}</h3>
            <span>Based on refund status</span>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-icon blue">
            <Package />
          </div>
          <div>
            <p>Return Rate</p>
            <h3>
              {returnRate}
              {returnRate !== 'N/A' ? '%' : ''}
            </h3>
            <span>
              {orders.length
                ? `${totalReturns} returns from ${orders.length} orders`
                : 'Order data unavailable'}
            </span>
          </div>
        </div>
      </div>

      <div className="analytics-stats">
        <div className="analytics-stat-card">
          <div className="analytics-icon orange">
            <RotateCcw />
          </div>
          <div>
            <p>Pending Returns</p>
            <h3>{pendingReturns}</h3>
            <span>Awaiting decision</span>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-icon green">
            <CheckCircle2 />
          </div>
          <div>
            <p>Approved Returns</p>
            <h3>{approvedReturns}</h3>
            <span>Approved requests</span>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-icon blue">
            <Package />
          </div>
          <div>
            <p>Rejected Returns</p>
            <h3>{rejectedReturns}</h3>
            <span>Rejected requests</span>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-icon purple">
            <Wallet />
          </div>
          <div>
            <p>Completed Refunds</p>
            <h3>{completedRefunds}</h3>
            <span>Successfully completed</span>
          </div>
        </div>
      </div>

      <div className="analytics-charts">
        <div className="analytics-chart-card">
          <div className="analytics-card-heading">
            <div>
              <h3>Monthly Return Trends</h3>
              <p>Actual return requests throughout the year</p>
            </div>
            <TrendingUp color="#7953cf" />
          </div>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#eeeaf5"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#89839f', fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#89839f', fontSize: 12 }}
                />
                <Tooltip />
                <Bar
                  dataKey="returns"
                  fill="#7953cf"
                  radius={[6, 6, 0, 0]}
                  barSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="analytics-chart-card">
          <div className="analytics-card-heading">
            <div>
              <h3>Return Reasons</h3>
              <p>Why customers return products</p>
            </div>
          </div>

          <div className="analytics-pie-chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={reasonData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {reasonData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="analytics-products-card">
        <div className="analytics-card-heading">
          <div>
            <h3>Top Returned Products</h3>
            <p>Products with the highest return requests</p>
          </div>
        </div>

        <div className="analytics-product-table-wrapper">
          <table className="analytics-product-table">
            <thead>
              <tr>
                <th>PRODUCT NAME</th>
                <th>RETURN REQUESTS</th>
                <th>SHARE OF RETURNS</th>
              </tr>
            </thead>

            <tbody>
              {topProducts.length ? (
                topProducts.map(product => (
                  <tr key={product.name}>
                    <td>{product.name}</td>
                    <td>{product.returns}</td>
                    <td>
                      <span className="analytics-rate">{product.rate}</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3">No return records available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="analytics-note">
        Analytics is calculated from your current database records.
      </p>
    </div>
  );
}

export default Analytics;
