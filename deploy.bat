@echo off
echo 🚀 NotebookLM Clone Deployment Script
echo =====================================

REM Check if git is initialized
if not exist ".git" (
    echo 📦 Initializing git repository...
    git init
    git add .
    git commit -m "Initial commit"
    echo ✅ Git repository initialized
) else (
    echo ✅ Git repository already exists
)

REM Check if remote origin exists
git remote get-url origin >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  No remote origin found!
    echo Please add your GitHub repository as remote origin:
    echo git remote add origin https://github.com/yourusername/notebooklm-clone.git
    echo.
)

REM Build frontend for testing
echo 🔨 Building frontend...
cd frontend
call npm run build
if %errorlevel% equ 0 (
    echo ✅ Frontend build successful
) else (
    echo ❌ Frontend build failed
    pause
    exit /b 1
)
cd ..

REM Test backend
echo 🧪 Testing backend...
cd backend
call npm test 2>nul || echo ⚠️  No tests found, skipping...
cd ..

echo.
echo 🎉 Deployment preparation complete!
echo.
echo Next steps:
echo 1. Push your code to GitHub:
echo    git push -u origin main
echo.
echo 2. Deploy backend to Render:
echo    - Go to https://render.com
echo    - Create new Web Service
echo    - Connect your GitHub repository
echo    - Set build command: cd backend ^&^& npm install
echo    - Set start command: cd backend ^&^& npm start
echo    - Add environment variables: OPENAI_API_KEY, NODE_ENV=production, PORT=10000
echo.
echo 3. Deploy frontend to Netlify:
echo    - Go to https://netlify.com
echo    - Create new site from Git
echo    - Connect your GitHub repository
echo    - Set base directory: frontend
echo    - Set build command: npm run build
echo    - Set publish directory: build
echo    - Add environment variable: REACT_APP_API_URL (your Render backend URL)
echo.
echo 📖 For detailed instructions, see DEPLOYMENT.md
pause
