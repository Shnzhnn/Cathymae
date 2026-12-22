import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useReducedMotion } from "framer-motion";
import { useStore } from "../../context/Store";
import { Empty, Photo } from "../common/UI";
import { money } from "../../utils/format";

const palette = [
  "#ff6b00",
  "#f59e0b",
  "#7c3aed",
  "#2563eb",
  "#0891b2",
  "#16a34a",
  "#ef4444",
  "#b91c1c",
];
export function within(orders, days, field = "created") {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days + 1);
  return orders.filter((o) => new Date(o[field] || o.created) >= start);
}
export function trend(orders, days) {
  const buckets = days === 1 ? 6 : days;
  return Array.from({ length: buckets }, (_, i) => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    if (days === 1) start.setHours(i * 4);
    else start.setDate(start.getDate() - days + 1 + i);
    const finish = new Date(start);
    if (days === 1) finish.setHours(finish.getHours() + 4);
    else finish.setDate(finish.getDate() + 1);
    const label =
      days === 1
        ? start.toLocaleTimeString("en-PH", { hour: "numeric" })
        : start.toLocaleDateString("en-PH", { month: "short", day: "numeric" });
    return {
      name: label,
      revenue: orders.reduce((sum, o) => {
        const time = new Date(o.updated || o.created);
        return time >= start && time < finish ? sum + o.total : sum;
      }, 0),
    };
  });
}
export function tally(orders) {
  const grouped = new Map();
  for (const order of orders)
    for (const item of order.items) {
      const key = item.id || item.name;
      const previous = grouped.get(key) || { ...item, units: 0, sales: 0 };
      grouped.set(key, {
        ...previous,
        units: previous.units + item.quantity,
        sales: previous.sales + item.quantity * item.price,
      });
    }
  return [...grouped.values()].sort((a, b) => b.units - a.units);
}
export function TrendChart({ data, bars = false, label = "Revenue" }) {
  const reduce = useReducedMotion();
  const Chart = bars ? BarChart : LineChart;
  return (
    <div className="chart" role="img" aria-label={label+" by time period"}>
      <ResponsiveContainer width="100%" height="100%">
        <Chart data={data} margin={{ left: 0, right: 16, top: 14, bottom: 0 }}>
          <CartesianGrid
            vertical={false}
            strokeDasharray="4 4"
            stroke="#e5e7eb"
          />
          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11 }}
            minTickGap={18}
          />
          <YAxis
            width={55}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11 }}
            tickFormatter={money}
          />
          <Tooltip formatter={money} />
          {bars ? (
            <Bar
              name={label}
              dataKey="revenue"
              fill="#ff6b00"
              radius={[6, 6, 0, 0]}
              maxBarSize={34}
              isAnimationActive={!reduce}
            />
          ) : (
            <Line
              name={label}
              dataKey="revenue"
              type="monotone"
              stroke="#ff6b00"
              strokeWidth={3}
              dot={false}
              isAnimationActive={!reduce}
            />
          )}
        </Chart>
      </ResponsiveContainer>
    </div>
  );
}
export function Breakdown({ data, label }) {
  const reduce = useReducedMotion();
  if (!data.length) return <Empty title="No activity for this period" />;
  return (
    <div className="breakdown">
      <div className="chart donut" role="img" aria-label={label}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="54%"
              outerRadius="82%"
              paddingAngle={3}
              isAnimationActive={!reduce}
            >
              {data.map((item, i) => (
                <Cell fill={palette[i % palette.length]} key={item.name} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="legend">
        {data.map((item, i) => (
          <div className="line" key={item.name}>
            <span>
              <i style={{ background: palette[i % palette.length] }} />
              {item.name}
            </span>
            <b>
              {label === "Sales by category" ? money(item.value) : item.value}
            </b>
          </div>
        ))}
      </div>
    </div>
  );
}
export function BestFoods({ items }) {
  const { data } = useStore();
  return items.length ? (
    <div className="stack compact">
      {items.slice(0, 5).map((item) => (
        <div className="line leaderboard" key={item.id || item.name}>
          <div className="actions">
            <Photo
              src={
                item.image || data.products.find((p) => p.id === item.id)?.image
              }
              className="thumb"
            />
            <div>
              <b>{item.name}</b>
              <p>{item.units} sold</p>
            </div>
          </div>
          <strong>{money(item.sales)}</strong>
        </div>
      ))}
    </div>
  ) : (
    <Empty title="No completed sales in this period" />
  );
}
