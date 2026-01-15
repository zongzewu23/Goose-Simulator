
import * as THREE from 'three';

export class ProjectileManager {
  private scene: THREE.Scene;
  private bullets: { mesh: THREE.Mesh, velocity: THREE.Vector3, life: number }[] = [];
  private speed: number = 200;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  public fire(pos: THREE.Vector3, dir: THREE.Vector3) {
    const geo = new THREE.CylinderGeometry(0.1, 0.1, 2, 4);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffff00 });
    const mesh = new THREE.Mesh(geo, mat);
    
    mesh.position.copy(pos);
    mesh.lookAt(pos.clone().add(dir));
    
    this.scene.add(mesh);
    this.bullets.push({
      mesh,
      velocity: dir.multiplyScalar(this.speed),
      life: 5.0
    });
  }

  public update(dt: number, onCheckHit: (pos: THREE.Vector3) => boolean) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.mesh.position.add(b.velocity.clone().multiplyScalar(dt));
      b.life -= dt;

      let hit = false;
      if (onCheckHit(b.mesh.position)) {
        hit = true;
      }

      if (b.life <= 0 || hit) {
        this.scene.remove(b.mesh);
        b.mesh.geometry.dispose();
        this.bullets.splice(i, 1);
      }
    }
  }
}
