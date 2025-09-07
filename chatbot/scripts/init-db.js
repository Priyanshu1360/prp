const mongoose = require('mongoose');
const Question = require('../models/Question');
require('dotenv').config();

const questions = [
    {
        step: 'greeting',
        question: {
            en: "Hello! I'm your onboarding assistant. I'll help you complete your application step by step. Let's start with your name. What is your full name?",
            hi: "नमस्ते! मैं आपकी ऑनबोर्डिंग सहायक हूं। मैं आपकी आवेदन प्रक्रिया को चरणबद्ध तरीके से पूरा करने में मदद करूंगी। आइए आपके नाम से शुरुआत करते हैं। आपका पूरा नाम क्या है?"
        },
        type: 'text',
        validation: {
            required: true,
            pattern: '^[a-zA-Z\\s]{2,50}$',
            minLength: 2,
            maxLength: 50
        },
        nextStep: 'collect_dob',
        metadata: {
            field: 'name',
            category: 'personal',
            priority: 1
        }
    },
    {
        step: 'collect_dob',
        question: {
            en: "What is your date of birth? (Please provide in DD/MM/YYYY format)",
            hi: "आपकी जन्म तिथि क्या है? (कृपया DD/MM/YYYY प्रारूप में प्रदान करें)"
        },
        type: 'date',
        validation: {
            required: true,
            pattern: '^\\d{1,2}[/-]\\d{1,2}[/-]\\d{4}$'
        },
        nextStep: 'collect_email',
        metadata: {
            field: 'dateOfBirth',
            category: 'personal',
            priority: 2
        }
    },
    {
        step: 'collect_email',
        question: {
            en: "What is your email address?",
            hi: "आपका ईमेल पता क्या है?"
        },
        type: 'email',
        validation: {
            required: true,
            pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$'
        },
        nextStep: 'collect_mobile',
        metadata: {
            field: 'email',
            category: 'personal',
            priority: 3
        }
    },
    {
        step: 'collect_mobile',
        question: {
            en: "What is your mobile number? (10-digit number starting with 6-9)",
            hi: "आपका मोबाइल नंबर क्या है? (6-9 से शुरू होने वाला 10-अंकीय नंबर)"
        },
        type: 'phone',
        validation: {
            required: true,
            pattern: '^[6-9]\\d{9}$'
        },
        nextStep: 'checkpoint_personal',
        metadata: {
            field: 'mobile',
            category: 'personal',
            priority: 4
        }
    },
    {
        step: 'checkpoint_personal',
        question: {
            en: "Please confirm your personal information:\nName: {{name}}\nDate of Birth: {{dateOfBirth}}\nEmail: {{email}}\nMobile: {{mobile}}\n\nIs this information correct?",
            hi: "कृपया अपनी व्यक्तिगत जानकारी की पुष्टि करें:\nनाम: {{name}}\nजन्म तिथि: {{dateOfBirth}}\nईमेल: {{email}}\nमोबाइल: {{mobile}}\n\nक्या यह जानकारी सही है?"
        },
        type: 'confirmation',
        validation: {
            required: true
        },
        nextStep: 'collect_income',
        previousStep: 'collect_name',
        isCheckpoint: true,
        metadata: {
            field: 'personal_confirmation',
            category: 'personal',
            priority: 5
        }
    },
    {
        step: 'collect_income',
        question: {
            en: "What is your monthly income? (Please provide the amount in rupees)",
            hi: "आपकी मासिक आय क्या है? (कृपया रुपये में राशि प्रदान करें)"
        },
        type: 'text',
        validation: {
            required: true,
            pattern: '^\\d+$',
            minLength: 1
        },
        nextStep: 'collect_bank_details',
        metadata: {
            field: 'income',
            category: 'financial',
            priority: 6
        }
    },
    {
        step: 'collect_bank_details',
        question: {
            en: "Please provide your bank account number and IFSC code.",
            hi: "कृपया अपना बैंक खाता संख्या और IFSC कोड प्रदान करें।"
        },
        type: 'text',
        validation: {
            required: true
        },
        nextStep: 'document_upload',
        metadata: {
            field: 'bankDetails',
            category: 'financial',
            priority: 7
        }
    },
    {
        step: 'document_upload',
        question: {
            en: "Please upload your Aadhaar card and PAN card documents. You can take a photo or upload from your device.",
            hi: "कृपया अपने आधार कार्ड और PAN कार्ड दस्तावेज अपलोड करें। आप फोटो ले सकते हैं या अपने डिवाइस से अपलोड कर सकते हैं।"
        },
        type: 'file',
        validation: {
            required: true
        },
        nextStep: 'photo_capture',
        metadata: {
            field: 'documents',
            category: 'verification',
            priority: 8
        }
    },
    {
        step: 'photo_capture',
        question: {
            en: "Please take a clear photo of yourself for verification. Make sure your face is clearly visible and well-lit.",
            hi: "कृपया सत्यापन के लिए अपनी एक स्पष्ट तस्वीर लें। सुनिश्चित करें कि आपका चेहरा स्पष्ट रूप से दिखाई दे रहा है और अच्छी तरह से रोशन है।"
        },
        type: 'file',
        validation: {
            required: true
        },
        nextStep: 'otp_verification',
        metadata: {
            field: 'photo',
            category: 'verification',
            priority: 9
        }
    },
    {
        step: 'otp_verification',
        question: {
            en: "Please enter the OTP sent to your mobile number and email address.",
            hi: "कृपया अपने मोबाइल नंबर और ईमेल पते पर भेजे गए OTP को दर्ज करें।"
        },
        type: 'otp',
        validation: {
            required: true,
            pattern: '^\\d{4,6}$'
        },
        nextStep: 'final_confirmation',
        metadata: {
            field: 'otp',
            category: 'verification',
            priority: 10
        }
    },
    {
        step: 'final_confirmation',
        question: {
            en: "Thank you for providing all the information! Please review everything and confirm to submit your application.",
            hi: "सभी जानकारी प्रदान करने के लिए धन्यवाद! कृपया सब कुछ समीक्षा करें और अपना आवेदन जमा करने के लिए पुष्टि करें।"
        },
        type: 'confirmation',
        validation: {
            required: true
        },
        nextStep: 'completed',
        isCheckpoint: true,
        metadata: {
            field: 'final_confirmation',
            category: 'completion',
            priority: 11
        }
    }
];

async function initializeDatabase() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/chatbot', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log('Connected to MongoDB');

        // Clear existing questions
        await Question.deleteMany({});
        console.log('Cleared existing questions');

        // Insert new questions
        await Question.insertMany(questions);
        console.log('Inserted questions successfully');

        console.log('Database initialization completed successfully!');
    } catch (error) {
        console.error('Error initializing database:', error);
    } finally {
        await mongoose.connection.close();
        console.log('Database connection closed');
    }
}

// Run the initialization
initializeDatabase();
