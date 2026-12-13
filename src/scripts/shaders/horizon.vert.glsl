#version 300 es
precision highp float;
uniform float uTime;
uniform float uScrollProgress;
uniform vec2 uLook;
out float intensity;
float randomValue(uint key){
  key^=key>>16;
  key*=0x7feb352du;
  key^=key>>15;
  key*=0x846ca68bu;
  return float(key^(key>>16))/4294967296.;
}
void main(){
  uint id=uint(gl_VertexID)*3u;
  vec3 position=vec3(randomValue(id),randomValue(id+1u),randomValue(id+2u));
  float depth=position.z;
  vec2 drift=vec2(-.009,.002)*uTime;
  drift.x+=sin(position.y*19.+uTime*.28)*.009-uScrollProgress*.7;
  vec2 point=fract(position.xy+(drift+uLook*vec2(-.023,.019))*(.2+depth));
  gl_Position=vec4(point*2.-1.,0.,1.);
  gl_PointSize=1.8+depth*depth*3.5;
  intensity=(.23+.47*depth)*(.62+.38*sin(position.x*62.+uTime*.92));
}
