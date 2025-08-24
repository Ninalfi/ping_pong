const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game settings
const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 90;
const BALL_RADIUS = 10;
const PLAYER_X = 30;
const AI_X = canvas.width - 30 - PADDLE_WIDTH;
const PADDLE_SPEED = 6;
const AI_SPEED = 4;

// State
let playerY = (canvas.height - PADDLE_HEIGHT) / 2;
let aiY = (canvas.height - PADDLE_HEIGHT) / 2;
let ballX = canvas.width / 2;
let ballY = canvas.height / 2;
let ballVelX = Math.random() > 0.5 ? 5 : -5;
let ballVelY = (Math.random() - 0.5) * 6;
let playerScore = 0;
let aiScore = 0;

function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawCircle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
}

function drawText(text, x, y, color) {
    ctx.fillStyle = color;
    ctx.font = "40px Arial";
    ctx.fillText(text, x, y);
}

function resetBall() {
    ballX = canvas.width / 2;
    ballY = canvas.height / 2;
    ballVelX = Math.random() > 0.5 ? 5 : -5;
    ballVelY = (Math.random() - 0.5) * 6;
}

function draw() {
    // Clear
    drawRect(0, 0, canvas.width, canvas.height, "#222");

    // Net
    for (let i = 0; i < canvas.height; i += 30) {
        drawRect(canvas.width / 2 - 1, i, 2, 20, "#666");
    }

    // Paddles
    drawRect(PLAYER_X, playerY, PADDLE_WIDTH, PADDLE_HEIGHT, "#00e6e6");
    drawRect(AI_X, aiY, PADDLE_WIDTH, PADDLE_HEIGHT, "#ff6363");

    // Ball
    drawCircle(ballX, ballY, BALL_RADIUS, "#fff");

    // Scores
    drawText(playerScore, canvas.width / 4, 50, "#00e6e6");
    drawText(aiScore, 3 * canvas.width / 4, 50, "#ff6363");
}

function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
}

// Mouse controls for player
canvas.addEventListener('mousemove', function(e) {
    const rect = canvas.getBoundingClientRect();
    let mouseY = e.clientY - rect.top;
    playerY = clamp(mouseY - PADDLE_HEIGHT / 2, 0, canvas.height - PADDLE_HEIGHT);
});

function update() {
    // Ball movement
    ballX += ballVelX;
    ballY += ballVelY;

    // Wall collision
    if (ballY - BALL_RADIUS < 0) {
        ballY = BALL_RADIUS;
        ballVelY = -ballVelY;
    } else if (ballY + BALL_RADIUS > canvas.height) {
        ballY = canvas.height - BALL_RADIUS;
        ballVelY = -ballVelY;
    }

    // Paddle collision (Player)
    if (
        ballX - BALL_RADIUS < PLAYER_X + PADDLE_WIDTH &&
        ballY > playerY &&
        ballY < playerY + PADDLE_HEIGHT &&
        ballVelX < 0
    ) {
        ballX = PLAYER_X + PADDLE_WIDTH + BALL_RADIUS;
        ballVelX = -ballVelX;
        // Add some effect based on paddle movement
        let hitPoint = (ballY - (playerY + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
        ballVelY = hitPoint * 5;
    }

    // Paddle collision (AI)
    if (
        ballX + BALL_RADIUS > AI_X &&
        ballY > aiY &&
        ballY < aiY + PADDLE_HEIGHT &&
        ballVelX > 0
    ) {
        ballX = AI_X - BALL_RADIUS;
        ballVelX = -ballVelX;
        let hitPoint = (ballY - (aiY + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
        ballVelY = hitPoint * 5;
    }

    // AI paddle movement (simple tracking)
    let aiCenter = aiY + PADDLE_HEIGHT / 2;
    if (ballY < aiCenter - 10) {
        aiY -= AI_SPEED;
    } else if (ballY > aiCenter + 10) {
        aiY += AI_SPEED;
    }
    aiY = clamp(aiY, 0, canvas.height - PADDLE_HEIGHT);

    // Scoring
    if (ballX - BALL_RADIUS < 0) {
        aiScore++;
        resetBall();
    } else if (ballX + BALL_RADIUS > canvas.width) {
        playerScore++;
        resetBall();
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Start game
gameLoop();