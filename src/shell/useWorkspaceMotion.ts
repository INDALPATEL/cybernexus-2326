import {useEffect} from 'react'

/** Animate newly visible content, including sections mounted by lazy routes. */
export function useWorkspaceMotion(route:string, disabled:boolean) {
  useEffect(()=>{
    const root=document.querySelector<HTMLElement>('.main-shell')
    const main=root?.querySelector('main')
    if(!root||!main||disabled)return
    const preference=matchMedia('(prefers-reduced-motion: reduce)')
    let cleanup=()=>{}
    function configure(){
      cleanup()
      if(preference.matches||!main||!root)return
      const seen=new WeakSet<Element>()
      const selector='.sector,.quick-grid>a,.module-main .panel,.stat-strip'
      const enter=new IntersectionObserver(items=>{
        for(const item of items){
          if(!item.isIntersecting)continue
          item.target.animate([{opacity:.35,transform:'perspective(1200px) translateY(19px) rotateX(3deg)'},{opacity:1,transform:'none'}],{duration:550,easing:'cubic-bezier(.16,1,.3,1)'})
          enter.unobserve(item.target)
        }
      },{threshold:0})
      const watch=()=>main.querySelectorAll(selector).forEach(el=>{if(!seen.has(el)){seen.add(el);enter.observe(el)}})
      const changes=new MutationObserver(watch)
      changes.observe(main,{subtree:true,childList:true})
      watch()
      let frame=0
      function update(){
        frame=0
        root?.style.setProperty('--sky-shift',Math.min(95,window.scrollY*.095)+'px')
        root?.style.setProperty('--core-scroll',Math.min(12,window.scrollY*.035)+'deg')
      }
      function scroll(){if(!frame)frame=requestAnimationFrame(update)}
      update()
      window.addEventListener('scroll',scroll,{passive:true})
      cleanup=()=>{cancelAnimationFrame(frame);enter.disconnect();changes.disconnect();window.removeEventListener('scroll',scroll);root.style.removeProperty('--sky-shift');main.querySelectorAll(selector).forEach(el=>el.getAnimations().forEach(a=>a.cancel()))}
    }
    configure()
    preference.addEventListener('change',configure)
    return ()=>{cleanup();preference.removeEventListener('change',configure)}
  },[route,disabled])
}
