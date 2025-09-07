import React, { useState, useCallback } from 'react';
import styled from 'styled-components';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, CheckCircle, AlertCircle } from 'lucide-react';
import { uploadDocument } from '../services/api';
import toast from 'react-hot-toast';

const UploadContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Title = styled.h3`
  margin: 0;
  color: #495057;
  font-size: 1.1rem;
  font-weight: 600;
`;

const DropZone = styled.div`
  border: 2px dashed ${props => props.isDragActive ? '#007bff' : '#dee2e6'};
  border-radius: 12px;
  padding: 40px 20px;
  text-align: center;
  background: ${props => props.isDragActive ? '#f8f9ff' : '#fafafa'};
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #007bff;
    background: #f8f9ff;
  }
`;

const UploadIcon = styled.div`
  color: #6c757d;
  margin-bottom: 10px;
`;

const UploadText = styled.p`
  margin: 0;
  color: #495057;
  font-size: 0.9rem;
`;

const UploadSubtext = styled.p`
  margin: 5px 0 0 0;
  color: #6c757d;
  font-size: 0.8rem;
`;

const FileList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const FileItem = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
`;

const FileIcon = styled.div`
  color: #007bff;
`;

const FileInfo = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const FileName = styled.span`
  font-weight: 500;
  color: #495057;
  font-size: 0.9rem;
`;

const FileSize = styled.span`
  color: #6c757d;
  font-size: 0.8rem;
`;

const FileStatus = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
  color: ${props => props.status === 'success' ? '#28a745' : props.status === 'error' ? '#dc3545' : '#6c757d'};
  font-size: 0.8rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
`;

const Button = styled.button`
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  ${props => props.primary ? `
    background: #007bff;
    color: white;
    
    &:hover:not(:disabled) {
      background: #0056b3;
    }
  ` : `
    background: #6c757d;
    color: white;
    
    &:hover:not(:disabled) {
      background: #545b62;
    }
  `}
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const DocumentTypeSelector = styled.div`
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
`;

const TypeButton = styled.button`
  flex: 1;
  padding: 10px;
  border: 2px solid ${props => props.selected ? '#007bff' : '#e9ecef'};
  border-radius: 8px;
  background: ${props => props.selected ? '#f8f9ff' : 'white'};
  color: ${props => props.selected ? '#007bff' : '#495057'};
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #007bff;
  }
`;

function DocumentUpload({ sessionId, onUpload, onCancel }) {
    const [selectedType, setSelectedType] = useState('aadhaar');
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);

    const onDrop = useCallback((acceptedFiles) => {
        const newFiles = acceptedFiles.map(file => ({
            file,
            id: Date.now() + Math.random(),
            name: file.name,
            size: file.size,
            status: 'pending'
        }));

        setFiles(prev => [...prev, ...newFiles]);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.jpeg', '.jpg', '.png'],
            'application/pdf': ['.pdf']
        },
        maxSize: 10 * 1024 * 1024, // 10MB
        multiple: true
    });

    const removeFile = (fileId) => {
        setFiles(prev => prev.filter(f => f.id !== fileId));
    };

    const handleUpload = async () => {
        if (files.length === 0) {
            toast.error('Please select at least one file');
            return;
        }

        setUploading(true);

        try {
            for (const fileItem of files) {
                const formData = new FormData();
                formData.append('document', fileItem.file);
                formData.append('sessionId', sessionId);
                formData.append('documentType', selectedType);

                const response = await uploadDocument(formData);

                if (response.success) {
                    fileItem.status = 'success';
                    toast.success(`${fileItem.name} uploaded successfully`);
                } else {
                    fileItem.status = 'error';
                    toast.error(`Failed to upload ${fileItem.name}`);
                }
            }

            setFiles(prev => [...prev]);

            // Check if all files uploaded successfully
            const allSuccess = files.every(f => f.status === 'success');
            if (allSuccess) {
                onUpload({ type: selectedType, files: files });
            }
        } catch (error) {
            console.error('Upload error:', error);
            toast.error('Upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'success':
                return <CheckCircle size={16} />;
            case 'error':
                return <AlertCircle size={16} />;
            default:
                return null;
        }
    };

    return (
        <UploadContainer>
            <Title>Upload Document</Title>

            <DocumentTypeSelector>
                <TypeButton
                    selected={selectedType === 'aadhaar'}
                    onClick={() => setSelectedType('aadhaar')}
                >
                    Aadhaar Card
                </TypeButton>
                <TypeButton
                    selected={selectedType === 'pan'}
                    onClick={() => setSelectedType('pan')}
                >
                    PAN Card
                </TypeButton>
            </DocumentTypeSelector>

            <DropZone {...getRootProps()} isDragActive={isDragActive}>
                <input {...getInputProps()} />
                <UploadIcon>
                    <Upload size={32} />
                </UploadIcon>
                <UploadText>
                    {isDragActive ? 'Drop files here...' : 'Drag & drop files here, or click to select'}
                </UploadText>
                <UploadSubtext>
                    Supports JPEG, PNG, PDF (max 10MB each)
                </UploadSubtext>
            </DropZone>

            {files.length > 0 && (
                <FileList>
                    {files.map((fileItem) => (
                        <FileItem key={fileItem.id}>
                            <FileIcon>
                                <File size={20} />
                            </FileIcon>
                            <FileInfo>
                                <FileName>{fileItem.name}</FileName>
                                <FileSize>{formatFileSize(fileItem.size)}</FileSize>
                            </FileInfo>
                            <FileStatus status={fileItem.status}>
                                {getStatusIcon(fileItem.status)}
                                {fileItem.status === 'pending' && 'Pending'}
                                {fileItem.status === 'success' && 'Uploaded'}
                                {fileItem.status === 'error' && 'Failed'}
                            </FileStatus>
                            {fileItem.status === 'pending' && (
                                <button
                                    onClick={() => removeFile(fileItem.id)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: '#dc3545',
                                        cursor: 'pointer',
                                        padding: '4px'
                                    }}
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </FileItem>
                    ))}
                </FileList>
            )}

            <ButtonGroup>
                <Button onClick={onCancel} disabled={uploading}>
                    Cancel
                </Button>
                <Button
                    primary
                    onClick={handleUpload}
                    disabled={files.length === 0 || uploading}
                >
                    {uploading ? 'Uploading...' : 'Upload Documents'}
                </Button>
            </ButtonGroup>
        </UploadContainer>
    );
}

export default DocumentUpload;
