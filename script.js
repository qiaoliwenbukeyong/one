const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const startBtn = document.getElementById('start-btn');

// Game Settings
const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;
const GAME_SPEED = 100; // ms

// Game State
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let snake = [];
let food = { x: 0, y: 0 };
let dx = 0;
let dy = 0;
let gameLoopId;
let isGameRunning = false;

// Initialize High Score
highScoreElement.textContent = highScore;

// Event Listeners
startBtn.addEventListener('click', startGame);
document.addEventListener('keydown', handleInput);

function startGame() {
    if (isGameRunning) return;
    
    resetGame();
    isGameRunning = true;
    overlay.classList.add('hidden');
    gameLoopId = setInterval(gameLoop, GAME_SPEED);
}

function resetGame() {
    score = 0;
    scoreElement.textContent = score;
    
    // Start in the middle
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    
    // Initial movement right
    dx = 1;
    dy = 0;
    
    placeFood();
}

function gameOver() {
    isGameRunning = false;
    clearInterval(gameLoopId);
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreElement.textContent = highScore;
        overlayTitle.textContent = "NEW HIGH SCORE!";
    } else {
        overlayTitle.textContent = "GAME OVER";
    }
    
    startBtn.textContent = "PLAY AGAIN";
    overlay.classList.remove('hidden');
}

function gameLoop() {
    update();
    draw();
}

function update() {
    // Move Snake
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    
    // Check Wall Collision
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        gameOver();
        return;
    }
    
    // Check Self Collision
    for (let i = 0; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }
    
    snake.unshift(head);
    
    // Check Food Collision
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        placeFood();
        // Don't pop tail, so snake grows
    } else {
        snake.pop();
    }
}

function draw() {
    // Clear Canvas
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw Food
    ctx.fillStyle = '#f43f5e';
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(
        food.x * GRID_SIZE + GRID_SIZE/2, 
        food.y * GRID_SIZE + GRID_SIZE/2, 
        GRID_SIZE/2 - 2, 
        0, 
        Math.PI * 2
    );
    ctx.fill();
    
    // Reset Shadow for Snake
    ctx.shadowBlur = 0;
    
    // Draw Snake
    snake.forEach((segment, index) => {
        // Head is brighter
        if (index === 0) {
            ctx.fillStyle = '#10b981';
            ctx.shadowColor = '#10b981';
            ctx.shadowBlur = 15;
        } else {
            ctx.fillStyle = '#059669';
            ctx.shadowBlur = 0;
        }
        
        ctx.fillRect(
            segment.x * GRID_SIZE + 1, 
            segment.y * GRID_SIZE + 1, 
            GRID_SIZE - 2, 
            GRID_SIZE - 2
        );
    });
    
    // Reset Shadow
    ctx.shadowBlur = 0;
}

function placeFood() {
    food = {
        x: Math.floor(Math.random() * TILE_COUNT),
        y: Math.floor(Math.random() * TILE_COUNT)
    };
    
    // Make sure food doesn't spawn on snake
    snake.forEach(segment => {
        if (segment.x === food.x && segment.y === food.y) {
            placeFood();
        }
    });
}

function handleInput(e) {
    if (!isGameRunning) {
        if (e.code === 'Space' || e.code === 'Enter') {
            startGame();
        }
        return;
    }
    
    switch(e.key) {
        case 'ArrowUp':
            if (dy !== 1) { dx = 0; dy = -1; }
            break;
        case 'ArrowDown':
            if (dy !== -1) { dx = 0; dy = 1; }
            break;
        case 'ArrowLeft':
            if (dx !== 1) { dx = -1; dy = 0; }
            break;
        case 'ArrowRight':
            if (dx !== -1) { dx = 1; dy = 0; }
            break;
    }
}
