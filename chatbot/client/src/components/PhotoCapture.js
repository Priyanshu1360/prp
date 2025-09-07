import React, { useState, useRef, useCallback } from 'react';
import styled from 'styled-components';
import { Camera, RotateCcw, Check, X, AlertCircle } from 'lucide-react';
import Webcam from 'react-webcam';
import { capturePhoto } from '../services/api';
import toast from 'react-hot-toast';

const CaptureContainer = styled.div`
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

const CameraContainer = styled.div`
  position: relative;
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
  border-radius: 12px;
  overflow: hidden;
  background: #000;
`;

const WebcamContainer = styled.div`
  width: 100%;
  height: 300px;
  display: ${props => props.hidden ? 'none' : 'block'};
  
  video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const Canvas = styled.canvas`
  width: 100%;
  height: 300px;
  object-fit: cover;
  display: ${props => props.hidden ? 'none' : 'block'};
`;

const CaptureButton = styled.button`
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: 4px solid white;
  background: #007bff;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  
  &:hover {
    background: #0056b3;
    transform: translateX(-50%) scale(1.1);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const Controls = styled.div`
  display: flex;
  gap: 10px;
  justify-content: center;
  align-items: center;
`;

const ControlButton = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  
  ${props => props.primary ? `
    background: #28a745;
    color: white;
    
    &:hover:not(:disabled) {
      background: #218838;
    }
  ` : props.secondary ? `
    background: #6c757d;
    color: white;
    
    &:hover:not(:disabled) {
      background: #545b62;
    }
  ` : `
    background: #dc3545;
    color: white;
    
    &:hover:not(:disabled) {
      background: #c82333;
    }
  `}
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const Instructions = styled.div`
  background: #e3f2fd;
  border: 1px solid #bbdefb;
  border-radius: 8px;
  padding: 15px;
  color: #1976d2;
  font-size: 0.9rem;
  line-height: 1.4;
`;

const ErrorMessage = styled.div`
  background: #f8d7da;
  border: 1px solid #f5c6cb;
  border-radius: 8px;
  padding: 15px;
  color: #721c24;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const PreviewContainer = styled.div`
  text-align: center;
`;

const PreviewImage = styled.img`
  max-width: 100%;
  max-height: 300px;
  border-radius: 8px;
  border: 2px solid #e9ecef;
`;

function PhotoCapture({ sessionId, onCapture, onCancel }) {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  
  const [capturedImage, setCapturedImage] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [error, setError] = useState(null);

  const capturePhoto = useCallback(() => {
    if (!webcamRef.current) return;

    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      setCapturedImage(imageSrc);
      setIsCapturing(true);
    }
  }, []);

  const retakePhoto = useCallback(() => {
    setCapturedImage(null);
    setIsCapturing(false);
  }, []);

    const confirmPhoto = useCallback(async () => {
        if (!capturedImage) return;

        try {
            // Convert image URL to blob
            const response = await fetch(capturedImage);
            const blob = await response.blob();

            // Create form data
            const formData = new FormData();
            formData.append('photo', blob, 'photo.jpg');
            formData.append('sessionId', sessionId);

            // Upload photo
            const uploadResponse = await capturePhoto(formData);

            if (uploadResponse.success) {
                toast.success('Photo captured successfully');
                onCapture({ imageUrl: capturedImage, data: uploadResponse.data });
            } else {
                toast.error('Failed to process photo');
            }
        } catch (error) {
            console.error('Error processing photo:', error);
            toast.error('Failed to process photo');
        }
    }, [capturedImage, sessionId, onCapture]);

  // Handle camera errors
  const handleUserMediaError = useCallback((error) => {
    console.error('Camera error:', error);
    setError('Unable to access camera. Please check permissions and try again.');
  }, []);

    if (error) {
        return (
            <CaptureContainer>
                <Title>Photo Verification</Title>
                <ErrorMessage>
                    <AlertCircle size={20} />
                    {error}
                </ErrorMessage>
        <Controls>
          <ControlButton secondary onClick={onCancel}>
            <X size={16} />
            Cancel
          </ControlButton>
        </Controls>
            </CaptureContainer>
        );
    }

    return (
        <CaptureContainer>
            <Title>Photo Verification</Title>

            <Instructions>
                Please position your face in the center of the frame. Make sure you have good lighting and your face is clearly visible.
            </Instructions>

      <CameraContainer>
        <WebcamContainer hidden={isCapturing}>
          <Webcam
            ref={webcamRef}
            audio={false}
            screenshotFormat="image/jpeg"
            onUserMediaError={handleUserMediaError}
            videoConstraints={{
              width: 640,
              height: 480,
              facingMode: 'user'
            }}
          />
        </WebcamContainer>
        <Canvas
          ref={canvasRef}
          hidden={!isCapturing}
        />
        
        {!isCapturing && (
          <CaptureButton onClick={capturePhoto}>
            <Camera size={24} />
          </CaptureButton>
        )}
      </CameraContainer>

            {capturedImage && (
                <PreviewContainer>
                    <PreviewImage src={capturedImage} alt="Captured photo" />
                </PreviewContainer>
            )}

            <Controls>
                {!isCapturing ? (
                    <>
                        <ControlButton secondary onClick={onCancel}>
                            <X size={16} />
                            Cancel
                        </ControlButton>
                    </>
                ) : (
                    <>
                        <ControlButton onClick={retakePhoto}>
                            <RotateCcw size={16} />
                            Retake
                        </ControlButton>
                        <ControlButton primary onClick={confirmPhoto}>
                            <Check size={16} />
                            Confirm
                        </ControlButton>
                    </>
                )}
            </Controls>
        </CaptureContainer>
    );
}

export default PhotoCapture;
