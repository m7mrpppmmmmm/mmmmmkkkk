const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const difficultySelect = document.getElementById('difficulty');
const startBtn = document.getElementById('startBtn');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let score = 0;
let dx = 0;
let dy = 0;
let snake = [{x: 10, y: 10}];
let food = {x: 5, y: 5};
let gameLoop = null;
let isGameOver = false;

const speeds = {
    easy: 150,
    medium: 100,
    hard: 60
};

function initGame() {
    snake = [{x: 10, y: 10}];
    generateFood();
    score = 0;
    dx = 1;
    dy = 0;
    isGameOver = false;
    scoreElement.innerText = score;
    if (gameLoop) clearInterval(gameLoop);
    
    const speed = speeds[difficultySelect.value];
    gameLoop = setInterval(draw, speed);
}

function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    // Ensure food doesn't spawn on snake
    snake.forEach(part => {
        if (part.x === food.x && part.y === food.y) generateFood();
    });
}

function draw() {
    moveSnake();
    if (checkGameOver()) {
        handleGameOver();
        return;
    }
    
    // Clear canvas
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw food
    ctx.fillStyle = '#ff4444';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
    
    // Draw snake
    ctx.fillStyle = '#4CAF50';
    snake.forEach((part, index) => {
        if (index === 0) ctx.fillStyle = '#81C784'; // Head
        else ctx.fillStyle = '#4CAF50';
        ctx.fillRect(part.x * gridSize, part.y * gridSize, gridSize - 2, gridSize - 2);
    });
}

function moveSnake() {
    const head = {x: snake[0].x + dx, y: snake[0].y + dy};
    snake.unshift(head);
    
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.innerText = score;
        generateFood();
    } else {
        snake.pop();
    }
}

function checkGameOver() {
    const head = snake[0];
    
    // Wall collision
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) return true;
    
    // Self collision
    for (let i = 1; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) return true;
    }
    
    return false;
}

function handleGameOver() {
    clearInterval(gameLoop);
    isGameOver = true;
    alert('انتهت اللعبة! نتيجتك: ' + score);
    
    // Save score to server
    fetch('/save_score', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            score: score,
            difficulty: difficultySelect.value
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            highScoreElement.innerText = data.high_score;
        }
    });
}

document.addEventListener('keydown', (e) => {
    switch(e.key) {
        case 'ArrowUp': if (dy === 0) { dx = 0; dy = -1; } break;
        case 'ArrowDown': if (dy === 0) { dx = 0; dy = 1; } break;
        case 'ArrowLeft': if (dx === 0) { dx = -1; dy = 0; } break;
        case 'ArrowRight': if (dx === 0) { dx = 1; dy = 0; } break;
    }
});

startBtn.addEventListener('click', initGame);
