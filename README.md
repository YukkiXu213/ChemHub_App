# ChemHub

ChemHub is a full-stack web application for chemistry enthusiasts to share posts, discuss topics, upvote content, and leave comments. It integrates a React-based frontend with a Node.js/Express backend, using MongoDB for data persistence.

---

## Features

### Posts
- Create posts with a required title, optional text content, and an optional image URL
- Home feed displays all posts with title, creation time, and upvote count
- Click any post to view its full detail page
- Sort posts by newest or most upvoted
- Search posts by title

### Post Detail Page
- View full post content and image
- Upvote a post (unlimited times)
- Leave comments
- Edit or delete your own post

### User Page
- Register and log in with a username and password
- View and edit your profile description
- Create new posts from your user page
- See a list of all your posts

### Backend
- Powered by Node.js and Express
- MongoDB with Mongoose for schema modeling
- JWT-based authentication
- REST API for posts, upvotes, comments, and users

---

## Environment Configuration

### Backend `.env`
```
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database-name>?retryWrites=true&w=majority
JWT_SECRET=your_secret_key
PORT=3000
```

---

## Local Development

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Qiyuan-Zhu-Liangyou-Xu-project3
```

### 2. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 3. Run the Application

Start the backend server:
```bash
node backend/server.js
```

Start the frontend dev server (in a separate terminal):
```bash
npm run dev
```

Then open `http://localhost:5173` in your browser.

### 4. Folder Structure
```
Qiyuan-Zhu-Liangyou-Xu-project3/
├── backend/
│   ├── models/            # Mongoose schemas (User, Status with comments/upvotes)
│   ├── routes/            # API routes for users and posts
│   ├── authMiddleware.js  # JWT authentication middleware
│   ├── db.js              # Database connection
│   ├── server.js          # Express server entry point
├── frontend/
│   ├── src/
│   │   ├── component/     # NavBar, StatusForm, StatusContext
│   │   ├── pages/         # HomePage, PostPage, UserPage, LoginPage, SignUpPage
│   │   ├── styling/       # CSS files
│   ├── index.html
├── .env                   # Backend environment variables
├── package.json
├── vite.config.js
```
