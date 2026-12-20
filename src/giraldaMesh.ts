import {
  BufferGeometry, DoubleSide, Float32BufferAttribute, LinearFilter, Mesh, ShaderMaterial,
  MirroredRepeatWrapping, OrthographicCamera, Scene, ShapeUtils, Texture,
  Vector2, WebGLRenderer,
} from 'three'
import {height, width, world, type PlazaCamera, type Point} from './plazaCamera'

type Plane = number | ((x: number, y: number) => number)

// Use the original artwork as a projected texture atlas. Coordinates describe
// the footprints, rooflines and silhouettes in the straight-on camera.
function buildStreet() {
  const vertices: number[] = []
  const uv: number[] = []
  const indices: number[] = []
  const foliage: number[] = []

  function vertex(point: Point, u = point[0], v = point[1], layer = 0) {
    vertices.push(...world(point))
    uv.push(u / width, 1 - v / height)
    foliage.push((point[0] - u) / width, (v - point[1]) / height, layer)
    return vertices.length / 3 - 1
  }

  function face(points: Point[], plane: Plane = 0, du = 0, dv = 0, layer = 0) {
    const offset = vertices.length / 3
    const outline = points.map(([x, y, h]) => {
      vertex([x, y, h ?? (typeof plane === 'number' ? plane : plane(x, y))], x + du, y + dv, layer)
      return new Vector2(x, y)
    })
    for (const tri of ShapeUtils.triangulateShape(outline, [])) {
      indices.push(offset + tri[0], offset + tri[1], offset + tri[2])
    }
  }

  // Connect an overhang to its backing plane. The return faces are edge-on
  // in the starting view, and become visible as the camera moves sideways.
  function returns(points: Point[], base: Plane, swatch?: [number, number]) {
    points.forEach(([x, y, h], i) => {
      const [u, v, k] = points[(i + 1) % points.length]
      const a = vertex([x, y, h], swatch?.[0], swatch?.[1])
      const b = vertex([u, v, k], swatch?.[0], swatch?.[1])
      const c = vertex([u, v, typeof base === 'number' ? base : base(u, v)], swatch?.[0], swatch?.[1])
      const d = vertex([x, y, typeof base === 'number' ? base : base(x, y)], swatch?.[0], swatch?.[1])
      indices.push(a, b, c, a, c, d)
    })
  }

  // The pedestrian paving runs under all three buildings.
  face([[-180, -120], [1850, -120], [1850, 1100], [-180, 1100]])
  const west = (x: number, y: number) => 509 + (x - 880) * 0.345 - y
  const bar = (x: number, y: number) => 513 + (x - 880) * 0.39 - y
  const east = (x: number, y: number) => 737 + (x - 1454) * 0.39 - y
  face([[-150, -160], [880, -160], [880, 193], [-150, -162]], 316)
  face([[-150, -162], [880, 193], [880, 509], [-150, 154]], west)
  face([[880, 159], [1454, 382], [1454, 737], [880, 513]], bar)
  face([[1454, 382], [1850, 536], [1850, 892], [1454, 737]], east)
  face([[880, 160], [1030, 68], [1087, 92], [1470, -70], [1850, -70],
    [1850, 536], [1454, 382]], 352)
  // Rear terraces and the terracotta roof of the next building.
  face([[880, -150], [1850, -150], [1850, 536], [1454, 382], [880, 159]], 315)
  face([[1469, 33, 397], [1635, 112, 397], [1635, 144, 366], [1469, 66, 364]])
  face([[1469, 33], [1750, -110], [1850, -110], [1850, 125], [1635, 112]], 397)
  face([[1360, 338, 354], [1850, -40, 497], [1850, 466, 426], [1672, 502, 321],
    [1452, 413, 324], [1452, 380, 354]])
  face([[1353, 335, 355], [1850, -62, 499], [1850, -35, 495], [1374, 344, 354]])

  // Air conditioning unit, skylight and vent stacks.
  const unit: Point[] = [[1086, 139, 398], [1130, 110, 398], [1195, 136, 398],
    [1195, 187, 354], [1152, 213, 354], [1086, 185, 354]]
  face([unit[0], unit[1], unit[2], [1152, 165, 398]])
  face([unit[0], [1152, 165, 398], unit[4], unit[5]])
  face([[1152, 165, 398], unit[2], unit[3], unit[4]])
  face(unit.map(([x,y]) => [x,y]), 352.2, 82, -42)
  face([[737, 55, 335], [821, 10, 335], [859, 32, 335], [789, 76, 335]])
  face([[737, 55, 335], [789, 76, 335], [859, 32, 335], [859, 46, 316],
    [789, 90, 316], [737, 70, 316]])
  function post(x: number, y: number, radius: number, length: number, floor: number, du: number, dv = 0) {
    // Cover the footprint in the underlying texture with adjacent paving
    // or gravel, so the upright cylinder can uncover it during the orbit.
    const r = radius + (floor ? 4 : 2)
    const end = y + length - 2
    const top = y - r / 2 - 3
    face([[x-r, top], [x+r, top], [x+r, end], [x-r, end]], floor + 0.2, du, dv)
    // A cylindrical body with an elliptical cap.
    const ring: Point[] = []
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8
      ring.push([x + radius * Math.cos(angle), y + Math.sin(angle) * radius * 0.47, floor + length])
    }
    face(ring)
    for (let i = 0; i < 8; i++) {
      const [a, b] = ring[i]
      const [c, d] = ring[i + 1]
      face([ring[i], ring[i + 1], [c, d + length, floor], [a, b + length, floor]])
    }
  }
  post(1064, 122, 7, 35, 352, -25)
  post(1298, 44, 10, 51, 352, 26)
  post(1318, 150, 20, 41, 352, 49)
  post(1244, 204, 22, 40, 352, 4, -110)
  post(1374, 245, 15, 20, 352, -39)
  post(1443, 234, 15, 15, 352, -37)
  post(1632, 37, 19, 43, 397, -39)
  post(881, 94, 19, 43, 316, -43)

  // The shop canopies slope away from the wall, with a short vertical valance.
  function canopy(backLeft: Point, backRight: Point, frontRight: Point, frontLeft: Point, wall: Plane) {
    const end: Point = [frontRight[0], frontRight[1] + 23, frontRight[2]! - 23]
    const start: Point = [frontLeft[0], frontLeft[1] + 23, frontLeft[2]! - 23]
    const side: Point = [backRight[0], backRight[1] + 42, backRight[2]! - 42]
    face([backLeft, backRight, frontRight, frontLeft])
    face([frontLeft, frontRight, end, start])
    face([backRight, side, end, frontRight])
    returns([backLeft, backRight, side, end, start, frontLeft], wall, [881, 375])
  }
  canopy([891, 305, 213], [1452, 519, 218], [1416, 559, 208], [860, 343, 205], bar)
  canopy([310, 131, 182], [877, 305, 205], [815, 367, 178], [276, 196, 175], west)

  // Projecting sign, glass block surround, shop window and door frame.
  for (const [x, y, w, h, depth] of [[1068, 243, 129, 84, 8], [896, 370, 86, 114, 4],
    [1097, 454, 263, 109, 4], [1370, 580, 64, 130, 6]]) {
    const slope = w * 0.39
    const rim: Point[] = [[x, y], [x + w, y + slope], [x + w, y + h + slope], [x, y + h]]
    face(rim, (u, v) => bar(u, v) + depth)
  }
  const doorway: Point[] = [[992, 429, 136], [1033, 448, 140], [1033, 560, 15], [992, 554, 4]]
  face(doorway)
  returns(doorway, bar)

  // Raised planted beds and the trunks along the edge of the plaza.
  function crown(outline: Point[], top: Point) {
    outline.forEach((v, i) => face([top, v, outline[(i + 1) % outline.length]]))
  }
  function trunk(x: number, base: number, top: number, r: number) {
    face([[x - r, base], [x + r, base], [x + r, top, base - top], [x - r, top, base - top]])
  }
  face([[599, 332], [627, 332], [627, 430], [599, 420]], (x,y) => west(x,y) + 2, -36)
  face([[599, 420], [627, 430], [627, 475], [599, 475]], 1, -33)
  trunk(612, 479, 277, 14)
  trunk(243, 400, 241, 14)
  crown([[440, 205, 192], [481, 143, 243], [538, 140, 273], [584, 100, 323],
    [692, 123, 323], [760, 170, 305], [843, 261, 250], [776, 280, 231],
    [740, 341, 184], [647, 358, 144], [557, 320, 148], [482, 280, 165]],
    [620, 233, 277])
  crown([[101, 200, 151], [157, 126, 209], [245, 116, 234], [363, 158, 229],
    [393, 236, 174], [323, 260, 146], [233, 300, 111], [141, 269, 120]],
    [245, 214, 222])

  // Patio umbrellas and the tables below them.
  function umbrella(x: number, y: number, r: number, table: number) {
    const lift = table - y + 44
    trunk(x, table + 29, y + 12, 3)
    face([[x - 39, table, 32], [x, table - 13, 32], [x + 39, table, 32], [x, table + 15, 32]])
    const rim: Point[] = [[-1,0.28], [-0.6,0.02], [0,-0.08], [0.6,0.02], [1,0.28],
      [1,0.5], [0.55,0.85], [0,0.92], [-0.55,0.85], [-1,0.5]].map(([u,v]) =>
      [x + u * r, y + v * r, lift - 27])
    if (x > 1200) {
      face(rim.map(([u,v]) => [x + (u - x) * 1.04, y + (v - y) * 1.08]), 0.4, -200, -75)
    }
    crown(rim, [x, y, lift])
  }
  umbrella(65, 220, 52, 289)
  umbrella(157, 274, 55, 348)
  umbrella(326, 303, 56, 378)
  umbrella(421, 283, 57, 372)
  umbrella(1330, 788, 67, 879)
  umbrella(1434, 825, 67, 916)
  face([[480, 302], [505, 302], [505, 382], [480, 375]], (x,y) => west(x,y) + 3, 27)
  post(493, 312, 12, 165, 0, 33)
  post(290, 674, 12, 177, 0, -26)
  post(1216, 772, 12, 154, 0, -28)

  // Palm fronds on the near side of the street.
  function palm(x: number, y: number, scale: number, ground: number, paving: number, left = -136) {
    // Individual fronds have open gaps. Keep them separate from the paving
    // instead of stretching their outside edges down to the ground.
    const tips = [[-135,66], [-135,12], [left,-16], [left,-64],
      [-88,-71], [-89,-112], [-36,-112], [0,-142], [63,-142],
      [59,-100], [103,-98], [134,-69], [92,-48], [136,-30],
      [145,12], [132,19], [136,76], [76,64], [69,104], [25,78],
      [17,157], [-17,157], [-26,70], [-79,100], [-85,46], [-103,66]]
    const leaves: Point[] = tips.map(([u,v]) => [x + u * scale, y + v * scale, ground - y - v * scale])
    face(leaves.map(([u,v]) => [u,v]), 0.6, paving, -110, -1)
    face(leaves, 0, 0, 0, 1)
  }
  palm(82, 658, 0.92, 835, 301)
  palm(397, 835, 1, 988, 260, -93)
  palm(946, 913, 0.92, 1050, -232)

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setAttribute('foliage', new Float32BufferAttribute(foliage, 3))
  geometry.setIndex(indices)
  return geometry
}

export function createPlaza(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const context = canvas.getContext('webgl2', {antialias: true, alpha: false})
  if (!context) return null
  const renderer = new WebGLRenderer({canvas, context})
  renderer.setSize(width, height, false)
  const texture = new Texture(image)
  // The canvas renders at the artwork's native resolution. Three r170 sizes
  // mipmaps from the displayed width, which can exceed the texture's limit.
  texture.generateMipmaps = false
  texture.minFilter = LinearFilter
  texture.wrapS = texture.wrapT = MirroredRepeatWrapping
  texture.needsUpdate = true
  // The art already contains its night lighting. Separate the green and gold
  // fronds from the pink paving using their palette, with the inverse mask
  // on the ground so the leaves can move independently above it.
  const material = new ShaderMaterial({
    side: DoubleSide,
    uniforms: {art: {value: texture}},
    vertexShader: `
      attribute vec3 foliage;
      varying vec3 mask;
      varying vec2 atlas;
      void main() {
        mask = foliage;
        atlas = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      uniform sampler2D art;
      varying vec2 atlas;
      varying vec3 mask;
      void main() {
        vec3 color = texture2D(art, atlas).rgb;
        if (abs(mask.z) > 0.5) {
          vec3 source = texture2D(art, atlas + mask.xy).rgb;
          bool leaf = source.g > source.b * 0.94 || source.r < 0.28 || source.b < 0.26;
          if (mask.z > 0.5 && !leaf) discard;
          if (!leaf) {
            float paving = smoothstep(0.0, 0.17, source.b - source.g) * smoothstep(0.28, 0.47, source.r);
            color = mix(color, source, paving);
          }
        }
        gl_FragColor = vec4(color, 1.);
      }
    `,
  })
  const geometry = buildStreet()
  const scene = new Scene()
  scene.add(new Mesh(geometry, material))
  const camera = new OrthographicCamera(0, 0, 0, 0, 1, 6000)
  return {
    draw({cx, cy, zoom, direction}: PlazaCamera) {
      camera.left = -cx / zoom
      camera.right = (width - cx) / zoom
      camera.top = cy / zoom
      camera.bottom = (cy - height) / zoom
      camera.position.set(...direction).multiplyScalar(3000)
      camera.lookAt(0, 0, 0)
      camera.updateProjectionMatrix()
      renderer.render(scene, camera)
    },
    dispose() {
      geometry.dispose()
      texture.dispose()
      material.dispose()
      renderer.dispose()
    },
  }
}
