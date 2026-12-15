import * as THREE from "three";

// Thin-leaf back lighting, using the same shadow-attenuated incident light as
// the standard material. This is a visual approximation, not a plant optics model.
export function ecologyLeafMaterial() {
  const material = new THREE.MeshStandardMaterial({
    color: "#638e43",
    vertexColors: true,
    roughness: 0.86,
    side: THREE.DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec2 blade;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nblade=uv;",
      );
    shader.fragmentShader =
      "varying vec2 blade;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
      float d=abs(blade.y);
      float veinPhase=(blade.x-.144*d-.09375)*8.;
      float band=abs(fract(veinPhase+.5)-.5);
      float aa=max(.001,fwidth(veinPhase));
      float secondary=(1.-smoothstep(.008,.012+aa,band))*(1.-smoothstep(.04,.32,aa));
      float midrib=1.-smoothstep(.02,.05+fwidth(d),d);
      float cells=sin(60.*blade.x+9.*blade.y)*sin(29.*blade.y-2.*blade.x);
      diffuseColor.rgb*=.91+.06*cells+.13*(1.-d);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.55,.13),.26*secondary+.34*midrib);
    `,
      );
    const direct =
      "RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );";
    const lighting = THREE.ShaderChunk.lights_fragment_begin.replaceAll(
      direct,
      `${direct}
      reflectedLight.directDiffuse +=
        0.42 * max(0.0, -dot(geometryNormal, directLight.direction))
        * directLight.color * BRDF_Lambert(material.diffuseColor)
        * vec3(1.0, 0.94, 0.65);`,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_fragment_begin>",
      lighting,
    );
  };
  material.customProgramCacheKey = () => "ecology-thin-leaf-v1";
  return material;
}
