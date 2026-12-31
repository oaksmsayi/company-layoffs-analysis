import React, { useState, useMemo } from 'react';
import { Search, Filter, Database, AlertCircle } from 'lucide-react';

interface DataTableProps {
  data: Record<string, unknown>[];
  title?: string;
}

export function DataTable({ data, title = 'Query Results Table' }: DataTableProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // Extract all unique columns while preserving the order from the first object
  const columns = useMemo(() => {
    if (!data || data.length === 0) return [];
    const orderedKeys: string[] = [];
    data.forEach((row) => {
      Object.keys(row).forEach((key) => {
        if (!orderedKeys.includes(key)) {
          orderedKeys.push(key);
        }
      });
    });
    return orderedKeys;
  }, [data]);

  // Filter rows based on search term across all displayed columns
  const filteredRows = useMemo(() => {
    if (!data || data.length === 0) return [];
    if (!searchTerm.trim()) return data;

    const term = searchTerm.toLowerCase();
    return data.filter((row) => {
      return columns.some((col) => {
        const val = row[col];
        if (val === null || val === undefined) {
          return 'null'.includes(term);
        }
        return String(val).toLowerCase().includes(term);
      });
    });
  }, [data, columns, searchTerm]);

  // Helper to format cell values cleanly without altering underlying value
  const formatCellValue = (val: unknown): React.ReactNode => {
    if (val === null || val === undefined) {
      return (
        <span className="inline-block px-2 py-0.5 text-xs font-mono font-medium bg-slate-100 text-slate-500 rounded border border-slate-200">
          Null
        </span>
      );
    }
    if (typeof val === 'number') {
      return (
        <span className="font-mono text-slate-800">
          {val.toLocaleString(undefined, { maximumFractionDigits: 4 })}
        </span>
      );
    }
    if (typeof val === 'boolean') {
      return (
        <span className="font-mono text-slate-800">
          {val ? 'true' : 'false'}
        </span>
      );
    }
    if (typeof val === 'object') {
      return (
        <span className="font-mono text-xs text-slate-700">
          {JSON.stringify(val)}
        </span>
      );
    }
    return <span className="text-slate-800">{String(val)}</span>;
  };

  // Humanize header names nicely
  const formatHeader = (col: string) => {
    return col
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  if (!data || data.length === 0) {
    return (
      <div
        id="data-table-empty"
        className="bg-white border border-slate-200 rounded-xl p-8 text-center"
      >
        <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
          <AlertCircle className="w-6 h-6" />
        </div>
        <p className="text-base font-semibold text-slate-700">No results found.</p>
        <p className="text-sm text-slate-500 mt-1">The query returned an empty result set.</p>
      </div>
    );
  }

  return (
    <div id="results-table-container" className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
      {/* Table Header Controls */}
      <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-blue-50 text-blue-600 rounded-md">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">
              {data.length} total {data.length === 1 ? 'record' : 'records'} returned
            </p>
          </div>
        </div>

        {/* Search Input Box */}
        <div className="relative flex-1 sm:max-w-xs">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            id="table-search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search across all columns..."
            className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900 transition-all placeholder:text-slate-400"
          />
          {searchTerm && (
            <button
              id="clear-search-btn"
              onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-xs font-semibold text-slate-400 hover:text-slate-700"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Filter notice if search is active */}
      {searchTerm && (
        <div
          id="search-filter-status"
          className="bg-blue-50/60 px-4 py-2 border-b border-blue-100 flex items-center justify-between text-xs text-blue-800"
        >
          <div className="flex items-center gap-1.5 font-medium">
            <Filter className="w-3.5 h-3.5 text-blue-600" />
            <span>
              Showing {filteredRows.length} of {data.length} rows matching &ldquo;{searchTerm}&rdquo;
            </span>
          </div>
          <button
            onClick={() => setSearchTerm('')}
            className="text-xs text-blue-600 hover:text-blue-800 underline font-medium cursor-pointer"
          >
            Reset Filter
          </button>
        </div>
      )}

      {/* Scrollable Table Viewport */}
      <div className="overflow-x-auto w-full max-w-full">
        <table id="query-results-table" className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50/90 border-b border-slate-200">
              <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-12 text-center select-none">
                #
              </th>
              {columns.map((col) => (
                <th
                  key={col}
                  className="py-3 px-4 text-xs font-bold text-slate-700 uppercase tracking-wider whitespace-nowrap"
                  title={col}
                >
                  <span className="flex items-center gap-1">
                    {formatHeader(col)}
                    <span className="text-[10px] text-slate-400 lowercase font-mono">({col})</span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-150">
            {filteredRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="py-8 px-4 text-center text-slate-500 text-sm"
                >
                  No matching rows found for &ldquo;{searchTerm}&rdquo;.
                </td>
              </tr>
            ) : (
              filteredRows.map((row, idx) => (
                <tr
                  key={idx}
                  className={`hover:bg-blue-50/40 transition-colors ${
                    idx % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'
                  }`}
                >
                  <td className="py-3 px-4 text-xs font-mono text-slate-400 text-center select-none">
                    {idx + 1}
                  </td>
                  {columns.map((col) => (
                    <td
                      key={col}
                      className="py-3 px-4 text-slate-800 whitespace-nowrap text-sm align-middle"
                    >
                      {formatCellValue(row[col])}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer */}
      <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <span>
          Showing {filteredRows.length} displayed {filteredRows.length === 1 ? 'row' : 'rows'}
        </span>
        <span className="font-mono text-[11px] text-slate-400">
          Source: Google Cloud Function BigQuery API
        </span>
      </div>
    </div>
  );
}
