import * as T from 'three';
import {miniature} from './shopMiniatures.js';

// One decorative copy per purchase type, shared across the player's houses.
export function homeMiniatures(state,catalog,rig,save,chime){
  const owned=it=>it.keep ? state.owned?.[it.key] : state.tried?.[it.key];
  const positions=state.miniaturePositions ||= {};
  const models=new Map();
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,3.5);
  let room=null, draft=null;
  function model(key){
    if(!models.has(key)){
      const g=new T.Group();
      g.add(miniature(key));
      g.scale.setScalar(.72);
      g.userData.homeMiniature=true;
      models.set(key,g);
    }
    return models.get(key);
  }
  function located(pos){
    if(!pos||!room)return null;
    if(pos.home===room.id)return pos;
    return room.plan?.rooms.find(r=>r.id===pos.home)?.world(pos);
  }
  function restore(){
    for(const g of models.values())g.removeFromParent();
    if(!room)return;
    for(const it of catalog){
      const pos=located(positions[it.key]);
      if(!owned(it)||!pos)continue;
      const g=model(it.key);
      g.position.set(pos.x,pos.y,pos.z);
      g.rotation.y=pos.rot;
      room.group.add(g);
    }
  }
  function cancel(){
    if(!draft)return;
    draft.marker.removeFromParent();
    draft.marker.geometry.dispose();
    draft.marker.material.dispose();
    draft=null;
    restore();
  }
  function sync(h){
    const next=state.homes?.[h?.id]?.owned?h:null;
    if(next!==room){
      cancel();
      room=next;
      restore();
    }
    if(draft)preview();
  }
  function preview(){
    const {g,marker}=draft;
    const angle=rig.rotation.y;
    let x=rig.position.x+Math.sin(angle)*draft.distance;
    let z=rig.position.z+Math.cos(angle)*draft.distance;
    const limit=room.door.z+.42;
    const scale=Math.min(1,limit/Math.max(.001,Math.hypot(x,z)));
    if(room.plan){const p={x,z};room.plan.limit(p);x=p.x;z=p.z}
    else{x*=scale;z*=scale}
    // Cast from below ceiling beams so rugs, tables and mantels can support a piece.
    ray.ray.origin.set(x,3.45,z);
    const hits=ray.intersectObjects(room.group.children.filter(o=>!o.userData.homeMiniature),true);
    const surface=hits.find(hit=>hit.object.isMesh && hit.point.y<3.2 && hit.face?.normal &&
      hit.face.normal.clone().transformDirection(hit.object.matrixWorld).y>.75);
    const y=T.MathUtils.clamp(draft.height??surface?.point.y??0,0,3.2)+.004;
    g.position.set(x,y,z);
    g.rotation.y=draft.rot;
    marker.position.set(x,y+.012,z);
  }
  function begin(key){
    const it=catalog.find(i=>i.key===key);
    if(!room||!it||!owned(it))return;
    cancel();
    const g=model(key);
    const marker=new T.Mesh(new T.RingGeometry(.46,.51,36),new T.MeshBasicMaterial({color:0xffd26c,side:T.DoubleSide}));
    marker.rotation.x=-Math.PI/2;
    marker.userData.homeMiniature=true;
    room.group.add(g,marker);
    room.group.updateMatrixWorld(true);
    draft={it,g,marker,distance:1.35,rot:positions[key]?.rot??rig.rotation.y+Math.PI,height:null};
    preview();
  }
  function keydown(code){
    if(!draft)return false;
    switch(code){
      case 'Escape':cancel();return true;
      case 'KeyR':draft.rot+=Math.PI/12;break;
      case 'BracketLeft':
      case 'BracketRight':
        draft.height=T.MathUtils.clamp(draft.g.position.y-.004+(code==='BracketLeft'?-.1:.1),0,3.2);
        break;
      case 'Backslash':draft.height=null;break;
      case 'Minus':
      case 'Equal':
        draft.distance=T.MathUtils.clamp(draft.distance+(code==='Minus'?-.15:.15),.4,3.6);break;
      default:return false;
    }
    preview();return true;
  }
  function placement(){
    if(!draft)return null;
    return {label:'place '+draft.it.name+' · R rotate · [ ] height · − / + reach · Esc cancel',act(){
      if(!draft)return;
      preview();
      const {g,it}=draft;
      const {x,y,z}=g.position;
      positions[it.key]={home:room.id,x,y,z,rot:g.rotation.y};
      cancel();save();chime();
    }};
  }
  function store(key){
    delete positions[key];
    restore();save();
  }
  function pickup(){
    if(!room||draft)return null;
    let best=null,nearest=1.45;
    for(const it of catalog){
      const pos=located(positions[it.key]);
      if(!pos||!owned(it))continue;
      const d=Math.hypot(pos.x-rig.position.x,pos.z-rig.position.z);
      if(d<nearest){best=it;nearest=d}
    }
    return best?{label:'return '+best.name+' to the chest',act:()=>store(best.key)}:null;
  }
  function chest(){
    const goods=catalog.filter(owned);
    if(!goods.length)return '';
    return '<h4>Shop miniatures</h4>'+goods.map(it=>{
      const placed=positions[it.key];
      const where=placed?(located(placed)?'In this house':'In another house'):'In chest';
      return `<div class="item"><span class="ic">${it.icon}</span><span class="nm">${it.name}<small>${where}</small></span>
      ${placed?`<button data-store="${it.key}">Store</button>`:''}
      <button data-mini="${it.key}">${placed?'Move':'Place'}</button></div>`;
    }).join('');
  }
  return {sync,placement,pickup,chest,begin,store,keydown};
}
