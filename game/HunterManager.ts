
import * as THREE from 'three';
import { TerrainManager } from './TerrainManager';

interface Hunter {
  mesh: THREE.Group;
  laser: THREE.Line;
  lockTime: number;
  cooldownUntil: number;
  currentAim: THREE.Vector3;
  seed: number;
}

export class HunterManager {
  private scene: THREE.Scene;
  private terrain: TerrainManager;
  private hunters: Hunter[] = [];
  
  private lastSpawnTime: number = 0;

  constructor(scene: THREE.Scene, terrain: TerrainManager) {
    this.scene = scene;
    this.terrain = terrain;
  }

  private createHunterMesh(): THREE.Group {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 0.6), bodyMat);
    body.position.y = 1.1;
    group.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35), new THREE.MeshStandardMaterial({ color: 0xc49c71 }));
    head.position.y = 2.4;
    group.add(head);

    const rifle = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 1.8), new THREE.MeshStandardMaterial({ color: 0x000000 }));
    rifle.position.set(0.4, 2.0, 0.6);
    rifle.name = "rifle";
    group.add(rifle);

    return group;
  }

  private createLaser(): THREE.Line {
    const material = new THREE.LineBasicMaterial({ color: 0xff0000, transparent: true, opacity: 0 });
    const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), new THREE.Vector3(0,0,1000)]);
    const line = new THREE.Line(geometry, material);
    return line;
  }

  public update(playerPos: THREE.Vector3, playerVel: THREE.Vector3, dt: number, progress: number,
                onShoot: (pos: THREE.Vector3, dir: THREE.Vector3) => void,
                onTargetingReport: (isTargeting: boolean) => void) {
    
    // Difficulty Scaling based on progress (0.0 to 1.0)
    // 0% -> Easy: 2 hunters, 4.5s lock, 7s cooldown, high inaccuracy
    // 100% -> Hard: 12 hunters, 1.75s lock, 2.5s cooldown, high accuracy
    
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    
    const maxHunters = Math.floor(THREE.MathUtils.lerp(2, 12, p));
    const lockDuration = THREE.MathUtils.lerp(4.5, 1.75, p);
    const cooldownDuration = THREE.MathUtils.lerp(7000, 2500, p);
    // Accuracy Jitter: Max offset radius. 30 units at 0%, 0 units at 100%.
    const accuracyJitter = THREE.MathUtils.lerp(30, 0, p);
    // Spawn faster as difficulty increases to maintain pressure
    const spawnInterval = THREE.MathUtils.lerp(4000, 1000, p);

    const now = performance.now();
    
    // Spawn Logic
    if (this.hunters.length < maxHunters && now - this.lastSpawnTime > spawnInterval) {
      // 360 degree spawning around player
      const angle = Math.random() * Math.PI * 2;
      const distance = 300 + Math.random() * 200;
      const spawnX = playerPos.x + Math.sin(angle) * distance;
      const spawnZ = playerPos.z + Math.cos(angle) * distance;
      
      this.spawnHunter(spawnX, spawnZ, playerPos);
      this.lastSpawnTime = now;
    }

    let isAnyoneLockingPlayer = false;

    this.hunters.forEach(h => {
      // Check cooldown status
      if (now < h.cooldownUntil) {
        // Hunter is cooling down - hide laser and stop tracking
        (h.laser.material as THREE.LineBasicMaterial).opacity = 0;
        h.lockTime = 0;
        return;
      }

      const dist = h.mesh.position.distanceTo(playerPos);
      const rifle = h.mesh.getObjectByName("rifle")!;
      
      if (dist < 600) {
        // Predictive Aiming
        const bulletSpeed = 200;
        const travelTime = dist / bulletSpeed;
        const predictedTarget = playerPos.clone().add(playerVel.clone().multiplyScalar(travelTime));
        
        // Calculate smooth jitter (inaccuracy) using sine waves instead of random noise
        // This creates a "breathing" or "swaying" aim effect rather than chaotic shaking
        const swaySpeed = 0.003;
        const swayX = Math.sin(now * swaySpeed + h.seed) * accuracyJitter;
        const swayY = Math.cos(now * swaySpeed * 1.3 + h.seed) * accuracyJitter;
        const swayZ = Math.sin(now * swaySpeed * 0.7 + h.seed) * accuracyJitter;
        
        const idealTarget = predictedTarget.clone().add(new THREE.Vector3(swayX, swayY, swayZ));

        // Smoothly interpolate current aim towards the ideal target
        // Factor 5.0 * dt gives a responsive but smoothed movement
        h.currentAim.lerp(idealTarget, 5.0 * dt);

        // Point mesh and rifle at the smoothed aim position
        h.mesh.lookAt(h.currentAim);
        rifle.lookAt(h.currentAim);

        // Update Laser Visuals
        h.laser.position.copy(rifle.getWorldPosition(new THREE.Vector3()));
        h.laser.quaternion.copy(rifle.getWorldQuaternion(new THREE.Quaternion()));
        
        h.lockTime += dt;
        
        // Calculate lock progress
        const lockProgress = THREE.MathUtils.clamp(h.lockTime / lockDuration, 0, 1);
        (h.laser.material as THREE.LineBasicMaterial).opacity = lockProgress * 0.8;

        if (lockProgress > 0.2) isAnyoneLockingPlayer = true;

        if (h.lockTime > lockDuration) {
            const worldRifleTip = rifle.getWorldPosition(new THREE.Vector3());
            const dir = new THREE.Vector3(0, 0, 1).applyQuaternion(rifle.getWorldQuaternion(new THREE.Quaternion()));
            
            onShoot(worldRifleTip, dir);
            
            // Set cooldown
            h.cooldownUntil = now + cooldownDuration + Math.random() * 1000;
            h.lockTime = 0;
            (h.laser.material as THREE.LineBasicMaterial).opacity = 0;
        }
      } else {
        h.lockTime = 0;
        (h.laser.material as THREE.LineBasicMaterial).opacity = 0;
      }
    });

    onTargetingReport(isAnyoneLockingPlayer);

    // Cleanup hunters far behind or away
    this.hunters = this.hunters.filter(h => {
        if (h.mesh.position.distanceTo(playerPos) > 1000) {
            this.scene.remove(h.mesh);
            this.scene.remove(h.laser);
            return false;
        }
        return true;
    });
  }

  private spawnHunter(x: number, z: number, initialTarget: THREE.Vector3) {
    const mesh = this.createHunterMesh();
    // Use terrain height to prevent underground spawning
    const y = this.terrain.getHeightAt(x, z);
    mesh.position.set(x, y, z); 
    
    const laser = this.createLaser();
    this.scene.add(mesh);
    this.scene.add(laser);
    
    this.hunters.push({ 
      mesh, 
      laser, 
      lockTime: 0, 
      cooldownUntil: 0,
      currentAim: initialTarget.clone(),
      seed: Math.random() * 1000
    });
  }
}
