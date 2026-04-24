"use client";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const COLORS = ["#2563eb", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899", "#84cc16"];

type Props = {
  byLevel: { level: string; count: number }[];
  byCategory: { category: string; count: number }[];
  topErrors: { code: string; description: string; count: number }[];
};

export default function DashboardCharts({ byLevel, byCategory, topErrors }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl shadow-sm p-5">
        <h3 className="font-semibold mb-4">Tickets par niveau d&apos;escalade</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={byLevel}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="level" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-5">
        <h3 className="font-semibold mb-4">Tickets par catégorie d&apos;automate</h3>
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={byCategory}
              dataKey="count"
              nameKey="category"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label
            >
              {byCategory.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Legend />
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-5 lg:col-span-2">
        <h3 className="font-semibold mb-4">Top codes erreur</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={topErrors} layout="vertical" margin={{ left: 60 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" allowDecimals={false} />
            <YAxis dataKey="code" type="category" />
            <Tooltip
              formatter={(v) => [`${v} tickets`, ""]}
              labelFormatter={(label, p) => {
                const item = p?.[0]?.payload as { description?: string };
                return `${label} — ${item?.description ?? ""}`;
              }}
            />
            <Bar dataKey="count" fill="#f59e0b" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
