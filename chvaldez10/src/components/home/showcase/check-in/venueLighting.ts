export const venueVertex = `
  varying vec2 imageUv;

  void main() {
    imageUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const venueFragment = `
  uniform sampler2D photograph;
  uniform float elapsed;
  uniform bool admitted;
  varying vec2 imageUv;

  float beam(vec2 point, vec2 source, vec2 target) {
    vec2 aspect = vec2(1.48, 1.0);
    vec2 ray = (target - source) * aspect;
    vec2 axis = normalize(ray);
    vec2 offset = (point - source) * aspect;
    float distanceAlong = dot(offset, axis);
    float width = 0.008 + max(0.0, distanceAlong) * 0.18;
    float edge = dot(offset, vec2(-axis.y, axis.x)) / width;
    float fade = smoothstep(0.0, 0.06, distanceAlong)
      * (1.0 - smoothstep(0.56 * length(ray), length(ray), distanceAlong));
    return exp(-3.6 * edge * edge) * fade;
  }

  vec3 stageLight(vec2 point) {
    // The light stays inside the photographed doorway as the camera moves.
    vec2 minimum = vec2(0.588, 0.594);
    vec2 maximum = vec2(0.806, 0.833);
    if (any(lessThan(point, minimum)) || any(greaterThan(point, maximum))) {
      return vec3(0.0);
    }
    vec2 stage = (point - minimum) / (maximum - minimum);
    float mask = smoothstep(0.0, 0.06, stage.x)
      * (1.0 - smoothstep(0.94, 1.0, stage.x))
      * smoothstep(0.0, 0.1, stage.y)
      * (1.0 - smoothstep(0.96, 1.0, stage.y));
    float wake = smoothstep(0.0, 0.9, elapsed);
    float redLeft = beam(stage, vec2(0.10, 0.79),
      vec2(0.59 + 0.31 * sin(elapsed * 0.92), 0.04));
    float redRight = beam(stage, vec2(0.98, 0.71),
      vec2(0.44 + 0.35 * sin(elapsed * 0.76 + 1.6), 0.10));
    float white = beam(stage, vec2(0.88, 0.92),
      vec2(0.49 + 0.33 * sin(elapsed * 1.06 + 0.7), 0.03));

    return mask * wake * (vec3(0.40, 0.018, 0.035) * (redLeft + redRight)
      + vec3(0.22, 0.21, 0.20) * white);
  }

  float floorArrow(vec2 point, vec2 center, vec2 size) {
    vec2 glyph = (point - center) / size;
    float edge = abs(glyph.y + 0.74 * abs(glyph.x) - 0.22);
    float end = 1.0 - smoothstep(0.78, 1.0, abs(glyph.x));
    return (1.0 - smoothstep(0.04, 0.36, edge)) * end;
  }

  vec3 admissionLights(vec2 point) {
    if (!admitted || point.x < 0.695 || point.x > 0.757
        || point.y < 0.38 || point.y > 0.595) return vec3(0.0);
    float path = floorArrow(point, vec2(0.722, 0.413), vec2(0.014, 0.010));
    path += floorArrow(point, vec2(0.723, 0.486), vec2(0.011, 0.008));
    path += floorArrow(point, vec2(0.722, 0.564), vec2(0.008, 0.006));
    return path * vec3(0.13, 0.55, 0.30);
  }

  void main() {
    vec3 scene = texture2D(photograph, imageUv).rgb;
    scene += stageLight(imageUv) + admissionLights(imageUv);
    gl_FragColor = vec4(scene, 1.0);
    #include <colorspace_fragment>
  }
`;
