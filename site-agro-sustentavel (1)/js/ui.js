// === UI.JS - Interface do usuário e controles ===

const UI = {
    currentScreen: 'matrix',
    isPaused: false,
    
    init() {
        this.setupTutorial();
        this.setupPauseMenu();
        this.setupKeyboardShortcuts();
    },
    
    // Tutorial
    setupTutorial() {
        const tutorialBtn = document.getElementById('tutorial-btn');
        const tutorialScreen = document.getElementById('tutorial-screen');
        const closeTutorial = document.getElementById('close-tutorial');
        const tabBtns = document.querySelectorAll('.tab-btn');
        
        if (tutorialBtn) {
            tutorialBtn.addEventListener('click', () => {
                tutorialScreen.classList.add('active');
            });
        }
        
        if (closeTutorial) {
            closeTutorial.addEventListener('click', () => {
                tutorialScreen.classList.remove('active');
            });
        }
        
        // Tabs do tutorial
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                
                // Atualizar botões
                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Atualizar conteúdo
                document.querySelectorAll('.tab-content').forEach(content => {
                    content.classList.remove('active');
                });
                document.getElementById(`tab-${tab}`)?.classList.add('active');
            });
        });
    },
    
    // Menu de pausa
    setupPauseMenu() {
        // Criar overlay de pausa
        const pauseOverlay = Utils.createElement('div', {
            classes: 'pause-overlay',
            id: 'pause-overlay'
        });
        
        pauseOverlay.innerHTML = `
            <div class="pause-menu">
                <h2>PAUSADO</h2>
                <div class="pause-menu-buttons">
                    <button class="pause-btn" id="resume-btn">Continuar</button>
                    <button class="pause-btn" id="save-btn">Salvar Jogo</button>
                    <button class="pause-btn" id="tutorial-pause-btn">Tutorial</button>
                    <button class="pause-btn danger" id="quit-btn">Voltar ao Menu</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(pauseOverlay);
        
        // Event listeners
        document.getElementById('resume-btn')?.addEventListener('click', () => this.togglePause());
        document.getElementById('save-btn')?.addEventListener('click', () => this.saveGame());
        document.getElementById('tutorial-pause-btn')?.addEventListener('click', () => {
            this.togglePause();
            document.getElementById('tutorial-screen').classList.add('active');
        });
        document.getElementById('quit-btn')?.addEventListener('click', () => this.quitToMenu());
    },
    
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // ESC para pausar/despausar
            if (e.key === 'Escape') {
                if (document.getElementById('tutorial-screen').classList.contains('active')) {
                    document.getElementById('tutorial-screen').classList.remove('active');
                } else if (this.currentScreen === 'game2d' || this.currentScreen === 'game3d') {
                    this.togglePause();
                }
            }
            
            // Atalhos durante o jogo 2D
            if (this.currentScreen === 'game2d' && !this.isPaused) {
                switch (e.key) {
                    case '1':
                        this.selectTool('hoe');
                        break;
                    case '2':
                        this.selectTool('water');
                        break;
                    case '3':
                        this.selectTool('seed');
                        break;
                    case '4':
                        this.selectTool('harvest');
                        break;
                }
            }
        });
    },
    
    selectTool(tool) {
        const toolBtns = document.querySelectorAll('#tools-2d .tool-btn');
        toolBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tool === tool);
        });
        
        if (window.Game2D) {
            Game2D.state.selectedTool = tool;
            document.getElementById('game2d-screen').dataset.tool = tool;
        }
    },
    
    togglePause() {
        this.isPaused = !this.isPaused;
        const overlay = document.getElementById('pause-overlay');
        
        if (this.isPaused) {
            overlay.classList.add('active');
            
            // Pausar jogos
            if (window.Game2D && Game2D.gameLoop) {
                clearInterval(Game2D.gameLoop);
            }
            if (window.Game3D) {
                Game3D.isRunning = false;
            }
        } else {
            overlay.classList.remove('active');
            
            // Retomar jogos
            if (this.currentScreen === 'game2d' && window.Game2D) {
                Game2D.gameLoop = setInterval(() => {
                    Game2D.update();
                    Game2D.render();
                }, Game2D.config.timeSpeed);
            }
            if (this.currentScreen === 'game3d' && window.Game3D) {
                Game3D.isRunning = true;
                Game3D.animate();
            }
        }
    },
    
    saveGame() {
        if (this.currentScreen === 'game2d' && window.Game2D) {
            Game2D.saveGame();
        } else if (this.currentScreen === 'game3d' && window.Game3D) {
            Game3D.saveGame();
        }
        
        this.showSaveIndicator();
    },
    
    showSaveIndicator() {
        let indicator = document.getElementById('save-indicator');
        
        if (!indicator) {
            indicator = Utils.createElement('div', {
                classes: 'save-indicator',
                id: 'save-indicator'
            });
            indicator.innerHTML = `
                <div class="save-spinner"></div>
                <span>Salvando...</span>
            `;
            document.body.appendChild(indicator);
        }
        
        indicator.classList.add('visible', 'saving');
        
        setTimeout(() => {
            indicator.classList.remove('saving');
            indicator.innerHTML = '<span>✓ Salvo!</span>';
            
            setTimeout(() => {
                indicator.classList.remove('visible');
            }, 1500);
        }, 500);
    },
    
    quitToMenu() {
        // Salvar antes de sair
        this.saveGame();
        
        // Parar jogos
        if (window.Game2D) Game2D.stop();
        if (window.Game3D) Game3D.stop();
        
        // Esconder todas as telas
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Resetar estado
        this.isPaused = false;
        document.getElementById('pause-overlay')?.classList.remove('active');
        
        // Mostrar tela Matrix
        const matrixScreen = document.getElementById('matrix-screen');
        matrixScreen.classList.remove('fade-out');
        matrixScreen.classList.add('active');
        
        // Reiniciar Matrix
        Matrix.start();
        Matrix.showIntro();
        
        this.currentScreen = 'matrix';
    },
    
    switchScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        document.getElementById(`${screenId}-screen`)?.classList.add('active');
        this.currentScreen = screenId;
    },
    
    // Notificação genérica
    showNotification(message, type = 'info', duration = 3000) {
        const notification = Utils.createElement('div', {
            classes: `notification notification-${type}`,
            text: message
        });
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            background: rgba(26, 26, 46, 0.95);
            border: 1px solid ${type === 'error' ? '#ff0040' : type === 'success' ? '#00ff88' : '#00ffff'};
            border-radius: 8px;
            color: white;
            font-size: 0.95rem;
            z-index: 1001;
            animation: slideInRight 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100px)';
            notification.style.transition = 'all 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, duration);
    },
    
    // Confirmação
    confirm(message) {
        return new Promise((resolve) => {
            const overlay = Utils.createElement('div', { classes: 'modal' });
            overlay.innerHTML = `
                <div class="modal-content" style="max-width: 400px;">
                    <p style="margin-bottom: 20px; text-align: center;">${message}</p>
                    <div style="display: flex; gap: 10px; justify-content: center;">
                        <button class="pause-btn" id="confirm-yes">Sim</button>
                        <button class="pause-btn danger" id="confirm-no">Não</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(overlay);
            
            document.getElementById('confirm-yes').onclick = () => {
                overlay.remove();
                resolve(true);
            };
            
            document.getElementById('confirm-no').onclick = () => {
                overlay.remove();
                resolve(false);
            };
        });
    },
    
    // Loading screen
    showLoading(message = 'Carregando...') {
        let loader = document.getElementById('loading-screen');
        
        if (!loader) {
            loader = Utils.createElement('div', {
                id: 'loading-screen',
                classes: 'loading-3d'
            });
            loader.innerHTML = `
                <div class="loading-spinner"></div>
                <p class="loading-text">${message}</p>
            `;
            loader.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.9);
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                z-index: 2000;
            `;
            document.body.appendChild(loader);
        }
        
        loader.querySelector('.loading-text').textContent = message;
        loader.style.display = 'flex';
    },
    
    hideLoading() {
        const loader = document.getElementById('loading-screen');
        if (loader) {
            loader.style.display = 'none';
        }
    }
};

// Inicializar quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    UI.init();
});

window.UI = UI;
