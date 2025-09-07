const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true
  },
  personalInfo: {
    name: String,
    dateOfBirth: Date,
    email: String,
    mobile: String,
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: String
    }
  },
  documents: {
    aadhaar: {
      number: String,
      verified: Boolean,
      ocrData: Object,
      imageUrl: String
    },
    pan: {
      number: String,
      verified: Boolean,
      ocrData: Object,
      imageUrl: String
    },
    photo: {
      imageUrl: String,
      livenessVerified: Boolean,
      faceMatch: Boolean
    }
  },
  financialInfo: {
    income: Number,
    bankDetails: {
      accountNumber: String,
      ifscCode: String,
      bankName: String
    }
  },
  verification: {
    emailOtp: String,
    mobileOtp: String,
    emailVerified: Boolean,
    mobileVerified: Boolean
  },
  thirdPartyChecks: {
    aadhaarKyc: {
      status: String,
      response: Object,
      timestamp: Date
    },
    bureauCheck: {
      status: String,
      response: Object,
      timestamp: Date
    }
  },
  conversationState: {
    currentStep: String,
    completedSteps: [String],
    language: {
      type: String,
      enum: ['en', 'hi'],
      default: 'en'
    },
    data: Object
  },
  status: {
    type: String,
    enum: ['in_progress', 'completed', 'failed', 'pending_verification'],
    default: 'in_progress'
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

userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('User', userSchema);
