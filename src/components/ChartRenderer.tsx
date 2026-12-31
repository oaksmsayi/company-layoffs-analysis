import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { BarChart3, LineChart as LineChartIcon, AlertTriangle } from 'lucide-react';
import { QueryOption } from '../types.ts';

interface ChartRendererProps {
  queryOption: QueryOption;
  data: Record<string, unknown>[];
}

const PALETTE = [
  '#2563eb', // blue-600
  '#059669', // emerald-600
  '#d97706', // amber-600
  '#7c3aed', // violet-600
  '#dc2626', // red-600
  '#0891b2', // cyan-600
  '#db2777', // pink-600
  '#4f46e5', // indigo-600
];

export function ChartRenderer({ queryOption, data }: ChartRendererProps) {
  const { displayType, chartTitle, xField, yField, seriesField } = queryOption;

  // Validate required chart fields
  if (!xField || !yField) {
    return (
      <div
        id="chart-missing-fields"
        className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-amber-800 flex items-start gap-3 mb-6"
      >
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-semibold text-sm">Chart Configuration Incomplete</h4>
          <p className="text-xs text-amber-700 mt-1">
            Missing required chart fields (xField: &ldquo;{xField || 'null'}&rdquo;, yField: &ldquo;{yField || 'null'}&rdquo;).
          </p>
        </div>
      </div>
    );
  }

  // Pre-process data ensuring numbers are parsed properly for axes
  const processedData = useMemo(() => {
    if (!data || data.length === 0) return [];
    return data.map((item) => {
      const copy: Record<string, unknown> = { ...item };
      const rawY = item[yField];
      if (rawY !== null && rawY !== undefined) {
        copy[yField] = Number(rawY);
      }
      return copy;
    });
  }, [data, yField]);

  // Handle Grouped Bar Chart Pivot if seriesField is present
  const { groupedChartData, seriesKeys } = useMemo(() => {
    if (
      (displayType === 'grouped_bar_chart' || (displayType === 'line_chart' && seriesField)) &&
      seriesField &&
      data &&
      data.length > 0
    ) {
      const keysSet = new Set<string>();
      const groupMap = new Map<string, Record<string, unknown>>();

      data.forEach((row) => {
        const xVal = String(row[xField] ?? 'Unknown');
        const seriesVal = String(row[seriesField] ?? 'Default');
        const yVal = Number(row[yField]) || 0;

        keysSet.add(seriesVal);

        if (!groupMap.has(xVal)) {
          groupMap.set(xVal, { [xField]: xVal });
        }
        const entry = groupMap.get(xVal)!;
        entry[seriesVal] = yVal;
      });

      return {
        groupedChartData: Array.from(groupMap.values()),
        seriesKeys: Array.from(keysSet),
      };
    }
    return { groupedChartData: processedData, seriesKeys: [] };
  }, [displayType, seriesField, data, xField, yField, processedData]);

  // Formatter for Y-axis numbers
  const formatYAxis = (tick: number) => {
    if (tick >= 1_000_000) return `${(tick / 1_000_000).toFixed(1)}M`;
    if (tick >= 1_000) return `${(tick / 1_000).toFixed(0)}k`;
    return String(tick);
  };

  // Humanize field name
  const humanize = (str: string) => {
    return str.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <div
      id="chart-container"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs mb-6"
    >
      {/* Chart Title Header */}
      <div className="flex items-center justify-between border-b border-slate-150 pb-4 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            {displayType === 'line_chart' ? (
              <LineChartIcon className="w-5 h-5" />
            ) : (
              <BarChart3 className="w-5 h-5" />
            )}
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {chartTitle || humanize(yField)}
            </h3>
            <p className="text-xs text-slate-500">
              Visualizing {humanize(yField)} by {humanize(xField)}
            </p>
          </div>
        </div>
        <span className="text-xs font-mono font-medium px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md border border-slate-200">
          {displayType}
        </span>
      </div>

      {/* Chart Content Area */}
      <div className="w-full h-80 sm:h-96 min-h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          {displayType === 'line_chart' ? (
            <LineChart
              data={seriesField ? groupedChartData : processedData}
              margin={{ top: 20, right: 30, left: 10, bottom: 40 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey={xField}
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickLine={{ stroke: '#cbd5e1' }}
                interval={0}
                angle={-25}
                textAnchor="end"
                height={50}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickLine={{ stroke: '#cbd5e1' }}
                tickFormatter={formatYAxis}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  fontSize: '13px',
                }}
                formatter={(value: number, name: string) => [
                  value?.toLocaleString() ?? '0',
                  humanize(name),
                ]}
                labelFormatter={(label) => `${humanize(xField)}: ${label}`}
              />
              <Legend wrapperStyle={{ paddingTop: 10 }} />

              {seriesField && seriesKeys.length > 0 ? (
                seriesKeys.map((key, i) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    stroke={PALETTE[i % PALETTE.length]}
                    strokeWidth={2.5}
                    dot={{ r: 4, strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                ))
              ) : (
                <Line
                  type="monotone"
                  dataKey={yField}
                  name={humanize(yField)}
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#2563eb', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#1d4ed8' }}
                />
              )}
            </LineChart>
          ) : displayType === 'grouped_bar_chart' ? (
            <BarChart
              data={groupedChartData}
              margin={{ top: 20, right: 30, left: 10, bottom: 45 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey={xField}
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickLine={{ stroke: '#cbd5e1' }}
                interval={0}
                angle={-25}
                textAnchor="end"
                height={50}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickLine={{ stroke: '#cbd5e1' }}
                tickFormatter={formatYAxis}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  fontSize: '13px',
                }}
                formatter={(value: number, name: string) => [
                  value?.toLocaleString() ?? '0',
                  humanize(name),
                ]}
                labelFormatter={(label) => `${humanize(xField)}: ${label}`}
              />
              <Legend wrapperStyle={{ paddingTop: 10 }} />
              {seriesKeys.map((key, i) => (
                <Bar
                  key={key}
                  dataKey={key}
                  name={key}
                  fill={PALETTE[i % PALETTE.length]}
                  radius={[4, 4, 0, 0]}
                />
              ))}
            </BarChart>
          ) : (
            /* Default: bar_chart */
            <BarChart
              data={processedData}
              margin={{ top: 20, right: 30, left: 10, bottom: 45 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey={xField}
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickLine={{ stroke: '#cbd5e1' }}
                interval={0}
                angle={-25}
                textAnchor="end"
                height={50}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickLine={{ stroke: '#cbd5e1' }}
                tickFormatter={formatYAxis}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  fontSize: '13px',
                }}
                formatter={(value: number) => [
                  value?.toLocaleString() ?? '0',
                  humanize(yField),
                ]}
                labelFormatter={(label) => `${humanize(xField)}: ${label}`}
              />
              <Bar
                dataKey={yField}
                name={humanize(yField)}
                fill="#2563eb"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
