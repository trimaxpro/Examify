import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchTests = createAsyncThunk('tests/fetchTests', async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/tests', { params });
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch tests');
  }
});

export const fetchPublicTests = createAsyncThunk('tests/fetchPublicTests', async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/tests/public', { params });
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch public tests');
  }
});

export const createTest = createAsyncThunk('tests/createTest', async (testData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/tests', testData);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create test');
  }
});

export const updateTest = createAsyncThunk('tests/updateTest', async ({ id, data: testData }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/tests/${id}`, testData);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update test');
  }
});

export const deleteTest = createAsyncThunk('tests/deleteTest', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/tests/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete test');
  }
});

export const publishTest = createAsyncThunk('tests/publishTest', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/tests/${id}/publish`);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to publish test');
  }
});

export const duplicateTest = createAsyncThunk('tests/duplicateTest', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/tests/${id}/duplicate`);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to duplicate test');
  }
});

export const fetchDashboardStats = createAsyncThunk('tests/dashboardStats', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/tests/dashboard-stats');
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch stats');
  }
});

export const unpublishTest = createAsyncThunk('tests/unpublishTest', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/tests/${id}/unpublish`);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to unpublish test');
  }
});

export const archiveTest = createAsyncThunk('tests/archiveTest', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/tests/${id}/archive`);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to archive test');
  }
});

export const fetchTestAnalytics = createAsyncThunk('tests/analytics', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/tests/${id}/analytics`);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch analytics');
  }
});

const testSlice = createSlice({
  name: 'tests',
  initialState: {
    tests: [],
    publicTests: [],
    currentTest: null,
    dashboardStats: null,
    testAnalytics: null,
    pagination: null,
    loading: false,
    error: null
  },
  reducers: {
    clearTestError: (state) => { state.error = null; },
    setCurrentTest: (state, action) => { state.currentTest = action.payload; }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTests.pending, (state) => { state.loading = true; })
      .addCase(fetchTests.fulfilled, (state, action) => {
        state.loading = false;
        state.tests = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchTests.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchDashboardStats.pending, (state) => { state.loading = true; })
      .addCase(fetchPublicTests.pending, (state) => { state.loading = true; })
      .addCase(fetchPublicTests.fulfilled, (state, action) => {
        state.loading = false;
        state.publicTests = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchPublicTests.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(createTest.fulfilled, (state, action) => { state.tests.unshift(action.payload); })
      .addCase(updateTest.fulfilled, (state, action) => {
        const idx = state.tests.findIndex(t => t._id === action.payload._id);
        if (idx !== -1) state.tests[idx] = action.payload;
      })
      .addCase(deleteTest.fulfilled, (state, action) => {
        state.tests = state.tests.filter(t => t._id !== action.payload);
      })
      .addCase(publishTest.fulfilled, (state, action) => {
        const idx = state.tests.findIndex(t => t._id === action.payload._id);
        if (idx !== -1) state.tests[idx] = action.payload;
      })
      .addCase(duplicateTest.fulfilled, (state, action) => { state.tests.unshift(action.payload); })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.dashboardStats = action.payload;
        state.loading = false;
      })
      .addCase(fetchDashboardStats.rejected, (state) => {
        state.dashboardStats = {};
        state.loading = false;
      })
      .addCase(fetchTestAnalytics.fulfilled, (state, action) => { state.testAnalytics = action.payload; });
  }
});

export const { clearTestError, setCurrentTest } = testSlice.actions;
export default testSlice.reducer;
