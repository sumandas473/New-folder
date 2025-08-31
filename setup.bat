@echo off
echo 🚀 Setting up NotebookLM Clone...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v16 or higher.
    pause
    exit /b 1
)

echo ✅ Node.js version: 
node --version

REM Install root dependencies
echo 📦 Installing root dependencies...
call npm install

REM Install frontend dependencies
echo 📦 Installing frontend dependencies...
cd frontend
call npm install
cd ..

REM Install backend dependencies
echo 📦 Installing backend dependencies...
cd backend
call npm install
cd ..

REM Create environment file
if not exist "backend\.env" (
    echo 📝 Creating environment file...
    copy backend\env.example backend\.env
    echo ⚠️  Please edit backend\.env and add your OpenAI API key
) else (
    echo ✅ Environment file already exists
)

REM Create uploads directory
if not exist "backend\uploads" mkdir backend\uploads

echo.
echo 🎉 Setup complete!
echo.
echo Next steps:
echo 1. Edit backend\.env and add your OpenAI API key
echo 2. Run 'npm run dev' to start the application
echo 3. Open http://localhost:3000 in your browser
echo.
echo For more information, see README.md
pause
