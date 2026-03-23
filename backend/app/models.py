from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import uuid

class User:
    @staticmethod
    def create_user(db, name, email, password, role):
        hashed_password = generate_password_hash(password)
        user = {
            '_id': str(uuid.uuid4()),
            'name': name,
            'email': email,
            'password': hashed_password,
            'role': role
        }
        db['users'].append(user)
        return user

    @staticmethod
    def find_by_email(db, email):
        return next((u for u in db['users'] if u['email'] == email), None)

    @staticmethod
    def verify_password(hashed_password, password):
        return check_password_hash(hashed_password, password)

class Book:
    @staticmethod
    def create_book(db, title, author, category, total_copies):
        book = {
            '_id': str(uuid.uuid4()),
            'title': title,
            'author': author,
            'category': category,
            'total_copies': total_copies,
            'available_copies': total_copies
        }
        db['books'].append(book)
        return book

    @staticmethod
    def find_all(db):
        return db['books']

    @staticmethod
    def find_by_id(db, book_id):
        return next((b for b in db['books'] if b['_id'] == book_id), None)

    @staticmethod
    def search_books(db, query):
        return [b for b in db['books'] if query.lower() in b['title'].lower() or query.lower() in b['author'].lower() or query.lower() in b['category'].lower()]

class Transaction:
    DUE_DAYS = 14  # 14 days to return
    FINE_PER_DAY = 1  # $1 per day overdue

    @staticmethod
    def issue_book(db, user_id, book_id):
        issue_date = datetime.now()
        due_date = issue_date + timedelta(days=Transaction.DUE_DAYS)
        transaction = {
            '_id': str(uuid.uuid4()),
            'user_id': user_id,
            'book_id': book_id,
            'issue_date': issue_date,
            'due_date': due_date,
            'return_date': None,
            'fine': 0
        }
        # Decrease available copies
        book = Book.find_by_id(db, book_id)
        if book:
            book['available_copies'] -= 1
        db['transactions'].append(transaction)
        return transaction

    @staticmethod
    def return_book(db, transaction_id):
        transaction = next((t for t in db['transactions'] if t['_id'] == transaction_id), None)
        if transaction:
            return_date = datetime.now()
            fine = 0
            if return_date > transaction['due_date']:
                overdue_days = (return_date - transaction['due_date']).days
                fine = overdue_days * Transaction.FINE_PER_DAY
            transaction['return_date'] = return_date
            transaction['fine'] = fine
            # Increase available copies
            book = Book.find_by_id(db, transaction['book_id'])
            if book:
                book['available_copies'] += 1
            return fine
        return 0

    @staticmethod
    def get_user_transactions(db, user_id):
        return [t for t in db['transactions'] if t['user_id'] == user_id]

    @staticmethod
    def get_all_transactions(db):
        return db['transactions']