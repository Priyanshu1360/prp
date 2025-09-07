import React, { createContext, useContext, useReducer } from 'react';

const ChatContext = createContext();

const initialState = {
    messages: [],
    isLoading: false,
    currentStep: 'greeting',
    userData: {},
    language: 'en',
    sessionId: null,
    isConnected: false
};

function chatReducer(state, action) {
    switch (action.type) {
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };

        case 'ADD_MESSAGE':
            return {
                ...state,
                messages: [...state.messages, action.payload]
            };

        case 'SET_MESSAGES':
            return {
                ...state,
                messages: action.payload
            };

        case 'UPDATE_STEP':
            return {
                ...state,
                currentStep: action.payload
            };

        case 'UPDATE_USER_DATA':
            return {
                ...state,
                userData: { ...state.userData, ...action.payload }
            };

        case 'SET_LANGUAGE':
            return {
                ...state,
                language: action.payload
            };

        case 'SET_SESSION_ID':
            return {
                ...state,
                sessionId: action.payload
            };

        case 'SET_CONNECTION_STATUS':
            return {
                ...state,
                isConnected: action.payload
            };

        case 'RESET_CHAT':
            return {
                ...initialState,
                sessionId: state.sessionId,
                language: state.language
            };

        default:
            return state;
    }
}

export function ChatProvider({ children }) {
    const [state, dispatch] = useReducer(chatReducer, initialState);

    const addMessage = (message) => {
        dispatch({ type: 'ADD_MESSAGE', payload: message });
    };

    const setMessages = (messages) => {
        dispatch({ type: 'SET_MESSAGES', payload: messages });
    };

    const setLoading = (isLoading) => {
        dispatch({ type: 'SET_LOADING', payload: isLoading });
    };

    const updateStep = (step) => {
        dispatch({ type: 'UPDATE_STEP', payload: step });
    };

    const updateUserData = (data) => {
        dispatch({ type: 'UPDATE_USER_DATA', payload: data });
    };

    const setLanguage = (language) => {
        dispatch({ type: 'SET_LANGUAGE', payload: language });
    };

    const setSessionId = (sessionId) => {
        dispatch({ type: 'SET_SESSION_ID', payload: sessionId });
    };

    const setConnectionStatus = (isConnected) => {
        dispatch({ type: 'SET_CONNECTION_STATUS', payload: isConnected });
    };

    const resetChat = () => {
        dispatch({ type: 'RESET_CHAT' });
    };

    const value = {
        ...state,
        addMessage,
        setMessages,
        setLoading,
        updateStep,
        updateUserData,
        setLanguage,
        setSessionId,
        setConnectionStatus,
        resetChat
    };

    return (
        <ChatContext.Provider value={value}>
            {children}
        </ChatContext.Provider>
    );
}

export function useChat() {
    const context = useContext(ChatContext);
    if (!context) {
        throw new Error('useChat must be used within a ChatProvider');
    }
    return context;
}
