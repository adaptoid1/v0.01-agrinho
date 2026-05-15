// === MAIN.JS - Inicialização e coordenação do jogo ===

const App = {
    version: '1.0.0',
    
    async init() {
        console.log('[Agrinho] Iniciando aplicação v' + this.version);
        
        // Verificar suporte do navegador
        if (!this.checkBrowserSupport()) {
            alert('Seu navegador não suporta todos os recursos necessários. Por favor, use um navegador moderno como Chrome, Firefox ou Edge.');
            return;
        }
        
        // Carregar dados salvos
        this.loadUserPreferences();
        
        // Inicializar sistemas
        this.initializeSystems();
        
        // Auto-save periódico
        this.setupAutoSave();
        
        console.log('[Agrinho] Aplicação iniciada com sucesso!');
    },
    
    checkBrowserSupport() {
        const features = {
            canvas: !!document.createElement('canvas').getContext,
            localStorage: (() => {
                try {
                    localStorage.setItem('test', 'test');
                    localStorage.removeItem('test');
                    return true;
                } catch (e) {
                    return false;
                }
            })(),
            webgl: (() => {
                try {
                    const canvas = document.createElement('canvas');
                    return !!(window.WebGLRenderingContext && 
                             (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
                } catch (e) {
                    return false;
                }
            })()
        };
        
        console.log('[Agrinho] Suporte do navegador:', features);
        
        return features.canvas && features.localStorage;
    },
    
    loadUserPreferences() {
        const prefs = Utils.storage.load('agrinho_preferences');
        
        if (prefs) {
            // Aplicar preferências salvas
            if (prefs.soundEnabled !== undefined) {
                this.soundEnabled = prefs.soundEnabled;
            }
            if (prefs.musicEnabled !== undefined) {
                this.musicEnabled = prefs.musicEnabled;
            }
        }
    },
    
    saveUserPreferences() {
        Utils.storage.save('agrinho_preferences', {
            soundEnabled: this.soundEnabled,
            musicEnabled: this.musicEnabled,
            lastPlayed: new Date().toISOString()
        });
    },
    
    initializeSystems() {
        // Os sistemas são inicializados automaticamente quando seus scripts carregam
        // Este método é para qualquer inicialização adicional necessária
        
        // Adicionar handler de visibilidade da página
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                // Pausar quando a aba não está visível
                if (UI.currentScreen === 'game2d' || UI.currentScreen === 'game3d') {
                    if (!UI.isPaused) {
                        UI.togglePause();
                    }
                }
            }
        });
        
        // Handler de antes de fechar
        window.addEventListener('beforeunload', (e) => {
            // Salvar automaticamente
            if (UI.currentScreen === 'game2d' && window.Game2D) {
                Game2D.saveGame();
            } else if (UI.currentScreen === 'game3d' && window.Game3D) {
                Game3D.saveGame();
            }
        });
    },
    
    setupAutoSave() {
        // Auto-save a cada 2 minutos
        setInterval(() => {
            if (UI.currentScreen === 'game2d' && window.Game2D && !UI.isPaused) {
                Game2D.saveGame();
            } else if (UI.currentScreen === 'game3d' && window.Game3D && !UI.isPaused) {
                Game3D.saveGame();
            }
        }, 120000);
    },
    
    // Métodos utilitários globais
    getGameState() {
        if (UI.currentScreen === 'game2d') {
            return Game2D.state;
        } else if (UI.currentScreen === 'game3d') {
            return Game3D.state;
        }
        return null;
    },
    
    resetAllData() {
        if (confirm('Tem certeza que deseja apagar todos os dados salvos? Esta ação não pode ser desfeita.')) {
            Utils.storage.clear();
            location.reload();
        }
    }
};

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// Expor globalmente
window.App = App;
