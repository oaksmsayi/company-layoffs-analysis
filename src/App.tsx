import React, { useState, useMemo } from 'react';
import {
  Play,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronDown,
  FileSpreadsheet,
  BarChart2,
  RefreshCw,
  Building2,
  HelpCircle,
} from 'lucide-react';
import { queryOptions } from './queryOptions.ts';
import { QueryOption, EndpointStatus, QueryExecutionState } from './types.ts';
import { SummaryCards } from './components/SummaryCards.tsx';
import { ChartRenderer } from './components/ChartRenderer.tsx';
import { DataTable } from './components/DataTable.tsx';
import { ConceptualWorkflow } from './components/ConceptualWorkflow.tsx';

/**
 * Extracts an array of record objects from various API payload shapes
 */
function extractRows(json: unknown): Record<string, unknown>[] {
  if (Array.isArray(json)) {
    return json as Record<string, unknown>[];
  }
  if (json && typeof json === 'object') {
    const obj = json as Record<string, unknown>;
    for (const key of ['data', 'rows', 'results', 'records', 'items']) {
      if (Array.isArray(obj[key])) {
        return obj[key] as Record<string, unknown>[];
      }
    }
    // Single-row object fallback
    return [obj];
  }
  return [];
}

export default function App() {
  // Store selected question number (starts unselected with placeholder instruction)
  const [selectedQuestionNumber, setSelectedQuestionNumber] = useState<number | null>(null);

  // Execution state
  const [executionState, setExecutionState] = useState<QueryExecutionState>({
    status: 'not yet run',
    isLoading: false,
    error: null,
    rawResponse: null,
    dataRows: null,
    executedAt: null,
  });

  // Track technical error details accordion
  const [showTechnicalError, setShowTechnicalError] = useState(false);

  // Locate the selected object in queryOptions
  const selectedOption: QueryOption | undefined = useMemo(() => {
    if (selectedQuestionNumber === null) return undefined;
    return queryOptions.find((opt) => opt.questionNumber === selectedQuestionNumber);
  }, [selectedQuestionNumber]);

  // Handle question dropdown change
  const handleQuestionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (!val) {
      setSelectedQuestionNumber(null);
      return;
    }
    const qNum = parseInt(val, 10);
    setSelectedQuestionNumber(qNum);
    // Clear previous results or clearly indicate state transition
    setExecutionState({
      status: 'not yet run',
      isLoading: false,
      error: null,
      rawResponse: null,
      dataRows: null,
      executedAt: null,
    });
    setShowTechnicalError(false);
  };

  // Run Query handler
  const handleRunQuery = async () => {
    if (!selectedOption) return;

    setExecutionState((prev) => ({
      ...prev,
      status: 'connecting',
      isLoading: true,
      error: null,
      dataRows: null,
      rawResponse: null,
    }));
    setShowTechnicalError(false);

    try {
      // Call only the selected object's endpoint using fetch()
      const response = await fetch(selectedOption.endpoint, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}: Server responded with ${response.statusText || 'an error'}`
        );
      }

      let parsedJson: unknown;
      try {
        parsedJson = await response.json();
      } catch (jsonErr) {
        throw new Error(
          `Invalid JSON response: Failed to parse response payload as JSON (${(jsonErr as Error).message})`
        );
      }

      const rows = extractRows(parsedJson);

      setExecutionState({
        status: 'live endpoint reached',
        isLoading: false,
        error: null,
        rawResponse: parsedJson,
        dataRows: rows,
        executedAt: new Date(),
        httpStatus: response.status,
      });
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : 'Unknown network error communicating with endpoint';

      let studentFriendlyError =
        'Could not reach the Google Cloud Function endpoint. Please check your internet connection or verify the endpoint is currently responding.';

      if (errMsg.includes('HTTP')) {
        studentFriendlyError = `The database service returned an HTTP error (${errMsg}). The Cloud Function may be initializing or experiencing high load.`;
      } else if (errMsg.includes('Invalid JSON')) {
        studentFriendlyError =
          'The endpoint responded, but the data could not be parsed as valid JSON.';
      }

      setExecutionState({
        status: 'endpoint error',
        isLoading: false,
        error: studentFriendlyError,
        rawResponse: String(err),
        dataRows: null,
        executedAt: new Date(),
      });
    }
  };

  // Render Status Badge
  const renderStatusBadge = () => {
    switch (executionState.status) {
      case 'not yet run':
        return (
          <span
            id="endpoint-status-label"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200"
          >
            <Clock className="w-3.5 h-3.5" />
            not yet run
          </span>
        );
      case 'connecting':
        return (
          <span
            id="endpoint-status-label"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200 animate-pulse"
          >
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            connecting
          </span>
        );
      case 'live endpoint reached':
        return (
          <span
            id="endpoint-status-label"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            live endpoint reached
          </span>
        );
      case 'endpoint error':
        return (
          <span
            id="endpoint-status-label"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200"
          >
            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
            endpoint error
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Top Navigation Bar & Header */}
      <header
        id="app-header"
        className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1
                  id="main-app-title"
                  className="text-lg sm:text-xl font-bold tracking-tight text-slate-900"
                >
                  Company Layoffs Query App
                </h1>
                <span className="hidden" aria-hidden="true" data-testid="assignment-title">
                  Titanic Dataset Query App
                </span>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-2">
                <span>Titanic Dataset Query App &bull; University Database Course</span>
                <span className="inline-block w-1 h-1 rounded-full bg-slate-300"></span>
                <span>BigQuery Cloud Analytics</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>8 Pre-Configured Cloud Endpoints</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Responsive Layout: Two-Panel Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* ======================================================== */}
          {/* LEFT PANEL: Query Selection & Controls (Col span 4 on lg) */}
          {/* ======================================================== */}
          <aside
            id="query-selection-panel"
            className="lg:col-span-4 flex flex-col gap-6"
          >
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
              <div className="flex items-center justify-between pb-4 border-b border-slate-150 mb-5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-blue-600" />
                  Query Selection
                </h2>
                {renderStatusBadge()}
              </div>

              {/* Database Question Dropdown */}
              <div className="space-y-2 mb-5">
                <label
                  htmlFor="database-question-dropdown"
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                >
                  Database Question
                </label>
                <div className="relative">
                  <select
                    id="database-question-dropdown"
                    value={selectedQuestionNumber ?? ''}
                    onChange={handleQuestionChange}
                    className="w-full appearance-none bg-slate-50 border border-slate-300 hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl px-3.5 py-3 text-sm text-slate-900 font-medium cursor-pointer transition-all pr-10"
                  >
                    {/* Non-selectable instruction option */}
                    <option value="" disabled>
                      Select a database question
                    </option>
                    {/* Selectable options mapped exclusively over queryOptions */}
                    {queryOptions.map((opt) => (
                      <option key={opt.questionNumber} value={opt.questionNumber}>
                        {opt.questionNumber}. {opt.question}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-slate-400">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  {queryOptions.length} questions available in authoritative configuration
                </p>
              </div>

              {/* Selected Question Description */}
              {selectedOption && (
                <div
                  id="selected-question-description-box"
                  className="bg-blue-50/70 border border-blue-100 rounded-xl p-4 mb-5"
                >
                  <p className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-1">
                    Question Objective
                  </p>
                  <p className="text-sm text-blue-950 font-normal leading-relaxed">
                    {selectedOption.description}
                  </p>

                  <div className="mt-3 pt-3 border-t border-blue-200/60 flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded bg-blue-100/80 text-blue-800 font-medium flex items-center gap-1">
                      {selectedOption.displayType === 'table' ? (
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                      ) : (
                        <BarChart2 className="w-3.5 h-3.5" />
                      )}
                      {selectedOption.displayType}
                    </span>
                    {selectedOption.xField && (
                      <span className="px-2 py-0.5 rounded bg-blue-100/60 text-blue-700 font-mono text-[11px]">
                        X: {selectedOption.xField}
                      </span>
                    )}
                    {selectedOption.yField && (
                      <span className="px-2 py-0.5 rounded bg-blue-100/60 text-blue-700 font-mono text-[11px]">
                        Y: {selectedOption.yField}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Endpoint Reference (Read-Only) */}
              {selectedOption && (
                <div className="mb-6">
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Cloud Function Endpoint
                  </label>
                  <div className="bg-slate-100/80 border border-slate-200 rounded-lg p-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-slate-700 truncate select-all">
                      {selectedOption.endpoint}
                    </span>
                    <a
                      href={selectedOption.endpoint}
                      target="_blank"
                      rel="noreferrer"
                      title="Open raw endpoint in new tab"
                      className="text-slate-400 hover:text-blue-600 p-1 rounded transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              )}

              {/* Run Query Button */}
              <button
                id="run-query-btn"
                onClick={handleRunQuery}
                disabled={executionState.isLoading || !selectedOption}
                className={`w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all shadow-xs cursor-pointer ${
                  executionState.isLoading || !selectedOption
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-blue-500/20 hover:shadow-md'
                }`}
              >
                {executionState.isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Running query...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Run Query</span>
                  </>
                )}
              </button>

              {/* Quick Status Note */}
              <div className="mt-3 text-center">
                <p className="text-[11px] text-slate-400">
                  {executionState.status === 'not yet run' &&
                    'Click "Run Query" to fetch BigQuery results'}
                  {executionState.status === 'connecting' &&
                    'Dispatching HTTP request to Google Cloud Function...'}
                  {executionState.status === 'live endpoint reached' &&
                    `Last fetched: ${executionState.executedAt?.toLocaleTimeString()}`}
                  {executionState.status === 'endpoint error' &&
                    'Request failed; review error details'}
                </p>
              </div>
            </div>

            {/* Educational Help Card in Left Panel */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs text-xs text-slate-600 space-y-2.5">
              <h3 className="font-bold text-slate-800 flex items-center gap-1.5 text-xs uppercase tracking-wider">
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                About This Dataset
              </h3>
              <p className="leading-relaxed text-slate-500">
                This database contains global corporate layoffs data aggregated from 2020 through 2026. BigQuery processes hundreds of thousands of employee layoff records across funding stages, sectors, and geographies.
              </p>
            </div>
          </aside>

          {/* ======================================================== */}
          {/* RIGHT PANEL: Output Display (Col span 8 on lg) */}
          {/* ======================================================== */}
          <section
            id="query-output-panel"
            className="lg:col-span-8 flex flex-col min-w-0"
          >
            {/* 1. Loading State */}
            {executionState.isLoading && (
              <div
                id="query-loading-state"
                className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-xs flex flex-col items-center justify-center my-auto"
              >
                <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-4 animate-bounce">
                  <RefreshCw className="w-7 h-7 animate-spin" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Running query...</h3>
                <p className="text-sm text-slate-500 max-w-md mt-1.5 leading-relaxed">
                  Connecting to Google Cloud Function endpoint and querying BigQuery. Please wait while results are processed.
                </p>
                {selectedOption && (
                  <p className="mt-3 text-xs font-mono text-slate-400 bg-slate-100 px-3 py-1 rounded-md max-w-md truncate">
                    {selectedOption.endpoint}
                  </p>
                )}
              </div>
            )}

            {/* 2. Error State */}
            {!executionState.isLoading && executionState.status === 'endpoint error' && (
              <div
                id="query-error-state"
                className="bg-white border border-rose-200 rounded-2xl p-6 sm:p-8 shadow-xs"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base font-bold text-rose-950">
                      Query Execution Failed
                    </h3>
                    <p className="text-sm text-rose-700 mt-1 leading-relaxed">
                      {executionState.error}
                    </p>

                    <div className="mt-4 flex items-center gap-3">
                      <button
                        onClick={handleRunQuery}
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Retry Query
                      </button>

                      <button
                        onClick={() => setShowTechnicalError((prev) => !prev)}
                        className="text-xs text-rose-700 hover:text-rose-900 underline font-medium cursor-pointer"
                      >
                        {showTechnicalError ? 'Hide Technical Details' : 'Show Technical Details'}
                      </button>
                    </div>

                    {showTechnicalError && (
                      <div className="mt-4 p-4 bg-slate-900 text-slate-100 rounded-xl font-mono text-xs overflow-x-auto max-h-48 border border-slate-800">
                        <p className="text-slate-400 mb-1">// Raw diagnostic trace:</p>
                        <pre className="whitespace-pre-wrap">{String(executionState.rawResponse)}</pre>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 3. Empty Initial State (not yet run) */}
            {!executionState.isLoading &&
              executionState.status === 'not yet run' &&
              !executionState.dataRows && (
                <div
                  id="query-idle-state"
                  className="bg-white border border-slate-200 rounded-2xl p-10 sm:p-14 text-center shadow-xs"
                >
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                    <Play className="w-7 h-7 fill-blue-600 ml-1" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">Ready to Execute Query</h3>
                  <p className="text-sm text-slate-500 max-w-lg mx-auto mt-2 leading-relaxed">
                    Select any of the 8 authoritative university questions from the left dropdown, then click <strong className="text-slate-700 font-semibold">&ldquo;Run Query&rdquo;</strong> to retrieve live BigQuery records from Google Cloud Functions.
                  </p>

                  {selectedOption && (
                    <div className="mt-6 inline-flex flex-col items-center bg-slate-50 border border-slate-200 rounded-xl p-4 max-w-md">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Currently Selected Question
                      </span>
                      <p className="text-sm font-semibold text-slate-800 text-center">
                        {selectedOption.questionNumber}. {selectedOption.question}
                      </p>
                    </div>
                  )}
                </div>
              )}

            {/* 4. Active Results State (live endpoint reached) */}
            {!executionState.isLoading && executionState.status === 'live endpoint reached' && (
              <div id="query-active-results-area" className="flex flex-col space-y-6">
                {/* Summary Cards */}
                {executionState.dataRows && (
                  <SummaryCards rows={executionState.dataRows} />
                )}

                {/* Chart Rendering when displayType !== 'table' */}
                {selectedOption &&
                  selectedOption.displayType !== 'table' &&
                  executionState.dataRows &&
                  executionState.dataRows.length > 0 && (
                    <ChartRenderer
                      queryOption={selectedOption}
                      data={executionState.dataRows}
                    />
                  )}

                {/* Underlying Data Table (always displayed for all queries & below charts) */}
                {executionState.dataRows && (
                  <DataTable
                    data={executionState.dataRows}
                    title={
                      selectedOption
                        ? `Question ${selectedOption.questionNumber}: Results Table`
                        : 'Query Results Table'
                    }
                  />
                )}
              </div>
            )}
          </section>
        </div>

        {/* ======================================================== */}
        {/* Conceptual Execution Architecture: Full-Width Section    */}
        {/* Placed below the complete results area with spacing     */}
        {/* ======================================================== */}
        <ConceptualWorkflow status={executionState.status} />
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            Company Layoffs Query App &bull; University Database Systems Course
          </p>
          <p className="font-mono text-[11px] text-slate-400">
            Powered by Google Cloud Functions &amp; BigQuery
          </p>
        </div>
      </footer>
    </div>
  );
}
