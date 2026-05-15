// === UTILS.JS - Funções utilitárias globais ===

const Utils = {
    // Seletor simplificado
    $(selector) {
        return document.querySelector(selector);
    },
    
    $$(selector) {
        return document.querySelectorAll(selector);
    },
    
    // Criar elemento com classes e atributos
    createElement(tag, options = {}) {
        const el = document.createElement(tag);
        if (options.classes) {
            el.className = options.classes;
        }
        if (options.id) {
            el.id = options.id;
        }
        if (options.text) {
            el.textContent = options.text;
        }
        if (options.html) {
            el.innerHTML = options.html;
        }
        if (options.attrs) {
            Object.entries(options.attrs).forEach(([key, value]) => {
                el.setAttribute(key, value);
            });
        }
        return el;
    },
    
    // Número aleatório entre min e max
    random(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },
    
    // Escolher item aleatório de array
    randomItem(array) {
        return array[Math.floor(Math.random() * array.length)];
    },
    
    // Formatar número com separador de milhares
    formatNumber(num) {
        return num.toLocaleString('pt-BR');
    },
    
    // Delay com Promise
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },
    
    // Lerp (interpolação linear)
    lerp(start, end, t) {
        return start + (end - start) * t;
    },
    
    // Clamp (limitar valor entre min e max)
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },
    
    // Distância entre dois pontos
    distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    },
    
    // Converter graus para radianos
    degToRad(degrees) {
        return degrees * (Math.PI / 180);
    },
    
    // Verificar colisão entre dois retângulos
    rectCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    },
    
    // Debounce
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Throttle
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // Storage helpers
    storage: {
        save(key, data) {
            try {
                localStorage.setItem(key, JSON.stringify(data));
                return true;
            } catch (e) {
                console.error('Erro ao salvar:', e);
                return false;
            }
        },
        
        load(key) {
            try {
                const data = localStorage.getItem(key);
                return data ? JSON.parse(data) : null;
            } catch (e) {
                console.error('Erro ao carregar:', e);
                return null;
            }
        },
        
        remove(key) {
            localStorage.removeItem(key);
        },
        
        clear() {
            localStorage.clear();
        }
    },
    
    // Easing functions
    easing: {
        linear: t => t,
        easeInQuad: t => t * t,
        easeOutQuad: t => t * (2 - t),
        easeInOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
        easeInCubic: t => t * t * t,
        easeOutCubic: t => (--t) * t * t + 1,
        easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
        easeOutElastic: t => {
            const p = 0.3;
            return Math.pow(2, -10 * t) * Math.sin((t - p / 4) * (2 * Math.PI) / p) + 1;
        },
        easeOutBounce: t => {
            if (t < 1 / 2.75) {
                return 7.5625 * t * t;
            } else if (t < 2 / 2.75) {
                return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
            } else if (t < 2.5 / 2.75) {
                return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
            } else {
                return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
            }
        }
    },
    
    // Animação com requestAnimationFrame
    animate(duration, callback, easing = 'linear') {
        const start = performance.now();
        const easingFn = typeof easing === 'function' ? easing : this.easing[easing];
        
        const tick = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = easingFn(progress);
            
            callback(easedProgress, progress);
            
            if (progress < 1) {
                requestAnimationFrame(tick);
            }
        };
        
        requestAnimationFrame(tick);
    },
    
    // Event emitter simples
    createEventEmitter() {
        const events = {};
        
        return {
            on(event, callback) {
                if (!events[event]) events[event] = [];
                events[event].push(callback);
            },
            
            off(event, callback) {
                if (!events[event]) return;
                events[event] = events[event].filter(cb => cb !== callback);
            },
            
            emit(event, data) {
                if (!events[event]) return;
                events[event].forEach(callback => callback(data));
            }
        };
    },
    
    // Pool de objetos para performance
    createObjectPool(factory, initialSize = 10) {
        const pool = [];
        
        for (let i = 0; i < initialSize; i++) {
            pool.push(factory());
        }
        
        return {
            get() {
                return pool.length > 0 ? pool.pop() : factory();
            },
            
            release(obj) {
                pool.push(obj);
            },
            
            size() {
                return pool.length;
            }
        };
    }
};

// Tornar disponível globalmente
window.Utils = Utils;
window.$ = Utils.$.bind(Utils);
window.$$ = Utils.$$.bind(Utils);
