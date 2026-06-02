// PAGE NAVIGATION
const homePage = document.getElementById('homePage');
const gamePage = document.getElementById('gamePage');
const startGameBtn = document.getElementById('startGameBtn');
const backToHomeBtn = document.getElementById('backToHomeBtn');

// Navigate to Game Page
startGameBtn.addEventListener('click', () => {
    homePage.classList.remove('active');
    gamePage.classList.add('active');
    resetGame(); // Reset game when coming to game page
});

// Navigate to Home Page
backToHomeBtn.addEventListener('click', () => {
    gamePage.classList.remove('active');
    homePage.classList.add('active');
    // Stop game if running
    if (gameRunning) {
        gameRunning = false;
        if (spawnTimer) clearInterval(spawnTimer);
        if (timerInterval) clearInterval(timerInterval);
        if (animationId) cancelAnimationFrame(animationId);
    }
});

// Get canvas elements
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game variables
let score = 0;
let lives = 5;
let combo = 0;
let gameRunning = false;
let animationId = null;

// Timer variables
let timeLeft = 60;
let timerInterval = null;

// Food items array
let foods = [];

// Load all images
const images = {
    apple: new Image(),
    avocado: new Image(),
    blueberry: new Image(),
    cake: new Image(),
    cherry: new Image(),
    lemon: new Image(),
    orange: new Image(),
    watermelon: new Image(),
    bomb: new Image(),
    face: new Image()
};

// Set image sources
images.apple.src = 'image/apple.png';
images.avocado.src = 'image/ava.png';
images.blueberry.src = 'image/blue.png';
images.cake.src = 'image/cake.png';
images.cherry.src = 'image/cherry.png';
images.lemon.src = 'image/lemo.png';
images.orange.src = 'image/orange.png';
images.watermelon.src = 'image/water.png';
images.bomb.src = 'image/bomb.png';
images.face.src = 'image/face.png';

// Track loaded images
let imagesLoaded = 0;
const totalImages = 10;
let allImagesLoaded = false;

// Check when all images are loaded
Object.values(images).forEach(img => {
    img.onload = () => {
        imagesLoaded++;
        console.log(`Loaded ${imagesLoaded}/${totalImages} images`);
        if (imagesLoaded === totalImages) {
            allImagesLoaded = true;
            console.log('All images loaded! 🎮');
        }
    };
    img.onerror = () => {
        console.error('Failed to load image:', img.src);
    };
});

// Food types with images and THEIR OWN neon colors for cut animation
const foodTypes = [
    { name: 'apple', points: 10, image: images.apple, width: 50, height: 50, isBomb: false, isFace: false, cutColor: '#ff0000' },
    { name: 'avocado', points: 15, image: images.avocado, width: 50, height: 50, isBomb: false, isFace: false, cutColor: '#00ff00' },
    { name: 'blueberry', points: 8, image: images.blueberry, width: 45, height: 45, isBomb: false, isFace: false, cutColor: '#0066ff' },
    { name: 'cake', points: 25, image: images.cake, width: 55, height: 55, isBomb: false, isFace: false, cutColor: '#ff66cc' },
    { name: 'cherry', points: 8, image: images.cherry, width: 40, height: 40, isBomb: false, isFace: false, cutColor: '#ff1100' },
    { name: 'lemon', points: 12, image: images.lemon, width: 45, height: 45, isBomb: false, isFace: false, cutColor: '#ffff00' },
    { name: 'orange', points: 12, image: images.orange, width: 50, height: 50, isBomb: false, isFace: false, cutColor: '#ff8800' },
    { name: 'watermelon', points: 30, image: images.watermelon, width: 55, height: 55, isBomb: false, isFace: false, cutColor: '#ff3366' },
    { name: 'bomb', points: 0, image: images.bomb, width: 45, height: 45, isBomb: true, isFace: false, cutColor: '#ff0000' },
    { name: 'face', points: 0, image: images.face, width: 50, height: 50, isBomb: false, isFace: true, cutColor: '#ff6600' }
];

// Cut particles
let particles = [];

// Bomb flash effect
let bombFlash = 0;

// Game over overlay
let showGameOver = false;

// Combo timer
let comboTimer = null;

// Game settings
const foodSpeed = 2.5;
const spawnInterval = 700;
let spawnTimer = null;

// Knife trail with neon colors
let knifeTrail = [];

// Flag to prevent multiple cuts in one click
let isCutting = false;

// Update timer display
function updateTimerDisplay() {
    const timerFill = document.getElementById('timerFill');
    const timerText = document.getElementById('timerText');
    
    const percentage = (timeLeft / 60) * 100;
    timerFill.style.width = `${percentage}%`;
    timerText.textContent = `${Math.ceil(timeLeft)}s`;
    
    if (timeLeft <= 10) {
        timerFill.classList.add('warning');
    } else {
        timerFill.classList.remove('warning');
    }
}

// Start timer
function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    
    timerInterval = setInterval(() => {
        if (!gameRunning) return;
        
        if (timeLeft > 0) {
            timeLeft -= 0.1;
            updateTimerDisplay();
            
            if (timeLeft <= 0) {
                timeLeft = 0;
                updateTimerDisplay();
                gameWin();
            }
        }
    }, 100);
}

// WIN GAME
function gameWin() {
    if (!gameRunning) return;
    gameRunning = false;
    
    if (spawnTimer) clearInterval(spawnTimer);
    if (timerInterval) clearInterval(timerInterval);
    if (animationId) cancelAnimationFrame(animationId);
    
    showWinMessage();
}

// Show Win message
function showWinMessage() {
    if (showGameOver) return;
    showGameOver = true;
    
    createConfetti();
    
    const overlay = document.createElement('div');
    overlay.id = 'winOverlay';
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.backgroundColor = 'rgba(30,30,46,0.95)';
    overlay.style.display = 'flex';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    overlay.style.zIndex = '1000';
    overlay.style.flexDirection = 'column';
    
    const messageBox = document.createElement('div');
    messageBox.style.backgroundColor = '#1E1E2E';
    messageBox.style.padding = '25px 35px';
    messageBox.style.borderRadius = '20px';
    messageBox.style.textAlign = 'center';
    messageBox.style.maxWidth = '350px';
    messageBox.style.border = `2px solid #7FFF00`;
    messageBox.style.boxShadow = `0 0 30px rgba(127,255,0,0.3)`;
    
    messageBox.innerHTML = `
        <div style="font-size: 50px; margin-bottom: 5px;">🎉🏆</div>
        <div style="font-size: 28px; font-weight: bold; color: #7FFF00; margin-bottom: 8px; text-shadow: 0 0 10px rgba(127,255,0,0.3);">VICTORY!</div>
        <div style="font-size: 14px; color: #FFA500; margin-bottom: 12px;">
            You survived 60 seconds!
        </div>
        <div style="font-size: 20px; font-weight: bold; color: #FF4D6D; margin-bottom: 12px;">
            Score: ${score}
        </div>
        <div style="font-size: 13px; color: #FFA500; margin-bottom: 15px; font-style: italic; min-height: 50px;" id="typingMessage">
        </div>
    `;
    
    const playAgainBtn = document.createElement('button');
    playAgainBtn.textContent = 'Play Again 🔄';
    playAgainBtn.style.padding = '10px 25px';
    playAgainBtn.style.fontSize = '16px';
    playAgainBtn.style.background = 'linear-gradient(135deg, #FF4D6D 0%, #FFA500 100%)';
    playAgainBtn.style.color = 'white';
    playAgainBtn.style.border = 'none';
    playAgainBtn.style.borderRadius = '50px';
    playAgainBtn.style.cursor = 'pointer';
    playAgainBtn.style.marginTop = '5px';
    playAgainBtn.style.fontWeight = 'bold';
    playAgainBtn.style.boxShadow = '0 5px 15px rgba(255,77,109,0.3)';
    
    playAgainBtn.onmouseover = () => {
        playAgainBtn.style.transform = 'scale(1.05)';
    };
    playAgainBtn.onmouseout = () => {
        playAgainBtn.style.transform = 'scale(1)';
    };
    
    playAgainBtn.onclick = () => {
        document.body.removeChild(overlay);
        resetGame();
        startGame();
    };
    
    messageBox.appendChild(playAgainBtn);
    overlay.appendChild(messageBox);
    document.body.appendChild(overlay);
    
    const messageText = "Yes you win but... The food would like to remind you that THEY HAVE DREAMS TOO 😔✨";
    const typingDiv = document.getElementById('typingMessage');
    typingDiv.style.color = '#7FFF00';
    let i = 0;
    
    function typeWriter() {
        if (i < messageText.length) {
            typingDiv.innerHTML += messageText.charAt(i);
            i++;
            setTimeout(typeWriter, 50);
        }
    }
    
    typeWriter();
}

// Create confetti effect
function createConfetti() {
    const colors = ['#FF4D6D', '#7FFF00', '#FFA500', '#ffffff', '#ff66cc', '#00ccff'];
    for (let i = 0; i < 100; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-10px';
        confetti.style.borderRadius = '2px';
        confetti.style.zIndex = '999';
        confetti.style.pointerEvents = 'none';
        document.body.appendChild(confetti);
        
        const animation = confetti.animate([
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(${window.innerHeight + 50}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
        ], {
            duration: 2000 + Math.random() * 1000,
            easing: 'linear'
        });
        
        animation.onfinish = () => confetti.remove();
    }
}

// Draw food from image
function drawFood(food) {
    const x = food.x;
    const y = food.y;
    const type = food.type;
    
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 5;
    
    if (type.image && type.image.complete && allImagesLoaded) {
        try {
            ctx.drawImage(type.image, x, y, type.width, type.height);
            
            if (!type.isBomb && !type.isFace) {
                ctx.beginPath();
                ctx.rect(x + 5, y + 5, 15, 15);
                ctx.fillStyle = 'rgba(255,255,255,0.2)';
                ctx.fill();
            }
            
            if (type.isBomb) {
                ctx.beginPath();
                ctx.arc(x + type.width/2, y + type.height/2, 30, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255,0,0,0.1)';
                ctx.fill();
            }
        } catch(e) {
            console.log('Error drawing image');
        }
    }
    
    ctx.font = 'bold 12px Arial';
    ctx.fillStyle = type.isBomb ? '#ff0000' : (type.isFace ? '#FFA500' : 'white');
    ctx.shadowBlur = 2;
    ctx.fillText(type.name, x + 8, y + 65);
    
    ctx.restore();
}

// Show bomb flash effect
function showBombFlash() {
    bombFlash = 1;
    canvas.style.transition = 'background-color 0.1s';
    canvas.style.backgroundColor = '#FF4D6D';
    setTimeout(() => {
        canvas.style.backgroundColor = '';
    }, 200);
    
    canvas.style.transform = 'translate(5px, 5px)';
    setTimeout(() => {
        canvas.style.transform = 'translate(-5px, -5px)';
    }, 50);
    setTimeout(() => {
        canvas.style.transform = 'translate(0, 0)';
    }, 100);
}

// Show Game Over message
function showGameOverMessage(reason = 'lives') {
    if (showGameOver) return;
    showGameOver = true;
    
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.backgroundColor = 'rgba(30,30,46,0.95)';
    overlay.style.display = 'flex';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    overlay.style.zIndex = '1000';
    overlay.style.flexDirection = 'column';
    
    const messageBox = document.createElement('div');
    messageBox.style.backgroundColor = '#1E1E2E';
    messageBox.style.padding = '40px';
    messageBox.style.borderRadius = '20px';
    messageBox.style.textAlign = 'center';
    messageBox.style.maxWidth = '400px';
    messageBox.style.border = `2px solid #FFA500`;
    messageBox.style.boxShadow = `0 0 30px rgba(255,77,109,0.3)`;
    
    let messageHTML = '';
    if (reason === 'face') {
        messageHTML = `
            <div style="font-size: 60px; margin-bottom: 20px;">😱</div>
            <div style="font-size: 24px; font-weight: bold; color: #FF4D6D; margin-bottom: 15px;">GAME OVER</div>
            <div style="font-size: 16px; color: white; margin-bottom: 20px;">
                Seriously Bro?<br>Did you actually see the emoji as food? 😪
            </div>
            <div style="font-size: 20px; font-weight: bold; color: #7FFF00; margin-bottom: 10px;">
                Final Score: ${score}
            </div>
        `;
    } else {
        messageHTML = `
            <div style="font-size: 60px; margin-bottom: 20px;">💀</div>
            <div style="font-size: 28px; font-weight: bold; color: #FF4D6D; margin-bottom: 20px;">GAME OVER</div>
            <div style="font-size: 24px; font-weight: bold; color: #7FFF00; margin-bottom: 10px;">
                Score: ${score}
            </div>
        `;
    }
    
    messageBox.innerHTML = messageHTML;
    
    const restartBtn = document.createElement('button');
    restartBtn.textContent = 'Play Again 🔄';
    restartBtn.style.padding = '12px 30px';
    restartBtn.style.fontSize = '16px';
    restartBtn.style.background = 'linear-gradient(135deg, #FF4D6D 0%, #FFA500 100%)';
    restartBtn.style.color = 'white';
    restartBtn.style.border = 'none';
    restartBtn.style.borderRadius = '50px';
    restartBtn.style.cursor = 'pointer';
    restartBtn.style.marginTop = '20px';
    restartBtn.style.fontWeight = 'bold';
    restartBtn.style.boxShadow = '0 5px 15px rgba(255,77,109,0.3)';
    
    restartBtn.onmouseover = () => {
        restartBtn.style.transform = 'scale(1.05)';
    };
    restartBtn.onmouseout = () => {
        restartBtn.style.transform = 'scale(1)';
    };
    
    restartBtn.onclick = () => {
        document.body.removeChild(overlay);
        resetGame();
        startGame();
    };
    
    messageBox.appendChild(restartBtn);
    overlay.appendChild(messageBox);
    document.body.appendChild(overlay);
}

// Initialize game
function init() {
    score = 0;
    lives = 5;
    combo = 0;
    timeLeft = 60;
    foods = [];
    particles = [];
    knifeTrail = [];
    bombFlash = 0;
    showGameOver = false;
    isCutting = false;
    updateDisplay();
    updateTimerDisplay();
    
    if (comboTimer) clearTimeout(comboTimer);
    if (timerInterval) clearInterval(timerInterval);
}

// Update display
function updateDisplay() {
    document.getElementById('score').textContent = score;
    document.getElementById('lives').textContent = lives;
    document.getElementById('combo').textContent = combo;
}

// Spawn new food
function spawnFood() {
    if (!gameRunning) return;
    
    let random = Math.random();
    let foodType;
    
    if (random < 0.7) {
        const foodIndex = Math.floor(Math.random() * 8);
        foodType = foodTypes[foodIndex];
    } else if (random < 0.9) {
        foodType = foodTypes[8];
    } else {
        foodType = foodTypes[9];
    }
    
    let attempts = 0;
    let x;
    let overlapping;
    
    do {
        x = Math.random() * (canvas.width - foodType.width - 20) + 10;
        overlapping = false;
        
        for (let food of foods) {
            if (Math.abs(food.x - x) < foodType.width + 15) {
                overlapping = true;
                break;
            }
        }
        attempts++;
        if (attempts > 50) break;
    } while (overlapping);
    
    foods.push({
        x: x,
        y: 30,
        type: foodType,
        width: foodType.width,
        height: foodType.height,
        cut: false
    });
}

// Cut food
function cutFood(index, mouseX, mouseY) {
    const food = foods[index];
    if (food.cut) return;
    
    if (food.type.isBomb) {
        food.cut = true;
        lives--;
        combo = 0;
        if (comboTimer) clearTimeout(comboTimer);
        updateDisplay();
        showBombFlash();
        
        setTimeout(() => {
            const idx = foods.indexOf(food);
            if (idx !== -1) foods.splice(idx, 1);
        }, 50);
        
        if (lives <= 0) {
            gameOver('lives');
        }
        return;
    }
    
    if (food.type.isFace) {
        food.cut = true;
        
        setTimeout(() => {
            const idx = foods.indexOf(food);
            if (idx !== -1) foods.splice(idx, 1);
        }, 50);
        
        gameOver('face');
        return;
    }
    
    food.cut = true;
    
    let pointsEarned = food.type.points;
    if (combo > 0) {
        pointsEarned += Math.floor(combo * 2);
    }
    score += pointsEarned;
    
    combo++;
    if (comboTimer) clearTimeout(comboTimer);
    comboTimer = setTimeout(() => {
        combo = 0;
        updateDisplay();
    }, 2000);
    
    const foodColor = food.type.cutColor;
    for (let i = 0; i < 25; i++) {
        particles.push({
            x: food.x + food.width/2,
            y: food.y + food.height/2,
            vx: (Math.random() - 0.5) * 12,
            vy: (Math.random() - 0.5) * 12,
            life: 1,
            color: foodColor,
            size: Math.random() * 6 + 2
        });
    }
    
    setTimeout(() => {
        const index2 = foods.indexOf(food);
        if (index2 !== -1) foods.splice(index2, 1);
    }, 100);
    
    updateDisplay();
    showCutMark(mouseX, mouseY, foodColor);
}

function showCutMark(x, y, color) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 10);
    ctx.lineTo(x + 10, y + 10);
    ctx.moveTo(x + 10, y - 10);
    ctx.lineTo(x - 10, y + 10);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
}

// Add knife trail with NEON COLORS
function addKnifeTrail(x, y) {
    const neonColors = ['#FF4D6D', '#7FFF00', '#FFA500', '#ff66cc', '#00ffcc'];
    const randomColor = neonColors[Math.floor(Math.random() * neonColors.length)];
    knifeTrail.push({ x: x, y: y, life: 0.5, color: randomColor });
    if (knifeTrail.length > 15) knifeTrail.shift();
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#2a2a3e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = '#FFA500';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 50) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }
    
    if (bombFlash > 0) {
        ctx.fillStyle = `rgba(255, 77, 109, ${bombFlash * 0.5})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        bombFlash -= 0.05;
    }
    
    foods.forEach(food => {
        if (!food.cut) {
            drawFood(food);
        }
    });
    
    particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life -= 0.02;
        
        ctx.fillStyle = particle.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = particle.color;
        ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
        
        if (particle.life <= 0) {
            particles.splice(index, 1);
        }
    });
    ctx.shadowBlur = 0;
    
    // Draw knife trail with NEON COLORS and GLOW
    if (knifeTrail.length > 1) {
        ctx.beginPath();
        for (let i = 0; i < knifeTrail.length; i++) {
            const point = knifeTrail[i];
            ctx.strokeStyle = point.color;
            ctx.lineWidth = 5;
            ctx.shadowBlur = 8;
            ctx.shadowColor = point.color;
            if (i === 0) {
                ctx.moveTo(point.x, point.y);
            } else {
                ctx.lineTo(point.x, point.y);
            }
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
    }
    
    knifeTrail.forEach(point => {
        point.life -= 0.05;
    });
    knifeTrail = knifeTrail.filter(point => point.life > 0);
}

function update() {
    if (!gameRunning) return;
    
    for (let i = 0; i < foods.length; i++) {
        foods[i].y += foodSpeed;
        
        if (foods[i].y + foods[i].height > canvas.height) {
            const food = foods[i];
            
            if (!food.type.isBomb && !food.type.isFace) {
                lives--;
                combo = 0;
                if (comboTimer) clearTimeout(comboTimer);
                updateDisplay();
                
                if (lives <= 0) {
                    gameOver('lives');
                    return;
                }
            }
            
            foods.splice(i, 1);
            i--;
        }
    }
}

function gameOver(reason = 'lives') {
    if (!gameRunning) return;
    gameRunning = false;
    
    if (spawnTimer) clearInterval(spawnTimer);
    if (timerInterval) clearInterval(timerInterval);
    if (animationId) cancelAnimationFrame(animationId);
    
    setTimeout(() => {
        showGameOverMessage(reason);
    }, 100);
}

function startGame() {
    if (gameRunning) return;
    
    init();
    gameRunning = true;
    
    if (spawnTimer) clearInterval(spawnTimer);
    if (timerInterval) clearInterval(timerInterval);
    
    spawnTimer = setInterval(() => {
        if (gameRunning) spawnFood();
    }, spawnInterval);
    
    startTimer();
    gameLoop();
}

function resetGame() {
    if (gameRunning) {
        gameRunning = false;
        if (spawnTimer) clearInterval(spawnTimer);
        if (timerInterval) clearInterval(timerInterval);
        if (animationId) cancelAnimationFrame(animationId);
    }
    init();
    foods = [];
    particles = [];
    knifeTrail = [];
    bombFlash = 0;
    draw();
    updateDisplay();
    updateTimerDisplay();
}

function gameLoop() {
    update();
    draw();
    
    if (gameRunning) {
        animationId = requestAnimationFrame(gameLoop);
    }
}

canvas.addEventListener('click', (e) => {
    if (!gameRunning) return;
    if (isCutting) return;
    isCutting = true;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    let clickX = (e.clientX - rect.left) * scaleX;
    let clickY = (e.clientY - rect.top) * scaleY;
    
    addKnifeTrail(clickX, clickY);
    
    let cutIndex = -1;
    for (let i = foods.length - 1; i >= 0; i--) {
        const food = foods[i];
        if (!food.cut && 
            clickX > food.x && 
            clickX < food.x + food.width && 
            clickY > food.y && 
            clickY < food.y + food.height) {
            cutIndex = i;
            break;
        }
    }
    
    if (cutIndex !== -1) {
        cutFood(cutIndex, clickX, clickY);
    }
    
    setTimeout(() => {
        isCutting = false;
    }, 100);
});

canvas.addEventListener('mousemove', (e) => {
    if (!gameRunning) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    let mouseX = (e.clientX - rect.left) * scaleX;
    let mouseY = (e.clientY - rect.top) * scaleY;
    
    addKnifeTrail(mouseX, mouseY);
});

document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('resetBtn').addEventListener('click', resetGame);

draw();