// ================================
// TOWER SIMULATOR 20
// ================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080c16);
scene.fog = new THREE.Fog(0x080c16, 45, 100);

const container = document.getElementById("scene");

const camera = new THREE.PerspectiveCamera(
  60,
  container.clientWidth / container.clientHeight,
  0.1,
  200
);

camera.position.set(28, 22, 35);
camera.lookAt(0, 12, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

container.innerHTML = "";
container.appendChild(renderer.domElement);

// LIGHTS

scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const sun = new THREE.DirectionalLight(0xffffff, 2.5);
sun.position.set(20, 35, 20);
sun.castShadow = true;
scene.add(sun);

// FLOOR

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 100),
  new THREE.MeshStandardMaterial({
    color: 0x101a2a
  })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.3;
ground.receiveShadow = true;
scene.add(ground);

// BUILDING

const FLOOR_COUNT = 20;
const FLOOR_HEIGHT = 1.35;
const WIDTH = 10;
const DEPTH = 8;

const building = new THREE.Group();
scene.add(building);

function box(parent, w, h, d, x, y, z, color, transparent = false, opacity = 1) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({
      color,
      transparent,
      opacity,
      roughness: 0.6
    })
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// floors
for (let i = 0; i < FLOOR_COUNT; i++) {
  const y = i * FLOOR_HEIGHT;

  // floor slab
  box(
    building,
    WIDTH,
    0.12,
    DEPTH,
    0,
    y,
    0,
    0x687b91
  );

  // back wall
  box(
    building,
    WIDTH,
    FLOOR_HEIGHT,
    0.15,
    0,
    y + FLOOR_HEIGHT / 2,
    -DEPTH / 2,
    0x25354a
  );

  // side walls
  box(
    building,
    0.15,
    FLOOR_HEIGHT,
    DEPTH,
    -WIDTH / 2,
    y + FLOOR_HEIGHT / 2,
    0,
    0x31445b
  );

  box(
    building,
    0.15,
    FLOOR_HEIGHT,
    DEPTH,
    WIDTH / 2,
    y + FLOOR_HEIGHT / 2,
    0,
    0x31445b
  );

  // windows
  for (let x = -3.6; x <= 3.6; x += 2.4) {
    box(
      building,
      1.6,
      0.85,
      0.08,
      x,
      y + 0.75,
      DEPTH / 2 - 0.2,
      0x42a9e5,
      true,
      0.65
    );
  }

  // floor number marker
  box(
    building,
    0.4,
    0.25,
    0.1,
    -4.2,
    y + 0.4,
    DEPTH / 2 + 0.1,
    0x21a5ff
  );
}

// ROOF

box(
  building,
  WIDTH + 0.5,
  0.3,
  DEPTH + 0.5,
  0,
  FLOOR_COUNT * FLOOR_HEIGHT,
  0,
  0x566b83
);

// ELEVATOR SHAFT

const shaft = new THREE.Group();
scene.add(shaft);

box(
  shaft,
  2.2,
  FLOOR_COUNT * FLOOR_HEIGHT,
  2.2,
  3.1,
  FLOOR_COUNT * FLOOR_HEIGHT / 2,
  0,
  0x182b42,
  true,
  0.35
);

// elevator rails
for (const x of [2.05, 4.15]) {
  box(
    shaft,
    0.08,
    FLOOR_COUNT * FLOOR_HEIGHT,
    0.08,
    x,
    FLOOR_COUNT * FLOOR_HEIGHT / 2,
    1.05,
    0x35c6ff
  );
}

// ELEVATOR CAR

const elevator = new THREE.Group();
scene.add(elevator);

box(elevator, 1.8, 1.2, 1.8, 3.1, 0.6, 0, 0x2894df);
box(elevator, 1.8, 0.1, 1.8, 3.1, 1.2, 0, 0x8ddcff);

// doors
const leftDoor = box(
  elevator,
  0.85,
  1.05,
  0.08,
  2.65,
  0.65,
  0.95,
  0xb8d5e8
);

const rightDoor = box(
  elevator,
  0.85,
  1.05,
  0.08,
  3.55,
  0.65,
  0.95,
  0xb8d5e8
);

// elevator person
function createPerson(color = 0xffbb66) {
  const person = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.28, 0.65, 10),
    new THREE.MeshStandardMaterial({ color })
  );

  body.position.y = 0.48;
  person.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xffd1a5 })
  );

  head.position.y = 0.95;
  person.add(head);

  return person;
}

const liftPerson = createPerson(0xffbb66);
liftPerson.position.set(3.1, 0.1, 0);
elevator.add(liftPerson);

// PEOPLE

const people = [];

function spawnPeople(amount = 5) {
  for (let i = 0; i < amount; i++) {
    const colors = [
      0xff5555, 0x55aaff, 0x55dd99,
      0xffbb55, 0xbb88ff, 0xffffff
    ];

    const person = createPerson(
      colors[Math.floor(Math.random() * colors.length)]
    );

    const floor = Math.floor(Math.random() * FLOOR_COUNT);
    person.position.set(
      -3 + Math.random() * 6,
      floor * FLOOR_HEIGHT + 0.1,
      -1 + Math.random() * 2
    );

    person.userData.floor = floor + 1;
    person.userData.targetX = person.position.x;
    person.userData.timer = Math.random() * 3;

    building.add(person);
    people.push(person);
  }

  updatePeopleCount();
}

function updatePeopleCount() {
  document.getElementById("peopleCount").textContent = people.length;
}

// ELEVATOR CONTROL

let currentFloor = 1;
let targetFloor = 1;
let moving = false;
let doorsOpen = false;
let lightsOn = true;

const floorDisplay = document.getElementById("floorDisplay");
const liftStatus = document.getElementById("liftStatus");
const doorStatus = document.getElementById("doorStatus");

function floorY(floor) {
  return (floor - 1) * FLOOR_HEIGHT;
}

function goToFloor(floor) {
  if (floor < 1 || floor > FLOOR_COUNT) return;
  if (moving) return;

  targetFloor = floor;

  if (doorsOpen) closeDoors();

  if (currentFloor === targetFloor) {
    openDoors();
    return;
  }

  moving = true;
  liftStatus.textContent = "Движется...";
}

function openDoors() {
  doorsOpen = true;
  doorStatus.textContent = "Открыты";

  leftDoor.position.x = 2.2;
  rightDoor.position.x = 4.0;
}

function closeDoors() {
  doorsOpen = false;
  doorStatus.textContent = "Закрыты";

  leftDoor.position.x = 2.65;
  rightDoor.position.x = 3.55;
}

document.getElementById("doorButton").onclick = () => {
  if (moving) return;

  if (doorsOpen) closeDoors();
  else openDoors();
};

// FLOOR BUTTONS

const floorButtons = document.getElementById("floorButtons");

for (let i = 20; i >= 1; i--) {
  const button = document.createElement("button");
  button.textContent = i;

  button.onclick = () => {
    goToFloor(i);

    document.querySelectorAll(".floor-buttons button")
      .forEach(b => b.classList.remove("active"));

    button.classList.add("active");
  };

  floorButtons.appendChild(button);
}

// ADMIN

const adminToggle = document.getElementById("adminToggle");
const adminPanel = document.getElementById("adminPanel");

adminToggle.onclick = () => {
  adminPanel.classList.toggle("hidden");
};

document.getElementById("spawnPeople").onclick = () => {
  spawnPeople(5);
};

document.getElementById("lightsButton").onclick = () => {
  lightsOn = !lightsOn;
  sun.intensity = lightsOn ? 2.5 : 0.3;
};

document.getElementById("resetButton").onclick = () => {
  if (!moving) {
    currentFloor = 1;
    targetFloor = 1;
    elevator.position.y = floorY(1);
    floorDisplay.textContent = "01";
    liftStatus.textContent = "Стоит";
    closeDoors();
  }
};

// ADMIN CHAT (simple local commands)

const chatMessages = document.getElementById("chatMessages");
const adminInput = document.getElementById("adminInput");

function chatMessage(text, type) {
  const div = document.createElement("div");
  div.className = "msg " + type;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function adminCommand(text) {
  const command = text.toLowerCase();

  if (command.includes("лифт") || command.includes("lift")) {
    return "Лифт находится на " + currentFloor + " этаже.";
  }

  if (command.includes("люди") || command.includes("people")) {
    return "В здании " + people.length + " виртуальных персонажей.";
  }

  if (command.includes("свет")) {
    return "Освещение: " + (lightsOn ? "включено" : "выключено");
  }

  if (command.includes("20")) {
    goToFloor(20);
    return "Отправляю лифт на 20 этаж.";
  }

  if (command.includes("1 этаж") || command.includes("первый")) {
    goToFloor(1);
    return "Отправляю лифт на 1 этаж.";
  }

  if (command.includes("добав")) {
    spawnPeople(3);
    return "Добавлено 3 виртуальных персонажа.";
  }

  return "Команда принята. Можно спросить: лифт, люди, свет, 20 этаж, 1 этаж, добавить людей.";
}

function sendChat() {
  const text = adminInput.value.trim();
  if (!text) return;

  chatMessage(text, "user");
  const answer = adminCommand(text);

  setTimeout(() => {
    chatMessage(answer, "bot");
  }, 300);

  adminInput.value = "";
}

document.getElementById("sendAdmin").onclick = sendChat;

adminInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendChat();
});

// CAMERA ROTATION

let dragging = false;
let previousX = 0;
let previousY = 0;
let rotationY = 0;
let rotationX = 0.2;
let zoom = 38;

renderer.domElement.addEventListener("pointerdown", (e) => {
  dragging = true;
  previousX = e.clientX;
  previousY = e.clientY;
});

window.addEventListener("pointerup", () => dragging = false);

window.addEventListener("pointermove", (e) => {
  if (!dragging) return;

  rotationY += (e.clientX - previousX) * 0.005;
  rotationX += (e.clientY - previousY) * 0.005;

  rotationX = Math.max(-1, Math.min(1, rotationX));

  previousX = e.clientX;
  previousY = e.clientY;
});

renderer.domElement.addEventListener("wheel", (e) => {
  zoom += e.deltaY * 0.02;
  zoom = Math.max(15, Math.min(75, zoom));
});

// ANIMATION

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();

  // Elevator movement
  if (moving) {
    const targetY = floorY(targetFloor);
    const difference = targetY - elevator.position.y;
    const speed = 4 * delta;

    if (Math.abs(difference) < 0.05) {
      elevator.position.y = targetY;
      moving = false;
      currentFloor = targetFloor;
      liftStatus.textContent = "Ист";
      floorDisplay.textContent = String(currentFloor).padStart(2, "0");
      openDoors();
    } else {
      elevator.position.y += Math.sign(difference) * Math.min(speed, Math.abs(difference));
    }
  }

  // people movement
  people.forEach(person => {
    person.userData.timer -= delta;

    if (person.userData.timer <= 0) {
      person.userData.targetX = -3 + Math.random() * 6;
      person.userData.timer = 2 + Math.random() * 4;
    }

    const dx = person.userData.targetX - person.position.x;
    person.position.x += dx * delta * 0.5;
  });

  // camera
  const target = new THREE.Vector3(0, 13, 0);

  camera.position.x = target.x + zoom * Math.sin(rotationY);
  camera.position.z = target.z + zoom * Math.cos(rotationY);
  camera.position.y = target.y + rotationX * 15;

  camera.lookAt(target);

  renderer.render(scene, camera);
}

animate();

// RESIZE

window.addEventListener("resize", () => {
  const width = container.clientWidth;
  const height = container.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
});

// START
spawnPeople(12);
closeDoors();