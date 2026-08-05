import React, { useState } from 'react';
import { FileText, Download, Sparkles } from 'lucide-react';
import { generateReport } from '../services/api';

const Report = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      const response = await generateReport();
      setReport(response.report);
    } catch (error) {
      alert('Failed to generate report. Make sure you have uploaded and analyzed your data first.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([report], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'financial-report.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Financial Report</h2>
        <p className="text-gray-600">Generate a comprehensive AI-powered financial analysis</p>
      </div>

      {!report ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <Sparkles className="w-16 h-16 text-indigo-600 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-800 mb-3">
            Generate Your AI Financial Report
          </h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Get personalized insights about your spending habits, identify areas for improvement, 
            and receive actionable recommendations to improve your financial health.
          </p>
          <button
            onClick={handleGenerateReport}
            disabled={loading}
            className="bg-indigo-600 text-white px-8 py-4 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium text-lg inline-flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Generating Report...
              </>
            ) : (
              <>
                <FileText className="w-5 h-5" />
                Generate Report
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-6 h-6 text-indigo-600" />
              <h3 className="text-xl font-bold text-gray-800">Your Financial Report</h3>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleGenerateReport}
                disabled={loading}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Regenerate
              </button>
              <button
                onClick={handleDownload}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors inline-flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
            </div>
          </div>
          
          <div className="p-8">
            <div className="prose max-w-none">
              <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                {report}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-900 mb-2">📊 Spending Analysis</h4>
          <p className="text-blue-800 text-sm">
            Detailed breakdown of your spending patterns across categories
          </p>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="font-semibold text-yellow-900 mb-2">⚠️ Problem Areas</h4>
          <p className="text-yellow-800 text-sm">
            Identify concerning habits and areas that need attention
          </p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="font-semibold text-green-900 mb-2">💡 Recommendations</h4>
          <p className="text-green-800 text-sm">
            Actionable tips to improve your financial health
          </p>
        </div>
      </div>
    </div>
  );
};

export default Report;