from flask import Flask, request, jsonify
from flask_cors import CORS
import os

app = Flask(__name__)
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'your-secret-key-here')

# Configure CORS
CORS(app, origins=["http://localhost:3000", "http://127.0.0.1:3000"])

# In-memory storage for demo
users = {}
transactions = []
budgets = []

@app.route("/")
def root():
    return jsonify({"message": "Personal Finance Tracker API", "version": "1.0.0"})

@app.route("/health")
def health_check():
    return jsonify({"status": "healthy", "message": "API is running on port 8000"})

@app.route("/auth/register", methods=["POST"])
def register():
    data = request.get_json()
    
    if data.get('email') in users:
        return jsonify({"detail": "Email already registered"}), 400
    
    user_id = len(users) + 1
    users[data.get('email')] = {
        "id": user_id,
        "email": data.get('email'),
        "username": data.get('username'),
        "password": data.get('password')  # In real app, this would be hashed
    }
    
    return jsonify({"message": "User created successfully", "user_id": user_id}), 200

@app.route("/auth/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    if email not in users or users[email]['password'] != password:
        return jsonify({"detail": "Incorrect email or password"}), 401
    
    # Simple token (in real app, use JWT)
    token = f"token_{users[email]['id']}"
    
    return jsonify({
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": users[email]['id'],
            "email": users[email]['email'],
            "username": users[email]['username']
        }
    }), 200

@app.route("/transactions", methods=["GET"])
def get_transactions():
    return jsonify({
        "transactions": transactions,
        "total": len(transactions)
    }), 200

@app.route("/transactions", methods=["POST"])
def create_transaction():
    data = request.get_json()
    transaction_id = len(transactions) + 1
    
    transaction = {
        "id": transaction_id,
        "amount": data.get('amount'),
        "description": data.get('description'),
        "category": data.get('category'),
        "transaction_type": data.get('transaction_type'),
        "date": data.get('date')
    }
    
    transactions.append(transaction)
    return jsonify(transaction), 200

@app.route("/analytics/summary", methods=["GET"])
def get_analytics_summary():
    total_income = sum(t['amount'] for t in transactions if t['transaction_type'] == 'income')
    total_expenses = sum(t['amount'] for t in transactions if t['transaction_type'] == 'expense')
    
    return jsonify({
        "total_income": total_income,
        "total_expenses": total_expenses,
        "net_balance": total_income - total_expenses,
        "total_transactions": len(transactions)
    }), 200

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=8000) 