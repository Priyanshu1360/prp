const express = require('express');
const router = express.Router();
const axios = require('axios');
const User = require('../models/User');

// Aadhaar eKYC verification
router.post('/aadhaar-kyc', async (req, res) => {
    try {
        const { sessionId, aadhaarNumber, otp } = req.body;

        if (!sessionId || !aadhaarNumber || !otp) {
            return res.status(400).json({
                success: false,
                message: 'Session ID, Aadhaar number, and OTP are required'
            });
        }

        const user = await User.findOne({ sessionId });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User session not found'
            });
        }

        // Call Aadhaar eKYC API
        const kycResult = await performAadhaarKYC(aadhaarNumber, otp);

        // Update user verification status
        user.thirdPartyChecks.aadhaarKyc = {
            status: kycResult.success ? 'verified' : 'failed',
            response: kycResult,
            timestamp: new Date()
        };

        await user.save();

        res.json({
            success: kycResult.success,
            message: kycResult.message,
            data: kycResult.data
        });
    } catch (error) {
        console.error('Aadhaar KYC error:', error);
        res.status(500).json({
            success: false,
            message: 'Aadhaar KYC verification failed'
        });
    }
});

// Bureau check
router.post('/bureau-check', async (req, res) => {
    try {
        const { sessionId, personalInfo } = req.body;

        if (!sessionId || !personalInfo) {
            return res.status(400).json({
                success: false,
                message: 'Session ID and personal information are required'
            });
        }

        const user = await User.findOne({ sessionId });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User session not found'
            });
        }

        // Call bureau check API
        const bureauResult = await performBureauCheck(personalInfo);

        // Update user verification status
        user.thirdPartyChecks.bureauCheck = {
            status: bureauResult.success ? 'completed' : 'failed',
            response: bureauResult,
            timestamp: new Date()
        };

        await user.save();

        res.json({
            success: bureauResult.success,
            message: bureauResult.message,
            data: bureauResult.data
        });
    } catch (error) {
        console.error('Bureau check error:', error);
        res.status(500).json({
            success: false,
            message: 'Bureau check failed'
        });
    }
});

// Send OTP
router.post('/send-otp', async (req, res) => {
    try {
        const { sessionId, type, contact } = req.body;

        if (!sessionId || !type || !contact) {
            return res.status(400).json({
                success: false,
                message: 'Session ID, type, and contact are required'
            });
        }

        const user = await User.findOne({ sessionId });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User session not found'
            });
        }

        const otp = generateOTP();

        if (type === 'email') {
            await sendEmailOTP(contact, otp);
            user.verification.emailOtp = otp;
        } else if (type === 'mobile') {
            await sendMobileOTP(contact, otp);
            user.verification.mobileOtp = otp;
        }

        await user.save();

        res.json({
            success: true,
            message: `OTP sent to ${type}`,
            otp: process.env.NODE_ENV === 'development' ? otp : undefined // Only return OTP in development
        });
    } catch (error) {
        console.error('Send OTP error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send OTP'
        });
    }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
    try {
        const { sessionId, type, otp } = req.body;

        if (!sessionId || !type || !otp) {
            return res.status(400).json({
                success: false,
                message: 'Session ID, type, and OTP are required'
            });
        }

        const user = await User.findOne({ sessionId });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User session not found'
            });
        }

        let isValid = false;

        if (type === 'email') {
            isValid = user.verification.emailOtp === otp;
            if (isValid) {
                user.verification.emailVerified = true;
            }
        } else if (type === 'mobile') {
            isValid = user.verification.mobileOtp === otp;
            if (isValid) {
                user.verification.mobileVerified = true;
            }
        }

        await user.save();

        res.json({
            success: isValid,
            message: isValid ? 'OTP verified successfully' : 'Invalid OTP',
            verified: isValid
        });
    } catch (error) {
        console.error('Verify OTP error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to verify OTP'
        });
    }
});

// Face liveness detection
router.post('/face-liveness', async (req, res) => {
    try {
        const { sessionId, imageData } = req.body;

        if (!sessionId || !imageData) {
            return res.status(400).json({
                success: false,
                message: 'Session ID and image data are required'
            });
        }

        const user = await User.findOne({ sessionId });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User session not found'
            });
        }

        // Perform face liveness detection
        const livenessResult = await performFaceLivenessDetection(imageData);

        // Update user document status
        user.documents.photo.livenessVerified = livenessResult.isLive;
        user.documents.photo.faceMatch = livenessResult.faceMatch;

        await user.save();

        res.json({
            success: livenessResult.isLive,
            message: livenessResult.message,
            data: {
                isLive: livenessResult.isLive,
                faceMatch: livenessResult.faceMatch,
                confidence: livenessResult.confidence
            }
        });
    } catch (error) {
        console.error('Face liveness error:', error);
        res.status(500).json({
            success: false,
            message: 'Face liveness detection failed'
        });
    }
});

// Helper functions
async function performAadhaarKYC(aadhaarNumber, otp) {
    try {
        // This would integrate with actual Aadhaar eKYC API
        // For demo purposes, return success
        return {
            success: true,
            message: 'Aadhaar KYC successful',
            data: {
                name: 'John Doe',
                dateOfBirth: '01/01/1990',
                gender: 'Male',
                address: '123 Main St, City, State'
            }
        };
    } catch (error) {
        return {
            success: false,
            message: 'Aadhaar KYC failed',
            error: error.message
        };
    }
}

async function performBureauCheck(personalInfo) {
    try {
        // This would integrate with actual bureau check API
        // For demo purposes, return success
        return {
            success: true,
            message: 'Bureau check completed',
            data: {
                creditScore: 750,
                status: 'Good',
                report: 'Clean credit history'
            }
        };
    } catch (error) {
        return {
            success: false,
            message: 'Bureau check failed',
            error: error.message
        };
    }
}

function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

async function sendEmailOTP(email, otp) {
    try {
        // This would integrate with email service like SendGrid, AWS SES, etc.
        console.log(`Email OTP for ${email}: ${otp}`);
        return true;
    } catch (error) {
        console.error('Email OTP error:', error);
        throw error;
    }
}

async function sendMobileOTP(mobile, otp) {
    try {
        // This would integrate with SMS service like Twilio, AWS SNS, etc.
        console.log(`SMS OTP for ${mobile}: ${otp}`);
        return true;
    } catch (error) {
        console.error('SMS OTP error:', error);
        throw error;
    }
}

async function performFaceLivenessDetection(imageData) {
    try {
        // This would integrate with face detection API
        // For demo purposes, return success
        return {
            isLive: true,
            faceMatch: true,
            confidence: 0.95,
            message: 'Face liveness verified successfully'
        };
    } catch (error) {
        return {
            isLive: false,
            faceMatch: false,
            confidence: 0,
            message: 'Face liveness detection failed'
        };
    }
}

module.exports = router;
