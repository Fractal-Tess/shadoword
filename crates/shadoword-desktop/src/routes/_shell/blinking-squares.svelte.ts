import type { Attachment } from 'svelte/attachments';

export type Direction = 'right' | 'left' | 'top' | 'bottom';

export type BlinkingSquaresConfig = {
	active: boolean;
	direction: Direction;
	gridSize: number;
	squareColor: string;
	backgroundColor: string;
	falloff: number;
	fadeStart: number;
	fadeEnd: number;
	squareSize: number;
	minBrightness: number;
	twinkleSpeed: number;
	twinkleStrength: number;
	intensity: number;
	opacity: number;
	dpr: number;
};

const vertexShader = `
	attribute vec2 aPosition;
	varying vec2 vUv;
	void main() {
		vUv = aPosition * 0.5 + 0.5;
		gl_Position = vec4(aPosition, 0.0, 1.0);
	}
`;

const fragmentShader = `
	precision highp float;
	varying vec2 vUv;
	uniform vec2 uRes;
	uniform float uTime;
	uniform float uGrid;
	uniform vec2 uDir;
	uniform float uFalloff;
	uniform float uFadeStart;
	uniform float uFadeEnd;
	uniform float uSquareSize;
	uniform float uMinBright;
	uniform float uTwinkleSpeed;
	uniform float uTwinkleStrength;
	uniform float uIntensity;
	uniform float uAlpha;
	uniform vec3 uSquare;
	uniform vec3 uBg;

	float hash21(vec2 p) {
		p = fract(p * vec2(123.34, 456.21));
		p += dot(p, p + 45.32);
		return fract(p.x * p.y);
	}

	void main() {
		float aspect = uRes.x / max(uRes.y, 1.0);
		vec2 cellsXY = vec2(uGrid * aspect, uGrid);
		if (aspect < 1.0) cellsXY = vec2(uGrid, uGrid / max(aspect, 0.0001));
		vec2 gridUv = vUv * cellsXY;
		vec2 cellId = floor(gridUv);
		vec2 cellUv = fract(gridUv) - 0.5;
		vec2 cellCenter = (cellId + 0.5) / cellsXY;
		vec2 centered = cellCenter * 2.0 - 1.0;
		float t = clamp(dot(centered, uDir) * 0.5 + 0.5, 0.0, 1.0);
		float fs = clamp(uFadeStart, 0.0, 0.999);
		float fe = clamp(uFadeEnd, fs + 0.001, 1.0);
		float remap = clamp((t - fs) / (fe - fs), 0.0, 1.0);
		float density = pow(remap, max(uFalloff, 0.0001));
		float gate = hash21(cellId + 11.7);
		float brightnessRandom = hash21(cellId + 47.3);
		float phaseRandom = hash21(cellId + 91.1);
		float lit = step(gate, density);
		float halfSize = clamp(uSquareSize, 0.05, 0.98) * 0.5;
		float inside = step(abs(cellUv.x), halfSize) * step(abs(cellUv.y), halfSize);
		float baseBrightness = mix(clamp(uMinBright, 0.0, 1.0), 1.0, brightnessRandom);
		float phase = phaseRandom * 6.2831853;
		float speed = uTwinkleSpeed * (0.6 + 0.8 * brightnessRandom);
		float pulse = 0.5 + 0.5 * sin(uTime * speed + phase);
		float twinkle = mix(1.0 - uTwinkleStrength, 1.0, pulse);
		float mask = inside * lit * baseBrightness * twinkle * uIntensity;
		vec3 color = mix(uBg, uSquare, clamp(mask, 0.0, 1.0));
		gl_FragColor = vec4(color, uAlpha);
	}
`;

/** Takes a hex colour, or the name of a custom property whose value is one, so the cells can be
 *  spelled as a token and still reach the shader as numbers. */
function colorChannels(canvas: HTMLCanvasElement, color: string) {
	const hex = color.startsWith('--')
		? getComputedStyle(canvas).getPropertyValue(color).trim()
		: color;
	const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
	if (!match) return [0, 0, 0] as const;
	return [
		Number.parseInt(match[1], 16) / 255,
		Number.parseInt(match[2], 16) / 255,
		Number.parseInt(match[3], 16) / 255
	] as const;
}

function directionVector(value: Direction) {
	if (value === 'left') return [-1, 0] as const;
	if (value === 'top') return [0, 1] as const;
	if (value === 'bottom') return [0, -1] as const;
	return [1, 0] as const;
}

export function createBlinkingSquaresAttachment(
	getConfig: () => BlinkingSquaresConfig
): Attachment<HTMLCanvasElement> {
	return (canvas) => {
		const context = canvas.getContext('webgl', {
			alpha: true,
			antialias: false,
			powerPreference: 'high-performance'
		});
		if (!context) return;
		const gl: WebGLRenderingContext = context;
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

		function compile(type: number, source: string) {
			const shader = gl.createShader(type);
			if (!shader) throw new Error('Unable to create the blinking-squares shader.');
			gl.shaderSource(shader, source);
			gl.compileShader(shader);
			if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
				const message = gl.getShaderInfoLog(shader) ?? 'Unknown shader compilation error.';
				gl.deleteShader(shader);
				throw new Error(message);
			}
			return shader;
		}

		const vertex = compile(gl.VERTEX_SHADER, vertexShader);
		const fragment = compile(gl.FRAGMENT_SHADER, fragmentShader);
		const program = gl.createProgram();
		if (!program) throw new Error('Unable to create the blinking-squares program.');
		gl.attachShader(program, vertex);
		gl.attachShader(program, fragment);
		gl.linkProgram(program);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
			throw new Error(
				gl.getProgramInfoLog(program) ?? 'Unable to link the blinking-squares shader.'
			);
		}
		gl.useProgram(program);

		const buffer = gl.createBuffer();
		if (!buffer) throw new Error('Unable to create the blinking-squares buffer.');
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.bufferData(
			gl.ARRAY_BUFFER,
			new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
			gl.STATIC_DRAW
		);
		const position = gl.getAttribLocation(program, 'aPosition');
		gl.enableVertexAttribArray(position);
		gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

		function uniform(name: string) {
			const location = gl.getUniformLocation(program, name);
			if (location === null) throw new Error(`Missing blinking-squares uniform: ${name}`);
			return location;
		}

		const uniforms = {
			resolution: uniform('uRes'),
			time: uniform('uTime'),
			grid: uniform('uGrid'),
			direction: uniform('uDir'),
			falloff: uniform('uFalloff'),
			fadeStart: uniform('uFadeStart'),
			fadeEnd: uniform('uFadeEnd'),
			squareSize: uniform('uSquareSize'),
			minBrightness: uniform('uMinBright'),
			twinkleSpeed: uniform('uTwinkleSpeed'),
			twinkleStrength: uniform('uTwinkleStrength'),
			intensity: uniform('uIntensity'),
			alpha: uniform('uAlpha'),
			square: uniform('uSquare'),
			background: uniform('uBg')
		};
		let frame: number | null = null;
		let previousFrame = 0;
		let enabled = false;
		let renderConfig = getConfig();
		let square = colorChannels(canvas, renderConfig.squareColor);
		let background = colorChannels(canvas, renderConfig.backgroundColor);
		const startedAt = performance.now();

		function resize() {
			const ratio = Math.min(Math.max(renderConfig.dpr, 1), 3, window.devicePixelRatio || 1);
			const nextWidth = Math.max(1, Math.round(canvas.clientWidth * ratio));
			const nextHeight = Math.max(1, Math.round(canvas.clientHeight * ratio));
			if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
				canvas.width = nextWidth;
				canvas.height = nextHeight;
				gl.viewport(0, 0, nextWidth, nextHeight);
			}
		}

		function renderFrame(now: number, animate: boolean) {
			resize();
			const [directionX, directionY] = directionVector(renderConfig.direction);
			const [squareRed, squareGreen, squareBlue] = square;
			const [backgroundRed, backgroundGreen, backgroundBlue] = background;
			gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
			gl.uniform1f(uniforms.time, animate ? (now - startedAt) / 1000 : 0);
			gl.uniform1f(uniforms.grid, Math.min(Math.max(renderConfig.gridSize, 1), 200));
			gl.uniform2f(uniforms.direction, directionX, directionY);
			gl.uniform1f(uniforms.falloff, renderConfig.falloff);
			gl.uniform1f(uniforms.fadeStart, renderConfig.fadeStart);
			gl.uniform1f(uniforms.fadeEnd, renderConfig.fadeEnd);
			gl.uniform1f(uniforms.squareSize, renderConfig.squareSize);
			gl.uniform1f(uniforms.minBrightness, renderConfig.minBrightness);
			gl.uniform1f(uniforms.twinkleSpeed, renderConfig.twinkleSpeed);
			gl.uniform1f(uniforms.twinkleStrength, animate ? renderConfig.twinkleStrength : 0);
			gl.uniform1f(uniforms.intensity, renderConfig.intensity);
			gl.uniform1f(uniforms.alpha, renderConfig.opacity);
			gl.uniform3f(uniforms.square, squareRed, squareGreen, squareBlue);
			gl.uniform3f(uniforms.background, backgroundRed, backgroundGreen, backgroundBlue);
			gl.drawArrays(gl.TRIANGLES, 0, 6);
		}

		function stopLoop() {
			if (frame !== null) cancelAnimationFrame(frame);
			frame = null;
		}

		function draw(now: number) {
			if (!enabled || document.hidden || reducedMotion.matches) {
				frame = null;
				return;
			}
			if (now - previousFrame >= 1000 / 30) {
				previousFrame = now;
				renderFrame(now, true);
			}
			frame = requestAnimationFrame(draw);
		}

		function syncLoop() {
			stopLoop();
			if (!enabled || document.hidden) return;
			const now = performance.now();
			renderFrame(now, !reducedMotion.matches);
			if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
		}

		function handleVisibilityChange() {
			syncLoop();
		}

		function handleMotionPreference() {
			syncLoop();
		}

		const observer = new ResizeObserver(() => {
			resize();
			if (enabled && !document.hidden) renderFrame(performance.now(), !reducedMotion.matches);
		});
		observer.observe(canvas);
		document.addEventListener('visibilitychange', handleVisibilityChange);
		reducedMotion.addEventListener('change', handleMotionPreference);

		$effect(() => {
			renderConfig = getConfig();
			square = colorChannels(canvas, renderConfig.squareColor);
			background = colorChannels(canvas, renderConfig.backgroundColor);
			enabled = renderConfig.active;
			syncLoop();
			return stopLoop;
		});

		return () => {
			stopLoop();
			observer.disconnect();
			document.removeEventListener('visibilitychange', handleVisibilityChange);
			reducedMotion.removeEventListener('change', handleMotionPreference);
			gl.deleteBuffer(buffer);
			gl.deleteProgram(program);
			gl.deleteShader(vertex);
			gl.deleteShader(fragment);
		};
	};
}
