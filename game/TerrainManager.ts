
import * as THREE from 'three';

export class TerrainManager {
  private scene: THREE.Scene;
  private chunks: Map<string, THREE.Mesh> = new Map();
  private chunkSize: number = 200;
  private renderDistance: number = 3;
  private material: THREE.MeshStandardMaterial;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.material = new THREE.MeshStandardMaterial({
      color: 0x3d5a2d,
      roughness: 0.8,
      metalness: 0.1,
      flatShading: true,
    });
  }

  public update(playerPosition: THREE.Vector3) {
    const px = Math.floor(playerPosition.x / this.chunkSize);
    const pz = Math.floor(playerPosition.z / this.chunkSize);

    // Load chunks in range
    for (let x = px - this.renderDistance; x <= px + this.renderDistance; x++) {
      for (let z = pz - this.renderDistance; z <= pz + this.renderDistance; z++) {
        const key = `${x},${z}`;
        if (!this.chunks.has(key)) {
          this.createChunk(x, z);
        }
      }
    }

    // Unload far chunks
    for (const [key, mesh] of this.chunks.entries()) {
      const [cx, cz] = key.split(',').map(Number);
      if (Math.abs(cx - px) > this.renderDistance + 1 || Math.abs(cz - pz) > this.renderDistance + 1) {
        this.scene.remove(mesh);
        mesh.geometry.dispose();
        this.chunks.delete(key);
      }
    }
  }

  private createChunk(x: number, z: number) {
    const geometry = new THREE.PlaneGeometry(this.chunkSize, this.chunkSize, 20, 20);
    geometry.rotateX(-Math.PI / 2);

    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const px = positions.getX(i) + x * this.chunkSize;
      const pz = positions.getZ(i) + z * this.chunkSize;
      const py = this.calculateHeight(px, pz);
      positions.setY(i, py);
    }
    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(geometry, this.material);
    mesh.position.set(x * this.chunkSize, 0, z * this.chunkSize);
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    this.chunks.set(`${x},${z}`, mesh);
  }

  private calculateHeight(x: number, z: number): number {
    // Simple layered noise
    const scale1 = 0.01;
    const h1 = Math.sin(x * scale1) * Math.cos(z * scale1) * 20;
    const scale2 = 0.05;
    const h2 = Math.sin(x * scale2 + 2) * Math.cos(z * scale2 - 1) * 5;
    
    // Ground plane
    let height = h1 + h2;
    
    // Add some larger hills
    if (Math.abs(x) > 50) {
        height += (Math.abs(x) - 50) * 0.2;
    }

    return height;
  }

  public getHeightAt(x: number, z: number): number {
    return this.calculateHeight(x, z);
  }
}
