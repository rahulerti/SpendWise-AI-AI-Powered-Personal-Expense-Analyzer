import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const uploadCSV = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data;
};

export const analyzeTransactions = async (transactions = null) => {
  const response = await api.post('/analyze', { transactions });
  return response.data;
};

export const chatWithAI = async (question) => {
  const response = await api.post('/chat', { question });
  return response.data;
};

export const generateReport = async () => {
  const response = await api.post('/generate-report');
  return response.data;
};

export const getData = async () => {
  const response = await api.get('/data');
  return response.data;
};

export default api;