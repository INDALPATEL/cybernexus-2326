import * as THREE from 'three'
import {createPlanet, orbitPosition, orbits, seeded, starfield, type Vector} from './geometry'

/** Creates one scene per visible hero. The disposer releases every GPU resource. */
export function mountCore(container: HTMLDivElement, ultra: boolean, ready: () => void) {
  const renderer = new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  renderer.setClearColor(0x000000,0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,ultra ? 1.8 : 1.35))
  renderer.domElement.setAttribute('aria-hidden','true')
  container.appendChild(renderer.domElement)
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-2.5,2.5,1.65,-1.65,.1,100)
  camera.position.z=9
  const system = new THREE.Group()
  const globe = new THREE.Group()
  system.add(globe)
  scene.add(system)
  const geometry = createPlanet()
  const facePosition:number[]=[],faceColor:number[]=[],wirePosition:number[]=[],wireColor:number[]=[]
  const color=new THREE.Color()
  for(const facet of geometry.facets) {
    color.set(facet.color)
    for(const v of facet.vertices) {facePosition.push(...v);faceColor.push(color.r,color.g,color.b)}
    color.set(facet.wire)
    for(let i=0;i<3;i++) {
      const a=facet.vertices[i],b=facet.vertices[(i+1)%3]
      for(const v of [a,b]) {wirePosition.push(v[0]*1.002,v[1]*1.002,v[2]*1.002);wireColor.push(color.r,color.g,color.b)}
    }
  }
  function buffer(pos:number[],colors?:number[]) {
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
    if(colors) g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
    return g
  }
  globe.add(new THREE.Mesh(buffer(facePosition,faceColor),new THREE.MeshBasicMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})))
  globe.add(new THREE.LineSegments(buffer(wirePosition,wireColor),new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.85,depthWrite:false})))

  // Add fine geodetic circuitry below the triangle lattice.
  const contour:number[]=[]
  for(let li=-7;li<=7;li++) {
    const lat=li*.108
    for(let i=0;i<140;i++) {
      const start=i*Math.PI/70, r=.995
      if((i+li*3)%11===0)continue
      for(const lon of [start,start+Math.PI/70])contour.push(Math.cos(lat)*Math.cos(lon)*r,Math.sin(lat)*r,Math.cos(lat)*Math.sin(lon)*r)
    }
  }
  globe.add(new THREE.LineSegments(buffer(contour),new THREE.LineBasicMaterial({color:0x57c8c8,transparent:true,opacity:.39,depthWrite:false})))
  function particles(points: {p:Vector;radius:number;brightness:number}[],parent:THREE.Group,glints:boolean) {
    const g=buffer(points.flatMap(e=>e.p))
    g.setAttribute('radius',new THREE.Float32BufferAttribute(points.map(p=>p.radius),1))
    g.setAttribute('brightness',new THREE.Float32BufferAttribute(points.map(p=>p.brightness),1))
    const material=new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      uniforms:{scale:{value:85},glints:{value:glints?1:0}},
      vertexShader:`attribute float radius; attribute float brightness; varying float lightness; uniform float scale;
      void main(){lightness=brightness; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_PointSize=max(1.3,radius*scale);}`,
      fragmentShader:`varying float lightness;uniform float glints;
      void main(){ vec2 p=abs(gl_PointCoord-.5)*2.;float r=length(p);if(r>1.)discard;
      float core=exp(-7.*r*r);float crossRay=glints*(exp(-p.x*31.)*exp(-p.y*4.)+exp(-p.y*31.)*exp(-p.x*4.))*.72;
      vec3 tint=mix(vec3(.10,.68,.77),vec3(.82,1.,.98),core);
      gl_FragColor=vec4(tint,clamp(core+crossRay,0.,1.)*lightness);}`
    })
    const obj=new THREE.Points(g,material)
    parent.add(obj)
    return material
  }
  const rnd=seeded(204)
  const nodes=particles(geometry.nodes.map(p=>({p,radius:rnd()>.92?.16:.028+rnd()*.032,brightness:.54+rnd()*.46})),globe,true)
  const stars=particles(starfield(ultra?660:370).map(({p,brightness,size})=>({p,brightness,radius:size*2.6})),system,false)
  const networkMarkers:{p:Vector;radius:number;brightness:number}[]=[]
  const ringSystem=new THREE.Group()
  for(const [index,orbit] of orbits.entries()) {
    const linePoints:number[]=[]
    for(let i=0;i<=256;i++)linePoints.push(...orbitPosition(orbit,orbit.start+(orbit.end-orbit.start)*i/256))
    ringSystem.add(new THREE.Line(buffer(linePoints),new THREE.LineBasicMaterial({color:orbit.color,transparent:true,opacity:orbit.opacity,depthWrite:false})))
    if(index===0||index===5||index===8) {
      const ticks:number[]=[]
      for(let i=0;i<180;i++) {
        const t=Math.PI*2*i/180
        if (index===8 && (i<8||i>68))continue
        if (index===5 && i%2===0)continue
        ticks.push(...orbitPosition({...orbit,radius:orbit.radius+.015},t),...orbitPosition({...orbit,radius:orbit.radius+(i%5===0?.068:.034)},t))
      }
      ringSystem.add(new THREE.LineSegments(buffer(ticks),new THREE.LineBasicMaterial({color:orbit.color,transparent:true,opacity:.57,depthWrite:false})))
    }
    if(index%2===0){
      for(const theta of [index*.44+.25,index*.67+2.93])networkMarkers.push({p:orbitPosition(orbit,theta),radius:index===0?.22:.12,brightness:.93})
    }
  }
  const markers=particles(networkMarkers,ringSystem,true)
  system.add(ringSystem)
  const dustLine:number[]=[]
  const dust=starfield(90)
  for(let i=0;i<dust.length;i++){
    const nearest=dust.slice(i+1).find(v=>Math.hypot(v.p[0]-dust[i].p[0],v.p[1]-dust[i].p[1],v.p[2]-dust[i].p[2])<.34)
    if(nearest)dustLine.push(...dust[i].p,...nearest.p)
  }
  system.add(new THREE.LineSegments(buffer(dustLine),new THREE.LineBasicMaterial({color:0x307984,transparent:true,opacity:.42})))
  let visible=true, frame=0, lastTime=0, rendered=false, elapsed=0
  let pointerX=0,pointerY=0, orbitX=0,orbitY=0,travel=0,targetTravel=0
  const surface=container.closest<HTMLElement>('.hero')??container
  function scroll(){const rect=surface.getBoundingClientRect();targetTravel=Math.min(1,Math.max(0,(120-rect.top)/Math.max(rect.height,1)))}
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)')
  const resize=() => {
    const {width,height}=container.getBoundingClientRect()
    if(!width||!height)return
    const span=Math.max(2.85,4.6*height/width)
    camera.left=-span*width/height/2;camera.right=-camera.left
    camera.top=span/2;camera.bottom=-camera.top;camera.updateProjectionMatrix()
    renderer.setSize(width,height,false)
    for(const material of [nodes,stars,markers])material.uniforms.scale.value=height/span*renderer.getPixelRatio()
    schedule()
  }
  function draw(now:number) {
    frame=0
    if(!visible || document.hidden)return
    const dt=lastTime?Math.min((now-lastTime)/1000,.08):0
    if(!reduce.matches)elapsed+=dt
    const ease=1-Math.exp(-7*dt)
    orbitX+=(pointerX-orbitX)*ease;orbitY+=(pointerY-orbitY)*ease;travel+=(targetTravel-travel)*ease
    if(reduce.matches){orbitX=0;orbitY=0;travel=0}
    lastTime=now
    globe.rotation.set(.055+orbitY*.23,elapsed*.10+orbitX*.40+travel*.74,-.13+travel*.12)
    ringSystem.rotation.set(.03*Math.sin(elapsed*.19)+orbitY*.12,orbitX*.18-travel*.29,Math.sin(elapsed*.11)*.035+travel*.12)
    renderer.render(scene,camera)
    if(!rendered){rendered=true;ready()}
    if(!reduce.matches)schedule()
  }
  function schedule(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)}
  function motion(event:PointerEvent){
    if(reduce.matches||event.pointerType==='touch')return
    const r=container.getBoundingClientRect()
    pointerX=Math.max(-1,Math.min(1,((event.clientX-r.left)/r.width-.5)*2))
    pointerY=Math.max(-1,Math.min(1,((event.clientY-r.top)/r.height-.5)*2))
  }
  function change(){lastTime=0;schedule()}
  function leave(){pointerX=pointerY=0}
  const observer=new ResizeObserver(resize)
  observer.observe(container)
  const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;change()})
  intersection.observe(container)
  document.addEventListener('visibilitychange',change)
  surface.addEventListener('pointermove',motion)
  surface.addEventListener('pointerleave',leave)
  scroll();window.addEventListener('scroll',scroll,{passive:true})
  reduce.addEventListener('change',change)
  resize()
  return ()=>{
    visible=false;cancelAnimationFrame(frame);intersection.disconnect();observer.disconnect()
    document.removeEventListener('visibilitychange',change)
    surface.removeEventListener('pointermove',motion)
    surface.removeEventListener('pointerleave',leave)
    window.removeEventListener('scroll',scroll)
    reduce.removeEventListener('change',change)
    scene.traverse(o=>{
      if(o instanceof THREE.Mesh || o instanceof THREE.Line || o instanceof THREE.Points){
        o.geometry.dispose()
        const materials=Array.isArray(o.material)?o.material:[o.material]
        materials.forEach(m=>m.dispose())
      }
    })
    renderer.dispose()
    renderer.domElement.remove()
  }
}
