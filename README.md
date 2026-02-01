# Reddit Clone - MVP Learning Project

A minimalistic Reddit-like application built with React, TypeScript, and Express. This monorepo is designed for students to learn full-stack development by implementing the frontend while the backend is already complete.

## Project Structure

```
reddit-clone/
├── packages/
│   ├── client/          # React frontend (Vite + TypeScript + Tailwind + React Router)
│   └── server/          # Express backend (TypeScript + SQLite + JWT)
├── package.json         # Root package with monorepo scripts
└── README.md
```

## Features

### Backend (Already Implemented)
- **Authentication**: JWT-based auth with register/login endpoints
- **Topics**: CRUD operations for Reddit-like topics/subreddits
- **Posts**: Create, read, update, delete posts within topics
- **Comments**: Nested comments on posts with full CRUD support
- **Database**: SQLite with proper relationships and indexes

### Frontend (Your Task)
- Basic routing structure is set up
- Tailwind CSS configured
- Ready for you to implement:
  - Login/Register forms
  - Topic listing and creation
  - Post viewing and creation
  - Comment threads
  - User authentication state management

## Quick Start

### Prerequisites
- **Node.js 20+** (required for Vite 7 and React Router 7)
- npm or yarn

**Using nvm (recommended):**
```bash
# Install/use Node 20+
nvm install 20
nvm use 20

# Verify version
node --version  # Should be v20.x.x or higher
```

### Installation

1. Clone the repository:
```bash
git clone git@github.com:vyacheslav-code/reddit-clone.git
cd reddit-clone
```

2. Install dependencies:
```bash
npm install
```

3. Start development servers (both client and server):
```bash
npm run dev
```

This will start:
- **Client**: http://localhost:5173
- **Server**: http://localhost:3000

## API Endpoints

All endpoints are prefixed with `/api`

### Authentication
- `POST /api/auth/register` - Register a new user
  ```json
  {
    "username": "string",
    "email": "string",
    "password": "string (min 6 chars)"
  }
  ```
- `POST /api/auth/login` - Login
  ```json
  {
    "username": "string",
    "password": "string"
  }
  ```
- `GET /api/auth/me` - Get current user (requires auth header)

### Topics
- `GET /api/topics` - Get all topics
- `GET /api/topics/:id` - Get single topic
- `POST /api/topics` - Create topic (auth required)
  ```json
  {
    "name": "string",
    "description": "string"
  }
  ```
- `PUT /api/topics/:id` - Update topic (auth + ownership required)
- `DELETE /api/topics/:id` - Delete topic (auth + ownership required)

### Posts
- `GET /api/posts?topic_id=:id` - Get all posts (optional: filter by topic)
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create post (auth required)
  ```json
  {
    "title": "string",
    "content": "string",
    "topic_id": "number"
  }
  ```
- `PUT /api/posts/:id` - Update post (auth + ownership required)
- `DELETE /api/posts/:id` - Delete post (auth + ownership required)

### Comments
- `GET /api/comments?post_id=:id` - Get all comments for a post
- `GET /api/comments/:id` - Get single comment
- `POST /api/comments` - Create comment (auth required)
  ```json
  {
    "content": "string",
    "post_id": "number",
    "parent_id": "number (optional, for nested comments)"
  }
  ```
- `PUT /api/comments/:id` - Update comment (auth + ownership required)
- `DELETE /api/comments/:id` - Delete comment (auth + ownership required)

### Authentication Headers

For protected endpoints, include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Development Tips

### Making API Calls

The Vite dev server is configured to proxy `/api/*` requests to the backend server, so you can make requests like:

```typescript
// In your React components
const response = await fetch('/api/topics');
const data = await response.json();
```

### Error Handling

The API returns consistent error responses:
```json
{
  "error": "Error message here"
}
```

Success responses typically include:
```json
{
  "message": "Success message",
  "data": { /* your data */ }
}
```

### State Management

Consider using:
- React Context for authentication state
- Custom hooks for data fetching
- Local state for forms

### Suggested Implementation Order

1. **Authentication Flow**
   - Login/Register forms
   - Store JWT token in localStorage
   - Create authentication context
   - Add protected route logic

2. **Topics**
   - Display list of topics
   - Create new topic form
   - Topic detail page

3. **Posts**
   - Display posts in a topic
   - Create post form
   - Post detail page

4. **Comments**
   - Display comments on post
   - Create comment form
   - Nested comment replies (bonus!)

## Building for Production

```bash
# Build both client and server
npm run build

# Start production server
npm start -w server

# Serve client build (use your preferred static file server)
npx serve packages/client/dist
```

## Database

The SQLite database is automatically created at `packages/server/data/reddit.db` when you start the server. The schema includes:
- Users (with bcrypt-hashed passwords)
- Topics
- Posts
- Comments (with support for nested replies via parent_id)

## Tech Stack

### Frontend
- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first styling
- **React Router** - Client-side routing

### Backend
- **Express** - Web framework
- **TypeScript** - Type safety
- **better-sqlite3** - SQLite database
- **jsonwebtoken** - JWT authentication
- **bcrypt** - Password hashing

## License

MIT - Feel free to use this for learning!
