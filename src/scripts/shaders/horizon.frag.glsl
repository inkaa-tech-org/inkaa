#version 300 es
precision highp float;
out vec4 color;
in float intensity;
void main(){
  float dist=length(gl_PointCoord-.5);
  float alpha=intensity*(1.-smoothstep(.0,.48,dist));
  color=vec4(vec3(244.,242.,236.)/255.*alpha,alpha);
}
