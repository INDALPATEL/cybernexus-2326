/** Deterministic geometry shared by the WebGL view and its static illustration. */
export type Vector = [number, number, number]
type Facet = { vertices: [Vector, Vector, Vector]; color: string; wire: string }
export interface Orbit { radius: number; tilt: number; angle: number; start: number; end: number; color: string; opacity: number; offset?: number }

function normal(v: Vector): Vector {
  const length = Math.hypot(...v)
  return v.map(value => value / length) as Vector
}
function midpoint(a: Vector, b: Vector): Vector {
  return normal(a.map((value, i) => value + b[i]) as Vector)
}
export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
function terrain([x, y, z]: Vector) {
  return Math.sin(x * 6 + z * 2) * .05 + Math.sin(y * 8 - x * 3 + z) * .04 +
    Math.sin(z * 10 + y * 9) * .023 + Math.cos(x * 19 - y * 8 + z * 9) * .015
}
function surface(v: Vector, fine = false): Vector {
  const r = 1.017 + terrain(v) + (fine ? .009 : 0)
  return [r * v[0], r * v[1], r * v[2]]
}
function shade(color: number[]) {
  return '#' + color.map(value => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2,'0')).join('')
}
export function createPlanet(subdivision = 3) {
  const t = (1 + Math.sqrt(5)) / 2
  const verts: Vector[] = ([[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]] as Vector[]).map(normal)
  const indices = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]
  const facets: Facet[] = []
  const edges = new Map<string, Vector>()
  const rnd = seeded(164)
  function split(a: Vector,b: Vector,c: Vector,level: number) {
    if (level) {
      const ab=midpoint(a,b), bc=midpoint(b,c), ca=midpoint(c,a)
      split(a,ab,ca,level-1); split(b,bc,ab,level-1); split(c,ca,bc,level-1); split(ab,bc,ca,level-1)
      return
    }
    const center=normal(a.map((x,i)=>x+b[i]+c[i]) as Vector)
    const [x,y,z] = center
    // Directional light and mineral bands remain readable on unlit WebGL materials.
    const vein = Math.pow(Math.max(0, 1-Math.abs(Math.sin(x*4.5+y*2.8+z*2.1+Math.sin(y*5)*.8))/.4),2)
    const light=Math.max(0, -x*.55+y*.62+z*.38)
    const noise=rnd()
    const shine = Math.pow(light,1.4)*.65+vein*.42+noise*.16
    const rgb = [2+42*shine*shine, 18+115*shine, 27+110*shine]
    const wire = shade([15+78*shine,82+161*shine,91+145*shine])
    const triangle: [Vector,Vector,Vector] = [surface(a),surface(b),surface(c)]
    facets.push({vertices: triangle, color:shade(rgb),wire})
    for(const v of [a,b,c]) edges.set(v.map(n=>n.toFixed(5)).join(','),surface(v,true))
  }
  for (const [a,b,c] of indices) split(verts[a],verts[b],verts[c],subdivision)
  return {facets, nodes:[...edges.values()]}
}
export const orbits: Orbit[] = [
  {radius:2.22, tilt:1.31, angle:.28,start:0,end:6.2832,color:'#67d5dc',opacity:.60},
  {radius:2.18, tilt:1.31, angle:.28,start:-1.45,end:.48,color:'#6af3ec',opacity:.88},
  {radius:2.30, tilt:1.31, angle:.28,start:1.52,end:3.55,color:'#368d99',opacity:.57},
  {radius:1.79, tilt:1.20, angle:.32,start:0,end:6.2832,color:'#64ddef',opacity:.68},
  {radius:1.72, tilt:1.20, angle:.32,start:1.48,end:4.30,color:'#1f6f7d',opacity:.64},
  {radius:1.52, tilt:1.27, angle:-.72,start:0,end:6.2832,color:'#4da8b5',opacity:.54},
  {radius:1.56, tilt:1.27, angle:-.72,start:.68,end:2.90,color:'#35b4bd',opacity:.63},
  {radius:1.39, tilt:1.04, angle:1.05,start:0,end:6.2832,color:'#58c7ce',opacity:.44},
  {radius:1.22, tilt:.39, angle:.33,start:-.20,end:1.85,color:'#84e6e3',opacity:.61},
  {radius:1.25, tilt:.39, angle:.33,start:2.20,end:5.30,color:'#386970',opacity:.49},
]
export function orbitPosition(orbit: Orbit, t: number): Vector {
  const a=Math.cos(t)*orbit.radius, b=Math.sin(t)*orbit.radius*Math.cos(orbit.tilt)
  return [a*Math.cos(orbit.angle)-b*Math.sin(orbit.angle),a*Math.sin(orbit.angle)+b*Math.cos(orbit.angle),Math.sin(t)*orbit.radius*Math.sin(orbit.tilt)]
}
export function starfield(count: number) {
  const rnd=seeded(2326)
  return Array.from({length:count},()=>{
    const angle=rnd()*Math.PI*2, distance=1.06+Math.pow(rnd(),1.4)*2.25
    const p:Vector=[distance*Math.cos(angle),distance*Math.sin(angle)*.73,rnd()*.9-1.20]
    return {p,brightness:.27+rnd()*.73,size:.004+rnd()*.008}
  })
}
