import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const AnalyticsChart = ({ expenses }) => {
  const data = useMemo(() => {
    const monthlyData = {};
    expenses.forEach(exp => {
      const date = new Date(exp.date);
      if (isNaN(date.getTime())) {
        return; // Ignore invalid dates
      }
      const monthYear = date.toLocaleString('default', { month: 'short', year: 'numeric' });
      if (!monthlyData[monthYear]) {
        monthlyData[monthYear] = 0;
      }
      monthlyData[monthYear] += exp.amount;
    });

    return Object.keys(monthlyData).map(key => ({
      name: key,
      total: Number(monthlyData[key].toFixed(2))
    })).reverse(); // Oldest to newest
  }, [expenses]);

  if (!data || data.length === 0) {
    return <p style={{ color: 'var(--text-secondary)' }}>No data available for analytics.</p>;
  }

  return (
    <div style={{ width: '100%', height: 250, marginTop: '1rem' }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
          <Tooltip 
            cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }} 
            contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'var(--text-primary)' }}
            itemStyle={{ color: 'var(--accent-primary)' }}
            formatter={(value) => [`$${value}`, 'Total Expenses']}
          />
          <Bar dataKey="total" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill="var(--accent-primary)" />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AnalyticsChart;
