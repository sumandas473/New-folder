import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FiFile, FiClock, FiHash } from 'react-icons/fi';

const ListContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
`;

const ListHeader = styled.div`
  font-size: 1rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
`;

const DocumentItem = styled(motion.div)`
  background: ${props => props.isSelected ? 'rgba(102, 126, 234, 0.1)' : 'white'};
  border: 1px solid ${props => props.isSelected ? '#667eea' : '#e9ecef'};
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 0.75rem;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;

  &:hover {
    background: ${props => props.isSelected ? 'rgba(102, 126, 234, 0.15)' : '#f8f9fa'};
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
    background: ${props => props.isSelected ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent'};
    border-radius: 2px;
  }
`;

const DocumentIcon = styled.div`
  color: #dc3545;
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
`;

const DocumentName = styled.div`
  font-weight: 500;
  color: #333;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
  line-height: 1.3;
  word-break: break-word;
`;

const DocumentMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.75rem;
  color: #666;
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const EmptyState = styled(motion.div)`
  text-align: center;
  padding: 2rem 1rem;
  color: #666;
`;

const EmptyIcon = styled.div`
  font-size: 3rem;
  color: #ddd;
  margin-bottom: 1rem;
`;

const EmptyText = styled.div`
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
`;

const EmptySubtext = styled.div`
  font-size: 0.75rem;
  color: #999;
`;

const DocumentList = ({ documents, selectedDocument, onDocumentSelect }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      return 'Today';
    } else if (diffDays === 2) {
      return 'Yesterday';
    } else if (diffDays <= 7) {
      return `${diffDays - 1} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  if (documents.length === 0) {
    return (
      <ListContainer>
        <ListHeader>Documents</ListHeader>
        <EmptyState
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <EmptyIcon>
            <FiFile />
          </EmptyIcon>
          <EmptyText>No documents yet</EmptyText>
          <EmptySubtext>Upload a PDF to get started</EmptySubtext>
        </EmptyState>
      </ListContainer>
    );
  }

  return (
    <ListContainer>
      <ListHeader>
        Documents ({documents.length})
      </ListHeader>
      
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {documents.map((doc) => (
          <DocumentItem
            key={doc.id}
            isSelected={selectedDocument === doc.id}
            onClick={() => onDocumentSelect(doc.id)}
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <DocumentIcon>
              <FiFile />
            </DocumentIcon>
            
            <DocumentName>
              {doc.name}
            </DocumentName>
            
            <DocumentMeta>
              <MetaItem>
                <FiHash />
                {doc.pages} pages
              </MetaItem>
              <MetaItem>
                <FiClock />
                {formatDate(doc.uploadedAt)}
              </MetaItem>
            </DocumentMeta>
          </DocumentItem>
        ))}
      </motion.div>
    </ListContainer>
  );
};

export default DocumentList;
