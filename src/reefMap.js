// North stays up. The city and trench share world axes, the lounges have local plans.
export function reefMap(layer){
  let previous,player,goal,enemies,shards;
  return (zone,p,yaw)=>{
    layer.style.display=zone?'':'none';
    if(!zone)return;
    const room=zone.lounge!=null;
    const mode=room?'room':p.z>49?'trench':'city';
    const scale=room?6:mode==='city'?1.04:.76;
    const origin=room?zone.roomCenter:0;
    const offset=mode==='trench'?20:-6;
    const xy=(x,z)=>'translate('+((x-origin)*scale)+' '+((z-(room?0:offset))*scale)+')';
    if(previous!==mode){
      previous=mode;
      const plan=room?
        '<circle r="13" fill="#245163" stroke="#83dcca" stroke-width=".25"/><circle cx="0" cy="-9" r="4" fill="#142a42"/><rect x="6" y="-4" width="2" height="8" fill="#df957e"/><circle cx="-6" cy="-3" r="1" fill="#87ffcd"/><path d="M-2,11H2" stroke="#baffff"/>':
        '<path d="M-46,-71H46V-47H55V48H9V116H-9V48H-55V-47H-46Z" fill="#175165" stroke="#62abac"/><path d="M-46,-47V-71H46V-47Z" fill="#302746"/><path d="M0,114V-43 M-50,0H50 M-48,24H48" stroke="#82aaa0" stroke-width="3"/><circle r="20" fill="none" stroke="#8ab7a3" stroke-width="3"/>'+
        zone.colliders.map(c=>'<circle cx="'+c.x+'" cy="'+c.z+'" r="'+c.r+'" fill="#092537" stroke="#49818b" stroke-width=".6"/>').join('')+
        '<circle r="4" fill="#ffedc1"/><circle cx="-7" cy="24" r="4" fill="#51ffd6"/><circle cx="7" cy="24" r="4" fill="#ff8ca4"/><circle cy="43" r="4" fill="none" stroke="#fff" stroke-width="2"/>';
      layer.innerHTML='<defs><clipPath id="reefClip"><circle r="82"/></clipPath></defs><circle r="100" fill="#061d31"/><g clip-path="url(#reefClip)"><g transform="scale('+scale+') translate(0 '+(room?0:-offset)+')">'+plan+'</g><g id="reefEnemies" fill="#ff524d" stroke="#471a2a">'+zone.undead.map(()=>'<circle r="2.8"/>').join('')+'</g><g id="reefShards" fill="#fff6ba">'+zone.cityObjs.coral.shardObjs.map(()=>'<path d="M0 -4L3 0L0 4L-3 0Z"/>').join('')+'</g><path id="reefPlayer" d="M0 -9L7 7L0 4L-7 7Z" fill="#fff" stroke="#06354e" stroke-width="2"/><g id="reefGoal"><circle r="10" stroke="#ffd34d" stroke-width="2" fill="none"/><path d="M0 -7L6 0L0 7L-6 0Z" fill="#ffcb23" stroke="#512d00" stroke-width="1.6"/></g></g>';
      player=layer.querySelector('#reefPlayer');goal=layer.querySelector('#reefGoal');
      enemies=layer.querySelector('#reefEnemies').children;shards=layer.querySelector('#reefShards').children;
    }
    player.setAttribute('transform',xy(p.x,p.z)+' rotate('+yaw+')');
    goal.style.display=zone.target.visible?'':'none';
    if(zone.target.visible){
      const {x,z}=zone.target.position;
      goal.setAttribute('transform',xy(x,z));
      goal.firstElementChild.setAttribute('r',10+2*Math.sin(performance.now()*.005));
      goal.lastElementChild.style.display=Math.hypot(p.x-x,p.z-z)<6?'none':'';
    }
    for(const [i,e] of zone.undead.entries()){
      enemies[i].style.display=!room&&e.g.visible?'':'none';
      if(!room)enemies[i].setAttribute('transform',xy(e.g.position.x,e.g.position.z));
    }
    zone.cityObjs.coral.shardObjs.forEach((o,i)=>{
      shards[i].style.display=!room&&o.visible?'':'none';
      if(!room)shards[i].setAttribute('transform',xy(o.position.x,o.position.z));
    });
  };
}
