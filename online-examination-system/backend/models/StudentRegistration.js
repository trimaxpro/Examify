const mongoose = require('mongoose');

const studentRegistrationSchema = new mongoose.Schema({
  test: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Test',
    required: true
  },
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  rollNumber: {
    type: String,
    required: true,
    trim: true
  },
  registrationNumber: {
    type: String,
    trim: true,
    default: ''
  },
  class: {
    type: String,
    required: true,
    trim: true
  },
  section: {
    type: String,
    trim: true,
    default: ''
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    trim: true,
    default: ''
  },
  instituteName: {
    type: String,
    trim: true,
    default: ''
  },
  customFields: {
    type: Map,
    of: String,
    default: {}
  },
  status: {
    type: String,
    enum: ['registered', 'started', 'completed', 'abandoned', 'evaluated'],
    default: 'registered'
  },
  startTime: Date,
  endTime: Date,
  durationTaken: {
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
  },
  attemptNumber: {
    type: Number,
    default: 1
  },
  antiCheatFlags: [{
    event: String,
    timestamp: Date,
    details: String
  }],
  tabSwitchCount: {
    type: Number,
    default: 0
  },
  fullscreenExitCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

studentRegistrationSchema.index({ test: 1 });
studentRegistrationSchema.index({ test: 1, rollNumber: 1 });
studentRegistrationSchema.index({ test: 1, email: 1 });
studentRegistrationSchema.index({ status: 1 });

module.exports = mongoose.model('StudentRegistration', studentRegistrationSchema);
