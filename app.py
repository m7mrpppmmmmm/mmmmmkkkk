from flask import Flask, render_template, request, redirect, url_for, flash, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, login_user, logout_user, login_required, current_user
from models import db, User, Score
import os

app = Flask(__name__)
app.config['SECRET_KEY'] = 'snake_secret_key_123'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///snake_game.db'

db.init_app(app)
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

@app.route('/')
def index():
    if current_user.is_authenticated:
        return redirect(url_for('game'))
    return redirect(url_for('login'))

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        if User.query.filter_by(username=username).first():
            flash('اسم المستخدم موجود مسبقاً')
            return redirect(url_for('register'))
        new_user = User(username=username, password=password)
        db.session.add(new_user)
        db.session.commit()
        return redirect(url_for('login'))
    return render_template('register.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        user = User.query.filter_by(username=username).first()
        if user and user.password == password:
            login_user(user)
            return redirect(url_for('game'))
        flash('خطأ في اسم المستخدم أو كلمة المرور')
    return render_template('login.html')

@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('login'))

@app.route('/game')
@login_required
def game():
    top_scores = db.session.query(Score, User).join(User).order_by(Score.score.desc()).limit(5).all()
    return render_template('game.html', user=current_user, top_scores=top_scores)

@app.route('/save_score', methods=['POST'])
@login_required
def save_score():
    data = request.get_json()
    score_val = data.get('score')
    difficulty = data.get('difficulty')
    
    new_score = Score(user_id=current_user.id, score=score_val, difficulty=difficulty)
    db.session.add(new_score)
    
    if score_val > current_user.high_score:
        current_user.high_score = score_val
    
    db.session.commit()
    return jsonify({'status': 'success', 'high_score': current_user.high_score})

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(host='0.0.0.0', port=5000, debug=True)
