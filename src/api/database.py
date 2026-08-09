# Location: src/api/database.py
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class GovernmentScheme(db.Model):
    __tablename__ = 'government_schemes'
    id = db.Column(db.Integer, primary_key=True)
    scheme_name = db.Column(db.String(300), nullable=False)
    ministry = db.Column(db.String(200))
    official_url = db.Column(db.String(500))
    category = db.Column(db.String(100))
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class UserQuery(db.Model):
    __tablename__ = 'user_queries'
    id = db.Column(db.Integer, primary_key=True)
    query_type = db.Column(db.String(50))   # 'job', 'url', 'message'
    input_data = db.Column(db.Text)
    prediction = db.Column(db.String(50))
    credibility_score = db.Column(db.Float)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)