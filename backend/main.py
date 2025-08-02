from flask import Flask, request, jsonify
from flask_cors import CORS
from app.database.database import engine
from app.models import models
from app.auth.auth import create_access_token, get_current_user
from app.routes import auth, transactions, budgets, analytics
import os

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = Flask(__name__)
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'your-secret-key-here')

# Configure CORS
CORS(app, origins=["http://localhost:3000", "https://your-frontend-domain.vercel.app"])

# Include routes
app.register_blueprint(auth.router, url_prefix='/auth')
app.register_blueprint(transactions.router, url_prefix='/transactions')
app.register_blueprint(budgets.router, url_prefix='/budgets')
app.register_blueprint(analytics.router, url_prefix='/analytics')

@app.route("/")
def root():
    return jsonify({"message": "Personal Finance Tracker API", "version": "1.0.0"})

@app.route("/health")
def health_check():
    return jsonify({"status": "healthy", "message": "API is running on port 8003"})

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=8003) 