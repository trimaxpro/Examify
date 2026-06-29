import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const registerForExam = createAsyncThunk('exam/register', async ({ testId, registrationData }, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/submissions/register/${testId}`, registrationData);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Registration failed');
  }
});

export const fetchExamQuestions = createAsyncThunk('exam/fetchQuestions', async (submissionId, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/submissions/questions/${submissionId}`);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch questions');
  }
});

export const saveAnswer = createAsyncThunk('exam/saveAnswer', async ({ submissionId, answerData }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/submissions/answer/${submissionId}`, answerData);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to save answer');
  }
});

export const submitExam = createAsyncThunk('exam/submit', async ({ submissionId, autoSubmitted }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/submissions/submit/${submissionId}`, { autoSubmitted });
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to submit exam');
  }
});

export const fetchResult = createAsyncThunk('exam/result', async (submissionId, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/submissions/result/${submissionId}`);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch result');
  }
});

export const logAntiCheatEvent = createAsyncThunk('exam/antiCheat', async (eventData, { rejectWithValue }) => {
  try {
    await api.post('/submissions/anti-cheat', eventData);
  } catch {
    // ignore
  }
});

const examSlice = createSlice({
  name: 'exam',
  initialState: {
    currentSubmission: null,
    testInfo: null,
    questions: [],
    answers: {},
    currentQuestionIndex: 0,
    result: null,
    loading: false,
    submitting: false,
    error: null,
    timeRemaining: 0
  },
  reducers: {
    setCurrentQuestion: (state, action) => { state.currentQuestionIndex = action.payload; },
    updateLocalAnswer: (state, action) => {
      const { questionId, selectedOptions, textAnswer, isMarkedForReview } = action.payload;
      if (!state.answers[questionId]) {
        state.answers[questionId] = { selectedOptions: [], textAnswer: '', isMarkedForReview: false, visited: false };
      }
      if (selectedOptions !== undefined) state.answers[questionId].selectedOptions = selectedOptions;
      if (textAnswer !== undefined) state.answers[questionId].textAnswer = textAnswer;
      if (isMarkedForReview !== undefined) state.answers[questionId].isMarkedForReview = isMarkedForReview;
      state.answers[questionId].visited = true;
    },
    setTimeRemaining: (state, action) => { state.timeRemaining = action.payload; },
    clearExamState: (state) => {
      state.currentSubmission = null;
      state.testInfo = null;
      state.questions = [];
      state.answers = {};
      state.currentQuestionIndex = 0;
      state.result = null;
      state.timeRemaining = 0;
    },
    initAnswers: (state, action) => {
      const existingAnswers = action.payload;
      const answers = {};
      existingAnswers.forEach(a => {
        answers[a.question] = {
          selectedOptions: a.selectedOptions || [],
          textAnswer: a.textAnswer || '',
          isMarkedForReview: a.isMarkedForReview || false,
          visited: a.visited || false
        };
      });
      state.answers = answers;
    },
    clearExamError: (state) => { state.error = null; }
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerForExam.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(registerForExam.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSubmission = action.payload.submission;
      })
      .addCase(registerForExam.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchExamQuestions.pending, (state) => { state.loading = true; })
      .addCase(fetchExamQuestions.fulfilled, (state, action) => {
        state.loading = false;
        state.testInfo = action.payload.test;
        state.questions = action.payload.questions;
        state.currentSubmission = action.payload.submission;

        const submission = action.payload.submission;
        const startTime = new Date(submission.startTime).getTime();
        const durationMs = action.payload.test.duration * 60 * 1000;
        const endTime = startTime + durationMs;
        const now = Date.now();
        const remaining = Math.max(0, Math.floor((endTime - now) / 1000));
        state.timeRemaining = remaining;

        const existingAnswers = submission.answers || [];
        const answers = {};
        existingAnswers.forEach(a => {
          answers[a.question] = {
            selectedOptions: a.selectedOptions || [],
            textAnswer: a.textAnswer || '',
            isMarkedForReview: a.isMarkedForReview || false,
            visited: a.visited || false
          };
        });
        state.answers = answers;
      })
      .addCase(fetchExamQuestions.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(saveAnswer.fulfilled, (state, action) => {
        state.currentSubmission = action.payload.data;
      })
      .addCase(submitExam.pending, (state) => { state.submitting = true; })
      .addCase(submitExam.fulfilled, (state, action) => {
        state.submitting = false;
        state.result = action.payload;
        state.currentSubmission = action.payload;
      })
      .addCase(submitExam.rejected, (state, action) => { state.submitting = false; state.error = action.payload; })
      .addCase(fetchResult.fulfilled, (state, action) => { state.result = action.payload; });
  }
});

export const { setCurrentQuestion, updateLocalAnswer, setTimeRemaining, clearExamState, initAnswers, clearExamError } = examSlice.actions;
export default examSlice.reducer;
