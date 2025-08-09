// UIクラス
class UI {
    constructor() {
        this.scoreElement = document.getElementById('score');
        this.livesElement = document.getElementById('lives');
        this.waveElement = document.getElementById('wave');
        this.gameTimeElement = document.getElementById('gameTime');
        this.healthGaugeElement = document.getElementById('healthGauge');
        this.healthTextElement = document.getElementById('healthText');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        this.finalScoreElement = document.getElementById('finalScore');
        this.finalWaveElement = document.getElementById('finalWave');
        
        // ボス用UI要素を動的に作成
        this.createBossUI();
    }
    
    createBossUI() {
        // ボスHPバーのコンテナを作成
        const bossContainer = document.createElement('div');
        bossContainer.id = 'bossContainer';
        bossContainer.className = 'boss-container';
        bossContainer.style.display = 'none';
        
        const bossLabel = document.createElement('div');
        bossLabel.className = 'boss-label';
        bossLabel.textContent = 'BOSS';
        
        const bossHealthBar = document.createElement('div');
        bossHealthBar.className = 'boss-health-bar';
        
        const bossHealthFill = document.createElement('div');
        bossHealthFill.id = 'bossHealthFill';
        bossHealthFill.className = 'boss-health-fill';
        
        const bossHealthText = document.createElement('div');
        bossHealthText.id = 'bossHealthText';
        bossHealthText.className = 'boss-health-text';
        bossHealthText.textContent = '100%';
        
        bossHealthBar.appendChild(bossHealthFill);
        bossHealthBar.appendChild(bossHealthText);
        bossContainer.appendChild(bossLabel);
        bossContainer.appendChild(bossHealthBar);
        
        // ゲームコンテナに追加
        document.querySelector('.game-container').insertBefore(
            bossContainer, 
            document.querySelector('.game-info')
        );
        
        this.bossContainer = bossContainer;
        this.bossHealthFill = bossHealthFill;
        this.bossHealthText = bossHealthText;
    }
    
    updateScore(score) {
        this.scoreElement.textContent = score.toLocaleString();
    }
    
    updateLives(lives) {
        this.livesElement.textContent = lives;
        
        // ライフが少なくなったら色を変更
        if (lives <= 1) {
            this.livesElement.style.color = '#ff3333';
        } else if (lives <= 2) {
            this.livesElement.style.color = '#ffaa00';
        } else {
            this.livesElement.style.color = '#ffffff';
        }
    }
    
    updateWave(wave) {
        this.waveElement.textContent = wave;
        
        // ボスウェーブの表示
        if (wave % 4 === 0) {
            this.waveElement.style.color = '#ff0066';
            this.waveElement.textContent = wave + ' (BOSS)';
        } else {
            this.waveElement.style.color = '#ffffff';
        }
    }
    
    updateGameTime(time) {
        const minutes = Math.floor(time / 60);
        const seconds = time % 60;
        this.gameTimeElement.textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    updateHealthGauge(currentHp, maxHp) {
        const percentage = Math.max(0, (currentHp / maxHp) * 100);
        
        if (this.healthGaugeElement) {
            this.healthGaugeElement.style.width = percentage + '%';
        }
        
        if (this.healthTextElement) {
            this.healthTextElement.textContent = `${Math.ceil(currentHp)}/${maxHp}`;
        }
        
        // 体力に応じて色を変更
        let color;
        if (percentage > 60) {
            color = '#00ff00';
        } else if (percentage > 30) {
            color = '#ffaa00';
        } else {
            color = '#ff0000';
        }
        
        if (this.healthGaugeElement) {
            this.healthGaugeElement.style.background = `linear-gradient(90deg, ${color}, ${color}dd)`;
        }
    }
    
    showBossHealthBar(show) {
        if (this.bossContainer) {
            this.bossContainer.style.display = show ? 'block' : 'none';
        }
    }
    
    updateBossHealth(currentHp, maxHp) {
        if (!this.bossHealthFill || !this.bossHealthText) return;
        
        const percentage = Math.max(0, (currentHp / maxHp) * 100);
        this.bossHealthFill.style.width = percentage + '%';
        this.bossHealthText.textContent = `${Math.ceil(percentage)}%`;
        
        // ボスHPに応じて色とエフェクトを変更
        let color;
        if (percentage > 60) {
            color = '#ff0066';
        } else if (percentage > 30) {
            color = '#ff6600';
        } else {
            color = '#ff0000';
            // 低HP時のパルス効果
            this.bossHealthFill.style.animation = 'pulse 0.5s infinite';
        }
        
        this.bossHealthFill.style.background = `linear-gradient(90deg, ${color}, ${color}88)`;
        
        if (percentage <= 0) {
            this.showBossHealthBar(false);
        }
    }
    
    showGameOver(score, wave) {
        this.finalScoreElement.textContent = score.toLocaleString();
        this.finalWaveElement.textContent = wave;
        this.gameOverScreen.style.display = 'block';
    }
    
    hideGameOver() {
        this.gameOverScreen.style.display = 'none';
    }
    
    showWaveComplete(wave) {
        // ウェーブクリア表示（一時的）
        const waveCompleteDiv = document.createElement('div');
        waveCompleteDiv.className = 'wave-complete';
        waveCompleteDiv.innerHTML = `
            <h2>WAVE ${wave - 1} COMPLETE!</h2>
            <p>Next Wave Starting...</p>
        `;
        
        document.querySelector('.game-container').appendChild(waveCompleteDiv);
        
        // 3秒後に削除
        setTimeout(() => {
            if (waveCompleteDiv.parentNode) {
                waveCompleteDiv.parentNode.removeChild(waveCompleteDiv);
            }
        }, 3000);
    }
    
    showBossWarning() {
        // ボス出現警告
        const bossWarningDiv = document.createElement('div');
        bossWarningDiv.className = 'boss-warning';
        bossWarningDiv.innerHTML = `
            <h2>⚠️ WARNING ⚠️</h2>
            <p>BOSS APPROACHING</p>
        `;
        
        document.querySelector('.game-container').appendChild(bossWarningDiv);
        
        // 3秒後に削除
        setTimeout(() => {
            if (bossWarningDiv.parentNode) {
                bossWarningDiv.parentNode.removeChild(bossWarningDiv);
            }
        }, 3000);
    }
}