const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  step: {
    type: String,
    required: true,
    unique: true
  },
  question: {
    en: {
      type: String,
      required: true
    },
    hi: {
      type: String,
      required: true
    }
  },
  type: {
    type: String,
    enum: ['text', 'email', 'phone', 'date', 'file', 'confirmation', 'otp'],
    required: true
  },
  validation: {
    required: {
      type: Boolean,
      default: true
    },
    pattern: String,
    minLength: Number,
    maxLength: Number,
    customValidation: String
  },
  options: [String], // For multiple choice questions
  nextStep: String,
  previousStep: String,
  isCheckpoint: {
    type: Boolean,
    default: false
  },
  metadata: {
    field: String,
    category: String,
    priority: Number
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

questionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Question', questionSchema);
