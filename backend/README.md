# LostNet Backend API

Node.js + Express + MySQL Backend for LostNet Application

## 🚀 Features

- ✅ User Authentication (JWT)
- ✅ Posts Management (CRUD)
- ✅ Real-time Chat System
- ✅ Notifications
- ✅ File Upload
- ✅ MySQL Database

## 📦 Installation

```bash
cd backend
npm install
```

## ⚙️ Configuration

1. Copy `.env.example` to `.env`
2. Update database credentials in `.env`
3. Change JWT_SECRET to a random string

## 🗄️ Database Setup

1. Create database:
```sql
CREATE DATABASE lostnet CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Run schema:
```bash
mysql -h 145.223.21.117 -u debian-sys-maint -p lostnet < src/config/schema.sql
```

## 🎯 Run Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server will run on: `http://localhost:5000`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)
- `PUT /api/auth/profile` - Update profile (requires auth)

### Posts
- `GET /api/posts` - Get all posts (optional filters)
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create post (requires auth)
- `PUT /api/posts/:id` - Update post (requires auth)
- `DELETE /api/posts/:id` - Delete post (requires auth)

### Chats
- `POST /api/chats/create` - Get or create chat
- `GET /api/chats` - Get user's chats
- `GET /api/chats/:chatId/messages` - Get messages
- `POST /api/chats/:chatId/messages` - Send message

### Notifications
- `GET /api/notifications` - Get all notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read

### Upload
- `POST /api/upload` - Upload image (requires auth)

## 🔒 Security

- Passwords hashed with bcrypt
- JWT tokens for authentication
- Input validation
- SQL injection protection

## ⚠️ Important

**Change database password immediately after setup!**

