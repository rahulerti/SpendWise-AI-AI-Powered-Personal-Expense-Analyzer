import React from 'react';
import { 
  LayoutDashboard, 
  Upload, 
  MessageSquare, 
  FileText,
  TrendingUp 
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Data', icon: Upload },
    { id: 'chat', label: 'AI Assistant', icon: MessageSquare },
    { id: 'report', label: 'Generate Report', icon: FileText },
  ];

  return (
    <div className="w-64 bg-gradient-to-b from-indigo-900 to-indigo-800 text-white min-h-screen p-6">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-8 h-8" />
          <h1 className="text-2xl font-bold">SpendWise AI</h1>
        </div>
        <p className="text-indigo-300 text-sm">Smart Finance Tracker</p>
      </div>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeTab === item.id
                  ? 'bg-white text-indigo-900 shadow-lg'
                  : 'text-indigo-100 hover:bg-indigo-700'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto pt-8">
        <div className="bg-indigo-800 rounded-lg p-4">
          <p className="text-sm text-indigo-200">
            Upload your expenses and let AI analyze your spending habits.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;