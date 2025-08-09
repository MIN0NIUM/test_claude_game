// メインゲームコントローラー
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameRunning = true;
        this.gameStartTime = Date.now();
        this.gameTime = 0;
        
        // ゲーム状態
        this.score = 0;
        this.lives = 3;
        this.wave = 1;
        this.maxHp = 100;
        this.currentHp = 100;
        
        // ウェーブ管理
        this.enemiesInWave = 0;
        this.enemiesKilled = 0;
        this.enemiesToKill = 10;
        this.isBossWave = false;
        this.boss = null;
        this.waveTransitioning = false;
        
        // ゲームオブジェクト
        this.player = new Player(this.canvas.width / 2 - 25, this.canvas.height - 80);
        this.enemyManager = new EnemyManager(this.canvas.width, this.canvas.height);
        this.ui = new UI();
        this.effects = new Effects();
        
        // 弾丸配列
        this.bullets = [];
        this.enemyBullets = [];
        
        this.init();
    }
    
    init() {
        this.ui.updateScore(this.score);
        this.ui.updateLives(this.lives);
        this.ui.updateWave(this.wave);
        this.ui.updateHealthGauge(this.currentHp, this.maxHp);
        
        // 最初のウェーブを開始
        this.startWave();
    }
    
    startWave() {
        this.enemiesKilled = 0;
        this.isBossWave = (this.wave % 4 === 0);
        
        if (this.isBossWave) {
            // ボス警告表示
            this.ui.showBossWarning();
            
            setTimeout(() => {
                if (this.gameRunning) {
                    this.boss = this.enemyManager.createBoss(this.wave);
                    this.ui.showBossHealthBar(true);
                }
            }, 3000);
        } else {
            this.enemiesToKill = 10 + Math.floor(this.wave / 2) * 3;
            this.enemyManager.startWave(this.wave, this.enemiesToKill);
            this.ui.showBossHealthBar(false);
        }
    }
    
    update() {
        if (!this.gameRunning) return;
        
        this.gameTime = Math.floor((Date.now() - this.gameStartTime) / 1000);
        this.ui.updateGameTime(this.gameTime);
        
        // プレイヤー更新
        this.player.update();
        
        // プレイヤーの射撃処理
        if (this.player.shouldShoot()) {
            const newBullets = this.player.shoot();
            this.bullets.push(...newBullets);
        }
        
        // 敵更新
        this.enemyManager.update();
        
        // ボス更新
        if (this.boss && this.boss.alive) {
            this.boss.update();
            const bossBullets = this.boss.shoot();
            if (bossBullets) {
                this.enemyBullets.push(...bossBullets);
            }
            this.ui.updateBossHealth(this.boss.hp, this.boss.maxHp);
        }
        
        // 弾丸更新
        this.updateBullets();
        
        // 敵の弾丸取得
        const newEnemyBullets = this.enemyManager.getEnemyBullets();
        this.enemyBullets.push(...newEnemyBullets);
        
        // 衝突判定
        this.checkCollisions();
        
        // エフェクト更新
        this.effects.update();
        
        // ウェーブクリア判定
        this.checkWaveComplete();
    }
    
    updateBullets() {
        // プレイヤーの弾丸
        this.bullets = this.bullets.filter(bullet => {
            bullet.y -= bullet.speed;
            return bullet.y > -bullet.height;
        });
        
        // 敵の弾丸
        this.enemyBullets = this.enemyBullets.filter(bullet => {
            bullet.y += bullet.speed;
            return bullet.y < this.canvas.height + bullet.height;
        });
    }
    
    checkCollisions() {
        // プレイヤーの弾丸と敵
        this.bullets.forEach((bullet, bulletIndex) => {
            // 通常敵との衝突
            const hitEnemies = this.enemyManager.checkBulletCollision(bullet);
            if (hitEnemies.length > 0) {
                this.bullets.splice(bulletIndex, 1);
                hitEnemies.forEach(enemy => {
                    this.score += enemy.points;
                    this.enemiesKilled++;
                    
                    // 敵死亡エフェクト
                    this.effects.addExplosion(enemy.x + enemy.width/2, enemy.y + enemy.height/2, 'enemy');
                });
                this.ui.updateScore(this.score);
            }
            
            // ボスとの衝突
            if (this.boss && this.boss.alive && this.checkBulletEnemyCollision(bullet, this.boss)) {
                this.bullets.splice(bulletIndex, 1);
                this.boss.takeDamage(bullet.damage);
                
                if (!this.boss.alive) {
                    this.score += this.boss.points;
                    this.effects.addExplosion(this.boss.x + this.boss.width/2, this.boss.y + this.boss.height/2, 'boss');
                    this.ui.updateScore(this.score);
                }
            }
        });
        
        // 敵の弾丸とプレイヤー
        this.enemyBullets.forEach((bullet, bulletIndex) => {
            if (this.checkBulletEnemyCollision(bullet, this.player) && !this.player.isInvincible()) {
                this.enemyBullets.splice(bulletIndex, 1);
                this.takeDamage(10);
            }
        });
        
        // 敵とプレイヤーの直接衝突
        const collidingEnemies = this.enemyManager.checkPlayerCollision(this.player);
        if (collidingEnemies.length > 0 && !this.player.isInvincible()) {
            this.takeDamage(15);
        }
        
        // ボスとプレイヤーの直接衝突
        if (this.boss && this.boss.alive && this.checkBulletEnemyCollision(this.player, this.boss) && !this.player.isInvincible()) {
            this.takeDamage(20);
        }
    }
    
    checkBulletEnemyCollision(bullet, enemy) {
        return bullet.x < enemy.x + enemy.width &&
               bullet.x + bullet.width > enemy.x &&
               bullet.y < enemy.y + enemy.height &&
               bullet.y + bullet.height > enemy.y;
    }
    
    takeDamage(damage) {
        this.currentHp -= damage;
        this.player.takeDamage();
        this.ui.updateHealthGauge(this.currentHp, this.maxHp);
        
        if (this.currentHp <= 0) {
            this.currentHp = this.maxHp;
            this.lives--;
            this.ui.updateLives(this.lives);
            
            if (this.lives <= 0) {
                this.gameOver();
            }
        }
    }
    
    checkWaveComplete() {
        // ウェーブ遷移中は何もしない
        if (this.waveTransitioning) {
            return;
        }
        
        if (this.isBossWave) {
            if (this.boss && !this.boss.alive) {
                console.log(`Boss defeated! Wave ${this.wave} completed.`);
                this.nextWave();
            }
        } else {
            // 通常ウェーブ: 必要な敵を全て倒し、かつスポーンも完了している場合
            const allEnemiesSpawned = this.enemyManager.hasFinishedSpawning();
            const allEnemiesKilled = this.enemyManager.getAliveEnemiesCount() === 0;
            
            if (allEnemiesSpawned && allEnemiesKilled) {
                console.log(`Wave ${this.wave} completed! Moving to next wave.`);
                this.nextWave();
            }
        }
    }
    
    nextWave() {
        // 既に遷移中なら何もしない
        if (this.waveTransitioning) {
            return;
        }
        
        // 遷移開始
        this.waveTransitioning = true;
        
        // ウェーブクリア表示
        this.ui.showWaveComplete(this.wave);
        
        this.wave++;
        console.log(`Starting wave ${this.wave}`);
        this.ui.updateWave(this.wave);
        
        // 体力回復
        this.currentHp = Math.min(this.maxHp, this.currentHp + 25);
        this.ui.updateHealthGauge(this.currentHp, this.maxHp);
        
        // 少し遅らせて次のウェーブを開始
        setTimeout(() => {
            if (this.gameRunning) {
                this.startWave();
                // 遷移完了
                this.waveTransitioning = false;
            }
        }, 2000);
    }
    
    draw() {
        // 背景をクリア
        this.ctx.fillStyle = 'rgba(0, 0, 17, 0.2)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 星空効果
        for (let i = 0; i < 100; i++) {
            const x = (Date.now() * 0.01 + i * 123.4) % this.canvas.width;
            const y = (Date.now() * 0.02 + i * 67.8) % this.canvas.height;
            this.ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.3 + 0.1})`;
            this.ctx.fillRect(x, y, 1, 1);
        }
        
        // ゲームオブジェクト描画
        this.player.draw(this.ctx);
        this.enemyManager.draw(this.ctx);
        
        if (this.boss && this.boss.alive) {
            this.boss.draw(this.ctx);
        }
        
        // 弾丸描画
        this.drawBullets();
        
        // エフェクト描画
        this.effects.draw(this.ctx);
    }
    
    drawBullets() {
        // プレイヤーの弾丸
        this.bullets.forEach(bullet => {
            this.ctx.fillStyle = bullet.color || '#ffffff';
            this.ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
            
            if (bullet.type > 1) {
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                this.ctx.fillRect(bullet.x - 1, bullet.y - 1, bullet.width + 2, bullet.height + 2);
            }
        });
        
        // 敵の弾丸
        this.ctx.fillStyle = '#ff3333';
        this.enemyBullets.forEach(bullet => {
            this.ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        });
    }
    
    gameOver() {
        this.gameRunning = false;
        this.ui.showGameOver(this.score, this.wave);
    }
    
    restart() {
        this.gameRunning = true;
        this.score = 0;
        this.lives = 3;
        this.wave = 1;
        this.currentHp = this.maxHp;
        this.gameStartTime = Date.now();
        this.gameTime = 0;
        
        this.bullets = [];
        this.enemyBullets = [];
        this.boss = null;
        this.waveTransitioning = false;
        this.enemiesKilled = 0;
        this.enemiesToKill = 10;
        this.isBossWave = false;
        
        this.player.reset(this.canvas.width / 2 - 25, this.canvas.height - 80);
        this.enemyManager.reset();
        this.effects.clear();
        
        this.init();
        this.ui.hideGameOver();
    }
    
    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}