// Each rounded plate is a box with three quads across every face. The
// shader rounds its edges in world units, even when the proportions change.
function plateMesh() {
  const positions: number[] = [];
  const indices: number[] = [];
  // The shader derives the normal from the corner, so adjacent faces
  // can share edge vertices without changing the bevel.
  const corners = new Map<string, number>();
  for (let axis = 0; axis < 3; axis++) {
    for (const side of [-2, 2]) {
      const face: number[] = [];
      for (const y of [-2, -1, 1, 2]) {
        for (const x of [-2, -1, 1, 2]) {
          const coords = [x, y, side];
          const corner = [coords[axis], coords[(axis + 1) % 3], coords[(axis + 2) % 3]];
          const key = corner.join(",");
          let index = corners.get(key);
          if (index === undefined) {
            index = positions.length / 3;
            corners.set(key, index);
            positions.push(...corner);
          }
          face.push(index);
        }
      }
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
          const i = row * 4 + col;
          indices.push(face[i], face[i + 1], face[i + 4], face[i + 1], face[i + 5], face[i + 4]);
        }
      }
    }
  }
  return { vertices: new Float32Array(positions), indices: new Uint16Array(indices) };
}

// Sixteen layers for each of the seven strokes of the monogram.
const layers = 16;
const vertex = `#version 300 es
precision highp float;
layout(location = 0) in vec3 corner;
uniform float time;
uniform vec2 pointer;
uniform float travel;
uniform float variation;
uniform float aspect;
uniform vec3 placement;
out vec3 normal;
out vec3 position;

out float logo;
out float accent;
out float seam;

// Start and end coordinates in the same 476-unit space as the header mark.
const vec4 bars[7] = vec4[](
  vec4(0, 0, 62, 476), vec4(62, 206, 171, 270),
  vec4(171, 0, 238, 476), vec4(238, 138, 406, 209),
  vec4(238, 271, 406, 342), vec4(238, 0, 476, 73),
  vec4(406, 132, 476, 476)
);
const float slopes[7] = float[](0., 0., 0., 97., 96., 132., 0.);

mat2 turn(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, s, -s, c);
}

void main() {
  int part = gl_InstanceID % 7;
  float layer = float(gl_InstanceID / 7) / ${layers - 1}.0;
  float id = float(gl_InstanceID);
  float u = id / ${7 * layers}.0;
  float seed = fract(id * 0.61803398875);
  float phase = time * 0.25 + variation;
  float angle = u * 6.283185 + time * 0.165 + travel * 3.4;
  float r = 0.64 + 0.078 * cos(3.0 * angle - phase);
  float twist = 1.5 * angle + phase + 0.37 * cos(2.0 * angle + phase) + pointer.x * 0.6;
  float gather = smoothstep(0.0, 0.30, travel);
  float form = smoothstep(0.20 + seed * 0.13, 0.47 + layer * 0.095, travel);
  float burst = smoothstep(0.74 + seed * 0.065, 1.0, travel);
  logo = form;
  accent = float(part >= 5) * form;
  vec3 bevel = normalize(sign(corner) * max(abs(corner) - 1.0, 0.0));
  vec3 side = sign(corner);
  seam = length(abs(corner) - 1.0);

  // An iris of independently banked mirrors. Their flat sides become
  // stacked metal layers when the seven letter strokes lock together.
  vec4 bar = bars[part];
  float slope = slopes[part];
  vec3 size = mix(
    vec3(0.385 + 0.08 * sin(3.0 * angle - phase), 0.305, 0.011),
    vec3((bar.zw - bar.xy) / 476.0, 0.012), form
  );
  float radius = 0.0065;
  vec3 p = side * (size - radius) + radius * bevel;
  vec3 n = bevel;
  vec3 hub = vec3(r, 0.0, 0.18 * sin(3.0 * angle - phase));
  hub.xy = turn(angle) * hub.xy;
  float shear = -slope / (bar.z - bar.x);
  p.y += p.x * shear * form;
  n.x -= n.y * shear * form;
  vec3 mark = vec3(bar.x + bar.z - 476.0,
                   476.0 - (bar.y + bar.w + slope), (layer - 0.5) * 200.0) / 476.0;

  mat2 bank = turn(twist * (1.0 - form));
  mat2 fan = turn((angle + 0.20) * (1.0 - form));
  mat2 stand = turn(1.5707963 * (1.0 - form));
  p.xy = bank * p.xy;
  n.xy = bank * n.xy;
  p.yz = stand * p.yz;
  n.yz = stand * n.yz;
  p.xy = fan * p.xy;
  n.xy = fan * n.xy;
  float scatter = sin(form * 3.14159);
  vec3 ray = vec3(cos(angle * 5.0), sin(angle * 5.0), seed - 0.4);
  p += mix(hub, mark, form) + ray * (scatter * 0.59 + burst * (1.3 + seed * 1.9));

  float yaw = mix(0.28 + 0.20 * sin(phase) + pointer.x * 0.46, -0.22 + 1.25 * (travel - 0.64), form)
              + 2.9 * scatter + burst * 1.25;
  float pitch = mix(-0.42 + pointer.y * 0.48, 0.115, form) + 0.3 * cos(phase) * (1.0 - form);
  mat2 camera = turn(yaw);
  mat2 elevation = turn(pitch);
  mat2 roll = turn(-0.18 * (1.0 - form) + burst * 0.75);
  p.xz = camera * p.xz;
  n.xz = camera * n.xz;
  p.yz = elevation * p.yz;
  n.yz = elevation * n.yz;
  p.xy = roll * p.xy;
  n.xy = roll * n.xy;
  position = p;
  normal = n;

  float scale = mix(placement.z, min(0.64, 0.72 * aspect), gather);
  scale *= 1.0 + 0.19 * sin(gather * 3.14159) + burst * 1.1;
  vec2 offset = placement.xy * (1.0 - gather);
  float lens = max(0.25, 1.0 - p.z * 0.24);
  gl_Position = vec4(offset * lens + p.xy * vec2(1.0 / aspect, 1.0) * scale, -p.z * 0.10, lens);
}
`;

const fragment = `#version 300 es
precision highp float;
in vec3 position;
in vec3 normal;

in float logo;
in float accent;
in float seam;
uniform float time;
uniform float day;
out vec4 color;

float strip(float x, float w) {
  return 1.0 - smoothstep(w * 0.5, w, abs(x));
}

void main() {
  vec3 n = normalize(normal);
  vec3 view = normalize(vec3(0.,0.,4.2) - position);
  vec3 ray = reflect(-view, n);
  float edge = pow(1.0 - abs(dot(n, view)), 3.);
  float zone = ray.y + 0.42 * ray.x - 0.18 * ray.z + 0.19 * sin(position.x * 4.0 + time * 0.5);
  float bands = sin(4.0 * zone + position.z * 3.5 + 0.3 * sin(time));
  float arc = position.x * 1.5 + position.y * 0.8 - position.z * 0.7 + 0.43 * sin(time * 0.64);
  vec3 violet = vec3(0.41, 0.11, 0.98);
  vec3 cobalt = vec3(0.06, 0.24, 1.0);
  vec3 tint = mix(violet, cobalt, 0.5 + 0.5 * sin(arc * 2.4 + ray.z));
  float key = 0.5 + 0.5 * bands;
  float polish = strip(zone + 0.24, 0.14) + strip(ray.x + 0.53 * position.y - 0.35, 0.13);
  float rim = strip(zone - 0.63, 0.039) + strip(zone - 0.51, 0.026);
  float bounce = 0.5 + 0.5 * sin(arc * 4.1 + ray.z * 2.3);
  vec3 metal = vec3(0.045,0.047,0.085) + 0.04 * day;
  metal += key * key * mix(tint, vec3(0.79,0.84,0.94), bounce) * 0.91;
  metal += tint * (bounce * 0.25 + 0.13 * edge);
  metal += vec3(0.80,0.92,1.0) * (0.54 * polish + 0.62 * rim + 0.21 * edge);
  float facing = smoothstep(-0.36, 0.54, position.z);
  metal *= 0.31 + 0.69 * facing;
  metal += (0.12 + 0.44 * key) * tint * smoothstep(0.95, 1.40, seam);
  vec3 silver = mix(vec3(0.76,0.81,1.0), vec3(0.17,0.17,0.26), day) * (0.79 + 0.27 * key);
  vec3 brand = mix(silver, tint, accent);
  metal = metal / (1.0 + max(0.0, max(metal.r, metal.g) - 0.78) * 0.58);
  metal = mix(metal, brand + vec3(0.2 * polish), logo * pow(abs(n.z), 6.) * 0.96);
  color = vec4(metal, 1.);
}
`;

export interface Viewport {
  width: number;
  height: number;
  pixelRatio: number;
  badgeTop: number | null;
}

export function createSculpture(canvas: OffscreenCanvas) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;

  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("WebGL program unavailable", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const mesh = plateMesh();
  const vertices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  const indices = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
  const location = (name: string) => gl.getUniformLocation(program, name);
  const time = location("time");
  const pointer = location("pointer");
  const travel = location("travel");
  const variant = location("variation");
  const day = location("day");
  const placement = location("placement");
  const aspect = location("aspect");

  return {
    resize({ width, height, pixelRatio, badgeTop }: Viewport) {
      if (!width || !height) return;
      const density = Math.min(pixelRatio, 2, Math.sqrt(2400000 / (width * height)));
      const pixelWidth = Math.round(width * density);
      const pixelHeight = Math.round(height * density);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
        if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
        gl.viewport(0, 0, pixelWidth, pixelHeight);
      }
      // Keep the plates clear of the title, including short phone screens.
      if (badgeTop !== null) {
        const top = 83;
        const bottom = badgeTop;
        gl.uniform3f(placement, 0, 1 - (top + bottom) / height,
          Math.min(0.75 * width, (bottom - top) * 0.69) / height);
      } else {
        gl.uniform3f(placement, 0.53, 0, Math.min(0.396 * width / height, 0.675));
      }
      gl.uniform1f(aspect, width / height);
    },
    draw(t: number, x: number, y: number, scroll: number, variation: number, light: boolean) {
      gl.uniform1f(time, t);
      gl.uniform2f(pointer, x, y);
      gl.uniform1f(travel, scroll);
      gl.uniform1f(variant, variation);
      gl.uniform1f(day, light ? 1 : 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElementsInstanced(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0, 7 * layers);
    },
    dispose() {
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(indices);
      gl.deleteProgram(program);
    },
  };
}
