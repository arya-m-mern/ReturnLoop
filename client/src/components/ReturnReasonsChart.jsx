import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';

const colors = [
  '#7650E8',
  '#10B981',
  '#F59E0B',
  '#A5B4FC',
  '#F472B6',
  '#64748B',
];

const ReturnReasonsChart = () => {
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

        setReturns(Array.isArray(data) ? data : data.returns || []);
      } catch (err) {
        setError(err.message || 'Unable to connect to server');
      } finally {
        setLoading(false);
      }
    };

    fetchReturns();
  }, []);

  const reasonCounts = returns.reduce((result, item) => {
    const reason = item.reason?.trim() || 'Other';
    result[reason] = (result[reason] || 0) + 1;
    return result;
  }, {});

  const total = returns.length;

  const returnReasons = Object.entries(reasonCounts).map(
    ([name, value], index) => ({
      name,
      value,
      percentage: total > 0 ? Math.round((value / total) * 100) : 0,
      color: colors[index % colors.length],
    })
  );

  return (
    <section className="panel reasons-panel">
      <div className="panel-heading">
        <div>
          <h3>Return Reasons</h3>
          <p>Why customers return products</p>
        </div>
        <button className="more-button">•••</button>
      </div>

      {loading ? (
        <div className="donut-wrap">
          <p>Loading return reasons...</p>
        </div>
      ) : error ? (
        <div className="donut-wrap">
          <p>{error}</p>
        </div>
      ) : total === 0 ? (
        <div className="donut-wrap">
          <p>No return data available yet.</p>
        </div>
      ) : (
        <>
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={returnReasons}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={91}
                  paddingAngle={4}
                >
                  {returnReasons.map(item => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="donut-center">
              <strong>{total}</strong>
              <span>Total Returns</span>
            </div>
          </div>

          <div className="reason-list">
            {returnReasons.map(item => (
              <div className="reason-item" key={item.name}>
                <span>
                  <i style={{ background: item.color }} />
                  {item.name}
                </span>
                <strong>{item.percentage}%</strong>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default ReturnReasonsChart;
