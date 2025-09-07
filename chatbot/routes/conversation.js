const express = require('express');
const router = express.Router();
const ConversationEngine = require('../services/ConversationEngine');
const { v4: uuidv4 } = require('uuid');

const conversationEngine = new ConversationEngine();

// Start a new conversation
router.post('/start', async (req, res) => {
    try {
        const { language = 'en' } = req.body;
        const sessionId = uuidv4();

        const response = await conversationEngine.processMessage(sessionId, '', language);

        res.json({
            success: true,
            sessionId,
            response,
            language
        });
    } catch (error) {
        console.error('Error starting conversation:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to start conversation'
        });
    }
});

// Send a message
router.post('/message', async (req, res) => {
    try {
        const { sessionId, message, language = 'en' } = req.body;

        if (!sessionId || !message) {
            return res.status(400).json({
                success: false,
                message: 'Session ID and message are required'
            });
        }

        const response = await conversationEngine.processMessage(sessionId, message, language);

        res.json({
            success: true,
            response,
            language
        });
    } catch (error) {
        console.error('Error processing message:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to process message'
        });
    }
});

// Get conversation history
router.get('/history/:sessionId', async (req, res) => {
    try {
        const { sessionId } = req.params;
        const Conversation = require('../models/Conversation');

        const conversation = await Conversation.findOne({
            sessionId,
            status: 'active'
        }).populate('userId');

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: 'Conversation not found'
            });
        }

        res.json({
            success: true,
            conversation: {
                sessionId: conversation.sessionId,
                messages: conversation.messages,
                currentStep: conversation.currentStep,
                language: conversation.language,
                createdAt: conversation.createdAt
            }
        });
    } catch (error) {
        console.error('Error fetching conversation history:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch conversation history'
        });
    }
});

// Switch language
router.post('/switch-language', async (req, res) => {
    try {
        const { sessionId, language } = req.body;

        if (!sessionId || !language) {
            return res.status(400).json({
                success: false,
                message: 'Session ID and language are required'
            });
        }

        if (!['en', 'hi'].includes(language)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid language. Supported languages: en, hi'
            });
        }

        const User = require('../models/User');
        const user = await User.findOne({ sessionId });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User session not found'
            });
        }

        user.conversationState.language = language;
        await user.save();

        const Conversation = require('../models/Conversation');
        await Conversation.findOneAndUpdate(
            { sessionId, status: 'active' },
            { language }
        );

        res.json({
            success: true,
            message: `Language switched to ${language === 'en' ? 'English' : 'Hindi'}`
        });
    } catch (error) {
        console.error('Error switching language:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to switch language'
        });
    }
});

// Get current user data
router.get('/user-data/:sessionId', async (req, res) => {
    try {
        const { sessionId } = req.params;
        const User = require('../models/User');

        const user = await User.findOne({ sessionId });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User session not found'
            });
        }

        res.json({
            success: true,
            userData: {
                personalInfo: user.personalInfo,
                financialInfo: user.financialInfo,
                documents: user.documents,
                verification: user.verification,
                conversationState: user.conversationState,
                status: user.status
            }
        });
    } catch (error) {
        console.error('Error fetching user data:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch user data'
        });
    }
});

// Complete conversation
router.post('/complete', async (req, res) => {
    try {
        const { sessionId } = req.body;
        const User = require('../models/User');
        const Conversation = require('../models/Conversation');

        const user = await User.findOne({ sessionId });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User session not found'
            });
        }

        user.status = 'completed';
        await user.save();

        await Conversation.findOneAndUpdate(
            { sessionId, status: 'active' },
            { status: 'completed' }
        );

        res.json({
            success: true,
            message: 'Conversation completed successfully'
        });
    } catch (error) {
        console.error('Error completing conversation:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to complete conversation'
        });
    }
});

module.exports = router;
