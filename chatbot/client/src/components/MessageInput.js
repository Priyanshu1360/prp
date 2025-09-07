import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { Send, Mic, MicOff } from 'lucide-react';

const InputContainer = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 10px;
  background: white;
  border: 2px solid #e9ecef;
  border-radius: 25px;
  padding: 8px 16px;
  transition: border-color 0.2s ease;
  
  &:focus-within {
    border-color: #007bff;
  }
`;

const TextArea = styled.textarea`
  flex: 1;
  border: none;
  outline: none;
  resize: none;
  font-size: 14px;
  line-height: 1.4;
  max-height: 120px;
  min-height: 20px;
  padding: 8px 0;
  font-family: inherit;
  
  &::placeholder {
    color: #6c757d;
  }
`;

const Button = styled.button`
  background: ${props => props.primary ? '#007bff' : '#6c757d'};
  color: white;
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
  
  &:hover:not(:disabled) {
    background: ${props => props.primary ? '#0056b3' : '#545b62'};
    transform: scale(1.05);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const VoiceButton = styled(Button)`
  background: ${props => props.isRecording ? '#dc3545' : '#28a745'};
  
  &:hover:not(:disabled) {
    background: ${props => props.isRecording ? '#c82333' : '#218838'};
  }
`;

const CharacterCount = styled.div`
  font-size: 0.75rem;
  color: #6c757d;
  text-align: right;
  margin-top: 4px;
`;

const MaxLength = 500;

function MessageInput({ onSendMessage, disabled, placeholder = 'Type your message...' }) {
    const [message, setMessage] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const textareaRef = useRef(null);
    const recognitionRef = useRef(null);

    useEffect(() => {
        // Initialize speech recognition
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setMessage(transcript);
                setIsRecording(false);
            };

            recognitionRef.current.onerror = () => {
                setIsRecording(false);
            };

            recognitionRef.current.onend = () => {
                setIsRecording(false);
            };
        }
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (message.trim() && !disabled) {
            onSendMessage(message.trim());
            setMessage('');
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const handleInputChange = (e) => {
        const value = e.target.value;
        if (value.length <= MaxLength) {
            setMessage(value);

            // Auto-resize textarea
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
                textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
            }
        }
    };

    const handleVoiceClick = () => {
        if (!recognitionRef.current) {
            alert('Speech recognition is not supported in this browser');
            return;
        }

        if (isRecording) {
            recognitionRef.current.stop();
            setIsRecording(false);
        } else {
            recognitionRef.current.start();
            setIsRecording(true);
        }
    };

    const canSend = message.trim().length > 0 && !disabled;

    return (
        <form onSubmit={handleSubmit}>
            <InputContainer>
                <TextArea
                    ref={textareaRef}
                    value={message}
                    onChange={handleInputChange}
                    onKeyPress={handleKeyPress}
                    placeholder={placeholder}
                    disabled={disabled}
                    rows={1}
                />

                <VoiceButton
                    type="button"
                    onClick={handleVoiceClick}
                    disabled={disabled}
                    isRecording={isRecording}
                    title={isRecording ? 'Stop recording' : 'Start voice input'}
                >
                    {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
                </VoiceButton>

                <Button
                    type="submit"
                    primary
                    disabled={!canSend}
                    title="Send message"
                >
                    <Send size={18} />
                </Button>
            </InputContainer>

            {message.length > MaxLength * 0.8 && (
                <CharacterCount>
                    {message.length}/{MaxLength}
                </CharacterCount>
            )}
        </form>
    );
}

export default MessageInput;
