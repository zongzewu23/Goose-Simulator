
import * as THREE from 'three';

export class FlockManager {
  private scene: THREE.Scene;
  private boids: THREE.Group[] = [];
  private wingStates: number[] = [];
  private numBoids: number = 20;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.init();
  }

  private init() {
    for (let i = 0; i < this.numBoids; i++) {
      const goose = this.createGooseMesh();
      
      // Random initial position in a V-ish area behind player
      const x = (Math.random() - 0.5) * 40;
      const y = 30 + (Math.random() - 0.5) * 10;
      const z = -20 - Math.random() * 50;
      
      goose.position.set(x, y, z);
      this.scene.add(goose);
      this.boids.push(goose);
      this.wingStates.push(Math.random() * Math.PI * 2);
    }
  }

  private createGooseMesh(): THREE.Group {
    const group = new THREE.Group();
    
    // Body
    const bodyGeo = new THREE.BoxGeometry(0.8, 0.4, 1.5);
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const body = new THREE.Mesh(bodyGeo, whiteMat);
    group.add(body);

    // Neck/Head
    const neckGeo = new THREE.BoxGeometry(0.2, 0.8, 0.2);
    const neck = new THREE.Mesh(neckGeo, whiteMat);
    neck.position.set(0, 0.4, 0.6);
    neck.rotation.x = -0.5;
    group.add(neck);

    // Beak
    const beakGeo = new THREE.BoxGeometry(0.2, 0.1, 0.3);
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xffa500 });
    const beak = new THREE.Mesh(beakGeo, orangeMat);
    beak.position.set(0, 0.7, 0.8);
    group.add(beak);

    // Wings
    const wingGeo = new THREE.BoxGeometry(1.5, 0.05, 0.8);
    const leftWing = new THREE.Mesh(wingGeo, whiteMat);
    leftWing.position.set(-0.75, 0, 0);
    leftWing.name = "leftWing";
    
    const rightWing = new THREE.Mesh(wingGeo, whiteMat);
    rightWing.position.set(0.75, 0, 0);
    rightWing.name = "rightWing";

    group.add(leftWing);
    group.add(rightWing);

    group.castShadow = true;
    return group;
  }

  public update(playerPosition: THREE.Vector3, playerVelocity: THREE.Vector3, dt: number) {
    const formationOffset = new THREE.Vector3(0, 0, 15); // Target behind player

    this.boids.forEach((boid, i) => {
      // Flapping
      this.wingStates[i] += dt * 15;
      const flap = Math.sin(this.wingStates[i]) * 0.5;
      
      const lw = boid.getObjectByName("leftWing");
      const rw = boid.getObjectByName("rightWing");
      if (lw && rw) {
        lw.rotation.z = flap;
        rw.rotation.z = -flap;
      }

      // Simple Follow Logic (Boids-lite)
      const targetPos = playerPosition.clone().add(formationOffset);
      
      // V-Formation offsets
      const offsetFactor = (i % 2 === 0 ? 1 : -1) * (Math.floor(i / 2) + 1);
      targetPos.x += offsetFactor * 6;
      targetPos.z += Math.abs(offsetFactor) * 8;
      targetPos.y += Math.sin(this.wingStates[i] * 0.5) * 2; // hover slight bob

      // Smooth move to target
      boid.position.lerp(targetPos, 0.03);
      
      // Look direction
      const forward = playerVelocity.clone().normalize();
      boid.lookAt(boid.position.clone().add(forward));
    });
  }
}
