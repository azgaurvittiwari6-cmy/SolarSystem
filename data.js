export const solarSystemData = {
  "sun": {
    "name": "Sun",
    "radius": 10,
    "texture": "/textures/sun.png",
    "rotationSpeed": 0.002,
    "type": "star"
  },
  "planets": [
    {
      "name": "Mercury",
      "radius": 0.38,
      "distance": 15,
      "mass": "3.30 × 10^23 kg",
      "gravity": 3.7,
      "orbitalPeriod": 88,
      "rotationSpeed": 0.004,
      "orbitSpeed": 0.02,
      "texture": "/textures/mercury.jpg",
      "type": "rocky",
      "moons": []
    },
    {
      "name": "Venus",
      "radius": 0.95,
      "distance": 20,
      "mass": "4.87 × 10^24 kg",
      "gravity": 8.87,
      "orbitalPeriod": 225,
      "rotationSpeed": 0.002,
      "orbitSpeed": 0.015,
      "texture": "/textures/venus.jpg",
      "type": "rocky",
      "moons": []
    },
    {
      "name": "Earth",
      "radius": 1,
      "distance": 25,
      "mass": "5.97 × 10^24 kg",
      "gravity": 9.8,
      "orbitalPeriod": 365,
      "rotationSpeed": 0.01,
      "orbitSpeed": 0.01,
      "texture": "/textures/earth.png",
      "atmosphere": true,
      "type": "rocky",
      "moons": [
        {
          "name": "Moon",
          "radius": 0.27,
          "distance": 2,
          "orbitSpeed": 0.05,
          "texture": "/textures/moon.png"
        }
      ]
    },
    {
      "name": "Mars",
      "radius": 0.53,
      "distance": 30,
      "mass": "6.42 × 10^23 kg",
      "gravity": 3.71,
      "orbitalPeriod": 687,
      "rotationSpeed": 0.008,
      "orbitSpeed": 0.008,
      "texture": "/textures/mars.png",
      "type": "rocky",
      "moons": [
        {
          "name": "Phobos",
          "radius": 0.05,
          "distance": 1.2,
          "orbitSpeed": 0.08,
          "texture": "/textures/phobos.jpg"
        },
        {
          "name": "Deimos",
          "radius": 0.03,
          "distance": 1.6,
          "orbitSpeed": 0.06,
          "texture": "/textures/deimos.jpg"
        }
      ]
    },
    {
      "name": "Jupiter",
      "radius": 3,
      "distance": 40,
      "mass": "1.90 × 10^27 kg",
      "gravity": 24.79,
      "orbitalPeriod": 4333,
      "rotationSpeed": 0.02,
      "orbitSpeed": 0.004,
      "texture": "/textures/jupiter.png",
      "type": "gas",
      "moons": [
        {
          "name": "Europa",
          "radius": 0.25,
          "distance": 3,
          "orbitSpeed": 0.04,
          "texture": "/textures/europa.jpg"
        }
      ]
    },
    {
      "name": "Saturn",
      "radius": 2.5,
      "distance": 50,
      "mass": "5.68 × 10^26 kg",
      "gravity": 10.44,
      "orbitalPeriod": 10759,
      "rotationSpeed": 0.018,
      "orbitSpeed": 0.003,
      "texture": "/textures/saturn.png",
      "rings": true,
      "type": "gas",
      "moons": []
    },
    {
      "name": "Uranus",
      "radius": 2,
      "distance": 60,
      "mass": "8.68 × 10^25 kg",
      "gravity": 8.69,
      "orbitalPeriod": 30687,
      "rotationSpeed": 0.012,
      "orbitSpeed": 0.002,
      "texture": "/textures/uranus.jpg",
      "type": "ice",
      "moons": []
    },
    {
      "name": "Neptune",
      "radius": 1.9,
      "distance": 70,
      "mass": "1.02 × 10^26 kg",
      "gravity": 11.15,
      "orbitalPeriod": 60190,
      "rotationSpeed": 0.01,
      "orbitSpeed": 0.001,
      "texture": "/textures/neptune.jpg",
      "type": "ice",
      "moons": []
    }
  ]
};
