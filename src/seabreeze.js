// A common azimuthal cloud field for the sky, the lake mirror and open water.
// RGB are monochrome light values, alpha is coverage. The two decks drift
// at different rates, retaining their bearings when the player moves.
tex.cloudlight.wrapT=T.ClampToEdgeWrapping;
const summerLight={value:1};
const seascapeGL=`
 uniform sampler2D cloudSheet;
 uniform float fair;
 vec3 cloudDome(vec3 ray, float t){
   float elev=asin(clamp(ray.y,-.99999,.99999));
   float az=atan(ray.x,-ray.z)*.159154943+.5;
   float h=max(elev,0.);
   vec3 c=mix(vec3(.296,.935,1.63),vec3(.002,.237,1.429),1.-exp(-8.74*h));
   c=mix(c,vec3(.001,.089,.558),smoothstep(.103,.633,h));
   if(elev<-.04||elev>1.35)return c;
   vec2 bearing=normalize(ray.xz+vec2(.00001));
   float tower=pow(max(0.,dot(bearing,vec2(-.445,-.895))),14.);
   float west=pow(max(0.,-bearing.x),7.);
   float lift=1.54-.47*tower-.37*west;
   vec2 pos=vec2(az+t*.000196,(elev+.022)*lift);
   vec2 wave=vec2(sin(ray.z*32.+ray.y*27.+t*.048),sin(ray.x*28.+t*.05));
   vec4 bank=texture2D(cloudSheet,vec2(az+.337+t*.000094,pos.y*2.08+.062));
   vec4 towers=texture2D(cloudSheet,pos+wave*vec2(.00021,.00137));
   vec3 farDeck=mix(vec3(.194,.442,.996),vec3(.832,1.665,2.014),bank.r);
   c=mix(c,farDeck,bank.a*.711);
   // Cool translucent bases, reflected skylight, and soft white crowns.
   float L=towers.r*.872+textureLod(cloudSheet,pos,3.).r*.128;
   vec3 cornice=mix(vec3(.147,.299,.756),vec3(.467,.826,1.327),smoothstep(.114,.81,L));
   cornice=mix(cornice,vec3(1.61,2.009,2.355),smoothstep(.704,1.,L));
   cornice*=.796+.213*smoothstep(.085,.44,h);
   return mix(c,cornice,towers.a*.881+.119*textureLod(cloudSheet,pos,2.7).a);
 }
`;
