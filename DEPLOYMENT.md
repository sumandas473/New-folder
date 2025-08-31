# 🚀 Deployment Guide - NotebookLM Clone

This guide will help you deploy your NotebookLM clone application to production.

## 📋 Prerequisites

- GitHub account
- Netlify account (free)
- Render account (free)
- OpenAI API key

## 🎯 Deployment Strategy

- **Frontend**: Netlify (Free hosting)
- **Backend**: Render (Free tier)
- **Database**: In-memory storage (for demo) or add MongoDB/PostgreSQL for production

---

## 🔧 Step 1: Prepare Your Code

### 1.1 Push to GitHub

```bash
# Initialize git repository (if not already done)
git init
git add .
git commit -m "Initial commit"

# Create a new repository on GitHub and push
git remote add origin https://github.com/yourusername/notebooklm-clone.git
git push -u origin main
```

### 1.2 Update Environment Variables

Before deploying, make sure your environment variables are properly configured:

**Frontend Environment Variables** (for Netlify):
- `REACT_APP_API_URL`: Your backend URL (e.g., `https://your-app.onrender.com`)

**Backend Environment Variables** (for Render):
- `OPENAI_API_KEY`: Your OpenAI API key
- `PORT`: 10000 (Render requirement)
- `NODE_ENV`: production

---

## 🌐 Step 2: Deploy Backend to Render

### 2.1 Create Render Account
1. Go to [render.com](https://render.com)
2. Sign up with your GitHub account
3. Click "New +" and select "Web Service"

### 2.2 Connect Your Repository
1. Connect your GitHub repository
2. Select the repository: `notebooklm-clone`

### 2.3 Configure the Service
- **Name**: `notebooklm-backend` (or your preferred name)
- **Environment**: `Node`
- **Build Command**: `cd backend && npm install`
- **Start Command**: `cd backend && npm start`
- **Plan**: `Free`

### 2.4 Set Environment Variables
Click on "Environment" tab and add:
```
OPENAI_API_KEY=your_openai_api_key_here
NODE_ENV=production
PORT=10000
```

### 2.5 Deploy
1. Click "Create Web Service"
2. Wait for the build to complete
3. Note your service URL (e.g., `https://your-app.onrender.com`)

---

## 🎨 Step 3: Deploy Frontend to Netlify

### 3.1 Create Netlify Account
1. Go to [netlify.com](https://netlify.com)
2. Sign up with your GitHub account
3. Click "New site from Git"

### 3.2 Connect Your Repository
1. Choose GitHub
2. Select your repository: `notebooklm-clone`

### 3.3 Configure Build Settings
- **Base directory**: `frontend`
- **Build command**: `npm run build`
- **Publish directory**: `build`

### 3.4 Set Environment Variables
Go to Site settings > Environment variables and add:
```
REACT_APP_API_URL=https://your-backend-url.onrender.com
```

### 3.5 Deploy
1. Click "Deploy site"
2. Wait for the build to complete
3. Your site will be available at a Netlify URL

---

## 🔗 Step 4: Update Configuration

### 4.1 Update Frontend API URL
After getting your backend URL from Render, update the frontend configuration:

1. Go to your Netlify site settings
2. Add environment variable: `REACT_APP_API_URL`
3. Set value to your Render backend URL
4. Trigger a new deployment

### 4.2 Update netlify.toml (Optional)
If you want to customize the Netlify configuration, update the `netlify.toml` file:

```toml
[build]
  base = "frontend"
  command = "npm run build"
  publish = "build"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

## 🧪 Step 5: Test Your Deployment

### 5.1 Test Frontend
1. Visit your Netlify URL
2. Try uploading a PDF file
3. Test the chat functionality
4. Verify citations work

### 5.2 Test Backend
1. Check Render logs for any errors
2. Test API endpoints directly
3. Verify file uploads work

---

## 🔧 Step 6: Custom Domain (Optional)

### 6.1 Netlify Custom Domain
1. Go to Site settings > Domain management
2. Add custom domain
3. Configure DNS settings

### 6.2 Render Custom Domain
1. Go to your service settings
2. Add custom domain
3. Configure DNS settings

---

## 🚨 Troubleshooting

### Common Issues

#### Frontend Issues
- **API calls failing**: Check `REACT_APP_API_URL` environment variable
- **Build errors**: Check Node.js version compatibility
- **CORS errors**: Ensure backend CORS is configured correctly

#### Backend Issues
- **Service not starting**: Check Render logs for errors
- **Environment variables**: Verify all required variables are set
- **File uploads**: Check uploads directory permissions

#### General Issues
- **Memory limits**: Free tiers have memory limitations
- **Request timeouts**: Large PDFs may timeout on free tiers
- **Cold starts**: Render free tier has cold start delays

### Debug Commands

```bash
# Check backend logs
# Go to Render dashboard > Your service > Logs

# Check frontend build
cd frontend
npm run build

# Test backend locally
cd backend
npm start
```

---

## 📈 Step 7: Production Considerations

### 7.1 Database Setup
For production use, consider adding a database:

**MongoDB Atlas (Free tier)**:
1. Create MongoDB Atlas account
2. Create a cluster
3. Add connection string to environment variables

**PostgreSQL on Render**:
1. Create PostgreSQL service on Render
2. Add connection string to environment variables

### 7.2 File Storage
For production, consider cloud storage:

**AWS S3**:
1. Create S3 bucket
2. Configure CORS
3. Add AWS credentials to environment variables

**Cloudinary**:
1. Create Cloudinary account
2. Add credentials to environment variables

### 7.3 Monitoring
- Set up error tracking (Sentry)
- Add analytics (Google Analytics)
- Monitor performance (Lighthouse)

---

## 🎉 Success!

Your NotebookLM clone is now live! 

**Frontend URL**: `https://your-app.netlify.app`
**Backend URL**: `https://your-app.onrender.com`

### Next Steps
1. Share your application URL
2. Monitor usage and performance
3. Consider upgrading to paid plans for better performance
4. Add more features and improvements

---

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section
2. Review Render and Netlify documentation
3. Check the application logs
4. Verify environment variables are set correctly

**Happy Deploying! 🚀**
