import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { Document, Page, pdfjs } from 'react-pdf';
import { FiChevronLeft, FiChevronRight, FiZoomIn, FiZoomOut, FiDownload } from 'react-icons/fi';
import config from '../config';

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const ViewerContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8f9fa;
`;

const ViewerHeader = styled.div`
  background: white;
  border-bottom: 1px solid #e9ecef;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const DocumentInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const DocumentTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: #333;
  margin: 0;
`;

const DocumentMeta = styled.div`
  font-size: 0.875rem;
  color: #666;
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const ControlButton = styled(motion.button)`
  background: ${props => props.primary ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'white'};
  color: ${props => props.primary ? 'white' : '#666'};
  border: 1px solid ${props => props.primary ? 'transparent' : '#ddd'};
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.primary ? 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)' : '#f8f9fa'};
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
`;

const PageControls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const PageInput = styled.input`
  width: 60px;
  text-align: center;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.875rem;
`;

const PageInfo = styled.span`
  font-size: 0.875rem;
  color: #666;
  white-space: nowrap;
`;

const ViewerContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
  display: flex;
  justify-content: center;
`;

const PDFContainer = styled(motion.div)`
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  max-width: 100%;
`;

const LoadingContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 400px;
  color: #666;
  font-size: 1.1rem;
`;

const ErrorContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 400px;
  color: #dc3545;
  font-size: 1.1rem;
  text-align: center;
  padding: 2rem;
`;

const ZoomControls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: 1rem;
`;

const ZoomButton = styled.button`
  background: white;
  border: 1px solid #ddd;
  padding: 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  color: #666;
  transition: all 0.2s ease;

  &:hover {
    background: #f8f9fa;
    color: #333;
  }
`;

const ZoomLevel = styled.span`
  font-size: 0.875rem;
  color: #666;
  min-width: 50px;
  text-align: center;
`;

const PDFViewer = ({ documentId, currentPage, onPageChange }) => {
  const [document, setDocument] = useState(null);
  const [numPages, setNumPages] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scale, setScale] = useState(1.0);
  const [pageInput, setPageInput] = useState(currentPage);

  useEffect(() => {
    if (documentId) {
      fetchDocument();
    }
  }, [documentId]);

  useEffect(() => {
    setPageInput(currentPage);
  }, [currentPage]);

  const fetchDocument = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${config.API_BASE_URL}/api/documents/${documentId}`);
      const data = await response.json();
      setDocument(data);
    } catch (error) {
      console.error('Error fetching document:', error);
      setError('Failed to load document');
    } finally {
      setLoading(false);
    }
  };

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setLoading(false);
  };

  const onDocumentLoadError = (error) => {
    console.error('Error loading PDF:', error);
    setError('Failed to load PDF document');
    setLoading(false);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= numPages) {
      onPageChange(newPage);
    }
  };

  const handlePageInputChange = (e) => {
    const value = parseInt(e.target.value);
    setPageInput(value);
  };

  const handlePageInputKeyPress = (e) => {
    if (e.key === 'Enter') {
      handlePageChange(pageInput);
    }
  };

  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.2, 3.0));
  };

  const handleZoomOut = () => {
    setScale(prev => Math.max(prev - 0.2, 0.5));
  };

  const handleDownload = () => {
    if (document) {
      window.open(`${config.API_BASE_URL}/api/documents/${documentId}/download`, '_blank');
    }
  };

  if (!documentId) {
    return (
      <ViewerContainer>
        <LoadingContainer>
          Select a document to view
        </LoadingContainer>
      </ViewerContainer>
    );
  }

  if (loading) {
    return (
      <ViewerContainer>
        <LoadingContainer>
          Loading document...
        </LoadingContainer>
      </ViewerContainer>
    );
  }

  if (error) {
    return (
      <ViewerContainer>
        <ErrorContainer>
          <div>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⚠️</div>
            {error}
          </div>
        </ErrorContainer>
      </ViewerContainer>
    );
  }

  return (
    <ViewerContainer>
      <ViewerHeader>
        <DocumentInfo>
          <DocumentTitle>{document?.name}</DocumentTitle>
          <DocumentMeta>
            {numPages} pages
          </DocumentMeta>
        </DocumentInfo>

        <Controls>
          <PageControls>
            <ControlButton
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FiChevronLeft />
              Previous
            </ControlButton>

            <PageInput
              type="number"
              value={pageInput}
              onChange={handlePageInputChange}
              onKeyPress={handlePageInputKeyPress}
              min="1"
              max={numPages}
            />

            <PageInfo>
              of {numPages}
            </PageInfo>

            <ControlButton
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= numPages}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Next
              <FiChevronRight />
            </ControlButton>
          </PageControls>

          <ZoomControls>
            <ZoomButton onClick={handleZoomOut}>
              <FiZoomOut />
            </ZoomButton>
            <ZoomLevel>{Math.round(scale * 100)}%</ZoomLevel>
            <ZoomButton onClick={handleZoomIn}>
              <FiZoomIn />
            </ZoomButton>
          </ZoomControls>

          <ControlButton
            onClick={handleDownload}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <FiDownload />
            Download
          </ControlButton>
        </Controls>
      </ViewerHeader>

      <ViewerContent>
        <PDFContainer
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
                     <Document
             file={`${config.API_BASE_URL}/api/documents/${documentId}/download`}
             onLoadSuccess={onDocumentLoadSuccess}
             onLoadError={onDocumentLoadError}
             loading="Loading PDF..."
             error="Failed to load PDF"
           >
            <Page
              pageNumber={currentPage}
              scale={scale}
              renderTextLayer={false}
              renderAnnotationLayer={false}
            />
          </Document>
        </PDFContainer>
      </ViewerContent>
    </ViewerContainer>
  );
};

export default PDFViewer;
