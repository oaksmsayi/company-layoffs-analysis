export interface QueryOption {
  questionNumber: number;
  question: string;
  description: string;
  endpoint: string;
  displayType: 'table' | 'bar_chart' | 'grouped_bar_chart' | 'line_chart' | string;
  chartType: 'bar' | 'line' | string | null;
  chartTitle: string | null;
  xField: string | null;
  yField: string | null;
  seriesField: string | null;
}

export type EndpointStatus =
  | 'not yet run'
  | 'connecting'
  | 'live endpoint reached'
  | 'endpoint error';

export interface QueryExecutionState {
  status: EndpointStatus;
  isLoading: boolean;
  error: string | null;
  rawResponse: unknown;
  dataRows: Record<string, unknown>[] | null;
  executedAt: Date | null;
  httpStatus?: number;
}
