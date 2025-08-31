const OpenAI = require('openai');

class ChatService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  async generateResponse(userMessage, context, pages) {
    try {
      // Prepare context for the AI
      const contextText = context.map(ctx => 
        `Page ${ctx.pageNumber}: ${ctx.text}`
      ).join('\n\n');

      const systemPrompt = `You are a helpful AI assistant that answers questions about PDF documents. 
      You have access to the following context from the document:
      
      ${contextText}
      
      Instructions:
      1. Answer the user's question based on the provided context
      2. If the information is not in the context, say so
      3. Provide specific page citations for your answers
      4. Keep responses concise and relevant
      5. Use a friendly and helpful tone
      
      Format your response with citations as [Page X] where X is the page number.`;

      const userPrompt = `User question: ${userMessage}
      
      Please provide a helpful answer with appropriate citations.`;

      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        max_tokens: 500,
        temperature: 0.7
      });

      const aiResponse = response.choices[0].message.content;

      // Extract citations from the response
      const citations = this.extractCitations(aiResponse, context);

      return {
        text: aiResponse,
        citations: citations
      };

    } catch (error) {
      console.error('Error generating response:', error);
      
      // Fallback response
      return {
        text: "I'm sorry, I'm having trouble processing your request right now. Please try again later.",
        citations: []
      };
    }
  }

  extractCitations(response, context) {
    const citations = [];
    
    // Extract page numbers from the response using regex
    const pageMatches = response.match(/\[Page (\d+)\]/g);
    
    if (pageMatches) {
      pageMatches.forEach(match => {
        const pageNumber = parseInt(match.match(/\d+/)[0]);
        
        // Find the corresponding context
        const relevantContext = context.find(ctx => ctx.pageNumber === pageNumber);
        
        if (relevantContext) {
          citations.push({
            pageNumber: pageNumber,
            text: relevantContext.text.substring(0, 200) + '...',
            similarity: relevantContext.similarity
          });
        }
      });
    }

    // If no citations found, add the most relevant context
    if (citations.length === 0 && context.length > 0) {
      const mostRelevant = context.reduce((prev, current) => 
        (prev.similarity > current.similarity) ? prev : current
      );
      
      citations.push({
        pageNumber: mostRelevant.pageNumber,
        text: mostRelevant.text.substring(0, 200) + '...',
        similarity: mostRelevant.similarity
      });
    }

    return citations;
  }

  async generateFollowUpQuestions(context) {
    try {
      const contextText = context.map(ctx => 
        `Page ${ctx.pageNumber}: ${ctx.text}`
      ).join('\n\n');

      const prompt = `Based on the following document context, generate 3 relevant follow-up questions that a user might ask:
      
      ${contextText}
      
      Generate questions that would help users better understand the document content.`;

      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "user", content: prompt }
        ],
        max_tokens: 200,
        temperature: 0.7
      });

      const questions = response.choices[0].message.content
        .split('\n')
        .filter(q => q.trim().length > 0)
        .map(q => q.replace(/^\d+\.\s*/, ''))
        .slice(0, 3);

      return questions;

    } catch (error) {
      console.error('Error generating follow-up questions:', error);
      return [
        "What are the main topics discussed in this document?",
        "Can you summarize the key points?",
        "What are the conclusions or recommendations?"
      ];
    }
  }
}

module.exports = ChatService;
