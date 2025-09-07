const Question = require('../models/Question');
const User = require('../models/User');
const Conversation = require('../models/Conversation');

class ConversationEngine {
    constructor() {
        this.stepHandlers = {
            'greeting': this.handleGreeting.bind(this),
            'collect_name': this.handleNameCollection.bind(this),
            'collect_dob': this.handleDOBCollection.bind(this),
            'collect_email': this.handleEmailCollection.bind(this),
            'collect_mobile': this.handleMobileCollection.bind(this),
            'checkpoint_personal': this.handlePersonalCheckpoint.bind(this),
            'collect_income': this.handleIncomeCollection.bind(this),
            'collect_bank_details': this.handleBankDetailsCollection.bind(this),
            'document_upload': this.handleDocumentUpload.bind(this),
            'photo_capture': this.handlePhotoCapture.bind(this),
            'otp_verification': this.handleOTPVerification.bind(this),
            'final_confirmation': this.handleFinalConfirmation.bind(this)
        };
    }

    async processMessage(sessionId, message, language = 'en') {
        try {
            // Get or create user session
            let user = await User.findOne({ sessionId });
            if (!user) {
                user = await this.createUserSession(sessionId, language);
            }

            // Get current conversation
            let conversation = await Conversation.findOne({
                sessionId,
                status: 'active'
            });

            if (!conversation) {
                conversation = await this.createConversation(sessionId, user._id, language);
            }

            // Add user message to conversation
            await this.addMessage(conversation._id, 'user', message, language);

            // Process the message based on current step
            const currentStep = user.conversationState.currentStep || 'greeting';
            const response = await this.stepHandlers[currentStep](user, message, language);

            // Add bot response to conversation
            await this.addMessage(conversation._id, 'bot', response.content, language, response.metadata);

            // Update user state
            await this.updateUserState(user, response);

            return response;
        } catch (error) {
            console.error('Error processing message:', error);
            return {
                content: this.getErrorMessage(language),
                metadata: { step: 'error', language }
            };
        }
    }

    async createUserSession(sessionId, language) {
        const user = new User({
            sessionId,
            conversationState: {
                currentStep: 'greeting',
                completedSteps: [],
                language,
                data: {}
            }
        });
        return await user.save();
    }

    async createConversation(sessionId, userId, language) {
        const conversation = new Conversation({
            sessionId,
            userId,
            language,
            messages: []
        });
        return await conversation.save();
    }

    async addMessage(conversationId, type, content, language, metadata = {}) {
        await Conversation.findByIdAndUpdate(conversationId, {
            $push: {
                messages: {
                    type,
                    content,
                    language,
                    metadata,
                    timestamp: new Date()
                }
            }
        });
    }

    async updateUserState(user, response) {
        if (response.nextStep) {
            user.conversationState.currentStep = response.nextStep;
            if (!user.conversationState.completedSteps.includes(response.currentStep)) {
                user.conversationState.completedSteps.push(response.currentStep);
            }
        }

        if (response.userData) {
            user.conversationState.data = { ...user.conversationState.data, ...response.userData };
        }

        await user.save();
    }

    // Step handlers
    async handleGreeting(user, message, language) {
        const greeting = this.getGreeting(language);
        return {
            content: greeting,
            metadata: { step: 'greeting', language },
            nextStep: 'collect_name'
        };
    }

    async handleNameCollection(user, message, language) {
        const name = this.extractName(message);
        if (!name) {
            return {
                content: this.getInvalidNameMessage(language),
                metadata: { step: 'collect_name', language }
            };
        }

        user.personalInfo.name = name;
        await user.save();

        const nextQuestion = await this.getNextQuestion('collect_dob', language);
        return {
            content: nextQuestion,
            metadata: { step: 'collect_name', language },
            nextStep: 'collect_dob',
            userData: { name }
        };
    }

    async handleDOBCollection(user, message, language) {
        const dob = this.extractDate(message);
        if (!dob) {
            return {
                content: this.getInvalidDateMessage(language),
                metadata: { step: 'collect_dob', language }
            };
        }

        user.personalInfo.dateOfBirth = dob;
        await user.save();

        const nextQuestion = await this.getNextQuestion('collect_email', language);
        return {
            content: nextQuestion,
            metadata: { step: 'collect_dob', language },
            nextStep: 'collect_email',
            userData: { dateOfBirth: dob }
        };
    }

    async handleEmailCollection(user, message, language) {
        const email = this.extractEmail(message);
        if (!email) {
            return {
                content: this.getInvalidEmailMessage(language),
                metadata: { step: 'collect_email', language }
            };
        }

        user.personalInfo.email = email;
        await user.save();

        const nextQuestion = await this.getNextQuestion('collect_mobile', language);
        return {
            content: nextQuestion,
            metadata: { step: 'collect_email', language },
            nextStep: 'collect_mobile',
            userData: { email }
        };
    }

    async handleMobileCollection(user, message, language) {
        const mobile = this.extractMobile(message);
        if (!mobile) {
            return {
                content: this.getInvalidMobileMessage(language),
                metadata: { step: 'collect_mobile', language }
            };
        }

        user.personalInfo.mobile = mobile;
        await user.save();

        const checkpointMessage = await this.getCheckpointMessage('personal', language, user);
        return {
            content: checkpointMessage,
            metadata: { step: 'collect_mobile', language },
            nextStep: 'checkpoint_personal',
            userData: { mobile }
        };
    }

    async handlePersonalCheckpoint(user, message, language) {
        const confirmation = this.extractConfirmation(message, language);

        if (confirmation === 'yes') {
            const nextQuestion = await this.getNextQuestion('collect_income', language);
            return {
                content: nextQuestion,
                metadata: { step: 'checkpoint_personal', language },
                nextStep: 'collect_income'
            };
        } else if (confirmation === 'no') {
            return {
                content: this.getCorrectionMessage(language),
                metadata: { step: 'checkpoint_personal', language },
                nextStep: 'collect_name'
            };
        } else {
            return {
                content: this.getInvalidConfirmationMessage(language),
                metadata: { step: 'checkpoint_personal', language }
            };
        }
    }

    async handleIncomeCollection(user, message, language) {
        const income = this.extractIncome(message);
        if (!income) {
            return {
                content: this.getInvalidIncomeMessage(language),
                metadata: { step: 'collect_income', language }
            };
        }

        user.financialInfo.income = income;
        await user.save();

        const nextQuestion = await this.getNextQuestion('collect_bank_details', language);
        return {
            content: nextQuestion,
            metadata: { step: 'collect_income', language },
            nextStep: 'collect_bank_details',
            userData: { income }
        };
    }

    async handleBankDetailsCollection(user, message, language) {
        const bankDetails = this.extractBankDetails(message);
        if (!bankDetails) {
            return {
                content: this.getInvalidBankDetailsMessage(language),
                metadata: { step: 'collect_bank_details', language }
            };
        }

        user.financialInfo.bankDetails = bankDetails;
        await user.save();

        const nextQuestion = await this.getNextQuestion('document_upload', language);
        return {
            content: nextQuestion,
            metadata: { step: 'collect_bank_details', language },
            nextStep: 'document_upload',
            userData: { bankDetails }
        };
    }

    async handleDocumentUpload(user, message, language) {
        // Check if documents have been uploaded
        const hasAadhaar = user.documents.aadhaar && user.documents.aadhaar.imageUrl;
        const hasPan = user.documents.pan && user.documents.pan.imageUrl;

        if (hasAadhaar && hasPan) {
            // Both documents uploaded, move to photo capture
            const nextQuestion = await this.getNextQuestion('photo_capture', language);
            return {
                content: nextQuestion,
                metadata: {
                    step: 'photo_capture',
                    language,
                    showPhotoCapture: true
                }
            };
        } else if (hasAadhaar || hasPan) {
            // One document uploaded, ask for the other
            const missingDoc = hasAadhaar ? 'PAN card' : 'Aadhaar card';
            const message = language === 'hi'
                ? `धन्यवाद! आपका ${hasAadhaar ? 'आधार कार्ड' : 'PAN कार्ड'} अपलोड हो गया है। कृपया अब अपना ${missingDoc} अपलोड करें।`
                : `Thank you! Your ${hasAadhaar ? 'Aadhaar card' : 'PAN card'} has been uploaded. Please now upload your ${missingDoc}.`;

            return {
                content: message,
                metadata: {
                    step: 'document_upload',
                    language,
                    showDocumentUpload: true
                }
            };
        } else {
            // No documents uploaded yet, show instructions
            return {
                content: this.getDocumentUploadInstructions(language),
                metadata: {
                    step: 'document_upload',
                    language,
                    showDocumentUpload: true
                }
            };
        }
    }

    async handlePhotoCapture(user, message, language) {
        return {
            content: this.getPhotoCaptureInstructions(language),
            metadata: { step: 'photo_capture', language }
        };
    }

    async handleOTPVerification(user, message, language) {
        const otp = this.extractOTP(message);
        if (!otp) {
            return {
                content: this.getInvalidOTPMessage(language),
                metadata: { step: 'otp_verification', language }
            };
        }

        // Verify OTP logic would go here
        const isValid = await this.verifyOTP(user, otp);

        if (isValid) {
            const nextQuestion = await this.getNextQuestion('final_confirmation', language);
            return {
                content: nextQuestion,
                metadata: { step: 'otp_verification', language },
                nextStep: 'final_confirmation'
            };
        } else {
            return {
                content: this.getInvalidOTPMessage(language),
                metadata: { step: 'otp_verification', language }
            };
        }
    }

    async handleFinalConfirmation(user, message, language) {
        const confirmation = this.extractConfirmation(message, language);

        if (confirmation === 'yes') {
            user.status = 'completed';
            await user.save();

            return {
                content: this.getCompletionMessage(language),
                metadata: { step: 'final_confirmation', language },
                nextStep: 'completed'
            };
        } else {
            return {
                content: this.getCorrectionMessage(language),
                metadata: { step: 'final_confirmation', language }
            };
        }
    }

    // Helper methods for data extraction
    extractName(message) {
        const nameRegex = /^[a-zA-Z\s]{2,50}$/;
        return nameRegex.test(message.trim()) ? message.trim() : null;
    }

    extractDate(message) {
        const dateRegex = /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/;
        const match = message.match(dateRegex);
        if (match) {
            const [, day, month, year] = match;
            return new Date(year, month - 1, day);
        }
        return null;
    }

    extractEmail(message) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(message.trim()) ? message.trim() : null;
    }

    extractMobile(message) {
        const mobileRegex = /^[6-9]\d{9}$/;
        const cleaned = message.replace(/\D/g, '');
        return mobileRegex.test(cleaned) ? cleaned : null;
    }

    extractIncome(message) {
        const incomeRegex = /\d+/;
        const match = message.match(incomeRegex);
        return match ? parseInt(match[0]) : null;
    }

    extractBankDetails(message) {
        // Handle various formats: "a/c 123456789 ifsc SBIN001", "account 123456789 ifsc SBIN001", etc.
        const lowerMessage = message.toLowerCase();

        // More flexible patterns - using flexible IFSC pattern
        const ifscPattern = '[A-Z]+[0-9][A-Z0-9]+';
        const accountPattern = '\\d{9,18}';

        const patterns = [
            // Pattern 1: a/c 123456789 ifsc SBIN001
            new RegExp(`(?:a\\/c|account|acc)[\\s:]*(${accountPattern})[\\s,]*ifsc[\\s:]*(${ifscPattern})`, 'i'),
            // Pattern 2: ifsc SBIN001 a/c 123456789
            new RegExp(`ifsc[\\s:]*(${ifscPattern})[\\s,]*a\\/c[\\s:]*(${accountPattern})`, 'i'),
            // Pattern 3: 123456789 SBIN001 (simple format)
            new RegExp(`(${accountPattern})[\\s,]+(${ifscPattern})`, 'i'),
            // Pattern 4: account 123456789 ifsc SBIN001
            new RegExp(`account[\\s:]*(${accountPattern})[\\s,]*ifsc[\\s:]*(${ifscPattern})`, 'i'),
            // Pattern 5: SBIN001 123456789
            new RegExp(`(${ifscPattern})[\\s,]+(${accountPattern})`, 'i'),
            // Pattern 6: Simple space separated
            new RegExp(`(${accountPattern})\\s+(${ifscPattern})`, 'i'),
            // Pattern 7: IFSC first then account
            new RegExp(`(${ifscPattern})\\s+(${accountPattern})`, 'i')
        ];

        for (const pattern of patterns) {
            const match = message.match(pattern);
            if (match) {
                const accountNumber = match[1];
                const ifscCode = match[2];

                if (accountNumber && ifscCode) {
                    return {
                        ifscCode: ifscCode.toUpperCase(),
                        accountNumber: accountNumber
                    };
                }
            }
        }

        // Fallback: try to find any account number and IFSC separately
        const accountMatch = message.match(/(\d{9,18})/);
        const ifscMatch = message.match(/([A-Z]+[0-9][A-Z0-9]+)/);

        if (accountMatch && ifscMatch) {
            return {
                ifscCode: ifscMatch[1].toUpperCase(),
                accountNumber: accountMatch[1]
            };
        }

        return null;
    }

    extractConfirmation(message, language) {
        const yesWords = language === 'hi'
            ? ['हाँ', 'हां', 'yes', 'y', 'ok', 'ठीक']
            : ['yes', 'y', 'ok', 'correct', 'right'];

        const noWords = language === 'hi'
            ? ['नहीं', 'no', 'n', 'गलत', 'wrong']
            : ['no', 'n', 'wrong', 'incorrect'];

        const lowerMessage = message.toLowerCase();

        if (yesWords.some(word => lowerMessage.includes(word))) {
            return 'yes';
        } else if (noWords.some(word => lowerMessage.includes(word))) {
            return 'no';
        }
        return null;
    }

    extractOTP(message) {
        const otpRegex = /^\d{4,6}$/;
        return otpRegex.test(message.trim()) ? message.trim() : null;
    }

    // Message templates
    getGreeting(language) {
        const greetings = {
            en: "Hello! I'm your onboarding assistant. I'll help you complete your application step by step. Let's start with your name. What is your full name?",
            hi: "नमस्ते! मैं आपकी ऑनबोर्डिंग सहायक हूं। मैं आपकी आवेदन प्रक्रिया को चरणबद्ध तरीके से पूरा करने में मदद करूंगी। आइए आपके नाम से शुरुआत करते हैं। आपका पूरा नाम क्या है?"
        };
        return greetings[language] || greetings.en;
    }

    getInvalidNameMessage(language) {
        const messages = {
            en: "Please provide a valid name (letters and spaces only, 2-50 characters).",
            hi: "कृपया एक वैध नाम प्रदान करें (केवल अक्षर और रिक्त स्थान, 2-50 वर्ण)।"
        };
        return messages[language] || messages.en;
    }

    getInvalidDateMessage(language) {
        const messages = {
            en: "Please provide your date of birth in DD/MM/YYYY format.",
            hi: "कृपया अपनी जन्म तिथि DD/MM/YYYY प्रारूप में प्रदान करें।"
        };
        return messages[language] || messages.en;
    }

    getInvalidEmailMessage(language) {
        const messages = {
            en: "Please provide a valid email address.",
            hi: "कृपया एक वैध ईमेल पता प्रदान करें।"
        };
        return messages[language] || messages.en;
    }

    getInvalidMobileMessage(language) {
        const messages = {
            en: "Please provide a valid 10-digit mobile number starting with 6-9.",
            hi: "कृपया 6-9 से शुरू होने वाला वैध 10-अंकीय मोबाइल नंबर प्रदान करें।"
        };
        return messages[language] || messages.en;
    }

    getInvalidIncomeMessage(language) {
        const messages = {
            en: "Please provide your monthly income as a number.",
            hi: "कृपया अपनी मासिक आय को संख्या के रूप में प्रदान करें।"
        };
        return messages[language] || messages.en;
    }

    getInvalidBankDetailsMessage(language) {
        const messages = {
            en: "Please provide your bank account number and IFSC code. You can use formats like:\n- 'a/c 123456789 ifsc SBIN001'\n- 'account 123456789 ifsc SBIN001'\n- '123456789 SBIN001'",
            hi: "कृपया अपना बैंक खाता संख्या और IFSC कोड प्रदान करें। आप इन प्रारूपों का उपयोग कर सकते हैं:\n- 'a/c 123456789 ifsc SBIN001'\n- 'account 123456789 ifsc SBIN001'\n- '123456789 SBIN001'"
        };
        return messages[language] || messages.en;
    }

    getInvalidConfirmationMessage(language) {
        const messages = {
            en: "Please respond with 'Yes' or 'No'.",
            hi: "कृपया 'हाँ' या 'नहीं' के साथ उत्तर दें।"
        };
        return messages[language] || messages.en;
    }

    getInvalidOTPMessage(language) {
        const messages = {
            en: "Please provide a valid OTP (4-6 digits).",
            hi: "कृपया एक वैध OTP (4-6 अंक) प्रदान करें।"
        };
        return messages[language] || messages.en;
    }

    getCorrectionMessage(language) {
        const messages = {
            en: "No problem! Let me help you correct the information. Let's start over with your name.",
            hi: "कोई बात नहीं! मैं आपकी जानकारी को सही करने में मदद करूंगी। आइए आपके नाम से फिर से शुरुआत करते हैं।"
        };
        return messages[language] || messages.en;
    }

    getCompletionMessage(language) {
        const messages = {
            en: "Congratulations! Your application has been submitted successfully. You will receive a confirmation email shortly.",
            hi: "बधाई हो! आपका आवेदन सफलतापूर्वक जमा हो गया है। आपको जल्द ही एक पुष्टि ईमेल प्राप्त होगा।"
        };
        return messages[language] || messages.en;
    }

    getErrorMessage(language) {
        const messages = {
            en: "I'm sorry, I encountered an error. Please try again.",
            hi: "मुझे खेद है, मुझे एक त्रुटि का सामना करना पड़ा। कृपया फिर से कोशिश करें।"
        };
        return messages[language] || messages.en;
    }

    async getNextQuestion(step, language) {
        const question = await Question.findOne({ step, isActive: true });
        if (question) {
            return question.question[language] || question.question.en;
        }
        return "Please provide the required information.";
    }

    async getCheckpointMessage(type, language, user) {
        const personalInfo = user.personalInfo;
        const messages = {
            en: `Please confirm your personal information:\nName: ${personalInfo.name}\nDate of Birth: ${personalInfo.dateOfBirth}\nEmail: ${personalInfo.email}\nMobile: ${personalInfo.mobile}\n\nIs this information correct?`,
            hi: `कृपया अपनी व्यक्तिगत जानकारी की पुष्टि करें:\nनाम: ${personalInfo.name}\nजन्म तिथि: ${personalInfo.dateOfBirth}\nईमेल: ${personalInfo.email}\nमोबाइल: ${personalInfo.mobile}\n\nक्या यह जानकारी सही है?`
        };
        return messages[language] || messages.en;
    }

    getDocumentUploadInstructions(language) {
        const messages = {
            en: "Please upload your Aadhaar card and PAN card documents. You can take a photo or upload from your device.",
            hi: "कृपया अपने आधार कार्ड और PAN कार्ड दस्तावेज अपलोड करें। आप फोटो ले सकते हैं या अपने डिवाइस से अपलोड कर सकते हैं।"
        };
        return messages[language] || messages.en;
    }

    getPhotoCaptureInstructions(language) {
        const messages = {
            en: "Please take a clear photo of yourself for verification. Make sure your face is clearly visible and well-lit.",
            hi: "कृपया सत्यापन के लिए अपनी एक स्पष्ट तस्वीर लें। सुनिश्चित करें कि आपका चेहरा स्पष्ट रूप से दिखाई दे रहा है और अच्छी तरह से रोशन है।"
        };
        return messages[language] || messages.en;
    }

    async verifyOTP(user, otp) {
        // This would integrate with your OTP verification service
        // For now, return true for demo purposes
        return true;
    }
}

module.exports = ConversationEngine;
