import * as T from 'three';
import guide from '../resident-guide.png';
const texture=new T.TextureLoader().load(guide);
texture.colorSpace=T.SRGBColorSpace;
texture.anisotropy=4;
texture.generateMipmaps=false;
texture.minFilter=T.LinearFilter;
// Guide coordinates: eye centers, nose center, chin edge and clear forehead.
const marks={
10:[90,113,122,112,111,130,149,86],
175:[244,129,276,127,269,144,160,100],
328:[394,122,427,121,418,137,152,99],
478:[539,126,568,126,560,141,151,111],
628:[689,128,722,128,713,144,158,102],
779:[844,130,876,128,868,145,157,112],
927:[997,121,1027,119,1021,136,149,94],
1074:[1129,129,1157,130,1148,143,155,105],
1276:[1327,125,1361,125,1349,141,155,99],
1404:[1439,124,1474,126,1452,142,155,101],
12:[78,417,109,413,102,430,445,398],
157:[217,422,248,419,240,434,447,408],
304:[367,407,395,406,388,421,433,384],
455:[507,416,535,414,527,429,441,397],
586:[652,417,682,417,675,432,445,398],
736:[787,415,821,416,809,430,443,395],
880:[930,426,960,424,950,440,452,405],
1003:[1038,419,1069,422,1048,436,446,397],
1137:[1202,418,1237,418,1214,435,449,401],
1331:[1389,418,1423,419,1400,435,451,404],
harbor:[88,667,119,664,111,681,694,645],
176:[246,666,278,665,268,680,694,645],
540:[596,667,627,673,603,684,699,652],
718:[785,669,818,666,809,683,696,646],
882:[936,673,969,676,946,689,703,657],
1065:[1113,669,1142,667,1134,682,694,645],
1178:[1206,669,1236,672,1215,683,696,647],
1295:[1324,678,1355,681,1336,693,706,660],
1419:[1441,667,1471,670,1450,682,695,647],
652:[835,922,869,919,861,937,950,901]
};

// Local head coordinates follow the skull, including when the mouse turns.
// Unseen surfaces blend into the corresponding fur palette.
export function portraitPaint(id,profile,blink){
  const [lx,ly,rx,ry,nx,ny,chin,forehead]=marks[id];
  const [width,,spacing,,,length]=profile;
  const mat=new T.MeshBasicMaterial({map:texture,vertexColors:true,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.eyeMarks={value:new T.Vector4(lx,ly,rx,ry)};
    shader.uniforms.bounds={value:new T.Vector4(nx,ny,chin,forehead)};
    shader.uniforms.shape={value:new T.Vector3(width,spacing,length)};
    shader.uniforms.blink=blink;
    shader.vertexShader='varying vec3 localHead;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      localHead=position*(668.0/.9);
    `);
    shader.fragmentShader=`
      varying vec3 localHead;
      uniform vec4 eyeMarks,bounds;
      uniform vec3 shape;
      uniform float blink;
    `+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 p=localHead;
      vec2 l=eyeMarks.xy,r=eyeMarks.zw;
      float t=p.x/shape.y;
      float f=clamp(.5+.5*t,0.,1.);
      vec2 mid=(l+r)*.5;
      float eyeY=mix(l.y,r.y,f);
      float nose=smoothstep(0.,1.,(76.-p.y)/30.);
      float asym=bounds.x-mid.x;
      float dx=(r.x-l.x)*.5;
      float scaleX=dx/shape.y;
      float u=mid.x+p.x*scaleX;
      // The near cheek is wider and the far cheek is foreshortened.
      u+=asym*.16*(1.-smoothstep(0.,.9,abs(t)))*(1.-nose);
      // Keep both sockets fixed while the nose moves to the portrait centerline.
      float center=1.-smoothstep(.35,1.16,abs(t));
      u+=asym*nose*mix(center,1.,nose*.74);
      float farEye=smoothstep(.2,.9,sign(asym)*t);
      u-=farEye*(t-sign(t))*dx*.24*(1.-nose);
      float v=eyeY+(79.-p.y)*.397;
      if(p.y<79.)v=mix(eyeY,bounds.y,(79.-p.y)/34.);
      if(p.y<45.)v=mix(bounds.y,bounds.z-1.,(45.-p.y)/49.);

      float outside=max(0.,abs(t)-1.);
      u-=sign(asym)*outside*dx*.19;
      float fade=(1.-smoothstep(1.37,1.96,abs(t)))*smoothstep(22.,65.,p.z);
      fade*=smoothstep(bounds.w-2.,bounds.w+5.,v)*(1.-smoothstep(bounds.z-6.,bounds.z,v));
      float socket=length(vec2((abs(t)-1.)*2.15,(p.y-79.)/22.));
      if(blink>.001&&socket<1.1){
        float q=1.-smoothstep(.82,1.1,socket);
        v+=sign(v-eyeY)*blink*q*9.;
      }
      vec3 paint=texture2D(map,vec2(u/1536.,1.-v/1024.)).rgb;
      if(blink>.7&&socket<.84&&abs(p.y-79.)<2.)paint*=.1;
      diffuseColor.rgb*=mix(vColor.rgb,paint,fade);
    `).replace('#include <color_fragment>','');
  };
  return mat;
}
