import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {writeFile} from 'node:fs/promises';
import {buildEverbough} from '../src/everboughModel.js';
// Bake the instance transforms and colours for importers without GPU instancing.
globalThis.FileReader=class{
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
};
const source=buildEverbough(),root=new T.Group();
root.name=source.name;
for(const section of source.children){
 const group=new T.Group();group.name=section.name;root.add(group);
 for(const mesh of section.children)if(!mesh.isInstancedMesh)group.add(mesh.clone());
 for(const lit of [false,true]){
   const xyz=[],rgb=[],indices=[],p=new T.Vector3(),m=new T.Matrix4(),c=new T.Color();
   for(const mesh of section.children){
     if(!!mesh.material.isMeshBasicMaterial!==lit)continue;
     const g=mesh.geometry;
     for(let i=0;i<mesh.count;i++){
       const off=xyz.length/3;
       mesh.getMatrixAt(i,m);mesh.getColorAt(i,c);
       for(let k=0;k<g.attributes.position.count;k++){
         p.fromBufferAttribute(g.attributes.position,k).applyMatrix4(m);
         xyz.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);
       }
       if(g.index)for(const k of g.index.array)indices.push(k+off);
       else for(let k=0;k<g.attributes.position.count;k++)indices.push(k+off);
     }
   }
   if(!xyz.length)continue;
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   geo.setIndex(indices);
   const mesh=new T.Mesh(geo,lit?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.94,flatShading:true}));
   mesh.name=section.name+(lit?' lights':' model');group.add(mesh);
 }
}
const glb=await new GLTFExporter().parseAsync(root,{binary:true});
const check=await new GLTFLoader().parseAsync(glb,'');
const bounds=new T.Box3().setFromObject(check.scene);
if(!isFinite(bounds.max.y)||check.scene.children[0].children.length!==source.children.length)throw Error('Export validation failed');
await writeFile('Everbough.glb',new Uint8Array(glb));
console.log(glb.byteLength,source.children.length,bounds);
