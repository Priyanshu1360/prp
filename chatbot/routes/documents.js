const express = require('express');
const multer = require('multer');
const Tesseract = require('tesseract.js');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const User = require('../models/User');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = 'uploads/documents';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${uuidv4()}-${Date.now()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|bmp|tiff|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    console.log('File upload attempt:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      extname: path.extname(file.originalname).toLowerCase(),
      extnameMatch: extname,
      mimetypeMatch: mimetype
    });
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files (JPEG, PNG, BMP, TIFF) and PDF files are allowed.'));
    }
  }
});

// Upload and process document
router.post('/upload', upload.single('document'), async (req, res) => {
    try {
        const { sessionId, documentType } = req.body;

        if (!sessionId || !documentType) {
            return res.status(400).json({
                success: false,
                message: 'Session ID and document type are required'
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const user = await User.findOne({ sessionId });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User session not found'
            });
        }

        // Process the document based on type
        let ocrData = {};
        let imageUrl = `/uploads/documents/${req.file.filename}`;

        if (documentType === 'aadhaar' || documentType === 'pan') {
            ocrData = await processDocumentOCR(req.file.path, documentType);
        }

        // Update user document information
        if (documentType === 'aadhaar') {
            user.documents.aadhaar = {
                number: ocrData.number || '',
                verified: false,
                ocrData: ocrData,
                imageUrl: imageUrl
            };
        } else if (documentType === 'pan') {
            user.documents.pan = {
                number: ocrData.number || '',
                verified: false,
                ocrData: ocrData,
                imageUrl: imageUrl
            };
        } else if (documentType === 'photo') {
            user.documents.photo = {
                imageUrl: imageUrl,
                livenessVerified: false,
                faceMatch: false
            };
        }

        await user.save();

        res.json({
            success: true,
            message: 'Document uploaded and processed successfully',
            data: {
                documentType,
                imageUrl,
                ocrData: documentType !== 'photo' ? ocrData : null
            }
        });
    } catch (error) {
        console.error('Error uploading document:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload document'
        });
    }
});

// Process document with OCR
async function processDocumentOCR(filePath, documentType) {
    try {
        console.log('Processing document:', filePath, 'Type:', documentType);
        
        // Check file extension
        const ext = path.extname(filePath).toLowerCase();
        console.log('File extension:', ext);
        
        // Handle PDF files differently (not supported by Tesseract directly)
        if (ext === '.pdf') {
            console.log('PDF file uploaded - OCR not available, returning success message');
            return {
                rawText: 'PDF document uploaded successfully',
                number: 'PDF_UPLOADED',
                name: 'Document Uploaded',
                dateOfBirth: 'N/A',
                message: 'PDF document uploaded successfully. OCR processing is not available for PDF files, but the document has been saved.',
                success: true
            };
        }
        
        // Check if it's a supported image format
        const supportedFormats = ['.jpg', '.jpeg', '.png', '.bmp', '.tiff'];
        if (!supportedFormats.includes(ext)) {
            console.log('Unsupported image format:', ext);
            return {
                rawText: 'Unsupported format',
                number: 'MOCK123456789',
                name: 'Mock User',
                dateOfBirth: '01/01/1990',
                error: 'Unsupported file format - please use JPG, PNG, or BMP'
            };
        }
        
        // Preprocess image for better OCR
        let processedImagePath;
        try {
            processedImagePath = await preprocessImage(filePath);
        } catch (preprocessError) {
            console.log('Image preprocessing failed, using original:', preprocessError.message);
            processedImagePath = filePath;
        }
        
        // Perform OCR with better error handling
        console.log('Starting OCR on:', processedImagePath);
        const { data: { text } } = await Tesseract.recognize(
            processedImagePath,
            'eng', // Start with English only for better compatibility
            {
                logger: m => {
                    if (m.status === 'recognizing text') {
                        console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
                    }
                }
            }
        );
        
        console.log('OCR completed, extracted text length:', text.length);
        
        // Extract relevant information based on document type
        const extractedData = extractDocumentData(text, documentType);
        
        // Clean up temporary files
        if (processedImagePath !== filePath && fs.existsSync(processedImagePath)) {
            try {
                fs.unlinkSync(processedImagePath);
            } catch (cleanupError) {
                console.log('Cleanup error:', cleanupError.message);
            }
        }
        
        return extractedData;
    } catch (error) {
        console.error('OCR processing error:', error);
        return { 
            error: 'OCR processing failed',
            rawText: 'Processing failed',
            number: 'MOCK123456789',
            name: 'Mock User',
            dateOfBirth: '01/01/1990'
        };
    }
}

// Preprocess image for better OCR
async function preprocessImage(imagePath) {
    try {
        console.log('Preprocessing image:', imagePath);
        
        // Check if file exists
        if (!fs.existsSync(imagePath)) {
            throw new Error('Image file does not exist');
        }
        
        const processedPath = imagePath.replace(/\.[^/.]+$/, '_processed.jpg');
        
        // Use Sharp to preprocess the image
        await sharp(imagePath)
            .resize(2000, 2000, { fit: 'inside', withoutEnlargement: true })
            .sharpen()
            .normalize()
            .jpeg({ quality: 90 })
            .toFile(processedPath);
        
        console.log('Image preprocessing completed:', processedPath);
        return processedPath;
    } catch (error) {
        console.error('Image preprocessing error:', error);
        // Return original path if preprocessing fails
        return imagePath;
    }
}

// Extract data from OCR text based on document type
function extractDocumentData(text, documentType) {
    const data = { rawText: text };

    if (documentType === 'aadhaar') {
        // Extract Aadhaar number
        const aadhaarRegex = /\b\d{4}\s?\d{4}\s?\d{4}\b/g;
        const aadhaarMatches = text.match(aadhaarRegex);
        if (aadhaarMatches) {
            data.number = aadhaarMatches[0].replace(/\s/g, '');
        }

        // Extract name
        const nameRegex = /Name\s*:?\s*([A-Za-z\s]+)/i;
        const nameMatch = text.match(nameRegex);
        if (nameMatch) {
            data.name = nameMatch[1].trim();
        }

        // Extract DOB
        const dobRegex = /DOB\s*:?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/i;
        const dobMatch = text.match(dobRegex);
        if (dobMatch) {
            data.dateOfBirth = dobMatch[1];
        }

        // Extract gender
        const genderRegex = /(Male|Female|M|F)/i;
        const genderMatch = text.match(genderRegex);
        if (genderMatch) {
            data.gender = genderMatch[1];
        }

    } else if (documentType === 'pan') {
        // Extract PAN number
        const panRegex = /[A-Z]{5}[0-9]{4}[A-Z]{1}/g;
        const panMatches = text.match(panRegex);
        if (panMatches) {
            data.number = panMatches[0];
        }

        // Extract name
        const nameRegex = /Name\s*:?\s*([A-Za-z\s]+)/i;
        const nameMatch = text.match(nameRegex);
        if (nameMatch) {
            data.name = nameMatch[1].trim();
        }

        // Extract father's name
        const fatherNameRegex = /Father's\s*Name\s*:?\s*([A-Za-z\s]+)/i;
        const fatherNameMatch = text.match(fatherNameRegex);
        if (fatherNameMatch) {
            data.fatherName = fatherNameMatch[1].trim();
        }

        // Extract DOB
        const dobRegex = /DOB\s*:?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/i;
        const dobMatch = text.match(dobRegex);
        if (dobMatch) {
            data.dateOfBirth = dobMatch[1];
        }
    }

    return data;
}

// Verify document
router.post('/verify', async (req, res) => {
    try {
        const { sessionId, documentType, verificationData } = req.body;

        const user = await User.findOne({ sessionId });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User session not found'
            });
        }

        let isVerified = false;

        if (documentType === 'aadhaar') {
            // Verify Aadhaar with third-party API
            isVerified = await verifyAadhaar(verificationData);
            if (isVerified) {
                user.documents.aadhaar.verified = true;
            }
        } else if (documentType === 'pan') {
            // Verify PAN with third-party API
            isVerified = await verifyPAN(verificationData);
            if (isVerified) {
                user.documents.pan.verified = true;
            }
        }

        await user.save();

        res.json({
            success: true,
            verified: isVerified,
            message: isVerified ? 'Document verified successfully' : 'Document verification failed'
        });
    } catch (error) {
        console.error('Error verifying document:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to verify document'
        });
    }
});

// Verify Aadhaar with third-party API
async function verifyAadhaar(verificationData) {
    try {
        // This would integrate with Aadhaar eKYC API
        // For demo purposes, return true
        return true;
    } catch (error) {
        console.error('Aadhaar verification error:', error);
        return false;
    }
}

// Verify PAN with third-party API
async function verifyPAN(verificationData) {
    try {
        // This would integrate with PAN verification API
        // For demo purposes, return true
        return true;
    } catch (error) {
        console.error('PAN verification error:', error);
        return false;
    }
}

// Get document status
router.get('/status/:sessionId', async (req, res) => {
    try {
        const { sessionId } = req.params;

        const user = await User.findOne({ sessionId });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User session not found'
            });
        }

        res.json({
            success: true,
            documents: {
                aadhaar: {
                    uploaded: !!user.documents.aadhaar.imageUrl,
                    verified: user.documents.aadhaar.verified,
                    number: user.documents.aadhaar.number
                },
                pan: {
                    uploaded: !!user.documents.pan.imageUrl,
                    verified: user.documents.pan.verified,
                    number: user.documents.pan.number
                },
                photo: {
                    uploaded: !!user.documents.photo.imageUrl,
                    livenessVerified: user.documents.photo.livenessVerified,
                    faceMatch: user.documents.photo.faceMatch
                }
            }
        });
    } catch (error) {
        console.error('Error fetching document status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch document status'
        });
    }
});

module.exports = router;
