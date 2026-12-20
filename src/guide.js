// Portrait rectangles in the supplied guide, excluding printed labels.
// Match the game's professions and story identities, never the guide's names.
const portraits=[
  [/headmaster|elder/, 'elder','book',10,46,158,206,0xd8ac79],
  [/head librarian|teacher willow|professor thyme/,'bare','book',175,46,147,206,0xcf9e60],
  [/scribe|archivist|scholar/,'beret','book',328,46,142,206,0xd0995a],
  [/professor vane|astronomer|stargazer/,'stars','scope',478,46,143,206,0xc18041],
  [/chef|baker|cook/,'chef','pie',628,46,143,206,0xe5c294],
  [/healer|herbalist|fern/,'leaves','flowers',779,46,140,206,0xae7c43],
  [/joist|woodcutter|cobbler|artisan/,'bare','hammer',927,46,140,206,0xc98b4c],
  [/tailor|weaver|knitter/,'flower','cloth',1074,46,103,206,0xe4ae70],
  [/curator|root speaker/,'bare','',1276,46,119,206,0xb29676],
  [/jeweler/,'bare','crystal',1404,46,120,206,0xe2a655],
  [/scout|tansy/,'goggles','',12,345,137,170,0xc88a46],
  [/sorrel|forager/,'leaves','mushroom',157,345,136,170,0xc99755],
  [/bard|musician/,'bare','lute',304,345,140,170,0xf4b572],
  [/artist|toymaker/,'beret','palette',455,345,119,170,0xb9815c],
  [/gardener|henkeeper/,'straw','berries',586,345,137,170,0xd39a59],
  [/beekeeper|dairy/,'straw','honey',736,345,131,170,0xcf914f],
  [/juniper|reader/,'reader','book',880,345,112,170,0xd7a15c],
  [/cheese/,'bare','cheese',1003,345,119,170,0xd4a572],
  [/tinker|guildmaster/,'goggles','wrench',1137,345,184,170,0xa47043],
  [/inventor|engineer/,'goggles','wrench',1331,345,189,170,0xd99144],
  [/captain|harbor|sail|raft|courier/,'cap','',10,605,156,167,0xc69367],
  [/fish|diver|tackle/,'cap','rod',176,605,187,167,0xb58245],
  [/farmer|seedsman|harvest|hatter/,'straw','fruit',540,605,164,167,0xc78948],
  [/carver|keeper hollis/,'winter','wood',718,605,150,167,0xb17c44],
  [/warden|flurry/,'winter','',882,605,170,167,0xac7140],
  [/clover/,'bare','butterfly',1065,605,102,167,0xe6b982],
  [/hazel/,'bare','',1178,605,106,167,0xdaa262],
  [/explorer/,'hood','book',1295,605,111,167,0xbd853f],
  [/wren/,'flower','',1419,605,102,167,0xcd9258],
  [/mapmaker|traveler/,'goggles','map',652,863,386,145,0xb67d46]
];
export function guideFor(role){
  const entry=portraits.find(([pattern])=>pattern.test(String(role).toLowerCase()));
  if(!entry)return null;
  const [,style,prop,x,y,w,h,fur]=entry;
  return {style,prop,x,y,w,h,fur};
}
