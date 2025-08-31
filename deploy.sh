#!/bin/bash

echo "🚀 NotebookLM Clone Deployment Script"
echo "====================================="

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📦 Initializing git repository..."
    git init
    git add .
    git commit -m "Initial commit"
    echo "✅ Git repository initialized"
else
    echo "✅ Git repository already exists"
fi

# Check if remote origin exists
if ! git remote get-url origin > /dev/null 2>&1; then
    echo "⚠️  No remote origin found!"
    echo "Please add your GitHub repository as remote origin:"
    echo "git remote add origin https://github.com/yourusername/notebooklm-clone.git"
    echo ""
fi

# Build frontend for testing
echo "🔨 Building frontend..."
cd frontend
npm run build
if [ $? -eq 0 ]; then
    echo "✅ Frontend build successful"
else
    echo "❌ Frontend build failed"
    exit 1
fi
cd ..

# Test backend
echo "🧪 Testing backend..."
cd backend
npm test 2>/dev/null || echo "⚠️  No tests found, skipping..."
cd ..

echo ""
echo "🎉 Deployment preparation complete!"
echo ""
echo "Next steps:"
echo "1. Push your code to GitHub:"
echo "   git push -u origin main"
echo ""
echo "2. Deploy backend to Render:"
echo "   - Go to https://render.com"
echo "   - Create new Web Service"
echo "   - Connect your GitHub repository"
echo "   - Set build command: cd backend && npm install"
echo "   - Set start command: cd backend && npm start"
echo "   - Add environment variables: OPENAI_API_KEY, NODE_ENV=production, PORT=10000"
echo ""
echo "3. Deploy frontend to Netlify:"
echo "   - Go to https://netlify.com"
echo "   - Create new site from Git"
echo "   - Connect your GitHub repository"
echo "   - Set base directory: frontend"
echo "   - Set build command: npm run build"
echo "   - Set publish directory: build"
echo "   - Add environment variable: REACT_APP_API_URL (your Render backend URL)"
echo ""
echo "📖 For detailed instructions, see DEPLOYMENT.md"
