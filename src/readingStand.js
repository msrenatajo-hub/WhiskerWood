import * as T from 'three';
import {workshop} from './sceneryKit.js';
import {Book3D} from '../library/src/engine/Book3D.ts';
import {renderBookPages} from '../library/src/engine/pageRender.ts';
import {pageBlocks} from '../library/src/ui/bookContent.ts';
import {shelfForCategory} from '../library/src/data/registry.ts';
import pages from '../library/data/codex.json';

// A read-only view of the same saved Codex, including its cross references.
const index=new Map(pages.map(p=>[p.id,p]));
const codex={
  get:id=>index.get(id),
  relationsOf:id=>index.get(id).related.map(r=>({page:index.get(r.to),kind:r.kind})).filter(r=>r.page),
  backlinks:id=>pages.filter(p=>p.related.some(r=>r.to===id))
};
export function lectern(group){
  const {box,put,disc,finish}=workshop(group,'Keeper’s desk');
  const gold=0xe7b45b,wood=0x462419,ink=0x154039;
  for(const [y,r,h,c] of [[.08,1.13,.14,wood],[.17,1.02,.06,gold],[.28,.87,.16,wood],[.39,.68,.07,gold],[.75,.47,.7,ink],[1.1,.64,.1,gold],[1.21,.84,.14,wood]])
    disc(c,0,y,0,r,h);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    disc(gold,.47*Math.sin(a),.74,.47*Math.cos(a),.032,.64);
    put('leaf',gold,1.73*Math.sin(a),.036,1.73*Math.cos(a),.104,.01,.38,a);
  }
  for(const y of [1.3,1.36])box(y===1.3?gold:wood,0,y,0,2.32,.08,1.47,0,.2);
  for(const s of [-1,1]){
    box(ink,s*.45,1.48,0,.92,.1,1.22,0,.2,s*.13);
    box(0xffe7b4,s*.45,1.56,0,.84,.07,1.13,0,.2,s*.13);
    for(let j=0;j<8;j++)box(0x9a794f,s*.45,1.67-j*.021,-.36+j*.1,j===7?.35:.62,.012,.022,0,.2,s*.13);
    disc(gold,s*.96,1.64,-.56,.095,.36);
    put('lantern',0xffce73,s*.96,1.93,-.56,.075,.165,.075);
  }
  finish();
}

let viewer;
function bookViewer(){
  const scene=new T.Scene(),book=new Book3D();
  const camera=new T.OrthographicCamera(-2,2,1.4,-1.4,.01,30);
  camera.position.set(0,3.15+5*Math.sin(.46),1.05+5*Math.cos(.46));camera.lookAt(0,3.15,1.05);
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.max(1.5,Math.min(devicePixelRatio,2)));
  let width,height;
  scene.add(book.group,new T.HemisphereLight(0xffedd4,0xf6d4a6,2.4));
  return {book,renderer,draw(w,h,dt){
    if(!w||!h)return;
    if(width!==w||height!==h)renderer.setSize(width=w,height=h,false);
    camera.top=Math.max(1.16,1.67*h/w);camera.bottom=-camera.top;
    camera.right=camera.top*w/h;camera.left=-camera.right;camera.updateProjectionMatrix();
    book.update(dt);renderer.render(scene,camera);
  }};
}
export function browseLibrary(stories,openCard,closeCard){
  const entries=[...pages,...stories.map(([name,content])=>({title:name.slice(3),content}))];
  const shelf=p=>p.category?shelfForCategory(p.category)?.title||'Other volumes':'Tales of Everbough';
  openCard(`<style>
    #folio{position:absolute;inset:4% 5%;display:flex;flex-direction:column;padding:clamp(10px,2vw,26px);background:linear-gradient(120deg,#163d36,#102623);color:#ffe9bc;border:4px double #cfab62;border-radius:16px;box-shadow:0 15px 50px #160b06;font:16px Georgia}
    #folio header,#folio nav{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
    #folio header{font:clamp(18px,3vw,29px) Georgia;border-bottom:1px solid #987c49;padding-bottom:12px}
    #folio button{background:#f2d8a1;color:#462910;font:16px Georgia;border-radius:5px}
    #folio button:disabled{opacity:.45}
    #folio input,#folio select{font:16px Georgia;padding:10px;background:#fff0d1;color:#3b2518;border:0;border-radius:5px;min-width:0;flex:1}
    #folio nav{margin:12px 0}
    #folio article{overflow:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(242px,100%),1fr));gap:9px;padding:3px}
    #folio article button{text-align:left;box-shadow:inset 5px 0 var(--binding);padding:12px 16px;line-height:1.35}
    #folio article button:hover{background:#fff3d1}
    #folio small{display:block;color:#765428;font-size:13px;margin-bottom:4px}
    #folio section{min-height:0;flex:1;overflow:hidden;display:grid;place-items:center}
    #folio [hidden]{display:none}
    #folio canvas{width:100%;height:100%}
    #folio section.zoom{overflow:auto;display:block}
    #folio section.zoom canvas{width:max(1040px,140%)!important;height:auto!important}
  </style><div id="folio">
    <header>The Grand Library of Everbough <button data-exit>Return to Thistle</button></header>
    <nav><input aria-label="Find a book" placeholder="Find a book…" type="search"><select aria-label="Shelf"><option value="">All shelves</option></select></nav>
    <article></article><section hidden></section>
    <nav hidden><button data-back>All books</button><button data-prev>← Previous</button><span></span><button data-next>Next →</button><button data-zoom>Zoom</button></nav>
  </div>`,el=>{
    const root=el.querySelector('#folio'),q=s=>root.querySelector(s);
    const search=q('input'),filter=q('select'),list=q('article'),stage=q('section'),controls=q('nav:last-child');
    for(const label of new Set(entries.map(shelf)))filter.add(new Option(label,label));
    let frame,last,spreads=0;
    function mode(read){
      list.hidden=q('nav').hidden=read;
      stage.hidden=controls.hidden=!read;
      stage.classList.remove('zoom');
      if(!read)cancelAnimationFrame(frame);
    }
    function read(p){
      viewer??=bookViewer();
      const {book,renderer}=viewer;
      const blocks=p.id?pageBlocks(p,codex):[{type:'title',text:p.title},{type:'p',text:p.content}];
      const leaves=renderBookPages(blocks,search.value.trim().split(/\s+/).filter(Boolean));
      spreads=Math.ceil(leaves.length/2);
      book.open(leaves,{fromPos:new T.Vector3(-3,4,-1),fromQuat:new T.Quaternion(),coverColor:0x205749});
      mode(true);stage.replaceChildren(renderer.domElement);last=performance.now();
      function tick(t){
        if(!el.classList.contains('open')||!root.isConnected||stage.hidden)return;
        viewer.draw(stage.clientWidth,stage.clientHeight,Math.min(.1,(t-last)/1000));last=t;
        q('span').textContent=(book.currentSpread+1)+' / '+spreads;
        q('[data-prev]').disabled=!book.currentSpread;
        q('[data-next]').disabled=book.currentSpread>=spreads-1;
        frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    }
    function results(){
      list.replaceChildren();
      for(const p of entries){
        if(filter.value&&filter.value!==shelf(p))continue;
        if(![p.title,p.summary,p.content,p.tags].join(' ').toLowerCase().includes(search.value.toLowerCase().trim()))continue;
        const b=document.createElement('button'),label=document.createElement('small');
        b.style.setProperty('--binding','#'+(shelfForCategory(p.category)?.color||0x883e32).toString(16).padStart(6,'0'));
        label.textContent=shelf(p);b.append(label,p.title);b.onclick=()=>read(p);list.append(b);
      }
      if(!list.children.length)list.textContent='No matching books on this shelf.';
    }
    search.oninput=filter.onchange=results;results();
    q('[data-prev]').onclick=()=>viewer.book.flip(-1);
    q('[data-next]').onclick=()=>viewer.book.flip(1);
    q('[data-zoom]').onclick=()=>stage.classList.toggle('zoom');
    q('[data-back]').onclick=()=>mode(false);
    q('[data-exit]').onclick=closeCard;
    root.onkeydown=e=>{
      if(e.key==='Escape'){if(stage.hidden)closeCard();else mode(false)}
      if(stage.hidden)return;
      if(e.key==='ArrowRight')viewer.book.flip(1);
      if(e.key==='ArrowLeft')viewer.book.flip(-1);
    };
  });
}
