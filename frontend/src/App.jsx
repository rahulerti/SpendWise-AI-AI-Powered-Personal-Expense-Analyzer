import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Upload from './components/Upload';
import Chat from './components/Chat';
import Report from './components/Report';
import { getData } from './services/api';

function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [stats, setStats] = useState({});
  const [categoryData, setCategoryData] = useState({});
  const [monthlyData, setMonthlyData] = useState([]);
  const [hasData, setHasData] = useState(false);

  useEffect(() => {
    checkForData();
  }, []);

  const checkForData = async () => {
    try {
      const response = await getData();
      if (response.has_data) {
        setStats(response.stats);
        setCategoryData(response.category_summary);
        setHasData(true);
      }
    } catch (error) {
      console.error('Error checking for data:', error);
    }
  };

  const handleUploadSuccess = (data) => {
    setStats(data.stats);
    setCategoryData(data.category_summary);
    setMonthlyData(data.monthly_data || []);
    setHasData(true);
    setActiveTab('dashboard');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            stats={stats} 
            categoryData={categoryData}
            monthlyData={monthlyData}
          />
        );
      case 'upload':
        return <Upload onUploadSuccess={handleUploadSuccess} />;
      case 'chat':
        return <Chat />;
      case 'report':
        return <Report />;
      default:
        return <Upload onUploadSuccess={handleUploadSuccess} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default App;