# Conversational AI Chatbot for Customer Onboarding

A comprehensive chatbot application designed to guide customers through onboarding processes like loan applications, account opening, and KYC verification. The system supports multiple languages (English and Hindi), document processing with OCR, photo verification, and real-time validation.

## Features

### 🤖 Conversational Agent
- Natural language processing for human-like conversations
- Multi-language support (English and Hindi)
- Context-aware responses and error handling
- Real-time chat interface with WebSocket support

### 📋 Configurable Question Framework
- Database-driven question configuration
- Dynamic form validation
- Step-by-step guided process
- Checkpoint confirmations

### 📄 Document Processing
- Document upload (Aadhaar, PAN cards)
- OCR (Optical Character Recognition) using Tesseract.js
- Document verification and validation
- Image preprocessing for better OCR accuracy

### 📸 Photo Verification
- Camera integration for photo capture
- Face liveness detection
- Photo quality validation
- Real-time camera preview

### 🔐 Verification & Security
- OTP verification (SMS and Email)
- Third-party API integration (Aadhaar eKYC, Bureau checks)
- Data validation and sanitization
- Secure session management

### 🎨 Modern UI/UX
- Responsive design for web and mobile
- Real-time typing indicators
- Voice input support
- Intuitive user interface

## Technology Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **Socket.io** for real-time communication
- **Tesseract.js** for OCR processing
- **Sharp** for image processing
- **Multer** for file uploads

### Frontend
- **React 18** with functional components
- **Styled Components** for styling
- **Socket.io Client** for real-time chat
- **React Dropzone** for file uploads
- **React Camera Pro** for photo capture
- **i18next** for internationalization

### Third-party Integrations
- **Twilio** for SMS OTP
- **Nodemailer** for email OTP
- **Aadhaar eKYC API** for identity verification
- **Credit Bureau API** for financial checks

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd chatbot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   MONGODB_URI=mongodb://localhost:27017/chatbot
   PORT=5000
   CLIENT_URL=http://localhost:3000
   JWT_SECRET=your_jwt_secret_here
   AADHAAR_API_KEY=your_aadhaar_api_key
   BUREAU_API_KEY=your_bureau_api_key
   TWILIO_ACCOUNT_SID=your_twilio_account_sid
   TWILIO_AUTH_TOKEN=your_twilio_auth_token
   TWILIO_PHONE_NUMBER=your_twilio_phone_number
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_email_password
   ```

4. **Initialize Database**
   ```bash
   node scripts/init-db.js
   ```

5. **Start the server**
   ```bash
   npm start
   ```

### Frontend Setup

1. **Navigate to client directory**
   ```bash
   cd client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Usage

### Starting a Conversation

1. Open the application in your browser
2. Select your preferred language (English/Hindi)
3. The chatbot will greet you and start the onboarding process
4. Follow the guided steps to complete your application

### Document Upload

1. When prompted, click on the document upload area
2. Select your Aadhaar card and PAN card images
3. The system will automatically process and extract information using OCR
4. Verify the extracted information

### Photo Verification

1. When prompted for photo capture, allow camera access
2. Position your face in the center of the frame
3. Click the capture button to take your photo
4. Review and confirm the captured image

### OTP Verification

1. Enter your mobile number and email address
2. Click "Send OTP" to receive verification codes
3. Enter the OTPs received via SMS and email
4. Complete the verification process

## API Endpoints

### Conversation
- `POST /api/conversation/start` - Start a new conversation
- `POST /api/conversation/message` - Send a message
- `GET /api/conversation/history/:sessionId` - Get conversation history
- `POST /api/conversation/switch-language` - Switch language
- `GET /api/conversation/user-data/:sessionId` - Get user data

### Documents
- `POST /api/documents/upload` - Upload documents
- `POST /api/documents/verify` - Verify documents
- `GET /api/documents/status/:sessionId` - Get document status

### Validation
- `POST /api/validation/validate` - Validate single field
- `POST /api/validation/validate-batch` - Validate multiple fields
- `GET /api/validation/rules/:field` - Get validation rules

### Third-party
- `POST /api/third-party/aadhaar-kyc` - Aadhaar eKYC verification
- `POST /api/third-party/bureau-check` - Credit bureau check
- `POST /api/third-party/send-otp` - Send OTP
- `POST /api/third-party/verify-otp` - Verify OTP
- `POST /api/third-party/face-liveness` - Face liveness detection

## Configuration

### Question Configuration

Questions are stored in the database and can be modified through the `Question` model. Each question includes:

- `step`: Unique identifier for the step
- `question`: Multi-language question text
- `type`: Input type (text, email, phone, date, file, confirmation, otp)
- `validation`: Validation rules and patterns
- `nextStep`: Next step in the flow
- `metadata`: Additional configuration

### Language Support

The system supports multiple languages through i18next. To add a new language:

1. Add translation files in `client/src/i18n/`
2. Update the language selector component
3. Add language-specific validation messages

## Development

### Project Structure

```
chatbot/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── context/        # React context
│   │   ├── services/       # API services
│   │   └── i18n/          # Internationalization
├── models/                 # MongoDB models
├── routes/                 # Express routes
├── services/               # Business logic
├── scripts/                # Database scripts
└── server.js              # Main server file
```

### Adding New Features

1. **New Question Types**: Add to the `Question` model and update the conversation engine
2. **New Validation Rules**: Extend the validation service
3. **New Document Types**: Add to the document processing pipeline
4. **New Languages**: Add translation files and update components

## Security Considerations

- Input validation and sanitization
- Rate limiting on API endpoints
- Secure file upload handling
- Session management
- Data encryption for sensitive information
- CORS configuration

## Performance Optimization

- Image compression and resizing
- Lazy loading of components
- Database indexing
- Caching strategies
- CDN for static assets

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `.env`

2. **OCR Processing Fails**
   - Verify image quality and format
   - Check Tesseract.js installation

3. **Camera Not Working**
   - Ensure HTTPS for camera access
   - Check browser permissions

4. **OTP Not Received**
   - Verify Twilio/Email configuration
   - Check API credentials

### Debug Mode

Enable debug mode by setting `NODE_ENV=development` in your environment variables.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please contact the development team or create an issue in the repository.

## Roadmap

- [ ] Voice input/output support
- [ ] Advanced AI/ML integration
- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] Multi-tenant support
- [ ] Advanced security features
- [ ] Performance monitoring
- [ ] Automated testing suite
