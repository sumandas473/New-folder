const pdfParse = require('pdf-parse');
const fs = require('fs-extra');
const OpenAI = require('openai');

class PDFProcessor {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  async processPDF(filePath) {
    try {
      const dataBuffer = await fs.readFile(filePath);
      const data = await pdfParse(dataBuffer);
      
      // Split text into pages
      const pages = this.splitIntoPages(data.text, data.numpages);
      
      return {
        text: data.text,
        pages: pages,
        numPages: data.numpages,
        info: data.info
      };
    } catch (error) {
      console.error('Error processing PDF:', error);
      throw new Error('Failed to process PDF');
    }
  }

  splitIntoPages(text, numPages) {
    const pages = [];
    const lines = text.split('\n');
    const linesPerPage = Math.ceil(lines.length / numPages);
    
    for (let i = 0; i < numPages; i++) {
      const start = i * linesPerPage;
      const end = Math.min((i + 1) * linesPerPage, lines.length);
      const pageText = lines.slice(start, end).join('\n');
      
      pages.push({
        pageNumber: i + 1,
        text: pageText.trim(),
        startLine: start,
        endLine: end
      });
    }
    
    return pages;
  }

  async createVectors(text) {
    try {
      // Split text into chunks for vectorization
      const chunks = this.createTextChunks(text);
      
      // Create embeddings for each chunk
      const embeddings = [];
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const embedding = await this.createEmbedding(chunk.text);
        
        embeddings.push({
          id: i,
          text: chunk.text,
          embedding: embedding,
          pageNumber: chunk.pageNumber,
          startIndex: chunk.startIndex,
          endIndex: chunk.endIndex
        });
      }
      
      return embeddings;
    } catch (error) {
      console.error('Error creating vectors:', error);
      throw new Error('Failed to create vectors');
    }
  }

  createTextChunks(text, chunkSize = 1000, overlap = 200) {
    const chunks = [];
    const words = text.split(' ');
    
    for (let i = 0; i < words.length; i += chunkSize - overlap) {
      const chunkWords = words.slice(i, i + chunkSize);
      const chunkText = chunkWords.join(' ');
      
      // Estimate page number based on position in text
      const pageNumber = Math.floor((i / words.length) * 10) + 1;
      
      chunks.push({
        text: chunkText,
        pageNumber: pageNumber,
        startIndex: i,
        endIndex: Math.min(i + chunkSize, words.length)
      });
    }
    
    return chunks;
  }

  async createEmbedding(text) {
    try {
      const response = await this.openai.embeddings.create({
        model: "text-embedding-ada-002",
        input: text,
      });
      
      return response.data[0].embedding;
    } catch (error) {
      console.error('Error creating embedding:', error);
      // Return a dummy embedding for demo purposes
      return new Array(1536).fill(0);
    }
  }

  async findRelevantContext(query, vectors, fullText) {
    try {
      // Create embedding for the query
      const queryEmbedding = await this.createEmbedding(query);
      
      // Calculate cosine similarity with all vectors
      const similarities = vectors.map(vector => ({
        ...vector,
        similarity: this.cosineSimilarity(queryEmbedding, vector.embedding)
      }));
      
      // Sort by similarity and get top results
      similarities.sort((a, b) => b.similarity - a.similarity);
      const topResults = similarities.slice(0, 3);
      
      // Extract relevant context
      const relevantContext = topResults.map(result => ({
        text: result.text,
        pageNumber: result.pageNumber,
        similarity: result.similarity
      }));
      
      return relevantContext;
    } catch (error) {
      console.error('Error finding relevant context:', error);
      // Fallback: return first few chunks
      return vectors.slice(0, 3).map(vector => ({
        text: vector.text,
        pageNumber: vector.pageNumber,
        similarity: 0.5
      }));
    }
  }

  cosineSimilarity(vecA, vecB) {
    if (vecA.length !== vecB.length) {
      return 0;
    }
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    
    if (normA === 0 || normB === 0) {
      return 0;
    }
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}

module.exports = PDFProcessor;
