import React from 'react';
import styled from 'styled-components';
import { Globe } from 'lucide-react';

const LanguageContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
`;

const Label = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  color: #495057;
  font-size: 0.9rem;
`;

const Select = styled.select`
  padding: 8px 12px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  background: white;
  font-size: 0.9rem;
  color: #495057;
  cursor: pointer;
  transition: border-color 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: #007bff;
  }
  
  &:hover {
    border-color: #adb5bd;
  }
`;

const Option = styled.option`
  padding: 8px;
`;

const LanguageFlag = styled.span`
  font-size: 1.2rem;
  margin-right: 5px;
`;

function LanguageSelector({ currentLanguage, onLanguageChange }) {
    const languages = [
        { code: 'en', name: 'English', flag: '🇺🇸' },
        { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' }
    ];

    const handleLanguageChange = (e) => {
        onLanguageChange(e.target.value);
    };

    return (
        <LanguageContainer>
            <Label>
                <Globe size={16} />
                Language:
            </Label>
            <Select value={currentLanguage} onChange={handleLanguageChange}>
                {languages.map((lang) => (
                    <Option key={lang.code} value={lang.code}>
                        <LanguageFlag>{lang.flag}</LanguageFlag>
                        {lang.name}
                    </Option>
                ))}
            </Select>
        </LanguageContainer>
    );
}

export default LanguageSelector;
