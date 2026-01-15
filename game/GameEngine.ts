
import * as THREE from 'three';
import { TerrainManager } from './TerrainManager';
import { FlockManager } from './FlockManager';
import { HunterManager } from './HunterManager';
import { ProjectileManager } from './ProjectileManager';
import { AudioManager } from './AudioManager';
import { GameStats } from '../App';

interface GameEngineCallbacks {
  onGameOver: (stats: GameStats) => void;
  onVictory: (stats: GameStats) => void;
  onHit: () => void;
  onTargetedChange: (targeted: boolean) => void;
  onFrameUpdate: (distance: number, heading: number, toGoal: number) => void;
}

export class GameEngine {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private clock: THREE.Clock;
  private container: HTMLElement;
  
  private player: THREE.Group;
  private playerVelocity: THREE.Vector3 = new THREE.Vector3(0, 0, -50);
  private currentHeading: number = 0; // 0 is South (-Z)
  private turnSpeed: number = 1.8;
  
  private terrain: TerrainManager;
  private flock: FlockManager;
  private hunters: HunterManager;
  private projectiles: ProjectileManager;
  private audio: AudioManager;
  
  private southwardDistance: number = 0;
  private lastPosition: THREE.Vector3 = new THREE.Vector3();
  private startTime: number;
  private health: number = 3;
  private callbacks: GameEngineCallbacks;
  
  private keys: Record<string, boolean> = {};
  private mouseX: number = 0;
  private mouseY: number = 0;
  
  private running: boolean = true;
  private reservePosition: THREE.Vector3 = new THREE.Vector3(0, 0, -4000);
  private readonly totalDistance: number = 4000;

  constructor(container: HTMLElement, callbacks: GameEngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.clock = new THREE.Clock();
    this.startTime = performance.now();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb);
    this.scene.fog = new THREE.FogExp2(0x87ceeb, 0.0008);

    this.camera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 5000);
    
    this.player = new THREE.Group();
    this.player.add(this.camera);
    this.scene.add(this.player);
    this.player.position.set(0, 100, 0);
    this.lastPosition.copy(this.player.position);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);

    const sun = new THREE.DirectionalLight(0xffffff, 1.2);
    sun.position.set(100, 300, 100);
    sun.castShadow = true;
    this.scene.add(sun);
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.7));

    this.audio = new AudioManager(this.camera);
    this.terrain = new TerrainManager(this.scene);
    this.flock = new FlockManager(this.scene);
    // Pass terrain to HunterManager for ground clamping
    this.hunters = new HunterManager(this.scene, this.terrain);
    this.projectiles = new ProjectileManager(this.scene);

    // Nature Reserve Visuals
    const domeGeo = new THREE.CylinderGeometry(250, 250, 1000, 32);
    const domeMat = new THREE.MeshBasicMaterial({ color: 0x00ff00, transparent: true, opacity: 0.15, side: THREE.DoubleSide });
    const reserveDome = new THREE.Mesh(domeGeo, domeMat);
    reserveDome.position.copy(this.reservePosition);
    this.scene.add(reserveDome);

    window.addEventListener('keydown', (e) => this.keys[e.code] = true);
    window.addEventListener('keyup', (e) => this.keys[e.code] = false);
    window.addEventListener('mousemove', (e) => this.handleMouseMove(e));

    this.animate();
  }

  private handleMouseMove(e: MouseEvent) {
    this.mouseX = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
    this.mouseY = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
  }

  private handleInput(dt: number) {
    // Turning
    let turnInput = 0;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) turnInput -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) turnInput += 1;
    
    this.currentHeading += turnInput * this.turnSpeed * dt;

    // Flight Constants
    const baseSpeed = 55;
    
    // Calculate Velocity vector from heading
    // Heading 0 is South (-Z)
    this.playerVelocity.x = Math.sin(this.currentHeading) * baseSpeed;
    this.playerVelocity.z = -Math.cos(this.currentHeading) * baseSpeed;

    // Vertical Movement
    if (this.keys['KeyW'] || this.keys['ArrowUp']) this.playerVelocity.y += 40 * dt;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) this.playerVelocity.y -= 40 * dt;
    
    // Altitude dampening
    this.playerVelocity.y *= 0.95;

    // View Rots
    const targetPitch = -this.mouseY * (Math.PI / 4);
    const targetYaw = -this.mouseX * (Math.PI / 2.5);
    const targetBank = -turnInput * (Math.PI / 4); // Max bank 45 deg

    this.camera.rotation.x = THREE.MathUtils.lerp(this.camera.rotation.x, targetPitch, 0.1);
    this.camera.rotation.y = THREE.MathUtils.lerp(this.camera.rotation.y, targetYaw, 0.1);
    this.camera.rotation.z = THREE.MathUtils.lerp(this.camera.rotation.z, targetBank, 0.1);
  }

  private animate = () => {
    if (!this.running) return;
    requestAnimationFrame(this.animate);

    let dt = this.clock.getDelta();
    // Safety check for NaN or extreme jumps
    if (isNaN(dt) || dt <= 0 || dt > 0.1) dt = 0.016;

    this.handleInput(dt);

    // Position Update
    this.lastPosition.copy(this.player.position);
    const movement = this.playerVelocity.clone().multiplyScalar(dt);
    this.player.position.add(movement);

    // Scoring: SOUTHWARD progress only (negative Z direction)
    const southwardMovement = -(this.player.position.z - this.lastPosition.z);
    if (!isNaN(southwardMovement) && southwardMovement > 0) {
      this.southwardDistance += southwardMovement;
    }

    // Constraints & Ground Collision
    const terrainHeight = this.terrain.getHeightAt(this.player.position.x, this.player.position.z);
    if (this.player.position.y < terrainHeight + 3) {
      this.audio.play('hitImpact');
      this.triggerGameOver();
      return;
    }
    this.player.position.y = THREE.MathUtils.clamp(this.player.position.y, 5, 400);
    this.player.position.x = THREE.MathUtils.clamp(this.player.position.x, -500, 500);

    // Nature Reserve check
    const distToReserve = this.player.position.distanceTo(this.reservePosition);
    if (distToReserve < 250) {
      this.triggerVictory();
      return;
    }

    // Systems updates
    this.terrain.update(this.player.position);
    this.flock.update(this.player.position, this.playerVelocity, dt);
    
    // Calculate progress for difficulty scaling (0.0 to 1.0) based on Z distance traveled towards goal
    const progress = THREE.MathUtils.clamp(Math.abs(this.player.position.z) / this.totalDistance, 0, 1);

    let anyoneLocking = false;
    this.hunters.update(this.player.position, this.playerVelocity, dt, progress, (pos, dir) => {
      this.projectiles.fire(pos, dir);
      this.audio.playPositional('gunshot', pos);
    }, (locking) => { if (locking) anyoneLocking = true; });
    
    this.callbacks.onTargetedChange(anyoneLocking);

    this.projectiles.update(dt, (projPos) => {
      if (projPos.distanceTo(this.player.position) < 5) {
        this.handlePlayerHit();
        return true;
      }
      return false;
    });

    // Real-time Frame Update for UI
    this.callbacks.onFrameUpdate(this.southwardDistance || 0, this.currentHeading, distToReserve);

    this.renderer.render(this.scene, this.camera);
  };

  private handlePlayerHit() {
    this.callbacks.onHit();
    this.audio.play('hitImpact');
    this.audio.play('painSound');
    if (this.health <= 1) this.triggerGameOver();
  }

  private triggerGameOver() {
    this.running = false;
    this.audio.play('deathSound');
    this.callbacks.onGameOver(this.getStats());
  }

  private triggerVictory() {
    this.running = false;
    this.audio.play('victoryFanfare');
    this.callbacks.onVictory(this.getStats());
  }

  private getStats(): GameStats {
    const safeDistance = isNaN(this.southwardDistance) ? 0 : this.southwardDistance;
    return {
      distance: safeDistance,
      time: (performance.now() - this.startTime) / 1000,
      huntersEvaded: Math.floor(safeDistance / 150),
    };
  }

  public updateHealth(health: number) { this.health = health; }

  public handleResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  public dispose() {
    this.running = false;
    this.renderer.dispose();
    if (this.container.contains(this.renderer.domElement)) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
