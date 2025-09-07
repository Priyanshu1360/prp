import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        // Add any auth tokens here if needed
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => {
        return response.data;
    },
    (error) => {
        console.error('API Error:', error);
        if (error.response) {
            // Server responded with error status
            throw new Error(error.response.data.message || 'Server error');
        } else if (error.request) {
            // Request was made but no response received
            throw new Error('Network error. Please check your connection.');
        } else {
            // Something else happened
            throw new Error('An unexpected error occurred');
        }
    }
);

// Conversation API
export const startConversation = async (language = 'en') => {
    return api.post('/conversation/start', { language });
};

export const sendMessage = async (sessionId, message, language = 'en') => {
    return api.post('/conversation/message', {
        sessionId,
        message,
        language
    });
};

export const getConversationHistory = async (sessionId) => {
    return api.get(`/conversation/history/${sessionId}`);
};

export const switchLanguage = async (sessionId, language) => {
    return api.post('/conversation/switch-language', {
        sessionId,
        language
    });
};

export const getUserData = async (sessionId) => {
    return api.get(`/conversation/user-data/${sessionId}`);
};

export const completeConversation = async (sessionId) => {
    return api.post('/conversation/complete', { sessionId });
};

// Document API
export const uploadDocument = async (formData) => {
    return api.post('/documents/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};

export const verifyDocument = async (sessionId, documentType, verificationData) => {
    return api.post('/documents/verify', {
        sessionId,
        documentType,
        verificationData
    });
};

export const getDocumentStatus = async (sessionId) => {
    return api.get(`/documents/status/${sessionId}`);
};

// Validation API
export const validateField = async (sessionId, field, value, type) => {
    return api.post('/validation/validate', {
        sessionId,
        field,
        value,
        type
    });
};

export const validateBatch = async (sessionId, fields) => {
    return api.post('/validation/validate-batch', {
        sessionId,
        fields
    });
};

export const getValidationRules = async (field) => {
    return api.get(`/validation/rules/${field}`);
};

// Third-party API
export const performAadhaarKYC = async (sessionId, aadhaarNumber, otp) => {
    return api.post('/third-party/aadhaar-kyc', {
        sessionId,
        aadhaarNumber,
        otp
    });
};

export const performBureauCheck = async (sessionId, personalInfo) => {
    return api.post('/third-party/bureau-check', {
        sessionId,
        personalInfo
    });
};

export const sendOTP = async (sessionId, type, contact) => {
    return api.post('/third-party/send-otp', {
        sessionId,
        type,
        contact
    });
};

export const verifyOTP = async (sessionId, type, otp) => {
    return api.post('/third-party/verify-otp', {
        sessionId,
        type,
        otp
    });
};

export const performFaceLiveness = async (sessionId, imageData) => {
    return api.post('/third-party/face-liveness', {
        sessionId,
        imageData
    });
};

// Photo capture API
export const capturePhoto = async (formData) => {
    return api.post('/documents/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};

export default api;
