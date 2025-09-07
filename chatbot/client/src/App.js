import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Toaster } from 'react-hot-toast';
import ChatInterface from './components/ChatInterface';
import LanguageSelector from './components/LanguageSelector';
import { ChatProvider } from './context/ChatContext';
import './i18n/i18n';

const AppContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
`;

const Header = styled.header`
  width: 100%;
  max-width: 800px;
  margin-bottom: 20px;
`;

const Title = styled.h1`
  color: white;
  text-align: center;
  margin: 0;
  font-size: 2.5rem;
  font-weight: 300;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
`;

const Subtitle = styled.p`
  color: rgba(255, 255, 255, 0.8);
  text-align: center;
  margin: 10px 0 0 0;
  font-size: 1.1rem;
`;

const MainContent = styled.main`
  width: 100%;
  max-width: 800px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  min-height: 600px;
  display: flex;
  flex-direction: column;
`;

const LanguageContainer = styled.div`
  padding: 20px;
  border-bottom: 1px solid #eee;
  background: #f8f9fa;
`;

function App() {
    const [sessionId, setSessionId] = useState(null);
    const [language, setLanguage] = useState('en');

    useEffect(() => {
        // Initialize session when component mounts
        if (!sessionId) {
            const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            setSessionId(newSessionId);
        }
    }, [sessionId]);

    const handleLanguageChange = (newLanguage) => {
        setLanguage(newLanguage);
    };

    return (
        <ChatProvider>
            <AppContainer>
                <Header>
                    <Title>AI Onboarding Assistant</Title>
                    <Subtitle>Your personal guide through the application process</Subtitle>
                </Header>

                <MainContent>
                    <LanguageContainer>
                        <LanguageSelector
                            currentLanguage={language}
                            onLanguageChange={handleLanguageChange}
                        />
                    </LanguageContainer>

                    {sessionId && (
                        <ChatInterface
                            sessionId={sessionId}
                            language={language}
                        />
                    )}
                </MainContent>

                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 4000,
                        style: {
                            background: '#363636',
                            color: '#fff',
                        },
                    }}
                />
            </AppContainer>
        </ChatProvider>
    );
}

export default App;
