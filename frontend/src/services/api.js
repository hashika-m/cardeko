// const API_BASE = '/api';
// production:
const API_BASE='https://cardeko.onrender.com/api'

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const getRecommendations = (profile) =>
  request('/recommendations', { method: 'POST', body: JSON.stringify(profile) });

export const explainRecommendation = (carId, profile) =>
  request('/explain', { method: 'POST', body: JSON.stringify({ carId, profile }) });

export const compareVehicles = (carIds) =>
  request('/compare', { method: 'POST', body: JSON.stringify({ carIds }) });

export const explainWhyNot = (carName, profile) =>
  request('/why-not', { method: 'POST', body: JSON.stringify({ carName, profile }) });

export const askFollowUp = (question, profile, recommendations) =>
  request('/follow-up', { method: 'POST', body: JSON.stringify({ question, profile, recommendations }) });
