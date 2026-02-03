import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import GUI from 'lil-gui';
import gsap from 'gsap';
import { solarSystemData } from './data.js';

// ... (previous imports and setup remain, this is just to context) ...
// We need to inject the import at the top (which ReplaceFileContent will do if I include the whole file, but I should use MultiReplace for targeted edits, 
// OR simpler: just Replace the Interaction and Animation sections since I need to change how camera works.)

// WAIT. ReplaceFileContent replaces a contigous block. I need to add GSAP import at top AND change click logic at bottom.
// I will use two steps or just rewrite the interaction/animate parts if I can.
// Actually, I can use MultiReplaceFileContent to do both.
// Let's use MultiReplaceFileContent.


// --- Scene Setup ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

// Add stars background
const starsGeometry = new THREE.BufferGeometry();
const starsCount = 5000;
const posArray = new Float32Array(starsCount * 3);
for(let i = 0; i < starsCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 2000; // Spread stars far out
}
starsGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
const starsMaterial = new THREE.PointsMaterial({size: 0.2, color: 0xffffff});
const stars = new THREE.Points(starsGeometry, starsMaterial);
scene.add(stars);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 10000);
camera.position.set(0, 50, 100);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true; // Enable Shadows
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxDistance = 500;
controls.minDistance = 2;

// --- Settings ---
const settings = {
    speed: 1.0,
    pause: false,
    showOrbits: true,
    resetCamera: () => resetCamera()
};

const gui = new GUI();
gui.add(settings, 'speed', 0, 10).name('Time Speed');
gui.add(settings, 'pause').name('Pause Animation');
gui.add(settings, 'showOrbits').name('Show Orbits').onChange(visible => {
    orbitalObjects.forEach(obj => {
        if (obj.orbitMesh) obj.orbitMesh.visible = visible;
    });
});
gui.add(settings, 'resetCamera').name('Reset Camera');

// --- Lighting ---
// Sun light (Point Light)
const sunLight = new THREE.PointLight(0xffffff, 3000, 1000); // Intensity adjusted
sunLight.position.set(0, 0, 0);
sunLight.castShadow = true; // Sun casts shadows
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
scene.add(sunLight);

// Ambient light for general visibility (dimmer to make shadows pop)
const ambientLight = new THREE.AmbientLight(0x222222);
scene.add(ambientLight);

// --- Helpers ---
const textureLoader = new THREE.TextureLoader();

function createMaterial(baseColor, texturePath, isEmissive = false) {
    const materialParams = {
        color: baseColor,
    };

    if (isEmissive) {
        materialParams.emissive = baseColor;
        materialParams.emissiveIntensity = 2; 
        return new THREE.MeshBasicMaterial(materialParams);
    }
    
    // Attempt to load texture
    // Only set map if we think it exists (or just set it, three.js handles 404 gracefully by ignoring it usually, but we want color fallback)
    // We already have a good fallback system: textureLoader.load returns black if fail, but combined with color it tints. 
    // Actually, create material first then load texture.
    const mat = new THREE.MeshStandardMaterial(materialParams);
    
    textureLoader.load(texturePath, (tex) => {
        mat.map = tex;
        mat.needsUpdate = true;
    });

    return mat;
}

// Color mapping based on type or name
function getColor(name, type) {
    if (name === 'Sun') return 0xffff00;
    if (type === 'rocky') {
        if (name === 'Earth') return 0x2233ff;
        if (name === 'Mars') return 0xff4500;
        return 0xaaaaaa;
    }
    if (type === 'gas') {
        if (name === 'Jupiter') return 0xd2b48c;
        if (name === 'Saturn') return 0xf4a460;
        return 0xcc9966;
    }
    if (type === 'ice') return 0xadd8e6;
    return 0xffffff;
}

// Objects storage for animation
const orbitalObjects = []; 

// --- Create Sun ---
const sunData = solarSystemData.sun;
const sunGeometry = new THREE.SphereGeometry(sunData.radius, 32, 32);
const sunMaterial = createMaterial(getColor('Sun', 'star'), sunData.texture, true);
const sunMesh = new THREE.Mesh(sunGeometry, sunMaterial);
scene.add(sunMesh);

// Add Sun Glow Sprite (optional polish)
const spriteMaterial = new THREE.SpriteMaterial({ 
    map: textureLoader.load('https://threejs.org/examples/textures/sprites/glow.png'), 
    color: 0xffaa00, 
    transparent: true, 
    blending: THREE.AdditiveBlending 
});
const sprite = new THREE.Sprite(spriteMaterial);
sprite.scale.set(30, 30, 1.0);
sunMesh.add(sprite); // Glow moves with sun

orbitalObjects.push({
    mesh: sunMesh,
    data: sunData,
    angle: 0,
    orbitSpeed: 0,
    distance: 0,
    rotationSpeed: sunData.rotationSpeed
});

// --- Create Planets ---
solarSystemData.planets.forEach(planet => {
    // 1. Planet Mesh
    const geometry = new THREE.SphereGeometry(planet.radius, 32, 32);
    const color = getColor(planet.name, planet.type);
    const material = createMaterial(color, planet.texture);
    const mesh = new THREE.Mesh(geometry, material);
    
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    // 2. Orbit Loop (Visual)
    const orbitGeometry = new THREE.RingGeometry(planet.distance - 0.1, planet.distance + 0.1, 128);
    const orbitMaterial = new THREE.MeshBasicMaterial({ color: 0x333333, side: THREE.DoubleSide });
    const orbitMesh = new THREE.Mesh(orbitGeometry, orbitMaterial);
    orbitMesh.rotation.x = Math.PI / 2;
    scene.add(orbitMesh);

    // 3. Rings (Saturn specific, simplistic)
    if (planet.rings) {
        const ringGeo = new THREE.RingGeometry(planet.radius * 1.4, planet.radius * 2.2, 64);
        const ringMat = new THREE.MeshStandardMaterial({ color: 0xc2b280, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2;
        ringMesh.receiveShadow = true;
        mesh.add(ringMesh);
    }

    scene.add(mesh);

    // Store planet data for animation
    const planetObj = {
        mesh: mesh,
        orbitMesh: orbitMesh, 
        data: planet,
        angle: Math.random() * Math.PI * 2, 
        distance: planet.distance,
        orbitSpeed: planet.orbitSpeed,
        rotationSpeed: planet.rotationSpeed,
        moons: []
    };
    orbitalObjects.push(planetObj);

    // --- Create Moons ---
    if (planet.moons && planet.moons.length > 0) {
        planet.moons.forEach(moon => {
            const moonGeo = new THREE.SphereGeometry(moon.radius, 16, 16);
            const moonMat = createMaterial(0x888888, moon.texture);
            const moonMesh = new THREE.Mesh(moonGeo, moonMat);
            
            moonMesh.castShadow = true;
            moonMesh.receiveShadow = true;
            
            mesh.add(moonMesh);
            
            planetObj.moons.push({
                mesh: moonMesh,
                data: moon,
                angle: Math.random() * Math.PI * 2,
                distance: moon.distance,
                orbitSpeed: moon.orbitSpeed
            });
        });
    }
});

// --- Asteroid Belt ---
// Roughly between Mars (30) and Jupiter (40)
const asteroidCount = 2000;
const asteroidGeo = new THREE.BufferGeometry();
const asteroidPos = new Float32Array(asteroidCount * 3);
const asteroidColors = new Float32Array(asteroidCount * 3); // grayscale variations

for(let i = 0; i < asteroidCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    // Dist between 32 and 38
    const distance = 32 + Math.random() * 6;
    const spreadY = (Math.random() - 0.5) * 2; // Flat belt with slight spread

    const x = Math.cos(angle) * distance;
    const y = spreadY;
    const z = Math.sin(angle) * distance;
    
    asteroidPos[i*3] = x;
    asteroidPos[i*3+1] = y;
    asteroidPos[i*3+2] = z;

    // Color: greyish
    const gray = 0.5 + Math.random() * 0.3;
    asteroidColors[i*3] = gray;
    asteroidColors[i*3+1] = gray;
    asteroidColors[i*3+2] = gray;
}

asteroidGeo.setAttribute('position', new THREE.BufferAttribute(asteroidPos, 3));
asteroidGeo.setAttribute('color', new THREE.BufferAttribute(asteroidColors, 3));
const asteroidMat = new THREE.PointsMaterial({ size: 0.1, vertexColors: true });
const asteroidBelt = new THREE.Points(asteroidGeo, asteroidMat);
scene.add(asteroidBelt);


// --- Interaction ---
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const infoDiv = document.getElementById('planet-info');

// Focus State
let focusedObject = null;
let cameraOffset = new THREE.Vector3(0, 0, 0);

window.addEventListener('click', onMouseClick);
window.addEventListener('dblclick', () => resetCamera()); // Double click to reset too

function onMouseClick(event) {
    if (event.target.closest('.lil-gui')) return; // Ignore clicks on GUI

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(scene.children, true); 

    if (intersects.length > 0) {
        let object = intersects[0].object;
        
        // Find the root object (planet/sun)
        let targetObj = null;
        let pObj = null;

        if (object === sunMesh) {
             targetObj = sunMesh;
             pObj = orbitalObjects[0]; // Sun
        } else {
             for (let p of orbitalObjects) {
                 if (p.mesh === object || (object.parent === p.mesh)) {
                     targetObj = p.mesh;
                     pObj = p;
                     break;
                 }
                 // Check moons
                 for(let m of p.moons) {
                     if (m.mesh === object) {
                         targetObj = m.mesh;
                         pObj = m; // Moon object
                         break;
                     }
                 }
                 if (targetObj) break;
             }
        }
        
        if (pObj) {
            const d = pObj.data;
            infoDiv.innerHTML = `
                <div style="background: rgba(0,0,0,0.7); padding: 15px; border-radius: 8px; border: 1px solid ${getColor(d.name, d.type).toString(16).replace(/^0x/, '#')}">
                    <h2 style="margin: 0 0 10px 0; color: ${getColor(d.name, d.type).toString(16).replace(/^0x/, '#')}">${d.name}</h2>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; text-align: left; font-size: 0.9em;">
                        <div><strong>Type:</strong> ${d.type ? d.type.toUpperCase() : 'N/A'}</div>
                        <div><strong>Radius:</strong> ${d.radius} x Earth</div>
                        
                        <div><strong>Mass:</strong> ${d.mass || 'N/A'}</div>
                        <div><strong>Gravity:</strong> ${d.gravity ? d.gravity + ' m/s²' : 'N/A'}</div>
                        
                        <div><strong>Distance:</strong> ${d.distance ? d.distance + ' AU (approx)' : '0'}</div>
                        <div><strong>Orbit Period:</strong> ${d.orbitalPeriod ? d.orbitalPeriod + ' days' : 'N/A'}</div>
                        
                        <div><strong>Rotation:</strong> ${d.rotationSpeed ? (d.rotationSpeed * 1000).toFixed(2) : 0}</div>
                        <div><strong>Moons:</strong> ${d.moons ? d.moons.length : 0}</div>
                    </div>
                </div>
            `;
            
            focusOnObject(targetObj, pObj.data.radius);
        }
    }
}

function focusOnObject(mesh, radius) {
    focusedObject = mesh;
    
    // Calculate a nice offset position (e.g., 5x radius away, slightly up)
    // We can't know the exact "front" so we just offset z
    const dist = radius * 4;
    
    // Animate controls target to object
    gsap.to(controls.target, {
        duration: 1,
        x: mesh.position.x,
        y: mesh.position.y,
        z: mesh.position.z,
        onUpdate: () => controls.update()
    });

    // Animate camera position (relative to object... tricky right? 
    // Actually we just want to get close. Let's just tween the target and let the user orbit.
    // OR we can move the camera too. Let's move the camera for a "Jump" effect.)
    const newPos = mesh.position.clone().add(new THREE.Vector3(dist, dist*0.5, dist));
    gsap.to(camera.position, {
        duration: 2,
        x: newPos.x,
        y: newPos.y,
        z: newPos.z
    });
}

function resetCamera() {
    focusedObject = null;
    gsap.to(controls.target, {
        duration: 1,
        x: 0, 
        y: 0, 
        z: 0
    });
    gsap.to(camera.position, {
        duration: 1.5,
        x: 0, 
        y: 50, 
        z: 100
    });
}

// --- Animation Loop ---
function animate() {
    requestAnimationFrame(animate);

    if (settings.pause) {
        controls.update();
        renderer.render(scene, camera);
        return;
    }

    const speed = settings.speed;

    // Update Planets
    orbitalObjects.forEach(obj => {
        // Self Rotation
        if (obj.rotationSpeed) {
            obj.mesh.rotation.y += obj.rotationSpeed * speed;
        }

        // Orbit around Sun (except Sun itself)
        if (obj.distance > 0) {
            obj.angle += obj.orbitSpeed * 0.5 * speed; 
            obj.mesh.position.x = Math.cos(obj.angle) * obj.distance;
            obj.mesh.position.z = Math.sin(obj.angle) * obj.distance;
        }

        // Update Moons
        if (obj.moons) {
            obj.moons.forEach(moon => {
                moon.angle += moon.orbitSpeed * 0.5 * speed;
                moon.mesh.position.x = Math.cos(moon.angle) * moon.distance;
                moon.mesh.position.z = Math.sin(moon.angle) * moon.distance;
            });
        }
    });
    
    // If focused, keep looking at the object as it moves!
    if (focusedObject) {
        controls.target.copy(focusedObject.position);
        // Note: We don't force camera position here to allow user to orbit around the moving object
    }

    controls.update();
    renderer.render(scene, camera);
}

// Handle Window Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
