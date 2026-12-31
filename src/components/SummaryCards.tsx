import { Database, Users, DollarSign, LifeBuoy } from 'lucide-react';

interface SummaryCardsProps {
  rows: Record<string, unknown>[];
}

export function SummaryCards({ rows }: SummaryCardsProps) {
  if (!rows || rows.length === 0) {
    return null;
  }

  // Detect keys across objects
  const firstRow = rows[0];
  const keys = Object.keys(firstRow);

  const findKey = (name: string): string | undefined => {
    return keys.find((k) => k.toLowerCase() === name.toLowerCase());
  };

  const ageKey = findKey('age');
  const fareKey = findKey('fare');
  const survivedKey = findKey('survived');

  // Compute metrics only if fields exist
  let avgAge: string | null = null;
  if (ageKey) {
    const validAges = rows
      .map((r) => Number(r[ageKey]))
      .filter((n) => !isNaN(n) && n !== null);
    if (validAges.length > 0) {
      const sum = validAges.reduce((acc, curr) => acc + curr, 0);
      avgAge = (sum / validAges.length).toFixed(1);
    }
  }

  let avgFare: string | null = null;
  if (fareKey) {
    const validFares = rows
      .map((r) => Number(r[fareKey]))
      .filter((n) => !isNaN(n) && n !== null);
    if (validFares.length > 0) {
      const sum = validFares.reduce((acc, curr) => acc + curr, 0);
      avgFare = `$${(sum / validFares.length).toFixed(2)}`;
    }
  }

  let survivalRatio: string | null = null;
  if (survivedKey) {
    const validSurvived = rows
      .map((r) => Number(r[survivedKey]))
      .filter((n) => !isNaN(n) && (n === 0 || n === 1));
    if (validSurvived.length > 0) {
      const survivedCount = validSurvived.filter((v) => v === 1).length;
      survivalRatio = `${((survivedCount / validSurvived.length) * 100).toFixed(1)}%`;
    }
  }

  return (
    <div id="summary-cards-container" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Rows returned summary card */}
      <div
        id="card-rows-returned"
        className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center justify-between"
      >
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            Rows Returned
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {rows.length.toLocaleString()}
          </p>
        </div>
        <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
          <Database className="w-5 h-5" />
        </div>
      </div>

      {/* Average Age when Age column exists */}
      {avgAge !== null && (
        <div
          id="card-average-age"
          className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Average Age
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{avgAge} yrs</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>
      )}

      {/* Average Fare when Fare column exists */}
      {avgFare !== null && (
        <div
          id="card-average-fare"
          className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Average Fare
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{avgFare}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      )}

      {/* Survival Ratio when Survived column exists */}
      {survivalRatio !== null && (
        <div
          id="card-survival-ratio"
          className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Survival Ratio
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{survivalRatio}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <LifeBuoy className="w-5 h-5" />
          </div>
        </div>
      )}
    </div>
  );
}
