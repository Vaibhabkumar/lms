from flask import Flask
from flask_cors import CORS
import os
from dotenv import load_dotenv

load_dotenv()

def create_app():
    app = Flask(__name__)
    app.secret_key = 'your_secret_key_here'  # Change this in production
    CORS(app, supports_credentials=True)  # Enable CORS with credentials

    # For demo, use in-memory storage instead of MongoDB
    app.db = {
        'users': [],
        'books': [],
        'transactions': []
    }

    # Import routes
    from app import routes
    app.register_blueprint(routes.bp)

    return app