import * as T from 'three'
import { paint } from './materials.js'
import { sequence } from './structure.js'

// Mipmapped hairlines keep the long brushed finish from shimmering at a distance.
export function diningSteel({x,z,w,d,h}){
  const rand=sequence(1435),data=new Uint8Array(128*1024)
  for(let y=0;y<1024;y++){
    const line=rand()*.38
    let grain=rand()
    for(let i=0;i<128;i++){
      grain=grain*.86+.14*rand()
      data[y*128+i]=255*(line+.42*grain+.2*rand())
    }
  }
  const grain=new T.DataTexture(data,128,1024,T.RedFormat)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.magFilter=T.LinearFilter
  grain.minFilter=T.LinearMipmapLinearFilter
  grain.anisotropy=4
  grain.generateMipmaps=grain.needsUpdate=true

  function finish(roughness){
    const mat=paint({color:0xdde6ed,metalness:.94,roughness,envMapIntensity:.88})
    mat.onBeforeCompile=shader=>{
      shader.uniforms.brush={value:grain}
      shader.uniforms.hall={value:new T.Vector3(w,h,d)}
      shader.uniforms.originXZ={value:new T.Vector2(x,z)}
      shader.vertexShader='varying vec3 sheetPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        sheetPos=(instanceMatrix*vec4(position,1.)).xyz;
      `)
      // Project the existing room probe onto the actual walls and ceiling. This
      // keeps the strip lights in place when walking along a row of tables.
      const ibl=T.ShaderChunk.envmap_physical_pars_fragment.replace(
        'textureCubeUV( envMap, envMapRotation * reflectVec, roughness )','vec4(inRoom(reflectVec,roughness),1.)')
      shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',`
        varying vec3 sheetPos;
        uniform sampler2D brush;
        uniform vec3 hall;
        uniform vec2 originXZ;
        #ifdef ENVMAP_TYPE_CUBE_UV
        vec3 inRoom(vec3 r,float blur){
          vec3 p=sheetPos;
          p.xz-=originXZ;
          p.y=mod(p.y,hall.y)-hall.y*.5;
          vec3 t=(hall*.5-.13-sign(r)*p)/max(abs(r),vec3(.0001));
          vec3 hit=p+r*min(t.x,min(t.y,t.z));
          vec3 projected=hit-vec3(0.,1.636-hall.y*.5,1.2);
          vec3 direction=normalize(mix(r,normalize(projected),smoothstep(-.38,.27,r.y)));
          vec3 room=textureCubeUV(envMap,direction,blur).rgb;
          float light=dot(room,vec3(.3,.59,.11));
          room=mix(room,vec3(light),sheetPos.y<hall.y?.43:.86);
          room*=.53+.55*smoothstep(.09,.42,light);
          // The floor is partly shaded by the rows of seats below the tabletops.
          room*=1.-.54*smoothstep(.02,.22,-r.y)*(1.-smoothstep(.28,.62,-r.y));
          // The narrow fluorescent tubes disappear in the filtered probe.
          // Match the two lamps per ceiling bay in buildings.js.
          vec2 pitch=hall.xz/vec2(20.,5.);
          vec2 delta=abs(mod(hit.xz+vec2(0.,pitch.y*.5),pitch)-pitch*.5);
          vec2 spread=vec2(.06,.75)+blur*vec2(1.07,.63);
          vec2 q=delta/spread;
          float tube=exp(-q.x*q.x-q.y*q.y*q.y*q.y);
          return room+vec3(.9,.95,1.)*tube*smoothstep(hall.y*.5-.5,hall.y*.5-.15,hit.y);
        }
        #endif
      `+ibl)
        .replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          vec3 n=inverseTransformDirection(normal,viewMatrix);
          vec2 uv=abs(n.y)>.7 ? sheetPos.zx : vec2(abs(n.x)>.7?sheetPos.z:sheetPos.x,sheetPos.y);
          float lines=texture2D(brush,uv*vec2(1.2,2.)).r-.5;
          float wave=texture2D(brush,uv*vec2(.16,.015)).r-.5;
          float satin=smoothstep(.07,.15,roughness);
          vec3 across=abs(n.y)>.7 ? vec3(1.,0.,0.) : vec3(0.,1.,0.);
          normal=normalize(normal+mat3(viewMatrix)*across*satin*(lines*.037+wave*.011));
          roughnessFactor+=lines*.12*satin;
          diffuseColor.rgb*=1.+satin*(lines*.55+wave*.12);
        `)
    }
    return mat
  }
  return {sheet:finish(.173),frame:finish(.246),polish:finish(.068)}
}
