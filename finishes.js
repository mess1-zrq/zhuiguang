import * as T from 'three'
import { sequence } from './structure.js'

// One mipmapped tile holds independent veneer, powder-coat and brushed finishes.
// U crosses the fibres. The same grain follows a door as it swings open.
function finishMap(){
  const n=512, data=new Uint8Array(n*n*4), rand=sequence(31083)
  const lines=Array.from({length:n},()=>rand()-.5)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=4*(y*n+x), fibre=rand()-.5
    const wave=x+4*Math.sin(.021*y+.042*x)+2*Math.sin(.053*y+.014*x)
    const ring=.29*wave+1.1*Math.sin(.046*wave)+.67*Math.sin(.13*wave)
    const pore=Math.pow(.5+.5*Math.cos(ring),8)
    data[i]=144+29*Math.sin(.066*wave)+18*Math.sin(2.4*wave)+35*fibre-72*pore
    data[i+1]=255*rand()
    data[i+2]=128+147*lines[x]+83*fibre
    data[i+3]=255
  }
  const map=new T.DataTexture(data,n,n)
  map.wrapS=map.wrapT=T.MirroredRepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=map.needsUpdate=true
  map.anisotropy=4
  return map
}

export const grain=finishMap()

// Project onto each local face in metres. Only the unit boxes used by Frame.box
// get an edge roll. Tubes, turned parts and modelled roundovers keep their normals.
export function finish(mat,kind){
  mat.customProgramCacheKey=()=>'finish/'+kind
  mat.onBeforeCompile=shader=>{
    shader.uniforms.finishMap={value:grain}
    const vars='varying vec4 finishFace; varying vec3 finishU,finishV; varying vec2 grainOffset;\n'
    shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      mat3 axes=mat3(viewMatrix)*mat3(instanceMatrix);
      vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vec3 an=abs(normal);
      int u=an.x>max(an.y,an.z)?2:0;
      int v=an.y>max(an.x,an.z)?2:1;
      if(dims[u]>dims[v]+.0001){int k=u;u=v;v=k;}
      vec2 size=vec2(dims[u],dims[v]);
      finishU=normalize(axes[u]);
      finishV=normalize(axes[v]);
      grainOffset=fract(float(gl_InstanceID)*vec2(.617,.379));
      finishFace.xy=vec2(position[u],position[v])*size;
      finishFace.zw=all(equal(abs(position),vec3(.5)))?size*.5:vec2(0.);
    `)
    shader.fragmentShader=vars+'uniform sampler2D finishMap;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 faceUV=finishFace.xy;
        vec2 halfSize=finishFace.zw;
        float radius=min(${kind==='wood'?'.004':'.002'},min(halfSize.x,halfSize.y)*.25);
        vec2 pixel=max(fwidth(faceUV),vec2(.00001));
        vec2 roll=clamp((radius-halfSize+abs(faceUV))/max(vec2(radius),pixel),0.,1.);
        if(radius==0.)roll=vec2(0.);
        float lip=max(roll.x,roll.y);
        vec3 detail=texture2D(finishMap,faceUV*${kind==='wood'?'vec2(1.7,.74)':kind==='steel'?'vec2(4.,1.2)':'vec2(2.7)'}+grainOffset).rgb-.5;
        ${kind==='wood'?`
          float relief=detail.r;
          diffuseColor.rgb*=vec3(1.09,1.052,1.01)+vec3(.74,.92,1.08)*relief;
          totalEmissiveRadiance*=1.+.68*relief;
        `:kind==='steel'?`
          float relief=detail.b;
          diffuseColor.rgb*=1.+.39*relief;
        `:`
          float relief=detail.g;
          diffuseColor.rgb*=1.+.115*relief;
        `}
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor-.14*relief-.085*lip,.11,1.);
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec2 tilt=sign(faceUV)*roll*.79+vec2(relief,detail.g)*${kind==='steel'?'vec2(.19,.027)':'vec2(.077,.038)'};
        normal=normalize(normal+finishU*tilt.x+finishV*tilt.y);
      `)
      .replace('#include <opaque_fragment>',`
        // Narrow sky highlight along the rolled edges, strongest at grazing angles.
        float graze=1.-max(0.,dot(normal,normalize(vViewPosition)));
        outgoingLight+=vec3(.065,.071,.079)*lip*(.35+graze+metalnessFactor);
        #include <opaque_fragment>
      `)
  }
  return mat
}

// Subtle stipple rather than a repeated slab pattern on painted interior walls.
export function plaster(mat,textures){
  mat.onBeforeCompile=shader=>{
    shader.uniforms.paintBump={value:textures['stucco-normal']}
    shader.uniforms.paintTone={value:textures['stucco-color']}
    const vars='varying vec2 paintUV;\n'
    shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
      vec3 n=abs(normalize(mat3(instanceMatrix)*normal));
      paintUV=n.y>.7?p.xz:(n.x>.7?p.zy:p.xy);
    `)
    shader.fragmentShader=vars+'uniform sampler2D paintBump,paintTone;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float tint=texture2D(paintTone,paintUV*.63).r-.45;
        diffuseColor.rgb*=1.+tint*.22;
        totalEmissiveRadiance*=1.+tint*.18;
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec2 bump=texture2D(paintBump,paintUV*.96).xy-.5;
        normal=normalize(normal+vec3(bump*.14,0.));
      `)
  }
  return mat
}

export const glassDaylight={value:1}

export function glazing(mat){
  mat.onBeforeCompile=shader=>{
    shader.uniforms.glassDaylight=glassDaylight
    shader.fragmentShader='uniform float glassDaylight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float rim=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),4.);
      vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec3 sky=mix(vec3(.087,.099,.11),vec3(.48,.64,.79),smoothstep(-.12,.31,ray.y));
      outgoingLight=mix(outgoingLight,sky*glassDaylight,.048+.34*rim);
      diffuseColor.a=mix(diffuseColor.a,.88,rim);
      #include <opaque_fragment>
    `)
  }
  return mat
}
