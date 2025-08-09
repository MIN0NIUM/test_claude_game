const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const waveElement = document.getElementById('wave');
const gameTimeElement = document.getElementById('gameTime');
const powerGaugeElement = document.getElementById('powerGauge');
const powerTextElement = document.getElementById('powerText');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScoreElement = document.getElementById('finalScore');
const finalWaveElement = document.getElementById('finalWave');

// ゲーム状態
let gameRunning = true;
let score = 0;
let lives = 3;
let wave = 1;
let gameStartTime = Date.now();
let gameTime = 0;

// パワーアップシステム
let powerLevel = 1;
let powerUps = [];

// プレイヤー
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 40,
    speed: 6
};

// 弾丸と敵
let bullets = [];
let enemies = [];
let enemyBullets = [];

// ウェーブ管理
let enemiesSpawned = 0;
let enemiesToSpawn = 10;
let spawnTimer = 0;
let spawnInterval = 120;

// キー入力
const keys = {};

// イベントリスナー
document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

// プレイヤーを描画
function drawPlayer() {
    ctx.fillStyle = '#00ff88';
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // 機体の詳細
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(player.x + 20, player.y - 5, 10, 10);
    ctx.fillRect(player.x + 10, player.y + 10, 10, 5);
    ctx.fillRect(player.x + 30, player.y + 10, 10, 5);
    
    // エンジン効果
    ctx.fillStyle = '#0088ff';
    ctx.fillRect(player.x + 10, player.y + 40, 8, 10);
    ctx.fillRect(player.x + 32, player.y + 40, 8, 10);
}

// 敵を描画
function drawEnemies() {
    enemies.forEach(enemy => {
        // 敵のタイプによって色を変更
        switch(enemy.type) {
            case 1:
                ctx.fillStyle = '#ff4444';
                break;
            case 2:
                ctx.fillStyle = '#ff8800';
                break;
            case 3:
                ctx.fillStyle = '#8800ff';
                break;
        }
        
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        
        // 敵の詳細
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(enemy.x + 5, enemy.y + 5, 5, 5);
        ctx.fillRect(enemy.x + enemy.width - 10, enemy.y + 5, 5, 5);
        
        // ライフバー
        if (enemy.maxHp > 1) {
            const barWidth = enemy.width;
            const barHeight = 3;
            const hpRatio = enemy.hp / enemy.maxHp;
            
            ctx.fillStyle = '#333';
            ctx.fillRect(enemy.x, enemy.y - 8, barWidth, barHeight);
            
            ctx.fillStyle = hpRatio > 0.5 ? '#00ff00' : hpRatio > 0.25 ? '#ffff00' : '#ff0000';
            ctx.fillRect(enemy.x, enemy.y - 8, barWidth * hpRatio, barHeight);
        }
    });
}

// 弾丸を描画
function drawBullets() {
    // プレイヤーの弾丸
    bullets.forEach(bullet => {
        switch(bullet.type) {
            case 1:
                ctx.fillStyle = '#ffffff';
                break;
            case 2:
                ctx.fillStyle = '#00ffff';
                break;
            case 3:
                ctx.fillStyle = '#ffff00';
                break;
        }
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        
        // エフェクト
        if (bullet.type > 1) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.fillRect(bullet.x - 1, bullet.y - 1, bullet.width + 2, bullet.height + 2);
        }
    });
    
    // 敵の弾丸
    ctx.fillStyle = '#ff3333';
    enemyBullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
}

// パワーアップを描画
function drawPowerUps() {
    powerUps.forEach(powerUp => {
        ctx.fillStyle = '#ffaa00';
        ctx.fillRect(powerUp.x, powerUp.y, powerUp.width, powerUp.height);
        
        // 回転エフェクト
        ctx.save();
        ctx.translate(powerUp.x + powerUp.width/2, powerUp.y + powerUp.height/2);
        ctx.rotate(powerUp.rotation);
        ctx.fillStyle = '#fff';
        ctx.fillRect(-5, -1, 10, 2);
        ctx.fillRect(-1, -5, 2, 10);
        ctx.restore();
        
        powerUp.rotation += 0.1;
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
    if (keys['ArrowUp'] && player.y > 0) {
        player.y -= player.speed;
    }
    if (keys['ArrowDown'] && player.y < canvas.height - player.height) {
        player.y += player.speed;
    }
    if (keys['Space']) {
        shoot();
        keys['Space'] = false;
    }
}

// 弾丸を発射
function shoot() {
    const centerX = player.x + player.width / 2;
    
    if (powerLevel === 1) {
        bullets.push({
            x: centerX - 2,
            y: player.y,
            width: 4,
            height: 12,
            speed: 8,
            damage: 1,
            type: 1
        });
    } else if (powerLevel === 2) {
        bullets.push({
            x: centerX - 3,
            y: player.y,
            width: 6,
            height: 15,
            speed: 10,
            damage: 2,
            type: 2
        });
    } else if (powerLevel >= 3) {
        // 3発同時発射
        bullets.push(
            {
                x: centerX - 2,
                y: player.y,
                width: 4,
                height: 12,
                speed: 8,
                damage: 2,
                type: 3
            },
            {
                x: centerX - 10,
                y: player.y + 5,
                width: 4,
                height: 12,
                speed: 8,
                damage: 2,
                type: 3
            },
            {
                x: centerX + 6,
                y: player.y + 5,
                width: 4,
                height: 12,
                speed: 8,
                damage: 2,
                type: 3
            }
        );
    }
}

// 敵を生成
function spawnEnemy() {
    const types = [
        { hp: 1, speed: 1, points: 10, size: 30 },
        { hp: 2, speed: 1.5, points: 20, size: 35 },
        { hp: 3, speed: 0.8, points: 30, size: 40 }
    ];
    
    const type = Math.floor(Math.random() * types.length) + 1;
    const enemyData = types[type - 1];
    
    enemies.push({
        x: Math.random() * (canvas.width - enemyData.size),
        y: -enemyData.size,
        width: enemyData.size,
        height: enemyData.size,
        speed: enemyData.speed + wave * 0.1,
        hp: enemyData.hp,
        maxHp: enemyData.hp,
        points: enemyData.points,
        type: type,
        shootTimer: Math.random() * 120
    });
}

// 敵を更新
function updateEnemies() {
    // 新しい敵をスポーン
    spawnTimer++;
    if (spawnTimer >= spawnInterval && enemiesSpawned < enemiesToSpawn) {
        spawnEnemy();
        enemiesSpawned++;
        spawnTimer = 0;
    }
    
    // 敵の移動と攻撃
    enemies.forEach((enemy, index) => {
        enemy.y += enemy.speed;
        
        // 敵の弾丸発射
        enemy.shootTimer++;
        if (enemy.shootTimer >= 180 && Math.random() < 0.3) {
            enemyBullets.push({
                x: enemy.x + enemy.width / 2 - 2,
                y: enemy.y + enemy.height,
                width: 4,
                height: 8,
                speed: 2 + wave * 0.2
            });
            enemy.shootTimer = 0;
        }
        
        // 画面外に出た敵を削除
        if (enemy.y > canvas.height) {
            enemies.splice(index, 1);
        }
    });
    
    // ウェーブクリア判定
    if (enemiesSpawned >= enemiesToSpawn && enemies.length === 0) {
        nextWave();
    }
}

// 次のウェーブへ
function nextWave() {
    wave++;
    enemiesSpawned = 0;
    enemiesToSpawn += 5;
    spawnInterval = Math.max(60, spawnInterval - 5);
    
    // パワーアップをドロップ
    powerUps.push({
        x: Math.random() * (canvas.width - 20),
        y: -20,
        width: 20,
        height: 20,
        speed: 2,
        rotation: 0
    });
    
    updateWave();
}

// 弾丸を更新
function updateBullets() {
    // プレイヤーの弾丸
    bullets = bullets.filter(bullet => {
        bullet.y -= bullet.speed;
        return bullet.y > -bullet.height;
    });

    // 敵の弾丸
    enemyBullets = enemyBullets.filter(bullet => {
        bullet.y += bullet.speed;
        return bullet.y < canvas.height;
    });
}

// パワーアップを更新
function updatePowerUps() {
    powerUps = powerUps.filter(powerUp => {
        powerUp.y += powerUp.speed;
        return powerUp.y < canvas.height;
    });
}

// 衝突判定
function checkCollisions() {
    // プレイヤーの弾丸と敵
    bullets.forEach((bullet, bulletIndex) => {
        enemies.forEach((enemy, enemyIndex) => {
            if (bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y) {
                
                enemy.hp -= bullet.damage;
                bullets.splice(bulletIndex, 1);
                
                if (enemy.hp <= 0) {
                    score += enemy.points;
                    enemies.splice(enemyIndex, 1);
                    updateScore();
                }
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

    // 敵とプレイヤー
    enemies.forEach(enemy => {
        if (enemy.x < player.x + player.width &&
            enemy.x + enemy.width > player.x &&
            enemy.y < player.y + player.height &&
            enemy.y + enemy.height > player.y) {
            
            lives--;
            updateLives();
            
            if (lives <= 0) {
                gameOver();
            }
        }
    });

    // パワーアップとプレイヤー
    powerUps.forEach((powerUp, index) => {
        if (powerUp.x < player.x + player.width &&
            powerUp.x + powerUp.width > player.x &&
            powerUp.y < player.y + player.height &&
            powerUp.y + powerUp.height > player.y) {
            
            powerLevel = Math.min(3, powerLevel + 1);
            powerUps.splice(index, 1);
            updatePowerGauge();
        }
    });
}

// UI更新関数
function updateScore() {
    scoreElement.textContent = score;
}

function updateLives() {
    livesElement.textContent = lives;
}

function updateWave() {
    waveElement.textContent = wave;
}

function updatePowerGauge() {
    const percentage = (powerLevel / 3) * 100;
    powerGaugeElement.style.width = percentage + '%';
    powerTextElement.textContent = powerLevel;
}

function updateGameTime() {
    gameTime = Math.floor((Date.now() - gameStartTime) / 1000);
    gameTimeElement.textContent = gameTime;
}

// ゲームオーバー
function gameOver() {
    gameRunning = false;
    finalScoreElement.textContent = score;
    finalWaveElement.textContent = wave;
    gameOverScreen.style.display = 'block';
}

// ゲーム再開
function restartGame() {
    gameRunning = true;
    score = 0;
    lives = 3;
    wave = 1;
    powerLevel = 1;
    gameStartTime = Date.now();
    gameTime = 0;
    bullets = [];
    enemies = [];
    enemyBullets = [];
    powerUps = [];
    enemiesSpawned = 0;
    enemiesToSpawn = 10;
    spawnTimer = 0;
    spawnInterval = 120;
    
    player.x = canvas.width / 2 - 25;
    player.y = canvas.height - 60;
    
    updateScore();
    updateLives();
    updateWave();
    updatePowerGauge();
    gameOverScreen.style.display = 'none';
}

// メインゲームループ
function gameLoop() {
    if (gameRunning) {
        // 背景をクリア
        ctx.fillStyle = 'rgba(0, 0, 17, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 星空効果
        for (let i = 0; i < 50; i++) {
            const x = (Date.now() * 0.01 + i * 123.4) % canvas.width;
            const y = (Date.now() * 0.02 + i * 67.8) % canvas.height;
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.5})`;
            ctx.fillRect(x, y, 1, 1);
        }

        // ゲーム要素を更新
        updatePlayer();
        updateBullets();
        updateEnemies();
        updatePowerUps();
        updateGameTime();
        checkCollisions();

        // ゲーム要素を描画
        drawPlayer();
        drawEnemies();
        drawBullets();
        drawPowerUps();
    }

    requestAnimationFrame(gameLoop);
}

// ゲーム開始
gameLoop();