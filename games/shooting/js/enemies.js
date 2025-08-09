// 敵管理クラス
class EnemyManager {
    constructor(canvasWidth, canvasHeight) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.enemies = [];
        this.spawnTimer = 0;
        this.spawnInterval = 60;
        this.wave = 1;
        this.enemiesToSpawn = 0;
        this.enemiesSpawned = 0;
    }
    
    startWave(wave, totalEnemies) {
        this.wave = wave;
        this.enemiesToSpawn = totalEnemies;
        this.enemiesSpawned = 0;
        this.spawnTimer = 0;
        this.spawnInterval = Math.max(30, 90 - wave * 3);
    }
    
    update() {
        // 新しい敵をスポーン
        this.spawnTimer++;
        if (this.spawnTimer >= this.spawnInterval && this.enemiesSpawned < this.enemiesToSpawn) {
            this.spawnEnemy();
            this.enemiesSpawned++;
            this.spawnTimer = 0;
        }
        
        // 敵の更新
        this.enemies.forEach((enemy, index) => {
            enemy.update();
            
            // 画面外に出た敵を削除
            if (enemy.y > this.canvasHeight + 50) {
                this.enemies.splice(index, 1);
            }
        });
        
        // 死んだ敵を削除
        this.enemies = this.enemies.filter(enemy => enemy.alive);
    }
    
    spawnEnemy() {
        const enemyTypes = [
            { type: 1, probability: 0.6 },
            { type: 2, probability: 0.3 },
            { type: 3, probability: 0.1 }
        ];
        
        let random = Math.random();
        let enemyType = 1;
        
        for (let type of enemyTypes) {
            if (random < type.probability) {
                enemyType = type.type;
                break;
            }
            random -= type.probability;
        }
        
        const enemy = new Enemy(enemyType, this.wave, this.canvasWidth);
        this.enemies.push(enemy);
    }
    
    draw(ctx) {
        this.enemies.forEach(enemy => {
            enemy.draw(ctx);
        });
    }
    
    checkBulletCollision(bullet) {
        const hitEnemies = [];
        
        this.enemies.forEach(enemy => {
            if (enemy.alive && this.isColliding(bullet, enemy)) {
                enemy.takeDamage(bullet.damage);
                if (!enemy.alive) {
                    hitEnemies.push(enemy);
                }
            }
        });
        
        return hitEnemies;
    }
    
    checkPlayerCollision(player) {
        return this.enemies.filter(enemy => 
            enemy.alive && this.isColliding(player, enemy)
        );
    }
    
    isColliding(obj1, obj2) {
        return obj1.x < obj2.x + obj2.width &&
               obj1.x + obj1.width > obj2.x &&
               obj1.y < obj2.y + obj2.height &&
               obj1.y + obj1.height > obj2.y;
    }
    
    getEnemyBullets() {
        const bullets = [];
        this.enemies.forEach(enemy => {
            const enemyBullets = enemy.shoot();
            if (enemyBullets) {
                bullets.push(...enemyBullets);
            }
        });
        return bullets;
    }
    
    getAliveEnemiesCount() {
        return this.enemies.filter(enemy => enemy.alive).length;
    }
    
    hasFinishedSpawning() {
        return this.enemiesSpawned >= this.enemiesToSpawn;
    }
    
    reset() {
        this.enemies = [];
        this.spawnTimer = 0;
        this.enemiesSpawned = 0;
        this.wave = 1;
        this.enemiesToSpawn = 0;
    }
    
    createBoss(wave) {
        return new Boss(wave, this.canvasWidth, this.canvasHeight);
    }
}

// 敵クラス
class Enemy {
    constructor(type, wave, canvasWidth) {
        this.type = type;
        this.wave = wave;
        this.alive = true;
        
        // タイプによる基本ステータス
        const stats = this.getTypeStats(type);
        this.maxHp = stats.hp + Math.floor(wave / 3);
        this.hp = this.maxHp;
        this.speed = stats.speed + wave * 0.1;
        this.points = stats.points * (1 + Math.floor(wave / 5));
        this.width = stats.size;
        this.height = stats.size;
        
        // 位置
        this.x = Math.random() * (canvasWidth - this.width);
        this.y = -this.height;
        
        // 移動パターン
        this.movePattern = Math.floor(Math.random() * 3);
        this.moveTimer = 0;
        
        // 射撃
        this.shootTimer = Math.random() * 180;
        this.shootInterval = stats.shootInterval;
    }
    
    getTypeStats(type) {
        const typeStats = {
            1: { hp: 1, speed: 1, points: 10, size: 25, shootInterval: 180, color: '#ff4444' },
            2: { hp: 2, speed: 1.5, points: 20, size: 30, shootInterval: 150, color: '#ff8800' },
            3: { hp: 3, speed: 0.8, points: 30, size: 35, shootInterval: 120, color: '#8800ff' }
        };
        return typeStats[type] || typeStats[1];
    }
    
    update() {
        if (!this.alive) return;
        
        this.moveTimer++;
        
        // 移動パターン
        switch(this.movePattern) {
            case 0: // 直進
                this.y += this.speed;
                break;
            case 1: // 左右に揺れながら
                this.y += this.speed;
                this.x += Math.sin(this.moveTimer * 0.1) * 2;
                break;
            case 2: // ジグザグ
                this.y += this.speed;
                this.x += Math.sin(this.moveTimer * 0.05) * 3;
                break;
        }
        
        // 射撃タイマー
        this.shootTimer++;
    }
    
    draw(ctx) {
        if (!this.alive) return;
        
        const stats = this.getTypeStats(this.type);
        
        // 敵本体
        ctx.fillStyle = stats.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // 敵の詳細
        ctx.fillStyle = '#000000';
        ctx.fillRect(this.x + 5, this.y + 5, 4, 4);
        ctx.fillRect(this.x + this.width - 9, this.y + 5, 4, 4);
        ctx.fillRect(this.x + this.width/2 - 5, this.y + this.height - 8, 10, 3);
        
        // HPバー（HP2以上の敵のみ）
        if (this.maxHp > 1) {
            const barWidth = this.width;
            const barHeight = 3;
            const hpRatio = this.hp / this.maxHp;
            
            ctx.fillStyle = '#333333';
            ctx.fillRect(this.x, this.y - 6, barWidth, barHeight);
            
            ctx.fillStyle = hpRatio > 0.5 ? '#00ff00' : hpRatio > 0.25 ? '#ffff00' : '#ff0000';
            ctx.fillRect(this.x, this.y - 6, barWidth * hpRatio, barHeight);
        }
    }
    
    shoot() {
        if (this.shootTimer >= this.shootInterval && Math.random() < 0.3) {
            this.shootTimer = 0;
            return [{
                x: this.x + this.width / 2 - 2,
                y: this.y + this.height,
                width: 4,
                height: 8,
                speed: 2 + this.wave * 0.1
            }];
        }
        return null;
    }
    
    takeDamage(damage) {
        this.hp -= damage;
        if (this.hp <= 0) {
            this.alive = false;
        }
    }
}

// ボスクラス
class Boss {
    constructor(wave, canvasWidth, canvasHeight) {
        this.wave = wave;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.alive = true;
        
        // ボスのステータス
        this.maxHp = 50 + (wave / 4) * 30;
        this.hp = this.maxHp;
        this.width = 120;
        this.height = 80;
        this.speed = 1;
        this.points = 500 * (wave / 4);
        
        // 位置
        this.x = canvasWidth / 2 - this.width / 2;
        this.y = 50;
        
        // 移動パターン
        this.moveDirection = 1;
        this.moveTimer = 0;
        
        // 攻撃パターン
        this.attackTimer = 0;
        this.attackPattern = 0;
        this.attackCooldown = 0;
        
        // フェーズ
        this.phase = 1;
    }
    
    update() {
        if (!this.alive) return;
        
        this.moveTimer++;
        this.attackTimer++;
        
        // 移動パターン
        if (this.moveTimer % 120 === 0) {
            this.moveDirection *= -1;
        }
        
        this.x += this.speed * this.moveDirection;
        
        // 境界チェック
        if (this.x <= 0 || this.x >= this.canvasWidth - this.width) {
            this.moveDirection *= -1;
        }
        
        // フェーズ変更
        const hpRatio = this.hp / this.maxHp;
        if (hpRatio <= 0.5 && this.phase === 1) {
            this.phase = 2;
            this.speed = 1.5;
        }
        
        // 攻撃クールダウン
        if (this.attackCooldown > 0) {
            this.attackCooldown--;
        }
    }
    
    draw(ctx) {
        if (!this.alive) return;
        
        // ボス本体
        ctx.fillStyle = '#ff0066';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // ボスの詳細
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(this.x + 20, this.y + 10, 15, 15);
        ctx.fillRect(this.x + 85, this.y + 10, 15, 15);
        ctx.fillRect(this.x + 50, this.y + 25, 20, 10);
        
        // 装甲部分
        ctx.fillStyle = '#990044';
        ctx.fillRect(this.x + 10, this.y + 30, 20, 40);
        ctx.fillRect(this.x + 90, this.y + 30, 20, 40);
        
        // フェーズ2の追加エフェクト
        if (this.phase === 2) {
            ctx.strokeStyle = '#ffff00';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x - 2, this.y - 2, this.width + 4, this.height + 4);
        }
        
        // ダメージエフェクト
        const hpRatio = this.hp / this.maxHp;
        if (hpRatio < 0.3) {
            // 煙エフェクト
            ctx.fillStyle = `rgba(128, 128, 128, ${Math.random() * 0.5})`;
            for (let i = 0; i < 5; i++) {
                const smokeX = this.x + Math.random() * this.width;
                const smokeY = this.y + Math.random() * this.height;
                ctx.fillRect(smokeX, smokeY, 3, 3);
            }
        }
    }
    
    shoot() {
        if (this.attackCooldown > 0) return null;
        
        const bullets = [];
        const centerX = this.x + this.width / 2;
        
        if (this.phase === 1) {
            // フェーズ1: 3方向弾
            if (this.attackTimer % 90 === 0) {
                bullets.push(
                    {
                        x: centerX - 2,
                        y: this.y + this.height,
                        width: 6,
                        height: 12,
                        speed: 3
                    },
                    {
                        x: centerX - 20,
                        y: this.y + this.height,
                        width: 6,
                        height: 12,
                        speed: 3
                    },
                    {
                        x: centerX + 14,
                        y: this.y + this.height,
                        width: 6,
                        height: 12,
                        speed: 3
                    }
                );
                this.attackCooldown = 30;
            }
        } else {
            // フェーズ2: 5方向弾 + レーザー攻撃
            if (this.attackTimer % 60 === 0) {
                for (let i = -2; i <= 2; i++) {
                    bullets.push({
                        x: centerX + i * 15 - 2,
                        y: this.y + this.height,
                        width: 6,
                        height: 12,
                        speed: 4
                    });
                }
                this.attackCooldown = 20;
            }
        }
        
        return bullets.length > 0 ? bullets : null;
    }
    
    takeDamage(damage) {
        this.hp -= damage;
        if (this.hp <= 0) {
            this.alive = false;
        }
    }
}