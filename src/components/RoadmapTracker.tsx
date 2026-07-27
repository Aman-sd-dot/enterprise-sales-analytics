import React from 'react';
import { CheckCircle2, Circle, Calendar, Code, CheckSquare, Layers, Award, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { RoadmapTask } from '../types/analytics';

interface RoadmapTrackerProps {
  tasks: RoadmapTask[];
  onToggleTask: (taskId: string) => void;
}

export const RoadmapTracker: React.FC<RoadmapTrackerProps> = ({ tasks, onToggleTask }) => {
  const completedCount = tasks.filter(t => t.completed).length;
  const progressPercent = Math.round((completedCount / tasks.length) * 100);

  const handleToggle = (id: string) => {
    onToggleTask(id);
    if (completedCount + 1 === tasks.length) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Overall Progress */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2 font-sans">
            <Calendar className="w-6 h-6 text-indigo-400" />
            8-10 Week Project Execution Roadmap
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Deep Work session step progress tracker for the Enterprise Sales & Customer Analytics Platform.
          </p>
        </div>

        {/* Progress Bar & Badge */}
        <div className="flex items-center gap-4 bg-slate-900/80 px-5 py-3 rounded-2xl border border-slate-800 shrink-0">
          <div className="space-y-1 text-right">
            <span className="text-xs text-slate-400 font-mono">Completion Rate</span>
            <div className="text-xl font-extrabold text-white font-mono">{progressPercent}%</div>
          </div>
          <div className="w-28 bg-slate-800 rounded-full h-3 overflow-hidden border border-slate-700">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
          <span className="text-xs text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
            {completedCount}/{tasks.length} Weeks Done
          </span>
        </div>
      </div>

      {/* Week-by-Week Milestone Cards */}
      <div className="space-y-4">
        {tasks.map((task) => (
          <div 
            key={task.id}
            className={`glass-panel p-6 rounded-2xl border transition-all ${
              task.completed 
                ? 'border-slate-800/80 bg-slate-950/40' 
                : 'border-indigo-500/40 bg-indigo-950/20 shadow-lg shadow-indigo-500/5'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <button
                  onClick={() => handleToggle(task.id)}
                  className="mt-1 cursor-pointer focus:outline-none group"
                  title="Toggle step completion"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-400 fill-emerald-500/20 group-hover:scale-110 transition-transform" />
                  ) : (
                    <Circle className="w-6 h-6 text-slate-600 group-hover:text-indigo-400 group-hover:scale-110 transition-all" />
                  )}
                </button>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                      Week {task.week}
                    </span>
                    <span className="text-xs text-slate-400 font-mono bg-slate-900 px-2.5 py-0.5 rounded-full border border-slate-800">
                      {task.phase}
                    </span>
                  </div>

                  <h3 className={`text-lg font-bold font-sans ${task.completed ? 'text-slate-300 line-through' : 'text-white'}`}>
                    {task.title}
                  </h3>

                  <p className="text-sm text-slate-400 max-w-3xl">
                    {task.description}
                  </p>

                  {/* Key Deliverables Bulleted */}
                  <div className="pt-2">
                    <span className="text-xs font-semibold text-slate-300">Key Deliverables:</span>
                    <ul className="mt-1 space-y-1 text-xs text-slate-400 pl-4 list-disc">
                      {task.deliverables.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Code Reference Link */}
              {task.codeReference && (
                <div className="shrink-0 pt-1">
                  <span className="text-[11px] font-mono text-indigo-400 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-1.5">
                    <Code className="w-3.5 h-3.5 text-indigo-400" />
                    {task.codeReference}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
