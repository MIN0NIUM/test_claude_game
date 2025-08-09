// プレイヤークラス
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 50;
        this.height = 40;
        this.speed = 6;
        this.shootCooldown = 0;
        this.shootDelay = 8;
        
        // ダメージ状態
        this.invincibilityTime = 0;
        this.invincibilityDuration = 120; // 2秒間の無敵時間
        this.flashTimer = 0;
        
        // パワーレベル
        this.powerLevel = 1;
        this.maxPowerLevel = 3;
        
        // キー入力状態
        this.keys = {};
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }
    
    update() {
        // 移動処理
        if (this.keys['ArrowLeft'] && this.x > 0) {
            this.x -= this.speed;
        }
        if (this.keys['ArrowRight'] && this.x < 800 - this.width) {
            this.x += this.speed;
        }
        if (this.keys['ArrowUp'] && this.y > 0) {
            this.y -= this.speed;
        }
        if (this.keys['ArrowDown'] && this.y < 600 - this.height) {
            this.y += this.speed;
        }
        
        // 射撃クールダウン
        if (this.shootCooldown > 0) {
            this.shootCooldown--;
        }
        
        // 無敵時間
        if (this.invincibilityTime > 0) {
            this.invincibilityTime--;
            this.flashTimer++;
        }
    }
    
    shouldShoot() {
        return this.keys['Space'] && this.shootCooldown <= 0;
    }
    
    shoot() {
        this.shootCooldown = this.shootDelay;
        const bullets = [];
        const centerX = this.x + this.width / 2;
        
        switch(this.powerLevel) {
            case 1:
                bullets.push({
                    x: centerX - 2,
                    y: this.y,
                    width: 4,
                    height: 12,
                    speed: 10,
                    damage: 1,
                    type: 1,
                    color: '#ffffff'
                });
                break;
                
            case 2:
                bullets.push({
                    x: centerX - 3,
                    y: this.y,
                    width: 6,
                    height: 15,
                    speed: 12,
                    damage: 2,
                    type: 2,
                    color: '#00ffff'
                });
                break;
                
            case 3:
                // 3発同時発射
                bullets.push(
                    {
                        x: centerX - 2,
                        y: this.y,
                        width: 4,
                        height: 12,
                        speed: 10,
                        damage: 2,
                        type: 3,
                        color: '#ffff00'
                    },
                    {
                        x: centerX - 12,
                        y: this.y + 5,
                        width: 4,
                        height: 12,
                        speed: 10,
                        damage: 2,
                        type: 3,
                        color: '#ffff00'
                    },
                    {
                        x: centerX + 8,
                        y: this.y + 5,
                        width: 4,
                        height: 12,
                        speed: 10,
                        damage: 2,
                        type: 3,
                        color: '#ffff00'
                    }
                );
                break;
        }
        
        return bullets;
    }
    
    takeDamage() {
        if (this.invincibilityTime <= 0) {
            this.invincibilityTime = this.invincibilityDuration;
            this.flashTimer = 0;
        }
    }
    
    isInvincible() {
        return this.invincibilityTime > 0;
    }
    
    powerUp() {
        if (this.powerLevel < this.maxPowerLevel) {
            this.powerLevel++;
            return true;
        }
        return false;
    }
    
    draw(ctx) {
        // 無敵時間中の点滅効果
        if (this.isInvincible() && Math.floor(this.flashTimer / 5) % 2 === 1) {
            return; // 点滅のため描画をスキップ
        }
        
        // プレイヤー本体
        ctx.fillStyle = '#00ff88';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // 機体の詳細
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(this.x + 20, this.y - 5, 10, 10);
        ctx.fillRect(this.x + 10, this.y + 10, 10, 5);
        ctx.fillRect(this.x + 30, this.y + 10, 10, 5);
        
        // パワーレベルに応じた装飾
        if (this.powerLevel >= 2) {
            ctx.fillStyle = '#00ffff';
            ctx.fillRect(this.x + 5, this.y + 20, 8, 3);
            ctx.fillRect(this.x + 37, this.y + 20, 8, 3);
        }
        
        if (this.powerLevel >= 3) {
            ctx.fillStyle = '#ffff00';
            ctx.fillRect(this.x + 2, this.y + 15, 6, 2);
            ctx.fillRect(this.x + 42, this.y + 15, 6, 2);
        }
        
        // エンジン効果
        ctx.fillStyle = this.isInvincible() ? '#ff8800' : '#0088ff';
        ctx.fillRect(this.x + 10, this.y + 40, 8, 15);
        ctx.fillRect(this.x + 32, this.y + 40, 8, 15);
        
        // 無敵時間中のオーラ効果
        if (this.isInvincible()) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${Math.sin(this.flashTimer * 0.3) * 0.3 + 0.5})`;
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x - 2, this.y - 2, this.width + 4, this.height + 4);
        }
    }
    
    reset(x, y) {
        this.x = x;
        this.y = y;
        this.powerLevel = 1;
        this.shootCooldown = 0;
        this.invincibilityTime = 0;
        this.flashTimer = 0;
        this.keys = {};
    }
}