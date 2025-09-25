# Teacher-meet Platform

A comprehensive social networking platform designed specifically for educators to connect, share experiences, and collaborate professionally.

## 🌟 Features

### 🔐 Authentication System
- **Dual Authentication**: Supabase + Custom Auth Service
- **Email/Password Login**: Secure authentication flow
- **Session Management**: Persistent login sessions
- **Test Credentials**: james.miller@harvard.edu / password123

### 🖼️ Advanced Photo Editing & Management
- **Professional PhotoEditor Component** with advanced controls:
  - Brightness, Contrast, Saturation, Blur sliders (0-200% range)
  - Zoom control (1x-3x) with visual percentage display
  - Rotation control (-180° to +180°)
  - Crop shapes (round for profile, rectangular for cover)
  - Grid overlay toggle for precise alignment
  - Real-time filter preview applied to cropping area
  - Reset Filters & Reset Crop quick actions
  - High-quality JPEG export (95% quality)

### 💾 Image Storage System
- **ImageStorageService**: Works with Firebase hosting
- **localStorage-based storage**: No external dependencies required
- **Base64 image conversion**: Efficient storage and retrieval
- **Persistent across sessions**: Images remain after browser restart

### 🎨 Global User Profile Context
- **UserProfileContext**: Global state management for profile images
- **Real-time updates**: Images update across all components instantly
- **Smart fallbacks**: Uploaded image → Context initials → Default initials
- **Cross-component consistency**: Avatars display uniformly throughout app

### 📱 Dashboard Features
- **Professional Layout**: Three-column responsive design
- **Profile Card**: Shows cover image background with overlapping profile photo
- **Post Creation**: Advanced post creation with photo upload
- **Navigation**: Intuitive navigation with user avatar integration
- **Real-time Updates**: Dynamic content loading and display

## 🚀 Live Demo

**URL**: https://teachermeetcom.web.app/

**Test Login**:
- Email: james.miller@harvard.edu
- Password: password123

## 🛠️ Technology Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS + Custom Components
- **Authentication**: Supabase Auth + Custom Auth Service
- **Database**: Supabase PostgreSQL
- **Image Processing**: react-easy-crop + Canvas API
- **Storage**: localStorage + Supabase Storage
- **Deployment**: Firebase Hosting
- **CMS**: Directus (optional backend)

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Firebase CLI
- Supabase account

### 1. Clone Repository
```bash
git clone https://github.com/DMcoder75/Teachermeet_26Sep25.git
cd Teachermeet_26Sep25
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration

Create `.env` file in root directory:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://zcoyhczoajqkqwksmlet.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpjb3loY3pvYWpxa3F3a3NtbGV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUwMTc0NzQsImV4cCI6MjA0MDU5MzQ3NH0.VJJbWJFzHKNlzJOqHvqOBYZJGhKhZqQKGhKhZqQKGhK

# Directus Configuration (Optional)
VITE_DIRECTUS_URL=http://localhost:8056
VITE_DIRECTUS_TOKEN=your_directus_token_here
```

### 4. Firebase Configuration

Create `firebase.json`:

```json
{
  "hosting": {
    "public": "dist",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

### 5. Development Server
```bash
npm run dev
```

### 6. Build for Production
```bash
npm run build
```

### 7. Deploy to Firebase
```bash
firebase login
firebase init hosting
firebase deploy
```

## 🗄️ Directus CMS Configuration (Optional)

### Installation
```bash
# Navigate to project root
mkdir directus-cms
cd directus-cms

# Install Directus
npm init -y
npm install directus

# Initialize Directus
npx directus init
```

### Configuration

Create `.env` in directus-cms folder:

```env
# Database Configuration (Use Supabase PostgreSQL)
DB_CLIENT=pg
DB_HOST=db.zcoyhczoajqkqwksmlet.supabase.co
DB_PORT=5432
DB_DATABASE=postgres
DB_USER=postgres
DB_PASSWORD=your_supabase_password

# Directus Configuration
KEY=your_secret_key_here
SECRET=your_secret_here

# Admin Configuration
ADMIN_EMAIL=admin@teachermeet.com
ADMIN_PASSWORD=admin123

# Server Configuration
PORT=8056
PUBLIC_URL=http://localhost:8056

# CORS Configuration
CORS_ENABLED=true
CORS_ORIGIN=http://localhost:5173,http://localhost:5174,https://teachermeetcom.web.app

# File Storage
STORAGE_LOCATIONS=local
STORAGE_LOCAL_DRIVER=local
STORAGE_LOCAL_ROOT=./uploads

# Security
NODE_TLS_REJECT_UNAUTHORIZED=0
```

### Database Schema

Required tables in Supabase:

#### educators
```sql
CREATE TABLE educators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  first_name VARCHAR(255),
  last_name VARCHAR(255),
  email VARCHAR(255) UNIQUE,
  title VARCHAR(255),
  bio TEXT,
  location VARCHAR(255),
  profile_photo_url TEXT,
  cover_photo_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### posts
```sql
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID REFERENCES educators(id),
  title VARCHAR(255),
  content TEXT,
  post_type VARCHAR(50) DEFAULT 'text',
  media_urls TEXT[],
  tags TEXT[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Starting Directus
```bash
cd directus-cms
NODE_TLS_REJECT_UNAUTHORIZED=0 npx directus start
```

Access Directus Admin: http://localhost:8056/admin

## 🔧 Key Components

### PhotoEditor Component
- **Location**: `src/components/PhotoEditor.jsx`
- **Features**: Advanced photo editing with filters, cropping, rotation
- **Usage**: Profile and cover photo uploads

### UserProfileContext
- **Location**: `src/contexts/UserProfileContext.jsx`
- **Purpose**: Global state management for user profile images
- **Functions**: `getUserAvatar()`, `getUserCoverImage()`, `updateProfileImage()`

### Image Storage Service
- **Location**: `src/services/imageStorageService.js`
- **Purpose**: Handle image storage and retrieval
- **Storage**: localStorage with base64 encoding

### Authentication Service
- **Location**: `src/services/authService.js`
- **Purpose**: Custom authentication logic
- **Integration**: Works alongside Supabase Auth

## 🎨 Styling & UI

### Tailwind Configuration
- **File**: `tailwind.config.js`
- **Theme**: Custom cobalt blue theme
- **Components**: shadcn/ui integration
- **Responsive**: Mobile-first design approach

### CSS Structure
- **Main**: `src/index.css` - Global styles and imports
- **App**: `src/App.css` - Application-specific styles
- **Components**: Individual component styling with Tailwind

## 📱 Responsive Design

- **Mobile**: Optimized for mobile devices
- **Tablet**: Adaptive layouts for tablets
- **Desktop**: Full-featured desktop experience
- **Touch**: Touch-friendly controls and interactions

## 🔒 Security Features

- **Authentication**: Secure login with session management
- **Image Validation**: File type and size validation
- **CORS**: Proper CORS configuration
- **Environment Variables**: Sensitive data in environment variables

## 🚀 Deployment

### Firebase Hosting
- **Build Command**: `npm run build`
- **Deploy Command**: `firebase deploy`
- **URL**: https://teachermeetcom.web.app/

### Environment Variables
- All sensitive configuration in `.env` files
- Different configurations for development/production
- Secure token management

## 🐛 Troubleshooting

### Common Issues

1. **Profile images not showing**:
   - Check localStorage in browser dev tools
   - Verify UserProfileContext is properly wrapped
   - Ensure user ID is consistent

2. **Authentication failures**:
   - Verify Supabase credentials in `.env`
   - Check network connectivity
   - Confirm user exists in database

3. **Build errors**:
   - Clear node_modules and reinstall
   - Check for missing dependencies
   - Verify environment variables

4. **Directus connection issues**:
   - Ensure Directus server is running
   - Check CORS configuration
   - Verify database connection

### Development Tips

- Use browser dev tools to inspect localStorage
- Check console for authentication errors
- Monitor network tab for API calls
- Use React Developer Tools for component debugging

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Check the troubleshooting section above
- Review the component documentation

---

**Built with ❤️ for educators worldwide**
