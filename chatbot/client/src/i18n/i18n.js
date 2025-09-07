import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
    en: {
        translation: {
            welcome: "Welcome to our onboarding assistant!",
            greeting: "Hello! I'm your onboarding assistant. I'll help you complete your application step by step.",
            namePrompt: "What is your full name?",
            dobPrompt: "What is your date of birth? (DD/MM/YYYY)",
            emailPrompt: "What is your email address?",
            mobilePrompt: "What is your mobile number?",
            incomePrompt: "What is your monthly income?",
            bankPrompt: "Please provide your bank account number and IFSC code.",
            documentPrompt: "Please upload your Aadhaar card and PAN card documents.",
            photoPrompt: "Please take a clear photo of yourself for verification.",
            otpPrompt: "Please enter the OTP sent to your mobile/email.",
            confirmationPrompt: "Please confirm your information:",
            success: "Your application has been submitted successfully!",
            error: "Sorry, I encountered an error. Please try again.",
            invalidName: "Please provide a valid name (letters and spaces only, 2-50 characters).",
            invalidEmail: "Please provide a valid email address.",
            invalidMobile: "Please provide a valid 10-digit mobile number starting with 6-9.",
            invalidDate: "Please provide your date of birth in DD/MM/YYYY format.",
            invalidIncome: "Please provide your monthly income as a number.",
            invalidBank: "Please provide your bank account number and IFSC code.",
            yes: "Yes",
            no: "No",
            correct: "Correct",
            wrong: "Wrong",
            retry: "Please try again.",
            upload: "Upload",
            capture: "Capture",
            cancel: "Cancel",
            confirm: "Confirm",
            next: "Next",
            previous: "Previous",
            finish: "Finish"
        }
    },
    hi: {
        translation: {
            welcome: "हमारे ऑनबोर्डिंग सहायक में आपका स्वागत है!",
            greeting: "नमस्ते! मैं आपकी ऑनबोर्डिंग सहायक हूं। मैं आपकी आवेदन प्रक्रिया को चरणबद्ध तरीके से पूरा करने में मदद करूंगी।",
            namePrompt: "आपका पूरा नाम क्या है?",
            dobPrompt: "आपकी जन्म तिथि क्या है? (DD/MM/YYYY)",
            emailPrompt: "आपका ईमेल पता क्या है?",
            mobilePrompt: "आपका मोबाइल नंबर क्या है?",
            incomePrompt: "आपकी मासिक आय क्या है?",
            bankPrompt: "कृपया अपना बैंक खाता संख्या और IFSC कोड प्रदान करें।",
            documentPrompt: "कृपया अपने आधार कार्ड और PAN कार्ड दस्तावेज अपलोड करें।",
            photoPrompt: "कृपया सत्यापन के लिए अपनी एक स्पष्ट तस्वीर लें।",
            otpPrompt: "कृपया अपने मोबाइल/ईमेल पर भेजे गए OTP को दर्ज करें।",
            confirmationPrompt: "कृपया अपनी जानकारी की पुष्टि करें:",
            success: "आपका आवेदन सफलतापूर्वक जमा हो गया है!",
            error: "मुझे खेद है, मुझे एक त्रुटि का सामना करना पड़ा। कृपया फिर से कोशिश करें।",
            invalidName: "कृपया एक वैध नाम प्रदान करें (केवल अक्षर और रिक्त स्थान, 2-50 वर्ण)।",
            invalidEmail: "कृपया एक वैध ईमेल पता प्रदान करें।",
            invalidMobile: "कृपया 6-9 से शुरू होने वाला वैध 10-अंकीय मोबाइल नंबर प्रदान करें।",
            invalidDate: "कृपया अपनी जन्म तिथि DD/MM/YYYY प्रारूप में प्रदान करें।",
            invalidIncome: "कृपया अपनी मासिक आय को संख्या के रूप में प्रदान करें।",
            invalidBank: "कृपया अपना बैंक खाता संख्या और IFSC कोड प्रदान करें।",
            yes: "हाँ",
            no: "नहीं",
            correct: "सही",
            wrong: "गलत",
            retry: "कृपया फिर से कोशिश करें।",
            upload: "अपलोड करें",
            capture: "कैप्चर करें",
            cancel: "रद्द करें",
            confirm: "पुष्टि करें",
            next: "अगला",
            previous: "पिछला",
            finish: "समाप्त करें"
        }
    }
};

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: 'en',
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false
        }
    });

export default i18n;
