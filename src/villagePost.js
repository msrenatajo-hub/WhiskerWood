import {DISHES} from './cottageRecipes.js';
import {varieties} from './gardenCrops.js';

const people=[
  ['Clementine Fuzz','carrot','radish','I’m saving the sweetest roots for the village seed exchange.','I keep a little diary of which seeds wake up first.','I once entered a carrot in the flower show. It won a ribbon for its leaves!'],
  ['Hazel Quickpaw','strawberry pie','lavender biscuit','It’s my turn to bring something for the millers’ tea break.','I learned to braid bread by practising with three shoelaces.','The tiny paw print on every morning bun is my signature.'],
  ['Sorrel Brambleton','tulip','rose','I’m testing a new petal dye for Barnaby’s ribbons.','My first dye pot was a walnut shell.','I named my favorite shade after the sky on the evening I met Barnaby.'],
  ['Wren Dapplecoat','lavender biscuit','sunflower bread','I need a quiet snack for a long afternoon in the stacks.','I press a petal between the pages whenever I finish a book.','There’s a book of blank pages in the library. I’m filling it with stories about us.'],
  ['Old Tobias Burr','apple','pear','I promised Mabel some fresh fruit to go with her porridge.','When I was small I thought the mill wheel made the river run.','I can tell which apprentice is grinding flour just by the rhythm of the wheel.'],
  ['Pell Rushwick','sunflower bread','berry pie','The early ferry crew could use a little breakfast.','I carved my first boat from a fallen pear.','There’s a family of ducklings who think I’m their ferry captain. I never charge them.'],
  ['Marigold Pennyroyal','lemon','sunflower','I’m putting together a little surprise for the night watch.','I sketch the stars on the back of old shopping lists.','I named a tiny cluster of stars after the windows of Clover Rise.'],
  ['Mabel Crumbsworth','orchard crumble','pumpkin soup','Tobias is coming for supper and my paws are tangled in yarn.','The first scarf I made was so long I could wear it with all my sisters.','I always knit one golden stitch into a scarf for someone I love.'],
  ['Barnaby Thimble','lavender flower','rose','I’m making scented pockets for a new batch of travel cloaks.','I learned to sew by mending my own ears on a felt doll.','Bobbin still wears the crooked little tie I made on my first day.'],
  ['Cobble Ironclaw','pumpkin soup','garden salad','My crew is repairing a bridge and I’d love to bring them lunch.','My first stool had five legs. It still wobbled!','I carved a tiny mouse under the oldest bridge. Look for the whiskers.'],
  ['Tansy Moss','tomato','pumpkin','I’m stocking the little pantry by the Root Entrance.','I know the sound of every gate latch in the forest.','The roots at the gate hum in tune when the first fireflies arrive.'],
  ['Juniper Ashwhisk','berry pie','strawberry pie','The class finished its first storybook. We’re having a reading party!','I was so shy at school that I read my lessons to a snail.','I still keep the very first drawing a pupil gave me tucked inside my lesson book.'],
  ['Nib','strawberry','radish','Pod and I are packing a picnic for beetle-watching day.','I made a little racing flag for my beetle.','My beetle always wins because Pod lets him start first.'],
  ['Pod','lavender biscuit','orchard crumble','Nib and I are sharing a treat after school.','I’m making a picture dictionary for beetles.','The last page is a picture of you. It means friend.']
];
export const neighbors=Object.fromEntries(people.map(([name,a,b,note,first,second])=>[name,{
  favs:[a,b],note,story:[first,second],gift:{coins:25}
}]));
const crops=varieties.map(v=>({key:v.name.toLowerCase(),name:v.name,icon:v.icon}));
const title=k=>k.replace(/\b\w/g,c=>c.toUpperCase());
export function orderDetails(key){
  const dish=DISHES.find(d=>d.key===key);
  if(dish)return {...dish,hint:'Kitchen · '+Object.entries(dish.needs).map(([k,n])=>n+' × '+title(k)).join(' · ')};
  const crop=crops.find(c=>c.key===key);
  return {...crop,hint:'Grow at Clover Rise · Seeds and starts at the Garden Shop'};
}

// Keep accepted letters across days. A neighbor only needs one parcel at a time.
export function dailyOrders(state,day,nextId){
  if(state.postDay===day)return [];
  state.postDay=day;
  state.letters=state.letters.filter(l=>!l.order||l.order.status==='accepted'||(l.order.status==='done'&&day-l.order.doneDay<7));
  const busy=new Set(state.letters.filter(l=>l.order?.status==='accepted').map(l=>l.from));
  const batch=state.postBatch||0;
  state.postBatch=batch+1;
  const deliveries=[];
  for(const type of [0,1]){
    for(let offset=0;offset<people.length/2;offset++){
      const [name]=people[((batch+offset)*2+type)%people.length];
      if(busy.has(name))continue;
      const person=neighbors[name],key=person.favs[Math.floor(batch/7)%2],item=orderDetails(key);
      const count=type?1:2, reward=type?16+item.tier*3:12;
      const request=type?({'lavender biscuit':'a batch of lavender biscuits','strawberry pie':'a strawberry pie','berry pie':'a berry pie','sunflower bread':'a loaf of sunflower bread'}[key]||'some '+item.name.toLowerCase()):
        'two '+({radish:'radishes',strawberry:'strawberries'}[key]||item.name.toLowerCase()+'s');
      deliveries.push({id:nextId(),from:name,read:false,
        text:`Dear Thistle,\n\n${person.note} Could you send me ${request}?\n\nThank you,\n${name}`,
        order:{key,count,reward,status:'offered'}});
      break;
    }
  }
  state.letters.unshift(...deliveries);
  return deliveries;
}

export function acceptOrder(state,letter){
  if(!state.letters.includes(letter)||letter.order?.status!=='offered')return false;
  letter.read=true;letter.order.status='accepted';return true;
}
export function fulfillOrder(state,letter,pack,recipient){
  const o=letter?.order;
  if(!state.letters.includes(letter)||o?.status!=='accepted'||recipient!==letter.from||
    !(pack.packCount(o.key)>=o.count))return false;
  o.status='done';o.doneDay=state.days||0;
  pack.packTake(o.key,o.count);
  state.coins+=o.reward;
  const friend=state.friends[recipient]||={hearts:0,talked:-1,gifted:-1,told:0};
  friend.hearts=Math.min(5,friend.hearts+1);
  friend.deliveries=(friend.deliveries||0)+1;
  return true;
}
