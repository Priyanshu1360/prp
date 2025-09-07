import React from 'react';
import styled, { keyframes } from 'styled-components';

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const SpinnerContainer = styled.div`
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: #f1f3f4;
  border-radius: 18px;
  max-width: 70%;
  margin-bottom: 15px;
`;

const Spinner = styled.div`
  width: 20px;
  height: 20px;
  border: 2px solid #e9ecef;
  border-top: 2px solid #007bff;
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
`;

const Text = styled.span`
  color: #6c757d;
  font-size: 0.9rem;
`;

function LoadingSpinner({ text = 'Thinking...' }) {
    return (
        <SpinnerContainer>
            <Spinner />
            <Text>{text}</Text>
        </SpinnerContainer>
    );
}

export default LoadingSpinner;
