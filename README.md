# Library Management System

A full-stack Library Management System built with Python Flask (backend) and HTML/CSS/JavaScript (frontend), using MongoDB as the database.

## Features

- User Authentication (Admin and Student roles)
- Admin: Add, update, delete books
- Search books by title, author, or category
- Issue and return books
- Track due dates and calculate fines
- Dashboard with book statistics
- Responsive UI

## Folder Structure

```
library-management-system/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── models.py
│   │   └── routes.py
│   ├── requirements.txt
│   ├── run.py
│   └── .env
└── frontend/
    ├── index.html
    ├── css/
    │   └── style.css
    ├── js/
    │   └── app.js
    └── pages/
```

## Prerequisites

- Python 3.8+
- MongoDB
- Node.js (for serving frontend, optional)

## Installation and Setup

### 1. Install MongoDB

Download and install MongoDB from [mongodb.com](https://www.mongodb.com/try/download/community).

Start MongoDB service (usually runs on localhost:27017).

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt
python run.py
```

The backend will run on http://localhost:5000.

### 3. Frontend Setup

Open `frontend/index.html` in a web browser, or serve it with a simple HTTP server:

```bash
cd frontend
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## API Routes

### Authentication
- `POST /register` - Register a new user
- `POST /login` - Login user
- `POST /logout` - Logout user

### Books
- `GET /books` - Get all books (with optional search query)
- `POST /books` - Add a new book (Admin only)
- `PUT /books/<book_id>` - Update a book (Admin only)
- `DELETE /books/<book_id>` - Delete a book (Admin only)

### Transactions
- `POST /issue/<book_id>` - Issue a book
- `POST /return/<transaction_id>` - Return a book
- `GET /transactions` - Get user's transactions

### Dashboard
- `GET /dashboard` - Get dashboard statistics (Admin only)

## Database Collections

### Users
```json
{
  "name": "string",
  "email": "string",
  "password": "hashed_string",
  "role": "admin" | "student"
}
```

### Books
```json
{
  "title": "string",
  "author": "string",
  "category": "string",
  "total_copies": "number",
  "available_copies": "number"
}
```

### Transactions
```json
{
  "user_id": "ObjectId",
  "book_id": "ObjectId",
  "issue_date": "datetime",
  "due_date": "datetime",
  "return_date": "datetime | null",
  "fine": "number"
}
```

## Usage

1. Register as a student or admin.
2. Login with your credentials.
3. As admin: View dashboard, manage books.
4. As student: Search and issue books, view your transactions.
5. Return books before due date to avoid fines.

## Notes

- Fines are calculated at $1 per day overdue.
- Books are due in 14 days.
- Passwords are hashed for security.
- CORS is enabled for frontend-backend communication.