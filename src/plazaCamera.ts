// Coordinates are measured in the original 1672 × 941 isometric illustration.
// Lift is the apparent height above the pavement in that view, in pixels.
export type Point = [x: number, y: number, lift?: number]
export type Orbit = {yaw: number, tilt: number, framing: number}
export const home: Orbit = {yaw: 0, tilt: 0, framing: 0}
export const width = 1672
export const height = 941
const pivotX = 960
const pivotY = 565
const elevation = 28 * Math.PI / 180

export function world([x, y, lift = 0]: Point): [number, number, number] {
  return [x - pivotX, lift / Math.cos(elevation), (y + lift - pivotY) / Math.sin(elevation)]
}

// The mesh and the CSS sprite tracks share this orthographic camera.
// Move in a little as we turn to keep the edges of the set out of view.
export function plazaCamera({yaw, tilt, framing}: Orbit) {
  const azimuth = yaw * 7.2 * Math.PI / 180
  const pitch = elevation + tilt * 2.5 * Math.PI / 180
  // Hold the crop steady across the automatic arc. Otherwise the camera
  // would zoom out and back in every time it passes through the middle.
  const crop = Math.max(Math.abs(yaw), framing)
  const zoom = 1 + crop * 0.105 + Math.abs(tilt) * 0.09
  // Pan with the orbit, leaving margin if a drag goes beyond the idle sweep.
  const pan = 55 * yaw * Math.min(framing, 2 * (1 - Math.abs(yaw)))
  const cx = pivotX + yaw * 35 + crop * 25 + pan
  const cy = pivotY + crop * 14 + Math.abs(tilt) * 8
  const sin = Math.sin(azimuth)
  const cos = Math.cos(azimuth)
  const up = Math.sin(pitch)
  const forward = Math.cos(pitch)

  function project(point: Point) {
    const [x, y, z] = world(point)
    return {
      x: cx + zoom * (x * cos - z * sin),
      y: cy + zoom * ((x * sin + z * cos) * up - y * forward),
    }
  }
  return {cx, cy, zoom, project, direction: [sin * forward, up, cos * forward] as const}
}

export type PlazaCamera = ReturnType<typeof plazaCamera>

export function walk(camera: PlazaCamera, lane: number, size: number) {
  function stop(x: number, y: number, scale: number) {
    const feet = camera.project([x * width / 100, y * width / 100])
    return `translate(${feet.x * 100 / width}cqw, ${feet.y * 100 / width}cqw) scale(${scale * camera.zoom})`
  }
  return {
    '--enter': stop(-3, 31 + lane, size),
    '--corner': stop(41.8, 46 + lane, size),
    '--door': stop(62.8, 34.5, 0.89),
    '--inside': stop(67, 31.9, 0.84),
  }
}

export function streetStyle({project}: PlazaCamera) {
  function position(point: Point) {
    const {x, y} = project(point)
    return `${x / width * 100}% ${y / height * 100}%`
  }
  const sign = project([1128, 312, 298])
  return {
    '--sign-x': `${sign.x / width * 100}%`,
    '--sign-y': `${sign.y / height * 100}%`,
    '--light-lamp': position([493, 340, 140]),
    '--light-door': position([1020, 583]),
    '--light-window': position([1254, 555, 98]),
    '--light-patio': position([1216, 800, 130]),
    '--lintel': position([986, 414, 139]),
    '--jamb': position([1081, 456, 130]),
    '--threshold': position([1081, 580]),
  }
}
