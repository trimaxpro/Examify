const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  test: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Test',
    required: true
  },
  questionNumber: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    enum: ['mcq_single', 'mcq_multiple', 'true_false', 'fill_blank', 'short_answer', 'long_answer', 'descriptive'],
    required: true
  },
  questionText: {
    type: String,
    required: [true, 'Question text is required']
  },
  questionImage: {
    type: String,
    default: ''
  },
  latex: {
    type: String,
    default: ''
  },
  codeSnippet: {
    code: { type: String, default: '' },
    language: { type: String, default: '' }
  },
  options: [{
    text: { type: String, required: true },
    isCorrect: { type: Boolean, default: false },
    image: { type: String, default: '' }
  }],
  correctAnswer: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  marks: {
    type: Number,
    required: true,
    default: 1
  },
  negativeMarks: {
    type: Number,
    default: 0
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  explanation: {
    type: String,
    default: ''
  },
  explanationImage: {
    type: String,
    default: ''
  },
  explanationLatex: {
    type: String,
    default: ''
  },
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

questionSchema.index({ test: 1 });
questionSchema.index({ test: 1, questionNumber: 1 });
questionSchema.index({ test: 1, difficulty: 1 });

module.exports = mongoose.model('Question', questionSchema);
