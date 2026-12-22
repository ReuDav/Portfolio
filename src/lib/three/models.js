import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

/*
 * Apró, saját készítésű (procedurális) three.js modellek az évfolyamokhoz és
 * a Digitális kultúra tantárgyhoz. Nincs külső 3D modellfájl: minden geometria
 * kódból készül, így jogdíjmentes és nagyon kicsi.
 */

const SIZE = 176;

/* A Python logó kontúrja (Simple Icons, CC0), két kígyóval és két szemmel. */
const PYTHON_PATH =
	'M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.21.02H8.77l-.69.05-.59.14-.5.22-.41.27-.33.32-.27.35-.2.36-.15.37-.1.35-.07.32-.04.27-.02.21v3.06H3.17l-.21-.03-.28-.07-.32-.12-.35-.18-.36-.26-.36-.36-.35-.46-.32-.59-.28-.73-.21-.88-.14-1.05-.05-1.23.06-1.22.16-1.04.24-.87.32-.71.36-.57.4-.44.42-.33.42-.24.4-.16.36-.1.32-.05.24-.01h.16l.06.01h8.16v-.83H6.18l-.01-2.75-.02-.37.05-.34.11-.31.17-.28.25-.26.31-.23.38-.2.44-.18.51-.15.58-.12.64-.1.71-.06.77-.04.84-.02 1.27.05zm-6.3 1.98l-.23.33-.08.41.08.41.23.34.33.22.41.09.41-.09.33-.22.23-.34.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09zm13.09 3.95l.28.06.32.12.35.18.36.27.36.35.35.47.32.59.28.73.21.88.14 1.04.05 1.23-.06 1.23-.16 1.04-.24.86-.32.71-.36.57-.4.45-.42.33-.42.24-.4.16-.36.09-.32.05-.24.02-.16-.01h-8.22v.82h5.84l.01 2.76.02.36-.05.34-.11.31-.17.29-.25.25-.31.24-.38.2-.44.17-.51.15-.58.13-.64.09-.71.07-.77.04-.84.01-1.27-.04-1.07-.14-.9-.2-.73-.25-.59-.3-.45-.33-.34-.34-.25-.34-.16-.33-.1-.3-.04-.25-.02-.2.01-.13v-5.34l.05-.64.13-.54.21-.46.26-.38.3-.32.33-.24.35-.2.35-.14.33-.1.3-.06.26-.04.21-.02.13-.01h5.84l.69-.05.59-.14.5-.21.41-.28.33-.32.27-.35.2-.36.15-.36.1-.35.07-.32.04-.28.02-.21V6.07h2.09l.14.01zm-6.47 14.25l-.23.33-.08.41.08.41.23.33.33.23.41.08.41-.08.33-.23.23-.33.08-.41-.08-.41-.23-.33-.33-.23-.41-.08-.41.08z';

const PYTHON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${PYTHON_PATH}"/></svg>`;

const COLORS = {
	orange: 0xff8a3d,
	// A Python logó hivatalos színei.
	pythonBlue: 0x3776ab,
	pythonYellow: 0xffd43b,
	indigo: 0x7c8cff,
	metal: 0x9d9388,
	metalDark: 0x8a8074,
	screen: 0x5b6cff,
	gold: 0xe8c46a,
	led: 0xff8a3d
};

/**
 * @param {number} color
 * @param {Partial<THREE.MeshStandardMaterialParameters>} [options]
 */
function material(color, options = {}) {
	return new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.18, ...options });
}

/**
 * @param {THREE.BufferGeometry} geometry
 * @param {number} color
 * @param {number[]} [pos]
 * @param {Partial<THREE.MeshStandardMaterialParameters>} [options]
 * @returns {THREE.Mesh}
 */
function mesh(geometry, color, pos = [0, 0, 0], options = {}) {
	const m = new THREE.Mesh(geometry, material(color, options));
	m.position.set(pos[0], pos[1], pos[2]);
	return m;
}

/** Extrudált, lekerekített sarkú téglalap (lapos 2D alakból). */
/** @param {number} w @param {number} h @param {number} r @param {number} depth @param {number} color */
function roundedBox(w, h, r, depth, color) {
	const shape = new THREE.Shape();
	const x = -w / 2;
	const y = -h / 2;
	shape.moveTo(x + r, y);
	shape.lineTo(x + w - r, y);
	shape.quadraticCurveTo(x + w, y, x + w, y + r);
	shape.lineTo(x + w, y + h - r);
	shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	shape.lineTo(x + r, y + h);
	shape.quadraticCurveTo(x, y + h, x, y + h - r);
	shape.lineTo(x, y + r);
	shape.quadraticCurveTo(x, y, x + r, y);

	const geometry = new THREE.ExtrudeGeometry(shape, {
		depth,
		bevelEnabled: true,
		bevelSize: 0.05,
		bevelThickness: 0.05,
		bevelSegments: 2,
		curveSegments: 4
	});
	geometry.translate(0, 0, -depth / 2);
	return mesh(geometry, color);
}

/** HTML `</>` narancssárga, extrudált jelekből. */
function buildCode() {
	const group = new THREE.Group();

	/**
	 * @param {number[][]} points
	 * @param {number} [depth]
	 * @returns {THREE.Mesh}
	 */
	const extrude = (points, depth = 0.34) => {
		const shape = new THREE.Shape();
		shape.moveTo(points[0][0], points[0][1]);
		for (let i = 1; i < points.length; i += 1) shape.lineTo(points[i][0], points[i][1]);
		shape.closePath();
		const geometry = new THREE.ExtrudeGeometry(shape, {
			depth,
			bevelEnabled: true,
			bevelSize: 0.05,
			bevelThickness: 0.05,
			bevelSegments: 2
		});
		geometry.translate(0, 0, -depth / 2);
		return mesh(geometry, COLORS.orange);
	};

	// `>` chevron: külső él A-B-C, belső él D-E-F.
	const chevron = [
		[0, 0.92],
		[0.82, 0],
		[0, -0.92],
		[-0.32, -0.6],
		[0.18, 0],
		[-0.32, 0.6]
	];

	const right = extrude(chevron);
	right.position.x = 1.32;

	const left = extrude(chevron.map(([px, py]) => [-px, py]));
	left.position.x = -1.32;

	const slash = extrude(
		[
			[0.16, 1],
			[0.52, 1],
			[-0.16, -1],
			[-0.52, -1]
		],
		0.34
	);

	group.add(left, slash, right);
	return group;
}

/** Számítógép: monitor, nyak és talp. */
function buildComputer() {
	const group = new THREE.Group();

	const body = roundedBox(2.5, 1.7, 0.14, 0.16, COLORS.metalDark);
	body.position.y = 0.5;

	const screen = new THREE.Mesh(
		new THREE.PlaneGeometry(2.14, 1.34),
		new THREE.MeshStandardMaterial({
			color: COLORS.screen,
			roughness: 0.25,
			metalness: 0.05,
			emissive: COLORS.screen,
			emissiveIntensity: 0.28
		})
	);
	screen.position.set(0, 0.5, 0.115);

	// Apró kódjelek a képernyőn: három világos csík.
	const shine = new THREE.MeshStandardMaterial({
		color: 0xf3eee4,
		roughness: 0.4,
		transparent: true,
		opacity: 0.85
	});
	const lines = [
		[-0.42, 0.86, 0.9],
		[-0.26, 0.52, 1.3],
		[-0.34, 0.18, 0.7]
	].map(([x, y, w]) => {
		const bar = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.12), shine);
		bar.position.set(x + w / 2, y, 0.122);
		return bar;
	});

	const neck = roundedBox(0.42, 0.56, 0.08, 0.2, COLORS.metalDark);
	neck.position.y = -0.52;

	const base = roundedBox(1.25, 0.16, 0.07, 0.62, COLORS.metalDark);
	base.rotation.x = -Math.PI / 2;
	base.position.y = -0.86;

	group.add(body, screen, ...lines, neck, base);
	return group;
}

/** Python logó: két egymásba forgatott kígyó (kék és sárga). */
function buildPython() {
	const group = new THREE.Group();
	const loader = new SVGLoader();
	const data = loader.parse(PYTHON_SVG);

	for (const path of data.paths) {
		const shapes = path.toShapes();
		for (const shape of shapes) {
			const geometry = new THREE.ExtrudeGeometry(shape, {
				depth: 0.38,
				bevelEnabled: true,
				bevelSize: 0.045,
				bevelThickness: 0.045,
				bevelSegments: 2,
				curveSegments: 6
			});
			// Az SVG-ban a bal oldali kígyó a kék (felül), a jobb oldali a sárga (alul).
			const points = shape.getPoints(8);
			let cx = 0;
			for (const p of points) cx += p.x;
			cx /= Math.max(1, points.length);
			const piece = mesh(
				geometry,
				cx < 12 ? COLORS.pythonBlue : COLORS.pythonYellow,
				[0, 0, 0],
				// Fém nélküli, matt felület: a színek közel maradnak a hivataloshoz.
				{ roughness: 0.62, metalness: 0 }
			);
			// Az SVGLoader y tengelye felfelé mutat, ezért tükrözzük és a 24-es
			// doboz közepére toljuk (a mélységet is középre).
			piece.scale.y = -1;
			piece.position.set(-12, -12, -0.19);
			group.add(piece);
		}
	}
	return group;
}

/** Adatbázis: három lapos henger, nagyon kicsi réssel egymás fölött. */
function buildDatabase() {
	const group = new THREE.Group();
	const gap = 0.08;
	const height = 0.46;

	for (let i = 0; i < 3; i += 1) {
		const cylinder = mesh(new THREE.CylinderGeometry(0.92, 0.92, height, 40, 1, false), COLORS.indigo, [
			0,
			(i - 1) * (height + gap),
			0
		]);
		group.add(cylinder);
	}

	// Felső és alsó vékony perem a hengerek szélein (nagyobb kontraszt).
	for (const y of [1.5 * (height + gap), -1.5 * (height + gap)]) {
		const rim = mesh(new THREE.TorusGeometry(0.92, 0.055, 12, 40), COLORS.indigo, [0, y, 0]);
		rim.rotation.x = Math.PI / 2;
		group.add(rim);
	}

	return group;
}

/** Router: lapos test, két antenna és apró jelzőfények. */
function buildRouter() {
	const group = new THREE.Group();

	const body = roundedBox(2.45, 1.25, 0.18, 0.34, COLORS.metal);
	body.rotation.x = -Math.PI / 2;
	body.position.y = -0.35;

	const top = roundedBox(1.95, 0.85, 0.14, 0.06, COLORS.metalDark);
	top.rotation.x = -Math.PI / 2;
	top.position.y = -0.18;

	const antennaGeometry = new THREE.CylinderGeometry(0.07, 0.07, 1.15, 12);
	for (const x of [-0.82, 0.82]) {
		const antenna = mesh(antennaGeometry, COLORS.metalDark, [x, 0.44, -0.36]);
		antenna.rotation.z = x < 0 ? -0.22 : 0.22;
		group.add(antenna);

		const tip = mesh(new THREE.SphereGeometry(0.13, 14, 10), COLORS.metalDark, [
			x + (x < 0 ? 0.12 : -0.12),
			1.0,
			-0.36
		]);
		group.add(tip);
	}

	for (let i = 0; i < 3; i += 1) {
		const led = mesh(new THREE.SphereGeometry(0.085, 12, 10), COLORS.led, [
			-0.52 + i * 0.3,
			-0.52,
			0.52
		]);
		group.add(led);
	}

	group.add(body, top);
	return group;
}

/** Félhold: két körívből extrudált sarló. */
function buildMoon() {
	const R = 1.08;
	const r = 0.92;
	const d = 0.46;

	// A két kör metszéspontjai.
	const ix = (R * R - r * r + d * d) / (2 * d);
	const iy = Math.sqrt(Math.max(0, R * R - ix * ix));

	const outerStart = Math.atan2(iy, ix);
	const innerStart = Math.atan2(iy, ix - d);

	const shape = new THREE.Shape();
	shape.moveTo(R * Math.cos(outerStart), R * Math.sin(outerStart));
	shape.absarc(0, 0, R, outerStart, Math.PI * 2 - outerStart, false);
	shape.absarc(d, 0, r, -innerStart, innerStart, true);
	shape.closePath();

	const geometry = new THREE.ExtrudeGeometry(shape, {
		depth: 0.44,
		bevelEnabled: true,
		bevelSize: 0.07,
		bevelThickness: 0.09,
		bevelSegments: 2,
		curveSegments: 18
	});
	geometry.translate(0, 0, -0.22);

	const crescent = mesh(geometry, COLORS.gold);
	const group = new THREE.Group();
	group.add(crescent);
	// Kicsit megdöntve, hogy a sarló ne álljon teljesen függőlegesen.
	group.rotation.z = -0.35;
	return group;
}

/** @type {Record<string, () => THREE.Group>} */
const BUILDERS = {
	code: buildCode,
	computer: buildComputer,
	python: buildPython,
	database: buildDatabase,
	router: buildRouter,
	moon: buildMoon
};

/* --------------------------------------------------------------------------
 * Megosztott renderelő: egyetlen WebGL kontextus rajzol minden modellre,
 * a kész képet minden saját 2D canvasára másoljuk. Így 5 modell is csak
 * egy kontextust használ.
 * -------------------------------------------------------------------------- */

/** @type {THREE.WebGLRenderer | null} */
let renderer = null;

function getRenderer() {
	if (renderer) return renderer;
	renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
	renderer.setPixelRatio(1);
	renderer.setSize(SIZE, SIZE, false);
	renderer.setClearColor(0x000000, 0);
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	return renderer;
}

/** @type {Set<any>} */
const items = new Set();
let rafId = 0;
let lastTime = 0;

/** @param {number} time */
function frame(time) {
	rafId = 0;
	const dt = Math.min(0.05, lastTime ? (time - lastTime) / 1000 : 0.016);
	lastTime = time;

	const r = getRenderer();
	for (const item of items) {
		const target = item.boost ? 2.8 : 0.5;
		item.speed += (target - item.speed) * Math.min(1, dt * 7);
		item.angle += item.speed * dt;
		item.spin.rotation.y = item.angle;

		r.render(item.scene, item.camera);

		item.ctx.clearRect(0, 0, SIZE, SIZE);
		item.ctx.drawImage(r.domElement, 0, 0, SIZE, SIZE);
	}

	if (items.size > 0) rafId = requestAnimationFrame(frame);
}

function startLoop() {
	if (!rafId) {
		lastTime = 0;
		rafId = requestAnimationFrame(frame);
	}
}

/**
 * Modell létrehozása egy canvasra.
 * @param {HTMLCanvasElement} canvas
 * @param {string} kind
 * @returns {{ setBoost: (on: boolean) => void, dispose: () => void } | null}
 */
export function createModel(canvas, kind) {
	if (typeof window === 'undefined') return null;
	const build = BUILDERS[/** @type {keyof typeof BUILDERS} */ (kind)];
	if (!build) return null;

	/** @type {CanvasRenderingContext2D | null} */
	const ctx = canvas.getContext('2d');
	if (!ctx) return null;

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
	camera.position.set(0, 0.55, 7.4);
	camera.lookAt(0, 0, 0);

	scene.add(new THREE.HemisphereLight(0xffffff, 0x333333, 2.4));

	const key = new THREE.DirectionalLight(0xffffff, 2.6);
	key.position.set(3, 4, 5);
	scene.add(key);

	const fill = new THREE.DirectionalLight(0xffffff, 1.1);
	fill.position.set(-4, -2, 3);
	scene.add(fill);

	const spin = new THREE.Group();
	const model = build();

	// A modellt egy egységes méretre húzzuk, hogy minden canvas ugyanúgy nézzen ki.
	// Pontos (precise) befoglaló kell: a döntött félhold laza Box3-cal kisebbnek
	// és elcsúszottnak látszana.
	const box = new THREE.Box3().setFromObject(model, true);
	const size = box.getSize(new THREE.Vector3());
	const center = box.getCenter(new THREE.Vector3());
	const maxSide = Math.max(size.x, size.y, size.z) || 1;
	const scale = 2.5 / maxSide;
	model.position.sub(center);
	spin.add(model);
	spin.scale.setScalar(scale);
	scene.add(spin);

	const reduce =
		typeof window.matchMedia === 'function' &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	const item = {
		canvas,
		ctx,
		scene,
		camera,
		spin,
		angle: 0.55,
		speed: reduce ? 0 : 0.5,
		boost: false
	};

	if (reduce) {
		// Csökkentett mozgás: egyetlen állókép, forgás nélkül.
		const r = getRenderer();
		spin.rotation.y = item.angle;
		r.render(scene, camera);
		ctx.clearRect(0, 0, SIZE, SIZE);
		ctx.drawImage(r.domElement, 0, 0, SIZE, SIZE);
		return {
			setBoost: () => {},
			dispose: () => {}
		};
	}

	items.add(item);
	startLoop();

	return {
		setBoost(on) {
			item.boost = on;
		},
		dispose() {
			items.delete(item);
			scene.traverse((obj) => {
				const m = /** @type {THREE.Mesh} */ (obj);
				if (m.geometry) m.geometry.dispose();
				const mat = m.material;
				if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
				else if (mat) mat.dispose();
			});
			if (items.size === 0 && rafId) {
				cancelAnimationFrame(rafId);
				rafId = 0;
			}
		}
	};
}
