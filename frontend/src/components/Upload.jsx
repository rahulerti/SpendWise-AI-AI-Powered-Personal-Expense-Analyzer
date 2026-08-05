import React, { useState } from 'react';
import { Upload as UploadIcon, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import { uploadCSV, analyzeTransactions } from '../services/api';

const Upload = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [message, setMessage] = useState(null);
  const [uploadedData, setUploadedData] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile);
      setMessage(null);
    } else {
      setMessage({ type: 'error', text: 'Please select a valid CSV file' });
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage({ type: 'error', text: 'Please select a file first' });
      return;
    }

    setUploading(true);
    setMessage(null);

    try {
      const result = await uploadCSV(file);
      setUploadedData(result.data);
      setMessage({ 
        type: 'success', 
        text: `Successfully uploaded ${result.data.length} transactions!` 
      });
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.detail || 'Failed to upload file' 
      });
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setMessage(null);

    try {
      const result = await analyzeTransactions(uploadedData);
      setMessage({ 
        type: 'success', 
        text: 'Analysis complete! Check your dashboard.' 
      });
      
      if (onUploadSuccess) {
        onUploadSuccess(result);
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.detail || 'Failed to analyze transactions' 
      });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Upload Your Expenses</h2>
        <p className="text-gray-600">Upload a CSV file with your transaction data</p>
      </div>

      {/* Upload Card */}
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-indigo-500 transition-colors">
          <UploadIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            Choose your CSV file
          </h3>
          <p className="text-gray-500 mb-4">
            File should contain: Date, Description, Amount
          </p>
          
          <label className="inline-block">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <span className="bg-indigo-600 text-white px-6 py-3 rounded-lg cursor-pointer hover:bg-indigo-700 transition-colors inline-block">
              Select CSV File
            </span>
          </label>

          {file && (
            <div className="mt-4 flex items-center justify-center gap-2 text-green-600">
              <FileText className="w-5 h-5" />
              <span className="font-medium">{file.name}</span>
            </div>
          )}
        </div>

        {file && !uploadedData && (
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="w-full mt-6 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
          >
            {uploading ? 'Uploading...' : 'Upload File'}
          </button>
        )}

        {uploadedData && (
          <button
            onClick={handleAnalyze}
            disabled={analyzing}
            className="w-full mt-6 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
          >
            {analyzing ? 'Analyzing with AI...' : '🤖 Analyze with AI'}
          </button>
        )}

        {message && (
          <div
            className={`mt-6 p-4 rounded-lg flex items-center gap-3 ${
              message.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span>{message.text}</span>
          </div>
        )}
      </div>

      {/* CSV Format Guide */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">📋 CSV Format Guide</h3>
        <p className="text-blue-800 mb-3">Your CSV should have three columns:</p>
        <div className="bg-white rounded p-4 font-mono text-sm">
          <div className="text-gray-600">Date, Description, Amount</div>
          <div className="text-gray-800">2024-01-01, Salary, 5000</div>
          <div className="text-gray-800">2024-01-02, Grocery Shopping, -150</div>
          <div className="text-gray-800">2024-01-03, Uber Ride, -25</div>
        </div>
        <p className="text-blue-700 mt-3 text-sm">
          💡 Tip: Use positive amounts for income and negative for expenses
        </p>
      </div>

      {/* Preview Table */}
      {uploadedData && uploadedData.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Preview ({uploadedData.length} transactions)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Description</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Amount</th>
                </tr>
              </thead>
              <tbody>
                {uploadedData.slice(0, 10).map((transaction, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">{new Date(transaction.Date).toLocaleDateString()}</td>
                    <td className="py-3 px-4">{transaction.Description}</td>
                    <td className={`py-3 px-4 text-right font-medium ${
                      transaction.Amount > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      ${Math.abs(transaction.Amount).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {uploadedData.length > 10 && (
            <p className="text-gray-500 text-sm mt-3 text-center">
              Showing 10 of {uploadedData.length} transactions
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default Upload;