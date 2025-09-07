const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Validate user input
router.post('/validate', async (req, res) => {
    try {
        const { sessionId, field, value, type } = req.body;

        if (!sessionId || !field || !value) {
            return res.status(400).json({
                success: false,
                message: 'Session ID, field, and value are required'
            });
        }

        const user = await User.findOne({ sessionId });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User session not found'
            });
        }

        const validationResult = validateField(field, value, type);

        if (validationResult.isValid) {
            // Update user data if validation passes
            await updateUserField(user, field, value);
        }

        res.json({
            success: true,
            isValid: validationResult.isValid,
            message: validationResult.message,
            suggestions: validationResult.suggestions || []
        });
    } catch (error) {
        console.error('Error validating field:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to validate field'
        });
    }
});

// Validate multiple fields at once
router.post('/validate-batch', async (req, res) => {
    try {
        const { sessionId, fields } = req.body;

        if (!sessionId || !fields || !Array.isArray(fields)) {
            return res.status(400).json({
                success: false,
                message: 'Session ID and fields array are required'
            });
        }

        const user = await User.findOne({ sessionId });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User session not found'
            });
        }

        const validationResults = {};
        let allValid = true;

        for (const field of fields) {
            const result = validateField(field.name, field.value, field.type);
            validationResults[field.name] = result;

            if (!result.isValid) {
                allValid = false;
            } else {
                // Update user data if validation passes
                await updateUserField(user, field.name, field.value);
            }
        }

        res.json({
            success: true,
            allValid,
            results: validationResults
        });
    } catch (error) {
        console.error('Error validating fields:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to validate fields'
        });
    }
});

// Validate field based on type
function validateField(field, value, type) {
    switch (type) {
        case 'name':
            return validateName(value);
        case 'email':
            return validateEmail(value);
        case 'phone':
            return validatePhone(value);
        case 'date':
            return validateDate(value);
        case 'aadhaar':
            return validateAadhaar(value);
        case 'pan':
            return validatePAN(value);
        case 'ifsc':
            return validateIFSC(value);
        case 'account_number':
            return validateAccountNumber(value);
        case 'income':
            return validateIncome(value);
        default:
            return { isValid: true, message: 'Field validated successfully' };
    }
}

// Name validation
function validateName(value) {
    const nameRegex = /^[a-zA-Z\s]{2,50}$/;
    if (!nameRegex.test(value.trim())) {
        return {
            isValid: false,
            message: 'Name must contain only letters and spaces, 2-50 characters',
            suggestions: ['Enter your full name', 'Use only letters and spaces']
        };
    }
    return { isValid: true, message: 'Name is valid' };
}

// Email validation
function validateEmail(value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value.trim())) {
        return {
            isValid: false,
            message: 'Please enter a valid email address',
            suggestions: ['Check for typos', 'Ensure @ symbol is present', 'Include domain extension']
        };
    }
    return { isValid: true, message: 'Email is valid' };
}

// Phone validation
function validatePhone(value) {
    const phoneRegex = /^[6-9]\d{9}$/;
    const cleaned = value.replace(/\D/g, '');
    if (!phoneRegex.test(cleaned)) {
        return {
            isValid: false,
            message: 'Please enter a valid 10-digit mobile number starting with 6-9',
            suggestions: ['Enter 10-digit number', 'Start with 6, 7, 8, or 9']
        };
    }
    return { isValid: true, message: 'Phone number is valid' };
}

// Date validation
function validateDate(value) {
    const dateRegex = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/;
    const match = value.match(dateRegex);

    if (!match) {
        return {
            isValid: false,
            message: 'Please enter date in DD/MM/YYYY format',
            suggestions: ['Use DD/MM/YYYY format', 'Example: 15/03/1990']
        };
    }

    const [, day, month, year] = match;
    const date = new Date(year, month - 1, day);

    if (date.getDate() != day || date.getMonth() != month - 1 || date.getFullYear() != year) {
        return {
            isValid: false,
            message: 'Please enter a valid date',
            suggestions: ['Check day, month, and year', 'Ensure date exists']
        };
    }

    // Check if date is not in the future
    if (date > new Date()) {
        return {
            isValid: false,
            message: 'Date cannot be in the future',
            suggestions: ['Enter a past date', 'Check year']
        };
    }

    return { isValid: true, message: 'Date is valid' };
}

// Aadhaar validation
function validateAadhaar(value) {
    const aadhaarRegex = /^\d{12}$/;
    const cleaned = value.replace(/\D/g, '');

    if (!aadhaarRegex.test(cleaned)) {
        return {
            isValid: false,
            message: 'Please enter a valid 12-digit Aadhaar number',
            suggestions: ['Enter 12 digits only', 'Remove spaces and special characters']
        };
    }

    // Verhoeff algorithm for Aadhaar validation
    if (!verhoeffCheck(cleaned)) {
        return {
            isValid: false,
            message: 'Invalid Aadhaar number',
            suggestions: ['Check the number', 'Ensure all digits are correct']
        };
    }

    return { isValid: true, message: 'Aadhaar number is valid' };
}

// PAN validation
function validatePAN(value) {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    const cleaned = value.toUpperCase().replace(/\s/g, '');

    if (!panRegex.test(cleaned)) {
        return {
            isValid: false,
            message: 'Please enter a valid PAN number',
            suggestions: ['Format: ABCDE1234F', '5 letters, 4 digits, 1 letter']
        };
    }

    return { isValid: true, message: 'PAN number is valid' };
}

// IFSC validation
function validateIFSC(value) {
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    const cleaned = value.toUpperCase().replace(/\s/g, '');

    if (!ifscRegex.test(cleaned)) {
        return {
            isValid: false,
            message: 'Please enter a valid IFSC code',
            suggestions: ['Format: ABCD0123456', '4 letters, 0, 6 alphanumeric']
        };
    }

    return { isValid: true, message: 'IFSC code is valid' };
}

// Account number validation
function validateAccountNumber(value) {
    const accountRegex = /^\d{9,18}$/;
    const cleaned = value.replace(/\D/g, '');

    if (!accountRegex.test(cleaned)) {
        return {
            isValid: false,
            message: 'Please enter a valid account number (9-18 digits)',
            suggestions: ['Enter 9-18 digits only', 'Remove spaces and special characters']
        };
    }

    return { isValid: true, message: 'Account number is valid' };
}

// Income validation
function validateIncome(value) {
    const income = parseFloat(value);

    if (isNaN(income) || income < 0) {
        return {
            isValid: false,
            message: 'Please enter a valid income amount',
            suggestions: ['Enter a positive number', 'Example: 50000']
        };
    }

    if (income < 1000) {
        return {
            isValid: false,
            message: 'Income seems too low',
            suggestions: ['Check the amount', 'Enter monthly income in rupees']
        };
    }

    return { isValid: true, message: 'Income is valid' };
}

// Verhoeff algorithm for Aadhaar validation
function verhoeffCheck(aadhaar) {
    const d = [
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
        [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
        [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
        [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
        [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
        [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
        [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
        [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
        [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
    ];

    const p = [
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
        [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
        [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
        [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
        [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
        [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
        [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]
    ];

    let c = 0;
    const len = aadhaar.length;

    for (let i = 0; i < len; i++) {
        c = d[c][p[((len - i) % 8)][parseInt(aadhaar.charAt(len - i - 1))]];
    }

    return c === 0;
}

// Update user field
async function updateUserField(user, field, value) {
    const fieldMap = {
        'name': 'personalInfo.name',
        'email': 'personalInfo.email',
        'phone': 'personalInfo.mobile',
        'dateOfBirth': 'personalInfo.dateOfBirth',
        'aadhaar': 'documents.aadhaar.number',
        'pan': 'documents.pan.number',
        'income': 'financialInfo.income',
        'accountNumber': 'financialInfo.bankDetails.accountNumber',
        'ifscCode': 'financialInfo.bankDetails.ifscCode'
    };

    const fieldPath = fieldMap[field];
    if (fieldPath) {
        const pathParts = fieldPath.split('.');
        let current = user;

        for (let i = 0; i < pathParts.length - 1; i++) {
            if (!current[pathParts[i]]) {
                current[pathParts[i]] = {};
            }
            current = current[pathParts[i]];
        }

        current[pathParts[pathParts.length - 1]] = value;
        await user.save();
    }
}

// Get validation rules for a field
router.get('/rules/:field', (req, res) => {
    const { field } = req.params;

    const rules = {
        name: {
            type: 'text',
            required: true,
            minLength: 2,
            maxLength: 50,
            pattern: '^[a-zA-Z\\s]+$',
            message: 'Name must contain only letters and spaces'
        },
        email: {
            type: 'email',
            required: true,
            pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$',
            message: 'Please enter a valid email address'
        },
        phone: {
            type: 'tel',
            required: true,
            pattern: '^[6-9]\\d{9}$',
            message: 'Please enter a valid 10-digit mobile number'
        },
        dateOfBirth: {
            type: 'date',
            required: true,
            pattern: '^\\d{1,2}[/-]\\d{1,2}[/-]\\d{4}$',
            message: 'Please enter date in DD/MM/YYYY format'
        },
        aadhaar: {
            type: 'text',
            required: true,
            pattern: '^\\d{12}$',
            message: 'Please enter a valid 12-digit Aadhaar number'
        },
        pan: {
            type: 'text',
            required: true,
            pattern: '^[A-Z]{5}[0-9]{4}[A-Z]{1}$',
            message: 'Please enter a valid PAN number'
        },
        income: {
            type: 'number',
            required: true,
            min: 1000,
            message: 'Please enter a valid income amount'
        }
    };

    const rule = rules[field];
    if (rule) {
        res.json({
            success: true,
            rules: rule
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Validation rules not found for this field'
        });
    }
});

module.exports = router;
