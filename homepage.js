window.onload = function() {
    // Data for the interactive objects. You can add more objects here.
    const objectData = [
        {
            name: "Jungle Tree",
            definition: "A lush, green tree, a vital part of the forest ecosystem. It provides oxygen and a home for many animals.",
            details: "Trees in a jungle can grow to incredible heights, competing for sunlight. Their roots can be a complex network, holding the soil together.",
            color: 0x228b22, // ForestGreen
            position: { x: 0, y: 0, z: -10 }
        },
        {
            name: "Tropical Fern",
            definition: "An ancient plant species that thrives in the humid, shady conditions of the jungle floor.",
            details: "Ferns reproduce via spores and can be found in a variety of sizes and shapes, from small ground cover to large tree ferns.",
            color: 0x006400, // DarkGreen
            position: { x: 8, y: 0, z: -5 }
        },
        {
            name: "Exotic Mushroom",
            definition: "A fascinating fungus that plays a crucial role in decomposing organic matter, returning nutrients to the soil.",
            details: "Many species of mushrooms exist, each with a unique purpose. Some are edible, while others can be poisonous. They are not plants!",
            color: 0x8b4513, // SaddleBrown
            position: { x: -6, y: 0, z: -8 }
        },
        {
            name: "Flowering Bush",
            definition: "A vibrant bush with beautiful flowers that attracts insects and birds, contributing to the jungle's biodiversity.",
            details: "Flowering plants are essential for pollination, a process that allows many other plants to grow and produce fruit.",
            color: 0xcd853f, // Peru
            position: { x: -3, y: 0, z: 2 }
        }
    ];

    let scene, camera, renderer, controls;
    let raycaster, pointer;
    let trees = [];

    const homePage = document.getElementById('home-page');
    const startBtn = document.getElementById('start-btn');
    const appContainer = document.getElementById('app');
    const messageBox = document.getElementById('message-box');
    const messageTitle = document.getElementById('message-title');
    const messageContent = document.getElementById('message-content');
    const closeBtn = document.getElementById('close-btn');

    startBtn.addEventListener('click', () => {
        homePage.style.opacity = '0';
        setTimeout(() => {
            homePage.style.display = 'none';
            appContainer.style.opacity = '1';
            init(); // Initialize the 3D scene after the fade-out
        }, 700);
    });

    /**
     * Initializes the 3D scene, camera, and renderer.
     * Sets up event listeners for user interaction.
     */
    function init() {
        // Scene setup: a container for all 3D objects
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x7ec0ee); // Sky color

        // Camera setup: defines the view into the scene
        camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(0, 5, 10);
        camera.lookAt(0, 0, 0);

        // Renderer setup: renders the scene onto the canvas
        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        document.getElementById('canvas-container').appendChild(renderer.domElement);

        // Add a ground plane to the scene
        const groundGeometry = new THREE.PlaneGeometry(50, 50);
        const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x6b8e23 }); // OliveDrab
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        scene.add(ground);

        // Create the trees and other objects from the objectData array
        objectData.forEach(data => {
            // Create the tree trunk (cylinder)
            const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.5, 4, 32);
            const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
            const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);

            // Create the leaves (sphere)
            const leavesGeometry = new THREE.SphereGeometry(2, 32, 32);
            const leavesMaterial = new THREE.MeshLambertMaterial({ color: data.color });
            const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
            leaves.position.y = 3;

            // Group the trunk and leaves to form a single object
            const tree = new THREE.Group();
            tree.add(trunk);
            tree.add(leaves);
            tree.position.set(data.position.x, data.position.y + 2, data.position.z);
            tree.userData = data; // Store the object's data for later use
            scene.add(tree);
            trees.push(tree); // Add the group to the interactive objects array
        });

        // Lighting: add some light to the scene so the objects are visible
        const ambientLight = new THREE.AmbientLight(0x404040);
        scene.add(ambientLight);
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(5, 10, 5);
        scene.add(directionalLight);
        
        // Add OrbitControls for camera control
        controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true; 
        controls.dampingFactor = 0.05;

        // Raycaster setup for interactivity (detecting clicks on objects)
        raycaster = new THREE.Raycaster();
        pointer = new THREE.Vector2();

        // Event Listeners for user interaction
        window.addEventListener('resize', onWindowResize, false);
        renderer.domElement.addEventListener('pointerdown', onPointerDown, false);
        closeBtn.addEventListener('click', () => messageBox.style.display = 'none');

        animate();
    }

    /**
     * Handles window resizing to keep the scene responsive.
     */
    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    /**
     * Handles pointer (mouse/touch) down events to check for object interaction.
     */
    function onPointerDown(event) {
        // Calculate pointer position in normalized device coordinates (-1 to +1)
        pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
        pointer.y = - (event.clientY / window.innerHeight) * 2 + 1;

        // Update the raycaster with the camera and pointer position
        raycaster.setFromCamera(pointer, camera);

        // Check for intersections with the interactive trees
        const intersects = raycaster.intersectObjects(trees, true);

        if (intersects.length > 0) {
            // The first object in the array is the closest one
            const object = intersects[0].object;
            // Find the parent group which contains the user data
            const treeGroup = object.parent;
            if (treeGroup && treeGroup.userData) {
                messageTitle.textContent = treeGroup.userData.name;
                messageContent.textContent = treeGroup.userData.definition + " " + treeGroup.userData.details;
                messageBox.style.display = 'block';
            }
        }
    }

    /**
     * Main animation loop that renders the scene every frame.
     */
    function animate() {
        requestAnimationFrame(animate);
        if (controls) {
             controls.update();
        }
        renderer.render(scene, camera);
    }
};