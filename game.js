const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const killCountElement = document.getElementById('killCount');
const gameTimeElement = document.getElementById('gameTime');
const specialGaugeElement = document.getElementById('specialGauge');
const gaugeTextElement = document.getElementById('gaugeText');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScoreElement = document.getElementById('finalScore');

// ゲーム状態
let gameRunning = true;
let score = 0;
let lives = 3;
let killCount = 0;
let gameStartTime = Date.now();
let gameTime = 0;

// 必殺技システム
let specialGauge = 0;
const maxSpecialGauge = 100;
let specialBullets = [];

// プレイヤー
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 50,
    width: 50,
    height: 30,
    speed: 5
};

// 弾丸
let bullets = [];
let enemyBullets = [];

// インベーダー
let invaders = [];
const invaderRows = 5;
const invaderCols = 10;
let invaderDirection = 1;
let invaderSpeed = 0.5;

// キー入力
const keys = {};

// イベントリスナー
document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

// インベーダーを初期化
function initInvaders() {
    invaders = [];
    for (let row = 0; row < invaderRows; row++) {
        for (let col = 0; col < invaderCols; col++) {
            invaders.push({
                x: col * 70 + 50,
                y: row * 50 + 50,
                width: 40,
                height: 30,
                alive: true,
                type: row < 2 ? 1 : (row < 4 ? 2 : 3)
            });
        }
    }
}

// プレイヤーを描画
function drawPlayer() {
    ctx.fillStyle = '#00ff00';
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // 砲台の詳細を描画
    ctx.fillRect(player.x + 20, player.y - 10, 10, 15);
}

// インベーダーを描画
function drawInvaders() {
    invaders.forEach(invader => {
        if (invader.alive) {
            // インベーダーのタイプによって色を変更
            switch(invader.type) {
                case 1:
                    ctx.fillStyle = '#ff0000';
                    break;
                case 2:
                    ctx.fillStyle = '#ffff00';
                    break;
                case 3:
                    ctx.fillStyle = '#00ffff';
                    break;
            }
            ctx.fillRect(invader.x, invader.y, invader.width, invader.height);
            
            // インベーダーの詳細を描画
            ctx.fillStyle = '#000';
            ctx.fillRect(invader.x + 5, invader.y + 5, 5, 5);
            ctx.fillRect(invader.x + 30, invader.y + 5, 5, 5);
            ctx.fillRect(invader.x + 15, invader.y + 15, 10, 5);
        }
    });
}

// 弾丸を描画
function drawBullets() {
    // 通常弾丸
    ctx.fillStyle = '#ffffff';
    bullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
    
    // 必殺技弾丸
    ctx.fillStyle = '#ffaa00';
    specialBullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        // エフェクト描画
        ctx.fillStyle = '#ffff00';
        ctx.fillRect(bullet.x + 2, bullet.y + 2, bullet.width - 4, bullet.height - 4);
        ctx.fillStyle = '#ffaa00';
    });
    
    // 敵弾丸
    ctx.fillStyle = '#ff0000';
    enemyBullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
}

// プレイヤーを更新
function updatePlayer() {
    if (keys['ArrowLeft'] && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }
    if (keys['Space']) {
        shoot();
        keys['Space'] = false; // 連射を防ぐ
    }
    if (keys['ShiftLeft'] || keys['ShiftRight']) {
        if (specialGauge >= maxSpecialGauge) {
            shootSpecial();
            keys['ShiftLeft'] = false;
            keys['ShiftRight'] = false;
        }
    }
}

// 弾丸を発射
function shoot() {
    bullets.push({
        x: player.x + player.width / 2 - 2,
        y: player.y,
        width: 4,
        height: 10,
        speed: 7
    });
}

// 必殺技を発射
function shootSpecial() {
    // 3方向に広がる大きな弾を発射
    for (let i = -1; i <= 1; i++) {
        specialBullets.push({
            x: player.x + player.width / 2 - 5,
            y: player.y,
            width: 10,
            height: 20,
            speed: 10,
            angle: i * 0.3 // 角度
        });
    }
    specialGauge = 0;
    updateSpecialGauge();
}

// 弾丸を更新
function updateBullets() {
    // プレイヤーの弾丸
    bullets = bullets.filter(bullet => {
        bullet.y -= bullet.speed;
        return bullet.y > 0;
    });

    // 必殺技弾丸
    specialBullets = specialBullets.filter(bullet => {
        bullet.y -= bullet.speed;
        bullet.x += Math.sin(bullet.angle) * bullet.speed;
        return bullet.y > 0 && bullet.x > 0 && bullet.x < canvas.width;
    });

    // 敵の弾丸
    enemyBullets = enemyBullets.filter(bullet => {
        bullet.y += bullet.speed;
        return bullet.y < canvas.height;
    });
}

// インベーダーを更新
function updateInvaders() {
    let hitEdge = false;
    
    invaders.forEach(invader => {
        if (invader.alive) {
            invader.x += invaderSpeed * invaderDirection;
            if (invader.x <= 0 || invader.x >= canvas.width - invader.width) {
                hitEdge = true;
            }
        }
    });

    if (hitEdge) {
        invaderDirection *= -1;
        invaders.forEach(invader => {
            if (invader.alive) {
                invader.y += 15;
            }
        });
        invaderSpeed += 0.1;
    }

    // ランダムに敵の弾丸を発射
    if (Math.random() < 0.02) {
        const aliveInvaders = invaders.filter(inv => inv.alive);
        if (aliveInvaders.length > 0) {
            const shooter = aliveInvaders[Math.floor(Math.random() * aliveInvaders.length)];
            enemyBullets.push({
                x: shooter.x + shooter.width / 2 - 2,
                y: shooter.y + shooter.height,
                width: 4,
                height: 10,
                speed: 3
            });
        }
    }
}

// 衝突判定
function checkCollisions() {
    // プレイヤーの弾丸とインベーダー
    bullets.forEach((bullet, bulletIndex) => {
        invaders.forEach(invader => {
            if (invader.alive && 
                bullet.x < invader.x + invader.width &&
                bullet.x + bullet.width > invader.x &&
                bullet.y < invader.y + invader.height &&
                bullet.y + bullet.height > invader.y) {
                
                invader.alive = false;
                bullets.splice(bulletIndex, 1);
                score += invader.type * 10;
                killCount++;
                
                // 必殺技ゲージ増加
                specialGauge = Math.min(maxSpecialGauge, specialGauge + 5);
                
                updateScore();
                updateKillCount();
                updateSpecialGauge();
            }
        });
    });

    // 必殺技弾丸とインベーダー
    specialBullets.forEach((bullet, bulletIndex) => {
        invaders.forEach(invader => {
            if (invader.alive && 
                bullet.x < invader.x + invader.width &&
                bullet.x + bullet.width > invader.x &&
                bullet.y < invader.y + invader.height &&
                bullet.y + bullet.height > invader.y) {
                
                invader.alive = false;
                score += invader.type * 15; // 必殺技は高得点
                killCount++;
                
                updateScore();
                updateKillCount();
            }
        });
    });

    // 敵の弾丸とプレイヤー
    enemyBullets.forEach((bullet, bulletIndex) => {
        if (bullet.x < player.x + player.width &&
            bullet.x + bullet.width > player.x &&
            bullet.y < player.y + player.height &&
            bullet.y + bullet.height > player.y) {
            
            enemyBullets.splice(bulletIndex, 1);
            lives--;
            updateLives();
            
            if (lives <= 0) {
                gameOver();
            }
        }
    });

    // インベーダーがプレイヤーに到達
    invaders.forEach(invader => {
        if (invader.alive && invader.y + invader.height >= player.y) {
            gameOver();
        }
    });
}

// スコア更新
function updateScore() {
    scoreElement.textContent = score;
}

// ライフ更新
function updateLives() {
    livesElement.textContent = lives;
}

// 撃破数更新
function updateKillCount() {
    killCountElement.textContent = killCount;
}

// 必殺技ゲージ更新
function updateSpecialGauge() {
    const percentage = (specialGauge / maxSpecialGauge) * 100;
    specialGaugeElement.style.width = percentage + '%';
    gaugeTextElement.textContent = Math.floor(percentage) + '%';
    
    if (percentage >= 100) {
        gaugeTextElement.textContent = 'READY!';
    }
}

// ゲーム時間更新
function updateGameTime() {
    gameTime = Math.floor((Date.now() - gameStartTime) / 1000);
    gameTimeElement.textContent = gameTime;
    
    // 時間経過でもゲージが増加
    if (gameTime > 0 && gameTime % 10 === 0 && specialGauge < maxSpecialGauge) {
        specialGauge = Math.min(maxSpecialGauge, specialGauge + 2);
        updateSpecialGauge();
    }
}

// ゲームオーバー
function gameOver() {
    gameRunning = false;
    finalScoreElement.textContent = score;
    gameOverScreen.style.display = 'block';
}

// ゲーム再開
function restartGame() {
    gameRunning = true;
    score = 0;
    lives = 3;
    killCount = 0;
    specialGauge = 0;
    gameStartTime = Date.now();
    gameTime = 0;
    bullets = [];
    enemyBullets = [];
    specialBullets = [];
    invaderSpeed = 0.5;
    invaderDirection = 1;
    player.x = canvas.width / 2 - 25;
    
    updateScore();
    updateLives();
    updateKillCount();
    updateSpecialGauge();
    updateGameTime();
    initInvaders();
    gameOverScreen.style.display = 'none';
}

// メインゲームループ
function gameLoop() {
    if (gameRunning) {
        // 画面をクリア
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // ゲーム要素を更新
        updatePlayer();
        updateBullets();
        updateInvaders();
        updateGameTime();
        checkCollisions();

        // ゲーム要素を描画
        drawPlayer();
        drawInvaders();
        drawBullets();

        // すべてのインベーダーが倒されたかチェック
        if (invaders.every(invader => !invader.alive)) {
            initInvaders();
            invaderSpeed += 0.3;
        }
    }

    requestAnimationFrame(gameLoop);
}

// ゲーム開始
initInvaders();
gameLoop();