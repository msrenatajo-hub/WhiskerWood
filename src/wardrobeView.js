import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {buildThistle} from './outside.js';
import {dressPlayer} from './thistle.js';
import {applyLook,wardrobeList,toggleWear} from './cityLife.js';

let closet;
export function openWardrobe(refresh){
  closet??=createWardrobe();
  closet.open(refresh);
}
function createWardrobe(){
  const dialog=document.createElement('dialog');
  dialog.id='thistle-closet';
  dialog.innerHTML=`<style>
  #thistle-closet{width:min(860px,93vw);height:min(620px,88vh);padding:0;border:2px solid #b68b4a;border-radius:20px;background:#fff1d2;color:#422e1a;font:16px Georgia;overflow:hidden}
  #thistle-closet::backdrop{background:#170f0cc7}
  #thistle-closet[open]{display:grid;grid-template: auto 1fr / 54% 46%}
  #thistle-closet header{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;background:#344835;color:#fff1cf;padding:12px 18px;font-size:22px}
  #thistle-closet button,#thistle-closet select{cursor:pointer;border-radius:9px;border:1px solid #bb9354;padding:8px;background:#fffae9;color:#49341b;font:15px Georgia;max-width:100%}
  #thistle-closet section{position:relative;min-height:0;min-width:0;background:radial-gradient(#fff6d9,#ccab78)}
  #thistle-closet canvas{display:block;width:100%;height:100%}
  #thistle-closet footer{position:absolute;bottom:10px;width:100%;text-align:center;pointer-events:none;font-size:13px}
  #thistle-closet aside{min-width:0;overflow:auto;padding:16px}
  #thistle-closet label{display:block;color:#725432;margin-bottom:14px;font-weight:bold}
  #thistle-closet select{display:block;width:100%;margin-top:5px}
  #thistle-closet small{display:block;font:13px/1.4 system-ui;margin-bottom:16px}
  @media(max-width:540px){#thistle-closet[open]{grid-template:auto 51% 1fr/100%}}
  </style><header>Thistle’s Wardrobe <button>Done</button></header><section><footer>Drag to turn · Scroll to zoom</footer></section><aside></aside>`;
  document.body.append(dialog);
  const stage=dialog.querySelector('section'),list=dialog.querySelector('aside');
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  stage.prepend(renderer.domElement);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,10);
  const model=buildThistle({dress:dressPlayer}),sun=new T.DirectionalLight(0xffe5bc,2.2);
  sun.position.set(3,5,4);scene.add(model,sun,new T.HemisphereLight(0xfff4dc,0xc9a583,1.75));
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enablePan=false;controls.minZoom=.75;controls.maxZoom=4;
  controls.target.set(0,.45,0);camera.position.set(0,.55,3);controls.update();
  const render=()=>renderer.render(scene,camera);
  controls.addEventListener('change',render);
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    renderer.setSize(w,h,false);
    camera.top=Math.max(.57,.32*h/w);camera.bottom=-camera.top;
    camera.right=camera.top*w/h;camera.left=-camera.right;camera.updateProjectionMatrix();render();
  }
  new ResizeObserver(resize).observe(stage);
  let refresh;
  function draw(){
    applyLook(model);resize();
    const items=wardrobeList();
    list.replaceChildren();
    const hint=document.createElement('small');
    hint.textContent=items.length?'Choose an item to wear it. Choose None to take it off.':'Your wardrobe is empty. Wearable purchases will appear here.';
    list.append(hint);
    for(const slot of new Set(items.map(w=>w.slot))){
      const rows=items.filter(w=>w.slot===slot);
      const label=document.createElement('label'),select=document.createElement('select');
      label.textContent=rows[0].slotName;
      select.add(new Option('None',''));
      for(const item of rows){
        const option=new Option(item.name+(item.here?'':' · '+item.cityName+' only'),item.key,false,item.worn);
        option.disabled=!item.here;select.add(option);
      }
      select.onchange=()=>{
        const k=select.value||rows.find(w=>w.worn)?.key;
        if(k)toggleWear(k);
        draw();
        list.querySelectorAll('select')[Array.from(new Set(items.map(w=>w.slot))).indexOf(slot)]?.focus({preventScroll:true});
      };
      label.append(select);list.append(label);
    }
  }
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>refresh?.();
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(['KeyB','KeyE'].includes(e.code))dialog.close();
  });
  return {open(fn){refresh=fn;dialog.showModal();draw()}};
}
