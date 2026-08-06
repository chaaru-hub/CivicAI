import React from 'react';
import { useApp } from '../../context/AppContext';
import { BarChart3, Download, FileSpreadsheet, FileText, TrendingUp, Award, CheckCircle2 } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const DepartmentAnalytics: React.FC = () => {
  const { departments, issues, showToast } = useApp();

  // Calculate real-time live stats per department
  const dynamicDeptData = departments.map((dept) => {
    const deptIssues = issues.filter((i) => {
      const iDept = (i.department || '').toLowerCase();
      const dName = (dept.name || '').toLowerCase();
      const firstWord = dName.split(' ')[0];
      return iDept.includes(firstWord) || dName.includes(iDept.split(' ')[0]);
    });

    const realResolvedCount = deptIssues.filter((i) => i.status === 'resolved').length;
    const realPendingCount = deptIssues.filter((i) => i.status !== 'resolved').length;
    const realTotalCount = deptIssues.length;

    const totalCompleted = dept.resolvedComplaints + realResolvedCount;
    const totalPending = Math.max(0, dept.pendingWork + realPendingCount - realResolvedCount);
    const grandTotal = dept.totalComplaints + realTotalCount;

    const completionPercentage = grandTotal > 0 ? Math.round((totalCompleted / grandTotal) * 100) : 100;

    return {
      ...dept,
      completed: totalCompleted,
      pending: totalPending,
      total: grandTotal,
      percentage: completionPercentage
    };
  });

  // Calculate overall efficiency from all departments
  const totalCompletedAll = dynamicDeptData.reduce((acc, d) => acc + d.completed, 0);
  const grandTotalAll = dynamicDeptData.reduce((acc, d) => acc + d.total, 0);
  const overallEfficiency = grandTotalAll > 0 ? ((totalCompletedAll / grandTotalAll) * 100).toFixed(1) : '100.0';

  // Calculate dynamic monthly trend data
  const liveTotalCount = issues.length;
  const liveResolvedCount = issues.filter((i) => i.status === 'resolved').length;

  const monthlyTrendData = [
    { month: 'Jan', Complaints: 380, Resolved: 350 },
    { month: 'Feb', Complaints: 420, Resolved: 400 },
    { month: 'Mar', Complaints: 510, Resolved: 480 },
    { month: 'Apr', Complaints: 620, Resolved: 590 },
    { month: 'May', Complaints: 740, Resolved: 710 },
    { month: 'Jun', Complaints: 890, Resolved: 840 },
    { month: 'Aug (Live)', Complaints: 960 + liveTotalCount, Resolved: 920 + liveResolvedCount }
  ];

  const handleExportPDF = () => {
    showToast('Exporting Smart City Monthly Civic Analytics Report (PDF)...', 'info');
  };

  const handleExportExcel = () => {
    showToast('Exporting Ward Performance Raw Data Matrix (Excel)...', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Municipal Analytics & Predictive Insights</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Audit resolution performance, ward breakdown, and export certified smart city reports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportPDF}
            className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>Export PDF Report</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel Matrix</span>
          </button>
        </div>
      </div>

      {/* Main Resolution Trend Area Chart */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">Monthly Complaint vs Resolution Trends</h3>
          <span className="text-xs font-bold text-emerald-500 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +{overallEfficiency}% System Efficiency
          </span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyTrendData}>
              <defs>
                <linearGradient id="colorComplaints" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', borderColor: '#334155', color: '#fff' }} />
              <Area type="monotone" dataKey="Complaints" stroke="#2563eb" fillOpacity={1} fill="url(#colorComplaints)" strokeWidth={3} />
              <Area type="monotone" dataKey="Resolved" stroke="#10b981" fillOpacity={1} fill="url(#colorResolved)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Department Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {dynamicDeptData.map((dept) => (
          <div key={dept.id} className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-slate-900 dark:text-white">{dept.name}</span>
              <span className="text-xs font-mono font-bold text-teal-400">{dept.percentage}% Resolved</span>
            </div>
            <p className="text-[11px] text-slate-400">Head Officer: {dept.headOfficer}</p>

            <div className="space-y-1 pt-2">
              <div className="flex justify-between text-xs font-semibold text-slate-500">
                <span>Completed: {dept.completed.toLocaleString()}</span>
                <span>Pending: {dept.pending.toLocaleString()}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${dept.percentage}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
