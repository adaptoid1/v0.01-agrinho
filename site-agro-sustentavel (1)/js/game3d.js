// === GAME3D.JS - Jogo de Fazenda Tecnológica (Three.js) ===

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const Game3D = {
    scene: null,
    camera: null,
    renderer: null,
    controls: null,
    isRunning: false,
    animationId: null,
    
    // Estado do jogo
    state: {
        money: 1000,
        energy: 50,
        maxEnergy: 100,
        efficiency: 75,
        weather: 'sunny',
        selectedBuilding: null,
        buildings: [],
        drones: [],
        autoIrrigation: false,
        autoHarvest: false
    },
    
    // Configurações
    config: {
        gridSize: 10,
        cellSize: 2,
        energyUpdateInterval: 1000
    },
    
    // Dados das construções
    buildingTypes: {
        solar: { 
            name: 'Painel Solar', 
            price: 500, 
            energyOutput: 10,
            weatherBonus: { sunny: 2, cloudy: 0.5, rainy: 0.3, stormy: 0.1 },
            color: 0x1a237e,
            height: 0.5
        },
        wind: { 
            name: 'Turbina Eólica', 
            price: 800, 
            energyOutput: 15,
            weatherBonus: { sunny: 0.8, cloudy: 1, rainy: 1.2, stormy: 1.5 },
            color: 0xffffff,
            height: 4
        },
        thermal: { 
            name: 'Gerador Térmico', 
            price: 1200, 
            energyOutput: 25,
            weatherBonus: { sunny: 1, cloudy: 1, rainy: 1, stormy: 1 },
            color: 0xff5722,
            height: 2
        },
        drone: { 
            name: 'Drone Agrícola', 
            price: 300, 
            energyOutput: 0,
            energyCost: 5,
            color: 0x9c27b0,
            height: 0.5
        }
    },
    
    // Objetos 3D
    objects: {
        ground: null,
        grid: null,
        buildings: [],
        drones: [],
        particles: []
    },
    
    init() {
        this.container = document.getElementById('game3d-container');
        if (!this.container) {
            console.error('Game3D container not found');
            return false;
        }
        
        this.setupScene();
        this.setupLights();
        this.setupGround();
        this.setupGrid();
        this.setupControls();
        this.setupEventListeners();
        this.loadGame();
        return true;
    },
    
    setupScene() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x1a1a2e);
        this.scene.fog = new THREE.Fog(0x1a1a2e, 20, 50);
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(
            60,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            100
        );
        this.camera.position.set(15, 15, 15);
        this.camera.lookAt(0, 0, 0);
        
        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        this.container.appendChild(this.renderer.domElement);
        
        window.addEventListener('resize', () => this.onResize());
    },
    
    setupLights() {
        // Luz ambiente
        const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(ambientLight);
        
        // Luz direcional (sol)
        this.sunLight = new THREE.DirectionalLight(0xffffff, 1);
        this.sunLight.position.set(10, 20, 10);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.sunLight.shadow.camera.near = 0.5;
        this.sunLight.shadow.camera.far = 50;
        this.sunLight.shadow.camera.left = -20;
        this.sunLight.shadow.camera.right = 20;
        this.sunLight.shadow.camera.top = 20;
        this.sunLight.shadow.camera.bottom = -20;
        this.scene.add(this.sunLight);
        
        // Luz pontual para efeito tech
        const techLight = new THREE.PointLight(0x00ffff, 0.5, 30);
        techLight.position.set(0, 5, 0);
        this.scene.add(techLight);
    },
    
    setupGround() {
        // Chão principal
        const groundGeometry = new THREE.PlaneGeometry(30, 30);
        const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a472a,
            roughness: 0.8,
            metalness: 0.2
        });
        this.objects.ground = new THREE.Mesh(groundGeometry, groundMaterial);
        this.objects.ground.rotation.x = -Math.PI / 2;
        this.objects.ground.receiveShadow = true;
        this.scene.add(this.objects.ground);
        
        // Área de plantio
        const farmGeometry = new THREE.PlaneGeometry(
            this.config.gridSize * this.config.cellSize,
            this.config.gridSize * this.config.cellSize
        );
        const farmMaterial = new THREE.MeshStandardMaterial({
            color: 0x3d5c3d,
            roughness: 0.9
        });
        const farm = new THREE.Mesh(farmGeometry, farmMaterial);
        farm.rotation.x = -Math.PI / 2;
        farm.position.y = 0.01;
        farm.receiveShadow = true;
        this.scene.add(farm);
    },
    
    setupGrid() {
        const gridHelper = new THREE.GridHelper(
            this.config.gridSize * this.config.cellSize,
            this.config.gridSize,
            0x00ffff,
            0x003333
        );
        gridHelper.position.y = 0.02;
        this.scene.add(gridHelper);
        this.objects.grid = gridHelper;
    },
    
    setupControls() {
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.maxPolarAngle = Math.PI / 2.2;
        this.controls.minDistance = 5;
        this.controls.maxDistance = 30;
        this.controls.target.set(0, 0, 0);
    },
    
    setupEventListeners() {
        // Clique para construir
        this.renderer.domElement.addEventListener('click', (e) => this.handleClick(e));
        
        // Botões de construção
        document.querySelectorAll('#buildings-shop .building-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('#buildings-shop .building-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                this.state.selectedBuilding = btn.dataset.building;
            });
        });
        
        // Automação
        document.getElementById('auto-irrigation')?.addEventListener('change', (e) => {
            this.state.autoIrrigation = e.target.checked;
        });
        
        document.getElementById('auto-harvest')?.addEventListener('change', (e) => {
            this.state.autoHarvest = e.target.checked;
        });
    },
    
    handleClick(event) {
        if (!this.state.selectedBuilding) return;
        
        const rect = this.renderer.domElement.getBoundingClientRect();
        const mouse = new THREE.Vector2(
            ((event.clientX - rect.left) / rect.width) * 2 - 1,
            -((event.clientY - rect.top) / rect.height) * 2 + 1
        );
        
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, this.camera);
        
        const intersects = raycaster.intersectObject(this.objects.ground);
        
        if (intersects.length > 0) {
            const point = intersects[0].point;
            
            // Snap to grid
            const gridX = Math.round(point.x / this.config.cellSize) * this.config.cellSize;
            const gridZ = Math.round(point.z / this.config.cellSize) * this.config.cellSize;
            
            // Verificar se está dentro da área
            const halfSize = (this.config.gridSize * this.config.cellSize) / 2;
            if (Math.abs(gridX) < halfSize && Math.abs(gridZ) < halfSize) {
                this.placeBuilding(this.state.selectedBuilding, gridX, gridZ);
            }
        }
    },
    
    placeBuilding(type, x, z) {
        const buildingData = this.buildingTypes[type];
        
        // Verificar dinheiro
        if (this.state.money < buildingData.price) {
            this.showNotification('TechCoins insuficientes!', 'error');
            return;
        }
        
        // Verificar se já existe construção no local
        const exists = this.state.buildings.some(b => 
            Math.abs(b.x - x) < 0.1 && Math.abs(b.z - z) < 0.1
        );
        
        if (exists) {
            this.showNotification('Já existe uma construção aqui!', 'error');
            return;
        }
        
        // Criar mesh 3D baseado no tipo
        let mesh;
        
        switch (type) {
            case 'solar':
                mesh = this.createSolarPanel(x, z);
                break;
            case 'wind':
                mesh = this.createWindTurbine(x, z);
                break;
            case 'thermal':
                mesh = this.createThermalGenerator(x, z);
                break;
            case 'drone':
                mesh = this.createDrone(x, z);
                break;
        }
        
        // Deduzir custo
        this.state.money -= buildingData.price;
        
        // Adicionar ao estado
        this.state.buildings.push({
            type: type,
            x: x,
            z: z,
            mesh: mesh,
            efficiency: 100
        });
        
        this.showNotification(`${buildingData.name} construído!`, 'success');
        this.updateUI();
        this.saveGame();
    },
    
    createSolarPanel(x, z) {
        const group = new THREE.Group();
        
        // Base
        const baseGeometry = new THREE.BoxGeometry(1.5, 0.1, 1.5);
        const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.position.y = 0.05;
        base.castShadow = true;
        group.add(base);
        
        // Painel
        const panelGeometry = new THREE.BoxGeometry(1.4, 0.05, 1.2);
        const panelMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a237e,
            metalness: 0.8,
            roughness: 0.2
        });
        const panel = new THREE.Mesh(panelGeometry, panelMaterial);
        panel.position.y = 0.4;
        panel.rotation.x = -Math.PI / 6;
        panel.castShadow = true;
        group.add(panel);
        
        group.position.set(x, 0, z);
        this.scene.add(group);
        this.objects.buildings.push(group);
        
        return group;
    },
    
    createWindTurbine(x, z) {
        const group = new THREE.Group();
        
        // Torre
        const towerGeometry = new THREE.CylinderGeometry(0.1, 0.2, 4, 8);
        const towerMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc });
        const tower = new THREE.Mesh(towerGeometry, towerMaterial);
        tower.position.y = 2;
        tower.castShadow = true;
        group.add(tower);
        
        // Nacele
        const naceleGeometry = new THREE.BoxGeometry(0.3, 0.3, 0.5);
        const naceleMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
        const nacele = new THREE.Mesh(naceleGeometry, naceleMaterial);
        nacele.position.y = 4;
        nacele.position.z = 0.2;
        group.add(nacele);
        
        // Pás
        const bladeGroup = new THREE.Group();
        const bladeGeometry = new THREE.BoxGeometry(0.1, 1.5, 0.05);
        const bladeMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
        
        for (let i = 0; i < 3; i++) {
            const blade = new THREE.Mesh(bladeGeometry, bladeMaterial);
            blade.position.y = 0.75;
            blade.rotation.z = (i * Math.PI * 2) / 3;
            const bladeHolder = new THREE.Group();
            bladeHolder.add(blade);
            bladeHolder.rotation.z = (i * Math.PI * 2) / 3;
            bladeGroup.add(bladeHolder);
        }
        
        bladeGroup.position.y = 4;
        bladeGroup.position.z = 0.45;
        bladeGroup.userData.isRotating = true;
        group.add(bladeGroup);
        
        group.position.set(x, 0, z);
        group.userData.blades = bladeGroup;
        this.scene.add(group);
        this.objects.buildings.push(group);
        
        return group;
    },
    
    createThermalGenerator(x, z) {
        const group = new THREE.Group();
        
        // Base
        const baseGeometry = new THREE.CylinderGeometry(0.8, 1, 1, 16);
        const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x424242 });
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.position.y = 0.5;
        base.castShadow = true;
        group.add(base);
        
        // Chaminé
        const chimneyGeometry = new THREE.CylinderGeometry(0.3, 0.4, 1.5, 8);
        const chimneyMaterial = new THREE.MeshStandardMaterial({ color: 0xff5722 });
        const chimney = new THREE.Mesh(chimneyGeometry, chimneyMaterial);
        chimney.position.y = 1.75;
        chimney.castShadow = true;
        group.add(chimney);
        
        // Luz de calor
        const heatLight = new THREE.PointLight(0xff5722, 0.5, 5);
        heatLight.position.y = 2.5;
        group.add(heatLight);
        
        group.position.set(x, 0, z);
        this.scene.add(group);
        this.objects.buildings.push(group);
        
        return group;
    },
    
    createDrone(x, z) {
        const group = new THREE.Group();
        
        // Corpo
        const bodyGeometry = new THREE.SphereGeometry(0.3, 16, 16);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0x9c27b0,
            metalness: 0.5,
            roughness: 0.3
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        group.add(body);
        
        // Braços e hélices
        for (let i = 0; i < 4; i++) {
            const armGeometry = new THREE.BoxGeometry(0.5, 0.05, 0.05);
            const armMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
            const arm = new THREE.Mesh(armGeometry, armMaterial);
            arm.rotation.y = (i * Math.PI) / 2;
            arm.position.x = Math.cos((i * Math.PI) / 2) * 0.25;
            arm.position.z = Math.sin((i * Math.PI) / 2) * 0.25;
            group.add(arm);
            
            // Hélice
            const propGeometry = new THREE.BoxGeometry(0.3, 0.02, 0.05);
            const propMaterial = new THREE.MeshStandardMaterial({ color: 0x00ffff });
            const prop = new THREE.Mesh(propGeometry, propMaterial);
            prop.position.x = Math.cos((i * Math.PI) / 2) * 0.5;
            prop.position.z = Math.sin((i * Math.PI) / 2) * 0.5;
            prop.position.y = 0.1;
            prop.userData.isRotating = true;
            group.add(prop);
        }
        
        // Luz LED
        const ledLight = new THREE.PointLight(0x00ffff, 0.3, 3);
        group.add(ledLight);
        
        group.position.set(x, 2, z);
        group.userData.isDrone = true;
        group.userData.targetY = 2;
        group.userData.floatOffset = Math.random() * Math.PI * 2;
        
        this.scene.add(group);
        this.objects.drones.push(group);
        this.state.drones.push({ mesh: group, x: x, z: z });
        
        return group;
    },
    
    updateEnergy() {
        let totalEnergy = 0;
        const weather = this.state.weather;
        
        this.state.buildings.forEach(building => {
            const type = this.buildingTypes[building.type];
            if (type.energyOutput > 0) {
                const bonus = type.weatherBonus[weather] || 1;
                totalEnergy += type.energyOutput * bonus;
            }
        });
        
        // Custo dos drones
        const droneCost = this.state.drones.length * this.buildingTypes.drone.energyCost;
        
        this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + totalEnergy - droneCost);
        this.state.energy = Math.max(0, this.state.energy);
        
        // Atualizar eficiência baseada na energia
        this.state.efficiency = Math.round((this.state.energy / this.state.maxEnergy) * 100);
        
        this.updateUI();
    },
    
    updateUI() {
        // Dinheiro
        const moneyEl = document.getElementById('techcoins');
        if (moneyEl) moneyEl.textContent = Utils.formatNumber(this.state.money);
        
        // Energia
        const energyFill = document.getElementById('energy-fill');
        if (energyFill) {
            energyFill.style.width = `${(this.state.energy / this.state.maxEnergy) * 100}%`;
        }
        
        // Eficiência
        const efficiencyEl = document.getElementById('efficiency-3d');
        if (efficiencyEl) {
            const text = efficiencyEl.querySelector('.efficiency-text');
            if (text) text.textContent = `Eficiência: ${this.state.efficiency}%`;
        }
        
        // Drones
        const dronesEl = document.getElementById('drones-3d');
        if (dronesEl) {
            const text = dronesEl.querySelector('.drones-text');
            if (text) text.textContent = `Drones: ${this.state.drones.length}`;
        }
        
        // Clima
        const weatherEl = document.getElementById('weather-3d');
        if (weatherEl) {
            const weathers = {
                sunny: { emoji: '☀️', name: 'Ensolarado' },
                cloudy: { emoji: '☁️', name: 'Nublado' },
                rainy: { emoji: '🌧️', name: 'Chuvoso' },
                stormy: { emoji: '⛈️', name: 'Tempestade' }
            };
            const w = weathers[this.state.weather];
            weatherEl.querySelector('.weather-icon').textContent = w.emoji;
            weatherEl.querySelector('.weather-text').textContent = w.name;
        }
        
        // Saídas de energia
        this.updateEnergyOutputs();
    },
    
    updateEnergyOutputs() {
        let solarOutput = 0;
        let windOutput = 0;
        let thermalOutput = 0;
        
        const weather = this.state.weather;
        
        this.state.buildings.forEach(b => {
            const type = this.buildingTypes[b.type];
            const bonus = type.weatherBonus?.[weather] || 1;
            const output = (type.energyOutput || 0) * bonus;
            
            switch (b.type) {
                case 'solar': solarOutput += output; break;
                case 'wind': windOutput += output; break;
                case 'thermal': thermalOutput += output; break;
            }
        });
        
        document.getElementById('solar-output')?.textContent && 
            (document.getElementById('solar-output').textContent = `${Math.round(solarOutput)} kW`);
        document.getElementById('wind-output')?.textContent && 
            (document.getElementById('wind-output').textContent = `${Math.round(windOutput)} kW`);
        document.getElementById('thermal-output')?.textContent && 
            (document.getElementById('thermal-output').textContent = `${Math.round(thermalOutput)} kW`);
    },
    
    showNotification(message, type = 'info') {
        const notification = Utils.createElement('div', {
            classes: 'tech-notification',
            text: message
        });
        
        if (type === 'error') {
            notification.style.borderColor = '#ff0040';
        } else if (type === 'success') {
            notification.style.borderColor = '#00ff88';
        }
        
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    },
    
    animate() {
        if (!this.isRunning) return;
        
        this.animationId = requestAnimationFrame(() => this.animate());
        
        // Atualizar controles
        this.controls.update();
        
        // Animar turbinas eólicas
        this.objects.buildings.forEach(building => {
            if (building.userData.blades) {
                building.userData.blades.rotation.z += 0.05;
            }
        });
        
        // Animar drones
        const time = performance.now() * 0.001;
        this.objects.drones.forEach(drone => {
            // Flutuação
            const offset = drone.userData.floatOffset;
            drone.position.y = drone.userData.targetY + Math.sin(time * 2 + offset) * 0.2;
            
            // Rotação leve
            drone.rotation.y += 0.01;
            
            // Girar hélices
            drone.children.forEach(child => {
                if (child.userData.isRotating) {
                    child.rotation.y += 0.5;
                }
            });
        });
        
        // Renderizar
        this.renderer.render(this.scene, this.camera);
    },
    
    onResize() {
        if (!this.container || !this.camera || !this.renderer) return;
        
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    },
    
    saveGame() {
        const saveData = {
            money: this.state.money,
            energy: this.state.energy,
            weather: this.state.weather,
            buildings: this.state.buildings.map(b => ({
                type: b.type,
                x: b.x,
                z: b.z
            })),
            autoIrrigation: this.state.autoIrrigation,
            autoHarvest: this.state.autoHarvest
        };
        Utils.storage.save('agrinho_3d_save', saveData);
        UI.showSaveIndicator();
    },
    
    loadGame() {
        const saved = Utils.storage.load('agrinho_3d_save');
        if (saved) {
            this.state.money = saved.money || 1000;
            this.state.energy = saved.energy || 50;
            this.state.weather = saved.weather || 'sunny';
            this.state.autoIrrigation = saved.autoIrrigation || false;
            this.state.autoHarvest = saved.autoHarvest || false;
            
            // Reconstruir edifícios
            if (saved.buildings) {
                saved.buildings.forEach(b => {
                    this.state.money += this.buildingTypes[b.type].price; // Temporariamente adicionar para placeBuilding
                    this.state.selectedBuilding = b.type;
                    // Não chamar placeBuilding aqui para evitar loop
                });
            }
        }
    },
    
    start() {
        const screen = document.getElementById('game3d-screen');
        if (!screen) return;
        
        screen.classList.add('active');
        
        // Esperar o DOM atualizar
        requestAnimationFrame(() => {
            if (!this.init()) return;
            
            this.isRunning = true;
            this.animate();
            this.updateUI();
            
            // Atualizar energia periodicamente
            this.energyInterval = setInterval(() => {
                this.updateEnergy();
            }, this.config.energyUpdateInterval);
            
            // Mudar clima aleatoriamente
            this.weatherInterval = setInterval(() => {
                const weathers = ['sunny', 'cloudy', 'rainy', 'stormy'];
                this.state.weather = Utils.randomItem(weathers);
                this.updateUI();
            }, 30000);
            
            // Check for easter eggs
            if (typeof EasterEggs !== 'undefined') {
                EasterEggs.check3D(this.state);
            }
        });
    },
    
    stop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        if (this.energyInterval) {
            clearInterval(this.energyInterval);
        }
        if (this.weatherInterval) {
            clearInterval(this.weatherInterval);
        }
    }
};

window.Game3D = Game3D;
