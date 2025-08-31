import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import PDFUploader from './components/PDFUploader';
import PDFViewer from './components/PDFViewer';
import ChatInterface from './components/ChatInterface';
import DocumentList from './components/DocumentList';
import Header from './components/Header';
import { GlobalStyles } from './styles/GlobalStyles';
import config from './config';

const AppContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
`;

const MainContent = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

const LeftPanel = styled(motion.div)`
  width: 300px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-right: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  flex-direction: column;
`;

const CenterPanel = styled(motion.div)`
  flex: 1;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  display: flex;
  flex-direction: column;
`;

const RightPanel = styled(motion.div)`
  width: 400px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-left: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  flex-direction: column;
`;

const LoadingOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  color: white;
  font-size: 1.2rem;
`;

function App() {
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await fetch(`${config.API_BASE_URL}/api/documents`);
      const data = await response.json();
      setDocuments(data);
    } catch (error) {
      console.error('Error fetching documents:', error);
      setError('Failed to load documents');
    }
  };

  const handleDocumentUpload = async (file) => {
    setLoading(true);
    setError(null);
    
    try {
      const formData = new FormData();
      formData.append('pdf', file);

      const response = await fetch(`${config.API_BASE_URL}/api/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        await fetchDocuments();
        setSelectedDocument(data.fileId);
        setCurrentPage(1);
      } else {
        setError(data.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      setError('Failed to upload document');
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentSelect = (documentId) => {
    setSelectedDocument(documentId);
    setCurrentPage(1);
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleCitationClick = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  return (
    <>
      <GlobalStyles />
      <AppContainer>
        <Header />
        
        <MainContent>
          <LeftPanel
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <PDFUploader onUpload={handleDocumentUpload} />
            <DocumentList 
              documents={documents}
              selectedDocument={selectedDocument}
              onDocumentSelect={handleDocumentSelect}
            />
          </LeftPanel>

          <CenterPanel
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {selectedDocument ? (
              <PDFViewer
                documentId={selectedDocument}
                currentPage={currentPage}
                onPageChange={handlePageChange}
              />
            ) : (
              <motion.div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  color: '#666',
                  fontSize: '1.2rem'
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                Upload a PDF to get started
              </motion.div>
            )}
          </CenterPanel>

          <RightPanel
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <ChatInterface
              documentId={selectedDocument}
              onCitationClick={handleCitationClick}
            />
          </RightPanel>
        </MainContent>

        {loading && (
          <LoadingOverlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div>Processing your document...</div>
          </LoadingOverlay>
        )}

        {error && (
          <motion.div
            style={{
              position: 'fixed',
              top: '20px',
              right: '20px',
              background: '#ff6b6b',
              color: 'white',
              padding: '1rem',
              borderRadius: '8px',
              zIndex: 1001
            }}
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
          >
            {error}
          </motion.div>
        )}
      </AppContainer>
    </>
  );
}

export default App;
