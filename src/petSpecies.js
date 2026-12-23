export const SPECIES = {
  cat: { icon: "🐱", name: "Cat", price: 30, variants: [["Grey Tabby", 0x8a8a90, 0x5a5a62], ["Orange Tabby", 0xe0904a, 0xb8642a], ["Black Cat", 0x2a2a30, 0x2a2a30], ["White Cat", 0xf4f2ee, 0xf4f2ee]] },
  hedgehog: { icon: "🦔", name: "Hedgehog", price: 25, variants: [["Brown Hedgehog", 0x6a4a30, 0xd8c0a0], ["Snowy Hedgehog", 0xd8d0c4, 0xf4ece0]] },
  fox: { icon: "🦊", name: "Fox", price: 40, variants: [["Red Fox", 0xd8682a, 0xf4ece0], ["Arctic Fox", 0xf4f4f8, 0xf4f4f8], ["Silver Fox", 0x6a6a74, 0xd8d8e0]] },
  wolf: { icon: "🐺", name: "Wolf", price: 45, variants: [["Grey Wolf", 0x7a7a82, 0xd8d8dc], ["White Wolf", 0xeeeef2, 0xffffff], ["Black Wolf", 0x2e2e34, 0x5a5a62]] },
  owl: { icon: "🦉", name: "Spotted Barn Owl", price: 50, fly: true, variants: [["Barn Owl", 0xd8a868, 0xfaf6ee]] },
  wren: { icon: "🐦", name: "Winter Wren", price: 20, fly: true, variants: [["Winter Wren", 0x7a5232, 0xb8885a]] },
  hummingbird: { icon: "🐦", name: "Hummingbird", price: 35, fly: true, variants: [["Ruby-Throat", 0x3a9a5a, 0xd83a4a]] },
  // (only found in the wild — companions you befriend, never sold: see animals.js)
  badger: { icon: "🦡", name: "Badger", price: 0, found: true, variants: [["Badger", 0x4a4a50, 0xf0f0f0]] },
  leopard: { icon: "🐆", name: "Snow Leopard", price: 0, found: true, variants: [["Snow Leopard", 0xeeeef2, 0xffffff]] },
  babydragon: { icon: "🐲", name: "Baby Dragon", price: 0, found: true, fly: true, variants: [["Baby Dragon", 0xd85a3a, 0xf8c070]] },
};
