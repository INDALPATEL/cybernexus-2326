import { useEffect, useRef } from 'react'
import * as THREE from 'three'

import { links } from './links'
function point(lat:number,lon:number){
  const phi=(90-lat)*Math.PI/180,theta=(lon+180)*Math.PI/180
  return new THREE.Vector3(-Math.sin(phi)*Math.cos(theta),Math.cos(phi),Math.sin(phi)*Math.sin(theta))
}

export default function Globe({selected,filter,rotate,onSelect}:{selected:number;filter:string;rotate:boolean;onSelect:(id:number)=>void}){
  const mount=useRef<HTMLDivElement>(null)
  const state=useRef({selected,filter,rotate,onSelect}); state.current={selected,filter,rotate,onSelect}
  useEffect(()=>{
    const host=mount.current
    if(!host) return
    let renderer:THREE.WebGLRenderer
    try { renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'}) } catch {return}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));host.appendChild(renderer.domElement)
    const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(37,1,.1,14),group=new THREE.Group()
    camera.position.set(0,.08,3.65); scene.add(group)
    const texture=new THREE.TextureLoader().load('/intel/earth.png',()=>{if(!disposed) draw()})
    texture.colorSpace=THREE.SRGBColorSpace
    group.add(new THREE.Mesh(new THREE.SphereGeometry(1,64,48),new THREE.MeshBasicMaterial({map:texture})))
    const halo=new THREE.Mesh(new THREE.SphereGeometry(1.018,64,48),new THREE.MeshBasicMaterial({color:'#38bac7',side:THREE.BackSide,transparent:true,opacity:.3}));group.add(halo)
    const track=links.map((l,index)=>{
      const [a,b,c,d]=l.coords, start=point(a,b),end=point(c,d)
      const mid=start.clone().add(end).normalize().multiplyScalar(1.6)
      const arc=new THREE.QuadraticBezierCurve3(start,mid,end)
      const route=new THREE.Group()
      const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(arc.getPoints(60)),new THREE.LineBasicMaterial({color:l.color,transparent:true,opacity:.8}));route.add(line)
      const dot=(size:number)=>new THREE.Mesh(new THREE.SphereGeometry(size,12,8),new THREE.MeshBasicMaterial({color:l.color}))
      const from=dot(.028), to=dot(.028),packet=dot(.018)
      from.position.copy(start);to.position.copy(end)
      from.userData.route=index;to.userData.route=index
      route.add(from,to,packet);group.add(route)
      return {route,arc,packet,markers:[from,to],kind:l.kind}
    })
    group.rotation.y=-1.6
    const ray=new THREE.Raycaster(),pointer=new THREE.Vector2()
    let previous:number|null=null,dragged=false,visible=true,disposed=false,frame=0,phase=0,last=0
    const down=(e:PointerEvent)=>{previous=e.clientX;dragged=false;renderer.domElement.setPointerCapture(e.pointerId)}
    const move=(e:PointerEvent)=>{if(previous!==null){const dx=e.clientX-previous;if(Math.abs(dx)>1)dragged=true;group.rotation.y+=dx*.011;previous=e.clientX;draw()}}
    const up=(e:PointerEvent)=>{previous=null;if(dragged)return;const box=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-box.left)/box.width*2-1,-(e.clientY-box.top)/box.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(track.filter(t=>t.route.visible).flatMap(t=>t.markers))[0];if(hit)state.current.onSelect(hit.object.userData.route)}
    renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up)
    function draw(){track.forEach((t,i)=>{t.route.visible=state.current.filter==='All'||t.kind===state.current.filter;t.packet.position.copy(t.arc.getPoint((phase*.22+i/5)%1));t.markers.forEach(m=>m.scale.setScalar(state.current.selected===i?1.55:1))});renderer.render(scene,camera)}
    const size=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(w && h){renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();draw()}});size.observe(host)
    const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting});intersection.observe(host)
    const animate=(t:number)=>{frame=requestAnimationFrame(animate);if(t-last<40)return;const delta=Math.min((t-last)/1000,.1);last=t;if(visible && !document.hidden){if(state.current.rotate){phase+=delta;if(previous===null)group.rotation.y+=delta*.08}draw()}}
    frame=requestAnimationFrame(animate)
    return ()=>{disposed=true;cancelAnimationFrame(frame);size.disconnect();intersection.disconnect();renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',up);scene.traverse(o=>{const m=o as THREE.Mesh;if(m.geometry)m.geometry.dispose();if(m.material&&!Array.isArray(m.material))m.material.dispose()});texture.dispose();renderer.dispose();renderer.domElement.remove()}
  },[])
  return <div ref={mount} className="intel-globe" role="img" aria-label="Simulated training routes on a globe. Use the route buttons to inspect endpoints."/>
}
