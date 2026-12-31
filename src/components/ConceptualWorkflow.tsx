import {
  HelpCircle,
  Cloud,
  Database,
  FileCode2,
  BarChart3,
  ArrowRight,
  Info,
} from 'lucide-react';
import { EndpointStatus } from '../types.ts';

interface ConceptualWorkflowProps {
  status: EndpointStatus;
}

export function ConceptualWorkflow({ status }: ConceptualWorkflowProps) {
  const stages = [
    {
      step: 1,
      name: 'Natural-Language Database Question',
      desc: 'Formulated question selected from curated course options in the dropdown.',
      icon: HelpCircle,
      badge: 'User Input',
      isActive: status !== 'not yet run',
    },
    {
      step: 2,
      name: 'Cloud Function Endpoint',
      desc: 'Client triggers HTTPS GET fetch request to Google Cloud Functions.',
      icon: Cloud,
      badge: 'REST API',
      isActive: status === 'connecting' || status === 'live endpoint reached',
    },
    {
      step: 3,
      name: 'BigQuery SQL Query',
      desc: 'Cloud Function executes server-side SQL query against BigQuery datasets.',
      icon: Database,
      badge: 'GCP BigQuery',
      isActive: status === 'connecting' || status === 'live endpoint reached',
    },
    {
      step: 4,
      name: 'JSON Response',
      desc: 'Query results packaged as structured JSON array and returned via HTTP.',
      icon: FileCode2,
      badge: 'Data Transport',
      isActive: status === 'live endpoint reached',
    },
    {
      step: 5,
      name: 'Table or Chart Displayed in Web App',
      desc: 'Frontend parses payload into dynamic tables and interactive visual charts.',
      icon: BarChart3,
      badge: 'UI Rendering',
      isActive: status === 'live endpoint reached',
    },
  ];

  return (
    <section
      id="conceptual-workflow-section"
      className="w-full mt-12 pt-8 border-t border-slate-200"
    >
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="max-w-3xl mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
            Architecture Pipeline
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Conceptual Execution Architecture
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Understanding the student learning journey: connecting natural language, cloud infrastructure, SQL execution, and frontend visualization.
          </p>
        </div>

        {/* 5-Stage Visual Workflow Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 sm:gap-4 my-6">
          {stages.map((stage, idx) => {
            const Icon = stage.icon;
            return (
              <div key={stage.step} className="flex flex-col relative group">
                <div
                  className={`flex-1 p-4 rounded-xl border transition-all duration-200 flex flex-col justify-between ${
                    stage.isActive
                      ? 'bg-white border-blue-300 shadow-sm ring-1 ring-blue-200'
                      : 'bg-white/80 border-slate-200 opacity-90'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-[11px] font-bold text-slate-400 font-mono">
                        0{stage.step}
                      </span>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {stage.badge}
                      </span>
                    </div>

                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                      <Icon className="w-4 h-4" />
                    </div>

                    <h3 className="text-xs font-bold text-slate-800 leading-snug">
                      {stage.name}
                    </h3>
                  </div>

                  <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                    {stage.desc}
                  </p>
                </div>

                {/* Arrow connector between stages on md+ screens */}
                {idx < stages.length - 1 && (
                  <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 items-center justify-center text-slate-400 pointer-events-none">
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Formal Required Pedagogical Explanations */}
        <div className="mt-6 p-4 sm:p-5 bg-white border border-blue-100 rounded-xl flex items-start gap-3.5 text-sm text-slate-700">
          <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-1.5 text-xs sm:text-sm">
            <p className="font-semibold text-slate-900">
              SQL returns data. The web application receives that data and presents it as a readable table or chart.
            </p>
            <p className="text-slate-600 leading-relaxed">
              Make it clear that the web application does not generate the SQL results itself. The data comes from the selected Google Cloud Function endpoint, which runs the corresponding BigQuery query.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
