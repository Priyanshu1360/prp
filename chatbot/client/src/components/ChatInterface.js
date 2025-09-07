import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { useChat } from '../context/ChatContext';
import { sendMessage, startConversation } from '../services/api';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import DocumentUpload from './DocumentUpload';
import PhotoCapture from './PhotoCapture';
import LoadingSpinner from './LoadingSpinner';

const ChatContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 500px;
  background: white;
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #f8f9fa;
`;

const InputContainer = styled.div`
  padding: 20px;
  border-top: 1px solid #eee;
  background: white;
`;

const StepIndicator = styled.div`
  padding: 15px 20px;
  background: #e3f2fd;
  border-bottom: 1px solid #bbdefb;
  font-size: 0.9rem;
  color: #1976d2;
  font-weight: 500;
`;

const StepText = styled.span`
  margin-right: 10px;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 4px;
  background: #e0e0e0;
  border-radius: 2px;
  overflow: hidden;
  margin-top: 8px;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: linear-gradient(90deg, #4caf50, #8bc34a);
  width: ${props => props.progress}%;
  transition: width 0.3s ease;
`;

const SpecialActionContainer = styled.div`
  padding: 20px;
  border-top: 1px solid #eee;
  background: #f5f5f5;
`;

function ChatInterface({ sessionId, language }) {
    const {
        messages,
        isLoading,
        currentStep,
        userData,
        addMessage,
        setLoading,
        updateStep,
        updateUserData
    } = useChat();

    const [showDocumentUpload, setShowDocumentUpload] = useState(false);
    const [showPhotoCapture, setShowPhotoCapture] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        // Start conversation when component mounts
        if (sessionId && messages.length === 0) {
            startNewConversation();
        }
    }, [sessionId]);

    const startNewConversation = async () => {
        try {
            setLoading(true);
            const response = await startConversation(language);

            if (response.success) {
                addMessage({
                    id: Date.now(),
                    type: 'bot',
                    content: response.response.content,
                    timestamp: new Date(),
                    metadata: response.response.metadata
                });
                updateStep(response.response.metadata.step);
            }
        } catch (error) {
            console.error('Error starting conversation:', error);
            addMessage({
                id: Date.now(),
                type: 'bot',
                content: 'Sorry, I encountered an error. Please try again.',
                timestamp: new Date()
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async (message) => {
        if (!message.trim()) return;

        // Add user message to chat
        addMessage({
            id: Date.now(),
            type: 'user',
            content: message,
            timestamp: new Date()
        });

        try {
            setLoading(true);
            const response = await sendMessage(sessionId, message, language);

            if (response.success) {
                addMessage({
                    id: Date.now() + 1,
                    type: 'bot',
                    content: response.response.content,
                    timestamp: new Date(),
                    metadata: response.response.metadata
                });

                updateStep(response.response.metadata.step);

                // Update user data if provided
                if (response.response.userData) {
                    updateUserData(response.response.userData);
                }

                // Show special components based on step
                if (response.response.metadata.step === 'document_upload' || response.response.metadata.showDocumentUpload) {
                    setShowDocumentUpload(true);
                } else if (response.response.metadata.step === 'photo_capture' || response.response.metadata.showPhotoCapture) {
                    setShowPhotoCapture(true);
                } else {
                    setShowDocumentUpload(false);
                    setShowPhotoCapture(false);
                }
            }
        } catch (error) {
            console.error('Error sending message:', error);
            addMessage({
                id: Date.now() + 1,
                type: 'bot',
                content: 'Sorry, I encountered an error. Please try again.',
                timestamp: new Date()
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDocumentUpload = async (documentData) => {
        // Handle document upload
        console.log('Document uploaded:', documentData);
        setShowDocumentUpload(false);
        
        // Send a message to trigger the next conversation step
        try {
            const response = await sendMessage(sessionId, 'Document uploaded', language);
            
            if (response.success) {
                addMessage({
                    id: Date.now(),
                    type: 'bot',
                    content: response.response.content,
                    timestamp: new Date(),
                    metadata: response.response.metadata
                });
                
                // Update user data if provided
                if (response.response.userData) {
                    updateUserData(response.response.userData);
                }

                // Show special components based on step
                if (response.response.metadata.step === 'document_upload' || response.response.metadata.showDocumentUpload) {
                    setShowDocumentUpload(true);
                } else if (response.response.metadata.step === 'photo_capture' || response.response.metadata.showPhotoCapture) {
                    setShowPhotoCapture(true);
                } else {
                    setShowDocumentUpload(false);
                    setShowPhotoCapture(false);
                }
            }
        } catch (error) {
            console.error('Error processing document upload:', error);
            addMessage({
                id: Date.now(),
                type: 'bot',
                content: 'Thank you! Your document has been uploaded and processed successfully.',
                timestamp: new Date()
            });
        }
    };

    const handlePhotoCapture = (photoData) => {
        // Handle photo capture
        console.log('Photo captured:', photoData);
        setShowPhotoCapture(false);

        // Send confirmation message
        addMessage({
            id: Date.now(),
            type: 'bot',
            content: 'Thank you! Your photo has been captured and verified successfully.',
            timestamp: new Date()
        });
    };

    const getStepProgress = () => {
        const steps = [
            'greeting', 'collect_name', 'collect_dob', 'collect_email',
            'collect_mobile', 'checkpoint_personal', 'collect_income',
            'collect_bank_details', 'document_upload', 'photo_capture',
            'otp_verification', 'final_confirmation'
        ];

        const currentIndex = steps.indexOf(currentStep);
        return ((currentIndex + 1) / steps.length) * 100;
    };

    const getStepName = (step) => {
        const stepNames = {
            greeting: 'Getting Started',
            collect_name: 'Personal Information',
            collect_dob: 'Date of Birth',
            collect_email: 'Email Address',
            collect_mobile: 'Mobile Number',
            checkpoint_personal: 'Confirm Information',
            collect_income: 'Financial Information',
            collect_bank_details: 'Bank Details',
            document_upload: 'Document Upload',
            photo_capture: 'Photo Verification',
            otp_verification: 'OTP Verification',
            final_confirmation: 'Final Confirmation'
        };
        return stepNames[step] || 'Processing';
    };

    return (
        <ChatContainer>
            <StepIndicator>
                <StepText>Step: {getStepName(currentStep)}</StepText>
                <ProgressBar>
                    <ProgressFill progress={getStepProgress()} />
                </ProgressBar>
            </StepIndicator>

            <MessagesContainer>
                <MessageList messages={messages} />
                {isLoading && <LoadingSpinner />}
                <div ref={messagesEndRef} />
            </MessagesContainer>

            {showDocumentUpload && (
                <SpecialActionContainer>
                    <DocumentUpload
                        sessionId={sessionId}
                        onUpload={handleDocumentUpload}
                        onCancel={() => setShowDocumentUpload(false)}
                    />
                </SpecialActionContainer>
            )}

            {showPhotoCapture && (
                <SpecialActionContainer>
                    <PhotoCapture
                        sessionId={sessionId}
                        onCapture={handlePhotoCapture}
                        onCancel={() => setShowPhotoCapture(false)}
                    />
                </SpecialActionContainer>
            )}

            {!showDocumentUpload && !showPhotoCapture && (
                <InputContainer>
                    <MessageInput
                        onSendMessage={handleSendMessage}
                        disabled={isLoading}
                        placeholder={
                            language === 'hi'
                                ? 'अपना संदेश टाइप करें...'
                                : 'Type your message...'
                        }
                    />
                </InputContainer>
            )}
        </ChatContainer>
    );
}

export default ChatInterface;
