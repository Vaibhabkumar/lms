from flask import Blueprint, request, jsonify, session
from app.models import User, Book, Transaction
from datetime import datetime

bp = Blueprint('api', __name__)

# Helper to get db
def get_db():
    from flask import current_app
    return current_app.db

# Authentication routes
@bp.route('/register', methods=['POST'])
def register():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'student')  # default to student

    if not all([name, email, password]):
        return jsonify({'error': 'Missing fields'}), 400

    db = get_db()
    if User.find_by_email(db, email):
        return jsonify({'error': 'User already exists'}), 400

    User.create_user(db, name, email, password, role)
    return jsonify({'message': 'User registered successfully'}), 201

@bp.route('/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    if not all([email, password]):
        return jsonify({'error': 'Missing fields'}), 400

    db = get_db()
    user = User.find_by_email(db, email)
    if not user or not User.verify_password(user['password'], password):
        return jsonify({'error': 'Invalid credentials'}), 401

    session['user_id'] = str(user['_id'])
    session['role'] = user['role']
    return jsonify({'message': 'Login successful', 'role': user['role']}), 200

@bp.route('/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'message': 'Logged out'}), 200

# Middleware to check login
def login_required(f):
    def wrapper(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Login required'}), 401
        return f(*args, **kwargs)
    wrapper.__name__ = f.__name__
    return wrapper

# Admin required
def admin_required(f):
    def wrapper(*args, **kwargs):
        if session.get('role') != 'admin':
            return jsonify({'error': 'Admin access required'}), 403
        return f(*args, **kwargs)
    wrapper.__name__ = f.__name__
    return wrapper

# Book routes
@bp.route('/books', methods=['GET'])
@login_required
def get_books():
    db = get_db()
    query = request.args.get('search', '')
    if query:
        books = Book.search_books(db, query)
    else:
        books = Book.find_all(db)
    # Convert ObjectId to string
    for book in books:
        book['_id'] = str(book['_id'])
    return jsonify(books), 200

@bp.route('/books', methods=['POST'])
@login_required
@admin_required
def add_book():
    data = request.json
    title = data.get('title')
    author = data.get('author')
    category = data.get('category')
    total_copies = data.get('total_copies', 1)

    if not all([title, author, category]):
        return jsonify({'error': 'Missing fields'}), 400

    db = get_db()
    Book.create_book(db, title, author, category, total_copies)
    return jsonify({'message': 'Book added successfully'}), 201

@bp.route('/books/<book_id>', methods=['PUT'])
@login_required
@admin_required
def update_book(book_id):
    data = request.json
    db = get_db()
    book = Book.find_by_id(db, book_id)
    if not book:
        return jsonify({'error': 'Book not found'}), 404

    if 'title' in data:
        book['title'] = data['title']
    if 'author' in data:
        book['author'] = data['author']
    if 'category' in data:
        book['category'] = data['category']
    if 'total_copies' in data:
        book['total_copies'] = data['total_copies']
        # Adjust available if needed, but for simplicity

    return jsonify({'message': 'Book updated successfully'}), 200

@bp.route('/books/<book_id>', methods=['DELETE'])
@login_required
@admin_required
def delete_book(book_id):
    db = get_db()
    books = db['books']
    book = next((b for b in books if b['_id'] == book_id), None)
    if book:
        books.remove(book)
        return jsonify({'message': 'Book deleted successfully'}), 200
    return jsonify({'error': 'Book not found'}), 404

# Transaction routes
@bp.route('/issue/<book_id>', methods=['POST'])
@login_required
def issue_book(book_id):
    db = get_db()
    user_id = session['user_id']
    book = Book.find_by_id(db, book_id)
    if not book or book['available_copies'] <= 0:
        return jsonify({'error': 'Book not available'}), 400

    Transaction.issue_book(db, user_id, book_id)
    return jsonify({'message': 'Book issued successfully'}), 200

@bp.route('/return/<transaction_id>', methods=['POST'])
@login_required
def return_book(transaction_id):
    db = get_db()
    fine = Transaction.return_book(db, transaction_id)
    return jsonify({'message': 'Book returned successfully', 'fine': fine}), 200

@bp.route('/transactions', methods=['GET'])
@login_required
def get_transactions():
    db = get_db()
    user_id = session['user_id']
    transactions = Transaction.get_user_transactions(db, user_id)
    for t in transactions:
        t['_id'] = str(t['_id'])
        t['user_id'] = str(t['user_id'])
        t['book_id'] = str(t['book_id'])
        t['issue_date'] = t['issue_date'].isoformat()
        if t['return_date']:
            t['return_date'] = t['return_date'].isoformat()
        t['due_date'] = t['due_date'].isoformat()
    return jsonify(transactions), 200

# Dashboard
@bp.route('/dashboard', methods=['GET'])
@login_required
@admin_required
def dashboard():
    db = get_db()
    total_books = sum(book['total_copies'] for book in db.books.find())
    issued_books = len([t for t in db['transactions'] if t['return_date'] is None])
    available_books = total_books - issued_books
    return jsonify({
        'total_books': total_books,
        'issued_books': issued_books,
        'available_books': available_books
    }), 200
# Debug route to view all users (admin only)
@bp.route('/debug/users', methods=['GET'])
@login_required
@admin_required
def debug_users():
    db = get_db()
    return jsonify(db['users']), 200