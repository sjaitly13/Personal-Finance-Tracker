from flask import Blueprint, request, jsonify
from sqlalchemy.orm import Session
from app.database.database import SessionLocal
from app.models.models import User
from app.auth.auth import get_password_hash, verify_password, create_access_token
from app.schemas.schemas import UserCreate, UserLogin

router = Blueprint('auth', __name__)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    user_data = UserCreate(**data)
    
    db = SessionLocal()
    try:
        # Check if user already exists
        existing_user = db.query(User).filter(User.email == user_data.email).first()
        if existing_user:
            return jsonify({"detail": "Email already registered"}), 400
        
        # Create new user
        hashed_password = get_password_hash(user_data.password)
        db_user = User(
            email=user_data.email,
            username=user_data.username,
            hashed_password=hashed_password
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        
        return jsonify({"message": "User created successfully", "user_id": db_user.id}), 200
    except Exception as e:
        db.rollback()
        return jsonify({"detail": str(e)}), 400
    finally:
        db.close()

@router.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    login_data = UserLogin(**data)
    
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == login_data.email).first()
        if not user or not verify_password(login_data.password, user.hashed_password):
            return jsonify({"detail": "Incorrect email or password"}), 401
        
        access_token = create_access_token(data={"sub": user.email})
        return jsonify({
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "email": user.email,
                "username": user.username
            }
        }), 200
    finally:
        db.close()

@router.route("/me", methods=["GET"])
def get_current_user():
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith('Bearer '):
        return jsonify({"detail": "Invalid authentication credentials"}), 401
    
    token = auth_header.split(' ')[1]
    try:
        user = get_current_user(token)
        return jsonify({
            "id": user.id,
            "email": user.email,
            "username": user.username
        }), 200
    except Exception as e:
        return jsonify({"detail": "Invalid token"}), 401 