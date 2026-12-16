import * as T from "three";
import { atmosphere } from "./SceneCraft.js";

// All three lessons use the same world-space sunlight convention.
// Assets are cached between lessons, invalidation subscriptions belong to each view.
const maps = new Map(),
  listeners = new Set();
export function watchMaps(draw) {
  listeners.add(draw);
  return () => listeners.delete(draw);
}
function atlas(name) {
  if (typeof document === "undefined") return null;
  if (!maps.has(name)) {
    const t = new T.TextureLoader().load(
      "./textures/" + name,
      () => {
        listeners.forEach((f) => f());
      },
      undefined,
      () => {
        /* Keep the neutral fallback on a failed load, including during playback. */
      },
    );
    t.wrapS = T.RepeatWrapping;
    t.colorSpace =
      name === "lola-slope.png" ? T.NoColorSpace : T.SRGBColorSpace;
    t.anisotropy = 4;
    maps.set(name, t);
  }
  return maps.get(name);
}
export function globeMaterial(lunar = false) {
  const surface = atlas(lunar ? "lroc_color_2k.jpg" : "earth_atmos_2048.jpg");
  const lights = lunar ? null : atlas("earth_lights_2048.png");
  const material = new T.ShaderMaterial({
    uniforms: {
      surface: { value: surface },
      relief: { value: null },
      hasRelief: { value: false },
      lights: { value: lights },
      ready: { value: false },
      nightReady: { value: false },
      sunward: { value: new T.Vector3(1, 0, 0) },
    },
    defines: lunar ? { MOON: 1 } : {},
    vertexShader: `varying vec2 coord;varying vec3 N,V;
 void main(){coord=uv;N=mat3(modelMatrix)*normal;
 vec4 w=modelMatrix*vec4(position,1.);V=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D surface,lights,relief; uniform bool hasRelief;
 uniform bool ready,nightReady;
 uniform vec3 sunward;
 varying vec3 N,V;varying vec2 coord;
 void main(){
 vec3 n=normalize(N),v=normalize(V);
 float mu=dot(n,sunward),light=max(0.,mu),limb=1.-max(0.,dot(n,v));
 vec3 albedo=texture2D(surface,coord).rgb;
 #ifdef MOON
 if(!ready)albedo=vec3(.52);
 if(hasRelief){
 vec2 grade=(texture2D(relief,coord).rg*255.-128.)/192.;
 vec3 east=normalize(cross(vec3(0.,1.,0.),n)+vec3(0.,0.,.000001));
 vec3 north=cross(n,east);
 vec3 terrain=normalize(n-grade.x*east-grade.y*north);
 light=max(0.,dot(terrain,sunward))*smoothstep(-.03,.01,mu);
 }
 vec3 rgb=albedo*(vec3(.025,.036,.058)+pow(light,.36)*1.24);
 #else
 if(!ready)albedo=vec3(.05,.23,.48);
 float day=smoothstep(-.065,.09,mu);
 vec3 rgb=albedo*(vec3(.025,.043,.085)+1.28*pow(light,.62));
 if(nightReady)rgb+=texture2D(lights,coord).rgb*vec3(1.,.67,.32)*1.45*(1.-day);
 rgb+=vec3(.07,.32,.74)*pow(limb,3.)*(.11+.94*day);
 float ocean=smoothstep(.025,.14,albedo.b-albedo.r);
 rgb+=vec3(.52,.71,.83)*ocean*light*pow(max(0.,dot(reflect(-sunward,n),v)),64.);
 rgb+=vec3(.135,.043,.012)*exp(-abs(mu)*24.)*pow(limb,1.5);
 #endif
 gl_FragColor=vec4(rgb,1.);
 #include <colorspace_fragment>
 }`,
  });
  material.onBeforeRender = () => {
    material.uniforms.hasRelief.value =
      !!material.uniforms.relief.value?.image?.naturalWidth;
    material.uniforms.ready.value = !!surface?.image?.naturalWidth;
    material.uniforms.nightReady.value = !!lights?.image?.naturalWidth;
  };
  return material;
}
export function solarDisc() {
  return new T.ShaderMaterial({
    vertexShader: `varying vec3 P; varying vec3 N;varying vec3 V;
 void main(){P=position; N=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);V=-p.xyz;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec3 P,N,V;
 float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+1.),f.x),f.y),f.z);}
 void main(){float g=noise(P*14.)*.24+noise(P*48.)*.32+noise(P*119.)*.44;
 float t=clamp(g*.91+.47*max(0.,dot(normalize(N),normalize(V))),0.,1.);
 gl_FragColor=vec4(mix(vec3(1.,.13,.013),vec3(1.,.96,.63),t*t),1.);
 #include <colorspace_fragment>
 }`,
  });
}
export function moon(root) {
  const globe = new T.Mesh(new T.SphereGeometry(0.78, 96, 64), globeMaterial());
  globe.name = "orbit-globe";
  root.add(globe);
  const halo = atmosphere(root, 0.78);
  const sat = new T.Mesh(
    new T.SphereGeometry(0.358, 80, 48),
    globeMaterial(true),
  );
  sat.name = "lunar-orbit";
  root.add(sat);
  const radius = 2.32;
  const at = (a, r) => new T.Vector3(r * Math.cos(a), 0, -r * Math.sin(a));
  const orbit = new T.LineLoop(
    new T.BufferGeometry().setFromPoints(
      Array.from({ length: 240 }, (_, i) => at((i * Math.PI) / 120, radius)),
    ),
    new T.LineBasicMaterial({ color: 0x7497ae }),
  );
  root.add(orbit);
  const guides = new T.Group();
  guides.name = "lunar-guides";
  root.add(guides);
  const marks = [];
  for (let i = 0; i < 72; i++)
    marks.push(
      at((i * Math.PI) / 36, radius + 0.03),
      at((i * Math.PI) / 36, radius + (i % 9 ? 0.09 : 0.19)),
    );
  guides.add(
    new T.LineSegments(
      new T.BufferGeometry().setFromPoints(marks),
      new T.LineBasicMaterial({ color: 0xb8d5e0 }),
    ),
  );
  const sight = new T.Line(
    new T.BufferGeometry().setFromPoints([at(0, 0.79), at(0, radius - 0.36)]),
    new T.LineDashedMaterial({
      color: 0xffd991,
      dashSize: 0.093,
      gapSize: 0.06,
    }),
  );
  sight.computeLineDistances();
  guides.add(sight);
  for (const z of [-1.35, 0, 1.35]) {
    const ray = new T.ArrowHelper(
      new T.Vector3(-1, 0, 0),
      new T.Vector3(3.31, 0, z),
      1.29,
      0xffcf76,
      0.19,
      0.13,
    );
    guides.add(ray);
  }
  const marker = new T.Mesh(
    new T.SphereGeometry(0.034, 20, 14),
    new T.MeshBasicMaterial({ color: 0xffb34e }),
  );
  marker.position.x = 0.358;
  sat.add(marker);
  return (p) => {
    const a = (p.angle * Math.PI) / 180;
    sat.position.copy(at(a, radius));
    const close = !!p.close;
    orbit.visible = !close;
    globe.visible = !close;
    halo.visible = !close;
    if (close && p.terrain !== false)
      sat.material.uniforms.relief.value = atlas("lola-slope.png");
    else sat.material.uniforms.relief.value = null;
    // Three SphereGeometry at u=.5,v=.5 points along +X.
    sat.rotation.y = a + Math.PI;
    sight.rotation.y = a;
    guides.visible = !close && p.guides !== false;
    marker.visible = !!p.mark;
    marker.scale.setScalar(close ? 0.32 : 1.26);
  };
}
