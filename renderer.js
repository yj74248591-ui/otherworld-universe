(() => {
  const VERTEX_SHADER = `
    attribute vec3 aPosition;
    attribute vec2 aUv;
    uniform mat4 uMvp;
    uniform mat4 uModel;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPosition;
    void main() {
      vec4 worldPosition = uModel * vec4(aPosition, 1.0);
      vWorldPosition = worldPosition.xyz;
      vNormal = mat3(uModel) * aPosition;
      vUv = aUv;
      gl_Position = uMvp * vec4(aPosition, 1.0);
    }
  `;

  const FRAGMENT_SHADER = `
    precision highp float;
    uniform sampler2D uTexture;
    uniform sampler2D uNightTexture;
    uniform sampler2D uCloudTexture;
    uniform vec3 uSunPosition;
    uniform vec3 uCameraPosition;
    uniform vec3 uTint;
    uniform float uIsEarth;
    uniform float uEmissive;
    uniform float uIsBoundary;
    uniform float uIsAtmosphere;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPosition;
    void main() {
      if (uIsBoundary > 0.5) {
        gl_FragColor = vec4(0.08, 0.48, 1.0, 0.98);
        return;
      }
      vec3 normal = normalize(vNormal);
      if (uIsAtmosphere > 0.5) {
        vec3 viewDirection = normalize(uCameraPosition - vWorldPosition);
        float rim = pow(1.0 - max(dot(normal, viewDirection), 0.0), 2.4);
        gl_FragColor = vec4(0.22, 0.54, 1.0, rim * 0.32);
        return;
      }
      float light = dot(normal, normalize(uSunPosition - vWorldPosition));
      if (uEmissive > 0.0) { gl_FragColor = vec4(texture2D(uTexture, vUv).rgb * mix(uEmissive, 1.0, clamp(light, 0.0, 1.0)), 1.0); return; }
      float day = smoothstep(-0.12, 0.18, light);
      vec3 surface = texture2D(uTexture, vUv).rgb * uTint;
      if (uIsEarth > 0.5) {
        vec3 night = texture2D(uNightTexture, vUv).rgb;
        vec3 clouds = texture2D(uCloudTexture, vUv).rgb;
        surface = mix(night * 0.82, surface * (0.24 + max(light, 0.0) * 0.9), day);
        float cloudMask = smoothstep(0.38, 0.82, dot(clouds, vec3(0.333)));
        surface = mix(surface, vec3(0.91, 0.94, 1.0), cloudMask * 0.26 * day);
      } else {
        surface *= 0.16 + max(light, 0.0) * 0.94;
      }
      gl_FragColor = vec4(surface, 1.0);
    }
  `;

  const RING_FRAGMENT_SHADER = `
    precision mediump float;
    varying vec2 vUv;
    void main() {
      float band = 0.78 + 0.18 * sin(vUv.y * 82.0) + 0.08 * sin(vUv.y * 207.0);
      float gap = smoothstep(0.02, 0.04, abs(vUv.y - 0.56));
      vec3 color = mix(vec3(0.40, 0.33, 0.23), vec3(0.84, 0.73, 0.55), band);
      gl_FragColor = vec4(color, 0.58 * gap);
    }
  `;

  const RING_VERTEX_SHADER = `
    attribute vec3 aPosition;
    attribute vec2 aUv;
    uniform mat4 uMvp;
    varying vec2 vUv;
    void main() {
      vUv = aUv;
      gl_Position = uMvp * vec4(aPosition, 1.0);
    }
  `;

  function vectorLength(vector) {
    return Math.hypot(vector[0], vector[1], vector[2]);
  }

  function normalize(vector) {
    const length = vectorLength(vector) || 1;
    return vector.map((component) => component / length);
  }

  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  function identity() {
    return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  }

  function multiply(a, b) {
    const result = new Float32Array(16);
    for (let column = 0; column < 4; column += 1) {
      for (let row = 0; row < 4; row += 1) {
        for (let index = 0; index < 4; index += 1) {
          result[column * 4 + row] += a[index * 4 + row] * b[column * 4 + index];
        }
      }
    }
    return result;
  }

  function translation(x, y, z) {
    const matrix = identity();
    matrix[12] = x;
    matrix[13] = y;
    matrix[14] = z;
    return matrix;
  }

  function rotationX(angle) {
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    return new Float32Array([
      1, 0, 0, 0,
      0, cosine, sine, 0,
      0, -sine, cosine, 0,
      0, 0, 0, 1
    ]);
  }

  function rotationY(angle) {
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    return new Float32Array([
      cosine, 0, -sine, 0,
      0, 1, 0, 0,
      sine, 0, cosine, 0,
      0, 0, 0, 1
    ]);
  }

  function perspective(fieldOfView, aspect, near, far) {
    const focal = 1 / Math.tan(fieldOfView / 2);
    const range = 1 / (near - far);
    return new Float32Array([
      focal / aspect, 0, 0, 0,
      0, focal, 0, 0,
      0, 0, (near + far) * range, -1,
      0, 0, 2 * near * far * range, 0
    ]);
  }

  function lookAt(eye, target, upVector) {
    const zAxis = normalize([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]]);
    const xAxis = normalize(cross(upVector, zAxis));
    const yAxis = cross(zAxis, xAxis);
    return new Float32Array([
      xAxis[0], yAxis[0], zAxis[0], 0,
      xAxis[1], yAxis[1], zAxis[1], 0,
      xAxis[2], yAxis[2], zAxis[2], 0,
      -dot(xAxis, eye), -dot(yAxis, eye), -dot(zAxis, eye), 1
    ]);
  }

  function createSphere(latitudeSegments = 40, longitudeSegments = 64) {
    const vertices = [];
    const indices = [];
    for (let latitude = 0; latitude <= latitudeSegments; latitude += 1) {
      const phi = latitude / latitudeSegments * Math.PI;
      for (let longitude = 0; longitude <= longitudeSegments; longitude += 1) {
        const theta = longitude / longitudeSegments * Math.PI * 2;
        vertices.push(
          Math.sin(phi) * Math.cos(theta),
          Math.cos(phi),
          -Math.sin(phi) * Math.sin(theta),
          longitude / longitudeSegments + 0.5,
          1 - latitude / latitudeSegments
        );
      }
    }
    for (let latitude = 0; latitude < latitudeSegments; latitude += 1) {
      for (let longitude = 0; longitude < longitudeSegments; longitude += 1) {
        const first = latitude * (longitudeSegments + 1) + longitude;
        const second = first + longitudeSegments + 1;
        indices.push(first, second, first + 1, second, second + 1, first + 1);
      }
    }
    return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) };
  }

  function createRing(segments = 192) {
    const vertices = [];
    const indices = [];
    const inner = 1.35;
    const outer = 2.45;
    for (let index = 0; index <= segments; index += 1) {
      const angle = index / segments * Math.PI * 2;
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      vertices.push(inner * cosine, 0, inner * sine, 0, 0);
      vertices.push(outer * cosine, 0, outer * sine, 0, 1);
      if (index < segments) {
        const start = index * 2;
        indices.push(start, start + 1, start + 2, start + 1, start + 3, start + 2);
      }
    }
    return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) };
  }

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`셰이더 컴파일 실패: ${message}`);
    }
    return shader;
  }

  function createProgram(gl, vertexSource, fragmentSource) {
    const program = gl.createProgram();
    gl.attachShader(program, compileShader(gl, gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(program, compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`셰이더 링크 실패: ${gl.getProgramInfoLog(program)}`);
    }
    return program;
  }

  class PlanetRenderer {
    constructor(canvas, onStatus) {
      this.canvas = canvas;
      this.onStatus = onStatus;
      this.gl = canvas.getContext("webgl", { alpha: true, antialias: true, powerPreference: "high-performance" });
      if (!this.gl) {
        throw new Error("이 브라우저에서 WebGL을 사용할 수 없습니다.");
      }
      this.glProgram = createProgram(this.gl, VERTEX_SHADER, FRAGMENT_SHADER);
      this.ringProgram = createProgram(this.gl, RING_VERTEX_SHADER, RING_FRAGMENT_SHADER);
      this.sphere = this.createMesh(createSphere());
      this.ring = this.createMesh(createRing());
      this.textureHandles = new Map();
      this.boundaryBuffer = null;
      this.boundaryVertexCount = 0;
      this.countryBoundaryPositions = new Map();
      this.countryFeatures = new Map();
      this.selectedCountryCode = null;
      this.initializeTextures();
      this.resize();
    }

    createMesh(geometry) {
      const gl = this.gl;
      const vertexBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, geometry.vertices, gl.STATIC_DRAW);
      const indexBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geometry.indices, gl.STATIC_DRAW);
      return { vertexBuffer, indexBuffer, indexCount: geometry.indices.length };
    }

    initializeTextures() {
      const gl = this.gl;
      const specs = {
        mercury: ["assets/textures/2k_mercury.jpg", "#b9a998"],
        venus: ["assets/textures/2k_venus_surface.jpg", "#e7bd82"],
        earth: ["assets/textures/2k_earth_daymap.jpg", "#79b9ff"],
        earthNight: ["assets/textures/2k_earth_nightmap.jpg", "#0a1726"],
        earthClouds: ["assets/textures/2k_earth_clouds.jpg", "#111820"],
        mars: ["assets/textures/2k_mars.jpg", "#ed866d"],
        jupiter: ["assets/textures/2k_jupiter.jpg", "#e3b88e"],
        saturn: ["assets/textures/2k_saturn.jpg", "#dfce9d"],
        uranus: ["assets/textures/2k_uranus.jpg", "#8edbd5"],
        neptune: ["assets/textures/2k_neptune.jpg", "#7898ed"],
        sun: ["sun-map.jpg", "#888888"],
        moon: ["moon-map.jpg", "#888888"],
        io: ["io-map.jpg", "#888888"],
        europa: ["europa-map.jpg", "#888888"],
        ganymede: ["ganymede-map.jpg", "#888888"],
        callisto: ["callisto-map.jpg", "#888888"],
        phobos: ["phobos-map.jpg", "#888888"],
        deimos: ["deimos-map.jpg", "#888888"],
        titan: ["titan-map.jpg", "#888888"],
        pluto: ["pluto-map.jpg?v=2", "#888888"]
      };
      for (const [key, [url, color]] of Object.entries(specs)) {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.colorBytes(color));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        this.textureHandles.set(key, texture);
        const image = new Image();
        image.onload = () => {
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          this.onStatus(key, true);
        };
        image.onerror = () => this.onStatus(key, false);
        image.src = url;
      }
    }

    colorBytes(hex) {
      const number = Number.parseInt(hex.slice(1), 16);
      return new Uint8Array([(number >> 16) & 255, (number >> 8) & 255, number & 255, 255]);
    }

    resize() {
      const gl = this.gl;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
      if (this.canvas.width !== width || this.canvas.height !== height) {
        this.canvas.width = width;
        this.canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
    }

    setCountryBoundaries(geojson) {
      const countryPositions = new Map();
      this.countryFeatures = new Map();
      const vectorFor = ([longitude, latitude]) => {
        const lon = longitude * Math.PI / 180;
        const lat = latitude * Math.PI / 180;
        return [Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon)];
      };
      const addRing = (positions, ring) => {
        for (let index = 1; index < ring.length; index += 1) {
          const first = vectorFor(ring[index - 1]);
          const second = vectorFor(ring[index]);
          positions.push(first[0] * 1.006, first[1] * 1.006, first[2] * 1.006);
          positions.push(second[0] * 1.006, second[1] * 1.006, second[2] * 1.006);
        }
      };
      for (const feature of geojson.features || []) {
        const geometry = feature.geometry;
        if (!geometry) continue;
        const properties = feature.properties || {};
        const code = properties.ISO_A2_EH && properties.ISO_A2_EH !== "-99"
          ? properties.ISO_A2_EH
          : properties.ISO_A2 && properties.ISO_A2 !== "-99" ? properties.ISO_A2 : properties.POSTAL;
        if (!code) continue;
        const positions = countryPositions.get(code) || [];
        this.countryFeatures.set(code, feature);
        if (geometry.type === "Polygon") geometry.coordinates.forEach((ring) => addRing(positions, ring));
        if (geometry.type === "MultiPolygon") geometry.coordinates.forEach((polygon) => polygon.forEach((ring) => addRing(positions, ring)));
        countryPositions.set(code, positions);
      }
      this.countryBoundaryPositions = countryPositions;
      this.setSelectedCountry(this.selectedCountryCode);
    }

    setSelectedCountry(code) {
      this.selectedCountryCode = code || null;
      const gl = this.gl;
      if (this.boundaryBuffer) gl.deleteBuffer(this.boundaryBuffer);
      this.boundaryBuffer = null;
      const positions = this.countryBoundaryPositions.get(this.selectedCountryCode) || [];
      this.boundaryVertexCount = positions.length / 3;
      if (!positions.length) return;
      this.boundaryBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.boundaryBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    }

    countryDirection(code, planet, timestamp) {
      const feature = this.countryFeatures.get(code);
      if (!feature) return null;
      const properties = feature.properties || {};
      if (!Number.isFinite(properties.LABEL_X) || !Number.isFinite(properties.LABEL_Y)) return null;
      const longitude = properties.LABEL_X * Math.PI / 180;
      const latitude = properties.LABEL_Y * Math.PI / 180;
      const local = [
        Math.cos(latitude) * Math.cos(longitude),
        Math.sin(latitude),
        -Math.cos(latitude) * Math.sin(longitude)
      ];
      const { transform } = this.modelMatrix(planet, [0, 0, 0], timestamp);
      return normalize([
        transform[0] * local[0] + transform[4] * local[1] + transform[8] * local[2],
        transform[1] * local[0] + transform[5] * local[1] + transform[9] * local[2],
        transform[2] * local[0] + transform[6] * local[1] + transform[10] * local[2]
      ]);
    }

    matrices(camera, aspect) {
      const cosPitch = Math.cos(camera.pitch);
      const eye = [
        camera.target[0] + camera.distance * cosPitch * Math.cos(camera.yaw),
        camera.target[1] + camera.distance * cosPitch * Math.sin(camera.yaw),
        camera.target[2] + camera.distance * Math.sin(camera.pitch)
      ];
      const view = lookAt(eye, camera.target, [0, 0, 1]);
      const projection = perspective(48 * Math.PI / 180, aspect, Math.max(1e-8, camera.distance * 0.02), camera.distance * 2 + 500);
      return { eye, viewProjection: multiply(projection, view) };
    }

    modelMatrix(planet, position, timestamp) {
      const daysFromJ2000 = (timestamp - 946728000000) / 86400000;
      const spin = (planet.primeMeridian[0] + (planet.key === "earth" ? 90 : 0) + planet.primeMeridian[1] * daysFromJ2000) * Math.PI / 180;
      const base = rotationX(Math.PI / 2);
      const tilt = rotationX(-planet.obliquity * Math.PI / 180);
      const spinMatrix = rotationY(spin);
      const orientation = multiply(multiply(base, tilt), spinMatrix);
      const transform = multiply(translation(position[0], position[1], position[2]), orientation);
      return { transform, spin };
    }

    bindMesh(program, mesh) {
      const gl = this.gl;
      const position = gl.getAttribLocation(program, "aPosition");
      const uv = gl.getAttribLocation(program, "aUv");
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vertexBuffer);
      gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 20, 12);
      gl.enableVertexAttribArray(uv);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indexBuffer);
    }

    setMatrix(program, model, viewProjection) {
      const gl = this.gl;
      const mvp = multiply(viewProjection, model);
      gl.uniformMatrix4fv(gl.getUniformLocation(program, "uModel"), false, model);
      gl.uniformMatrix4fv(gl.getUniformLocation(program, "uMvp"), false, mvp);
    }

    bindTexture(program, uniformName, key, unit) {
      const gl = this.gl;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, this.textureHandles.get(key));
      gl.uniform1i(gl.getUniformLocation(program, uniformName), unit);
    }

    render(planetStates, camera, timestamp) {
      this.resize();
      const gl = this.gl;
      const width = this.canvas.width;
      const height = this.canvas.height;
      // 작은 위성이 떨리지 않게 보고 있는 지점을 원점으로 두고 계산
      const origin = camera.target;
      const { eye, viewProjection } = this.matrices({ ...camera, target: [0, 0, 0] }, width / height);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(this.glProgram);
      this.bindMesh(this.glProgram, this.sphere);
      const program = this.glProgram;
      gl.uniform3f(gl.getUniformLocation(program, "uSunPosition"), -origin[0], -origin[1], -origin[2]);
      gl.uniform3f(gl.getUniformLocation(program, "uCameraPosition"), eye[0], eye[1], eye[2]);
      gl.uniform1f(gl.getUniformLocation(program, "uIsBoundary"), 0);
      gl.uniform1f(gl.getUniformLocation(program, "uIsAtmosphere"), 0);
      for (const { planet, position, radius } of planetStates) {
        const { transform } = this.modelMatrix(planet, position.map((v, i) => v - origin[i]), timestamp);
        const size = radius;
        const scaled = new Float32Array(transform);
        scaled[0] *= size; scaled[1] *= size; scaled[2] *= size;
        scaled[4] *= size; scaled[5] *= size; scaled[6] *= size;
        scaled[8] *= size; scaled[9] *= size; scaled[10] *= size;
        gl.uniform3f(gl.getUniformLocation(program, "uTint"), ...planet.tint);
        gl.uniform1f(gl.getUniformLocation(program, "uIsEarth"), planet.key === "earth" ? 1 : 0);
        this.bindTexture(program, "uTexture", planet.key, 0);
        gl.uniform1f(gl.getUniformLocation(program, "uEmissive"), planet.key === "sun" ? 1 : ["moon", "io", "europa", "ganymede", "callisto", "phobos", "deimos", "titan", "pluto"].includes(planet.key) ? 0.06 : 0);
        this.bindTexture(program, "uNightTexture", "earthNight", 1);
        this.bindTexture(program, "uCloudTexture", "earthClouds", 2);
        if (planet.rings) {
          this.drawRing(scaled, viewProjection);
        }
        this.setMatrix(program, scaled, viewProjection);
        gl.drawElements(gl.TRIANGLES, this.sphere.indexCount, gl.UNSIGNED_SHORT, 0);
        if (false) { // 파란 대기 테두리 끔
          const atmosphere = new Float32Array(scaled);
          for (let index = 0; index < 12; index += 1) atmosphere[index] *= 1.025;
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.depthMask(false);
          gl.uniform1f(gl.getUniformLocation(program, "uIsAtmosphere"), 1);
          this.setMatrix(program, atmosphere, viewProjection);
          gl.drawElements(gl.TRIANGLES, this.sphere.indexCount, gl.UNSIGNED_SHORT, 0);
          gl.depthMask(true);
          gl.disable(gl.BLEND);
          gl.uniform1f(gl.getUniformLocation(program, "uIsAtmosphere"), 0);
        }
        if (planet.key === "earth" && this.boundaryBuffer && this.boundaryVertexCount) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.depthMask(false);
          gl.uniform1f(gl.getUniformLocation(program, "uIsBoundary"), 1);
          this.setMatrix(program, scaled, viewProjection);
          gl.bindBuffer(gl.ARRAY_BUFFER, this.boundaryBuffer);
          const position = gl.getAttribLocation(program, "aPosition");
          const uv = gl.getAttribLocation(program, "aUv");
          gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 12, 0);
          gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
          gl.disableVertexAttribArray(uv);
          gl.vertexAttrib2f(uv, 0, 0);
          gl.drawArrays(gl.LINES, 0, this.boundaryVertexCount);
          gl.enableVertexAttribArray(uv);
          gl.uniform1f(gl.getUniformLocation(program, "uIsBoundary"), 0);
          gl.depthMask(true);
          gl.disable(gl.BLEND);
          this.bindMesh(program, this.sphere);
        }
      }
    }

    drawRing(model, viewProjection) {
      const gl = this.gl;
      gl.useProgram(this.ringProgram);
      this.bindMesh(this.ringProgram, this.ring);
      this.setMatrix(this.ringProgram, model, viewProjection);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.drawElements(gl.TRIANGLES, this.ring.indexCount, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.useProgram(this.glProgram);
      this.bindMesh(this.glProgram, this.sphere);
    }

    pick(clientX, clientY, planetStates, camera) {
      const rect = this.canvas.getBoundingClientRect();
      const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = 1 - ((clientY - rect.top) / rect.height) * 2;
      const { eye } = this.matrices(camera, rect.width / rect.height);
      const forward = normalize([
        camera.target[0] - eye[0],
        camera.target[1] - eye[1],
        camera.target[2] - eye[2]
      ]);
      const right = normalize(cross(forward, [0, 0, 1]));
      const up = cross(right, forward);
      const halfHeight = Math.tan(24 * Math.PI / 180);
      const direction = normalize([
        forward[0] + right[0] * ndcX * halfHeight * rect.width / rect.height + up[0] * ndcY * halfHeight,
        forward[1] + right[1] * ndcX * halfHeight * rect.width / rect.height + up[1] * ndcY * halfHeight,
        forward[2] + right[2] * ndcX * halfHeight * rect.width / rect.height + up[2] * ndcY * halfHeight
      ]);
      let nearest = null;
      for (const state of planetStates) {
        const offset = [
          eye[0] - state.position[0],
          eye[1] - state.position[1],
          eye[2] - state.position[2]
        ];
        const radius = state.radius;
        const b = 2 * dot(offset, direction);
        const c = dot(offset, offset) - radius * radius;
        const discriminant = b * b - 4 * c;
        if (discriminant < 0) continue;
        const distance = (-b - Math.sqrt(discriminant)) / 2;
        if (distance < 0 || (nearest && distance >= nearest.distance)) continue;
        nearest = {
          planet: state.planet,
          position: state.position,
          worldNormal: normalize([
            eye[0] + direction[0] * distance - state.position[0],
            eye[1] + direction[1] * distance - state.position[1],
            eye[2] + direction[2] * distance - state.position[2]
          ]),
          distance
        };
      }
      return nearest;
    }

    worldToLocal(vector, planet, timestamp) {
      const { spin } = this.modelMatrix(planet, [0, 0, 0], timestamp);
      let result = vector;
      result = this.rotateXVector(result, -Math.PI / 2);
      result = this.rotateXVector(result, planet.obliquity * Math.PI / 180);
      result = this.rotateYVector(result, -spin);
      return normalize(result);
    }

    rotateXVector(vector, angle) {
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      return [
        vector[0],
        vector[1] * cosine - vector[2] * sine,
        vector[1] * sine + vector[2] * cosine
      ];
    }

    rotateYVector(vector, angle) {
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      return [
        vector[0] * cosine + vector[2] * sine,
        vector[1],
        -vector[0] * sine + vector[2] * cosine
      ];
    }
  }

  window.PlanetRenderer = PlanetRenderer;
})();
