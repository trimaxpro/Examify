const mongoose = require('mongoose');

const testSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Test title is required'],
    trim: true,
    maxlength: 200
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true
  },
  className: {
    type: String,
    required: [true, 'Class is required'],
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  instructions: {
    type: String,
    default: ''
  },
  duration: {
    type: Number,
    required: [true, 'Duration is required'],
    min: 1
  },
  totalMarks: {
    type: Number,
    required: true,
    default: 0
  },
  passingMarks: {
    type: Number,
    required: true,
    default: 0
  },
  negativeMarking: {
    enabled: { type: Boolean, default: false },
    marks: { type: Number, default: 0 }
  },
  attemptLimit: {
    type: Number,
    default: 1,
    min: 1
  },
  startDate: {
    type: Date,
    default: null
  },
  endDate: {
    type: Date,
    default: null
  },
  visibility: {
    type: String,
    enum: ['public', 'private'],
    default: 'public'
  },
  password: {
    type: String,
    select: false,
    default: ''
  },
  settings: {
    randomizeQuestions: { type: Boolean, default: false },
    randomizeOptions: { type: Boolean, default: false },
    autoSubmit: { type: Boolean, default: true },
    fullscreenMode: { type: Boolean, default: true },
    tabSwitchDetection: { type: Boolean, default: true },
    copyPasteBlocking: { type: Boolean, default: false },
    rightClickBlocking: { type: Boolean, default: false },
    showResults: { type: Boolean, default: true },
    showExplanations: { type: Boolean, default: false },
    showLeaderboard: { type: Boolean, default: false },
    allowRetest: { type: Boolean, default: false },
    registrationFields: {
      type: [String],
      default: ['fullName', 'rollNumber', 'class', 'section', 'email']
    },
    customFields: [{
      name: String,
      type: { type: String, enum: ['text', 'number', 'email', 'select'], default: 'text' },
      required: { type: Boolean, default: false },
      options: [String]
    }]
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  scheduledAt: Date,
  publishedAt: Date,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  questionCount: {
    type: Number,
    default: 0
  },
  registrationCount: {
    type: Number,
    default: 0
  },
  submissionCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

testSchema.index({ createdBy: 1 });
testSchema.index({ status: 1 });
testSchema.index({ startDate: 1, endDate: 1 });
testSchema.index({ visibility: 1, status: 1 });
testSchema.index({ className: 1 });
testSchema.index({ subject: 1 });

module.exports = mongoose.model('Test', testSchema);
