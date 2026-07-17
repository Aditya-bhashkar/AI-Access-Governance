

import api from './api';
import { MOCK_RECORDS } from './mockData';
import { generateId, computeStatus } from '../utils';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const delay = (ms = 450) => new Promise(r => setTimeout(r, ms));


let _store = MOCK_RECORDS.map(r => ({ ...r, status: computeStatus(r.expiryDate) }));

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function loginUser(email, password) {
  if (USE_MOCK) {
    await delay(800);
    if (email === 'admin@example.com' && password === 'admin123') {
      return { token: 'mock-jwt-token', user: { id: 1, name: 'Admin User', email, role: 'super_admin' } };
    }
    throw new Error('Invalid credentials.');
  }
  const { data } = await api.post('/auth/login', { email, password });
  return { token: data.data.access_token, user: data.data.user };
}

// ─── API Access CRUD ─────────────────────────────────────────────────────────

export async function getAllApiAccess(params = {}) {
  if (USE_MOCK) {
    await delay();
    return { records: _store, total: _store.length };
  }

  const { data } = await api.get('/api-access', { params });
  return { records: data.data, total: data.pagination?.total ?? data.data.length, pagination: data.pagination };
}

export async function getApiAccessById(id) {
  if (USE_MOCK) {
    await delay(200);
    const r = _store.find(x => x.id === id);
    if (!r) throw new Error('Record not found.');
    return r;
  }
  const { data } = await api.get(`/api-access/${id}`);
  return data.data;
}

export async function createApiAccess(payload) {
  if (USE_MOCK) {
    await delay(500);
    const newRec = { ...payload, id: generateId(), status: computeStatus(payload.expiryDate), createdAt: new Date().toISOString() };
    _store = [newRec, ..._store];
    return newRec;
  }
  const { data } = await api.post('/api-access', payload);
  return data.data;
}

export async function updateApiAccess(id, payload) {
  if (USE_MOCK) {
    await delay(500);
    const idx = _store.findIndex(x => x.id === id);
    if (idx === -1) throw new Error('Record not found.');
    const updated = { ..._store[idx], ...payload, id, status: computeStatus(payload.expiryDate ?? _store[idx].expiryDate), updatedAt: new Date().toISOString() };
    _store = _store.map(x => x.id === id ? updated : x);
    return updated;
  }
  const { data } = await api.put(`/api-access/${id}`, payload);
  return data.data;
}

export async function deleteApiAccess(id) {
  if (USE_MOCK) {
    await delay(400);
    _store = _store.filter(x => x.id !== id);
    return { id };
  }
  const { data } = await api.delete(`/api-access/${id}`);
  return data.data;
}
