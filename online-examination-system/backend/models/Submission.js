const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  question: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true
  },
  selectedOptions: [{
    type: String
  }],
  textAnswer: {
    type: String,
    default: ''
  },
  isCorrect: {
    type: Boolean,
    default: null
  },
  marksObtained: {
    type: Number,
    default: 0
  },
  isMarkedForReview: {
    type: Boolean,
    default: false
  },
  timeSpent: {
    type: Number,
    default: 0
  },
  visited: {
    type: Boolean,
    default: false
  },
  teacherComment: {
    type: String,
    default: ''
  },
  isEvaluated: {
    type: Boolean,
    default: false
  }
}, { _id: false });

const submissionSchema = new mongoose.Schema({
  test: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Test',
    required: true
  },
  registration: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudentRegistration',
    required: true
  },
  answers: [answerSchema],
  totalMarksObtained: {
    type: Number,
    default: 0
  },
  totalMarksPossible: {
    type: Number,
    default: 0
  },
  percentage: {
    type: Number,
    default: 0
  },
  grade: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['in_progress', 'submitted', 'auto_submitted', 'evaluated'],
    default: 'in_progress'
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: Date,
  totalTimeTaken: {
    type: Number,
    default: 0
  },
  isPassed: {
    type: Boolean,
    default: false
  },
  correctAnswers: {
    type: Number,
    default: 0
  },
  wrongAnswers: {
    type: Number,
    default: 0
  },
  skippedQuestions: {
    type: Number,
    default: 0
  },
  accuracy: {
    type: Number,
    default: 0
  },
  objectiveMarks: {
    type: Number,
    default: 0
  },
  subjectiveMarks: {
    type: Number,
    default: 0
  },
  isFullyEvaluated: {
    type: Boolean,
    default: false
  },
  rank: {
    type: Number,
    default: 0
  },
  ipAddress: {
    type: String,
    default: ''
  },
  browserInfo: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

submissionSchema.index({ test: 1 });
submissionSchema.index({ registration: 1 });
submissionSchema.index({ test: 1, status: 1 });
submissionSchema.index({ test: 1, totalMarksObtained: -1 });

module.exports = mongoose.model('Submission', submissionSchema);
