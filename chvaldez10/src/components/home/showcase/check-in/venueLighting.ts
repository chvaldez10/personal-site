import { floorArrows } from "./scenario";

const arrowLights = floorArrows
  .map(({ left, top, width, height }, index) => {
    const center = `vec2(${(left / 100).toFixed(3)}, ${(1 - top / 100).toFixed(3)})`;
    const size = `vec2(${(width / 200).toFixed(3)}, ${(height / 200).toFixed(3)})`;
    return `smoothstep(${index}.0, ${index + 1}.0, floorProgress) * floorArrow(point, ${center}, ${size})`;
  })
  .join("\n      + ");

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
  uniform float floorProgress;
  uniform float edgeBlend;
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
    if (floorProgress <= 0.0 || point.x < 0.695 || point.x > 0.757
        || point.y < 0.38 || point.y > 0.595) return vec3(0.0);
    float path = ${arrowLights};
    return path * vec3(0.13, 0.55, 0.30);
  }

  void main() {
    vec3 scene = texture2D(photograph, imageUv).rgb;
    scene += stageLight(imageUv) + admissionLights(imageUv);
    vec2 margin = min(imageUv, 1.0 - imageUv);
    float edge = smoothstep(0.0, 0.095, margin.x)
      * smoothstep(0.0, 0.13, margin.y);
    gl_FragColor = vec4(scene, mix(1.0, edge, edgeBlend));
    #include <colorspace_fragment>
  }
`;

export const panoramaVertex = `
  varying vec3 direction;

  void main() {
    direction = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const panoramaFragment = `
  uniform sampler2D panorama;
  uniform float heading;
  varying vec3 direction;

  void main() {
    vec3 ray = normalize(direction);
    float longitude = atan(ray.x, -ray.z) - heading;
    // Match the doorway's apparent width where the panorama meets the photo.
    longitude += 0.85 * clamp(longitude, -0.7, 0.7);
    float latitude = asin(ray.y);
    vec2 uv = vec2(fract(0.55 + longitude / 6.2831853), 0.5 + latitude / 3.1415927);
    gl_FragColor = texture2D(panorama, uv);
    #include <colorspace_fragment>
  }
`;
