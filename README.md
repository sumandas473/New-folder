# NotebookLM Clone - AI-Powered PDF Chat Interface

A modern web application that allows users to upload PDF documents and interact with them through an AI-powered chat interface. Built with React frontend and Node.js backend, featuring vector-based document search and intelligent citation system.

## 🚀 Features

- **PDF Upload & Processing**: Drag-and-drop PDF upload with automatic text extraction
- **Built-in PDF Viewer**: Navigate through documents with zoom and page controls
- **AI Chat Interface**: Ask questions about document content with intelligent responses
- **Citation System**: Clickable citations that navigate to specific pages
- **Vector Search**: Efficient document search using embeddings
- **Modern UI**: Beautiful, responsive interface with smooth animations
- **Real-time Processing**: Live document processing and chat responses

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks and functional components
- **Styled Components** - CSS-in-JS styling
- **Framer Motion** - Smooth animations and transitions
- **React PDF** - PDF viewing capabilities
- **React Dropzone** - Drag-and-drop file upload
- **React Icons** - Beautiful icon library

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Multer** - File upload handling
- **PDF Parse** - PDF text extraction
- **OpenAI API** - AI chat and embeddings
- **Vector Search** - Document similarity search

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **OpenAI API Key** (for AI functionality)

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd notebooklm-clone
```

### 2. Install Dependencies

Install all dependencies for both frontend and backend:

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install

# Return to root directory
cd ..
```

### 3. Environment Configuration

Create environment files for the backend:

```bash
# Copy the example environment file
cp backend/env.example backend/.env
```

Edit `backend/.env` and add your OpenAI API key:

```env
# OpenAI API Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Server Configuration
PORT=5000
```

### 4. Start the Application

#### Development Mode

Start both frontend and backend simultaneously:

```bash
npm run dev
```

Or start them separately:

```bash
# Terminal 1 - Start backend
npm run dev:backend

# Terminal 2 - Start frontend
npm run dev:frontend
```

#### Production Mode

```bash
# Build the frontend
npm run build

# Start the backend
cd backend
npm start
```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 📖 Usage Guide

### 1. Upload a PDF Document

1. Click the upload area or drag and drop a PDF file
2. Wait for the document to be processed (text extraction and vectorization)
3. The document will appear in the document list

### 2. View and Navigate Documents

1. Select a document from the left panel
2. Use the PDF viewer to navigate through pages
3. Zoom in/out using the zoom controls
4. Jump to specific pages using the page input

### 3. Chat with Your Document

1. Select a document to activate the chat interface
2. Type your question in the chat input
3. Receive AI-generated responses with relevant citations
4. Click on citation buttons to navigate to specific pages

### 4. Understanding Citations

- Citations appear as blue buttons below AI responses
- Each citation shows the page number where relevant information was found
- Clicking a citation navigates to that page in the PDF viewer
- Hover over citations to see a preview of the content

## 🔧 API Endpoints

### Document Management
- `POST /api/upload` - Upload a PDF document
- `GET /api/documents` - Get list of uploaded documents
- `GET /api/documents/:id` - Get specific document details
- `GET /api/documents/:id/download` - Download a document

### Chat Interface
- `POST /api/chat` - Send a message and get AI response

## 🏗️ Project Structure

```
notebooklm-clone/
├── frontend/                 # React frontend application
│   ├── public/              # Static files
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── styles/          # Global styles
│   │   ├── App.js           # Main app component
│   │   └── index.js         # App entry point
│   └── package.json
├── backend/                  # Node.js backend application
│   ├── services/            # Business logic services
│   │   ├── pdfProcessor.js  # PDF processing service
│   │   └── chatService.js   # AI chat service
│   ├── uploads/             # Uploaded PDF files
│   ├── server.js            # Express server
│   └── package.json
├── package.json             # Root package.json
└── README.md               # This file
```

## 🔒 Security Considerations

- File upload validation (PDF only, size limits)
- CORS configuration for cross-origin requests
- Environment variable management
- Input sanitization and validation

## 🚀 Deployment

### Frontend Deployment (Netlify)

1. Build the frontend:
```bash
cd frontend
npm run build
```

2. Deploy to Netlify:
   - Connect your repository to Netlify
   - Set build command: `npm run build`
   - Set publish directory: `build`
   - Add environment variables for API URL

### Backend Deployment (Render)

1. Deploy to Render:
   - Connect your repository to Render
   - Set build command: `npm install`
   - Set start command: `npm start`
   - Add environment variables (OPENAI_API_KEY, etc.)

## 🐛 Troubleshooting

### Common Issues

1. **PDF Upload Fails**
   - Check file size (max 50MB)
   - Ensure file is a valid PDF
   - Check backend server is running

2. **Chat Not Working**
   - Verify OpenAI API key is set
   - Check network connectivity
   - Review browser console for errors

3. **PDF Viewer Issues**
   - Ensure PDF.js worker is accessible
   - Check CORS configuration
   - Verify PDF file integrity

### Debug Mode

Enable debug logging:

```bash
# Backend
DEBUG=* npm run dev:backend

# Frontend
REACT_APP_DEBUG=true npm run dev:frontend
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- OpenAI for providing the AI API
- React PDF for PDF viewing capabilities
- Framer Motion for animations
- The open-source community for various libraries and tools

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the API documentation

---

**Note**: This is a demo application. For production use, consider implementing proper authentication, database storage, and additional security measures.
