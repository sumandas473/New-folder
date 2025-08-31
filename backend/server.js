const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('uploads'));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads';
    fs.ensureDirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueId = uuidv4();
    cb(null, `${uniqueId}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

// In-memory storage for demo (in production, use a database)
const documents = new Map();
const vectorStore = new Map();

// PDF Processing Service
const PDFProcessor = require('./services/pdfProcessor');
const ChatService = require('./services/chatService');

const pdfProcessor = new PDFProcessor();
const chatService = new ChatService();

// Routes
app.post('/api/upload', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    const fileId = path.parse(req.file.filename).name.split('-')[0];
    const filePath = req.file.path;
    const fileName = req.file.originalname;

    // Process PDF and extract text
    const pdfData = await pdfProcessor.processPDF(filePath);
    
    // Store document data
    documents.set(fileId, {
      id: fileId,
      name: fileName,
      path: filePath,
      pages: pdfData.pages,
      text: pdfData.text,
      uploadedAt: new Date().toISOString()
    });

    // Create vector embeddings
    const vectors = await pdfProcessor.createVectors(pdfData.text);
    vectorStore.set(fileId, vectors);

    res.json({
      success: true,
      fileId,
      fileName,
      pages: pdfData.pages.length,
      message: 'PDF uploaded and processed successfully'
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to process PDF' });
  }
});

app.get('/api/documents', (req, res) => {
  const docs = Array.from(documents.values()).map(doc => ({
    id: doc.id,
    name: doc.name,
    pages: doc.pages.length,
    uploadedAt: doc.uploadedAt
  }));
  res.json(docs);
});

app.get('/api/documents/:id', (req, res) => {
  const doc = documents.get(req.params.id);
  if (!doc) {
    return res.status(404).json({ error: 'Document not found' });
  }
  res.json(doc);
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, documentId } = req.body;
    
    if (!message || !documentId) {
      return res.status(400).json({ error: 'Message and document ID are required' });
    }

    const document = documents.get(documentId);
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const vectors = vectorStore.get(documentId);
    if (!vectors) {
      return res.status(404).json({ error: 'Document vectors not found' });
    }

    // Get relevant context from the document
    const relevantContext = await pdfProcessor.findRelevantContext(message, vectors, document.text);
    
    // Generate response using AI
    const response = await chatService.generateResponse(message, relevantContext, document.pages);

    res.json({
      response: response.text,
      citations: response.citations,
      context: relevantContext
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to generate response' });
  }
});

app.get('/api/documents/:id/download', (req, res) => {
  const doc = documents.get(req.params.id);
  if (!doc) {
    return res.status(404).json({ error: 'Document not found' });
  }
  
  res.download(doc.path, doc.name);
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
