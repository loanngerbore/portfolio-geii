import { box, cylinder, face, solid } from "./solids.js";

export { box };
const TAU = Math.PI * 2;

// +Z is the front of the chassis, towards the ramp. Photos put
// the third Sharp on the robot's right, i.e. negative X in this view.
// Same scale as the KiCad import. Only the wheel dimensions are nominal.
const mm = .044;
const axleY = .12, axleZ = -10 * mm, halfTrack = 45 * mm;
const tyreRadius = 69 * mm / 2, tyreHalfWidth = 7.6 * mm / 2;
const ground = axleY - tyreRadius;
const sides = [-1, 1];

// Revolve the profile around the shaft without filling the open rim.
function wheelProfile(side, profile, segments = 64) {
  function point(offset, radius, angle) {
    return [side*(halfTrack+offset), axleY+radius*Math.cos(angle), axleZ+radius*Math.sin(angle)];
  }
  const faces = [];
  for (let i=0; i<segments; i++) {
    const a = i * TAU / segments, b = (i+1) * TAU / segments;
    profile.forEach(([x, r, material], j) => {
      const [nextX, nextR] = profile[(j+1) % profile.length];
      // Profile winds clockwise in (axial distance, radius).
      faces.push(face([point(x,r,a), point(x,r,b), point(nextX,nextR,b), point(nextX,nextR,a)],
        material, point(x + nextR-r, r - (nextX-x), a)));
    });
  }
  return faces;
}

function miniWheel(side) {
  const x = side*halfTrack;
  const w = tyreHalfWidth, r = tyreRadius;
  const spoke = angle => {
    const c = Math.cos(angle), s = Math.sin(angle);
    const section = dx => [[.19,-.09],[1.16,-.398],[1.25,-.375],[1.25,.375],[1.16,.398],[.19,.09]]
      .map(([u,v]) => [x+side*dx, axleY+u*c-v*s, axleZ+u*s+v*c]);
    return solid(section(-.015),section(.101),"rimEdge","sumoRim");
  };
  return [
    ...wheelProfile(side, [
      [-w,1.278,"sumoTyre"], [-w,1.384,"sumoTyre"], [-.151,1.449,"sumoTyre"],
      [-.113,1.493,"sumoTyre"], [-.055,r,"sumoTyre"], [.055,r,"sumoTyre"],
      [.113,1.493,"sumoTyre"], [.151,1.449,"sumoTyre"], [w,1.384,"sumoTyre"],
      [w,1.309,"rimEdge"], [.155,1.29,"rimEdge"], [.155,1.278,"rimEdge"],
    ]),
    ...wheelProfile(side, [
      [-.133,1.28,"sumoRim"], [.143,1.28,"rimEdge"], [.15,1.257,"sumoRim"],
      [.15,1.22,"sumoRim"], [.105,1.185,"rimEdge"], [-.133,1.185,"rimEdge"],
    ]),
    ...wheelProfile(side, [[-.13,.73,"rimEdge"],[-.078,.73,"sumoRim"],[-.078,.47,"rimEdge"],[-.13,.47,"rimEdge"]],40),
    ...Array.from({ length: 5 }, (_, i) => spoke(.19 + TAU*i/5)).flat(),
    ...cylinder(x,axleY,axleZ,.264,.253,"x","sumoRim","sumoRim",32),
    ...cylinder(x+side*.122,axleY,axleZ,.176,.046,"x","rimEdge","rimEdge",24),
    ...screw(x+side*.148,axleY,axleZ,"x",side,.083),
  ];
}

// Shallow washers and cross recesses, oriented outwards on each assembly.
function screw(x,y,z,axis,sign=1,r=.092) {
  const at = (depth, width, height, thickness) => {
    if (axis==="z") return [x,y,z+depth*sign,width,height,thickness];
    if (axis==="x") return [x+depth*sign,y,z,thickness,width,height];
    return [x,y+depth*sign,z,width,thickness,height];
  };
  const disc = (depth, radius, length, material) =>
    cylinder(...at(depth).slice(0,3), radius, length, axis, material, material, 12);
  return [
    ...disc(.007,r*1.14,.017,"titanium"), ...disc(.026,r,.024,"polished"),
    ...disc(.041,r*.78,.009,"aluminum"),
    ...box(...at(.047,r*.97,r*.24,.004),"rimEdge"),
    ...box(...at(.047,r*.24,r*.97,.004),"rimEdge"),
  ];
}

function drive(side) {
  const x = side*1.036;
  return [
    // Split gearbox, bearing, output shaft and the white motor end cap.
    ...box(x,.073,-.38,1.026,.89,1.83,"nylon"),
    ...box(x,.074,-.39,1.04,.045,1.81,"seam"),
    ...box(x,.074,.515,.89,.76,.35,"nylon"),
    ...cylinder(side*1.57,axleY,axleZ,.251,.124,"x","nylon","seam",24),
    ...cylinder(side*1.74,axleY,axleZ,.108,.39,"x","nylon"),
    ...[-1.077,.335].flatMap(z=>screw(side*1.55,.1,z,"x",side,.068)),
    ...cylinder(x,.081,.984,.41,.797,"z","honey","nylon",28),
    ...cylinder(x,.081,1.031,.422,.694,"z","nylon","seam",32),
    ...box(x,.082,1.014,.836,.42,.675,"nylon"),
    ...cylinder(x,.081,1.387,.39,.066,"z","seam","nylon",32),
    ...cylinder(x,.081,1.433,.235,.059,"z","nylon","ivory",24),
    ...box(x-side*.125,.079,1.465,.036,.189,.009,"rimEdge"),
    ...cylinder(x,.081,1.478,.05,.058,"z","titanium","polished",12),
  ];
}

function battery() {
  return [
    ...box(0,.075,1.51,.966,.9,.18,"purple"),
    ...box(0,.075,-.04,.792,.843,2.921,"blue"),
    ...sides.flatMap(side=>box(side*.441,.075,0,.084,.9,2.88,"purple")),
    ...box(0,.079,-1.661,2.035,.909,.468,"purple"),
    ...box(0,.08,-1.932,.5,.347,.115,"rimEdge"),
    ...box(0,.08,-2.008,.375,.257,.085,"sumoRim"),
    ...box(-.09,.08,-2.053,.021,.086,.009,"ivory"),
    ...cylinder(.099,.08,-2.058,.034,.01,"z","ivory"),
    ...cylinder(.099,.08,-2.065,.021,.012,"z","sumoRim"),
  ];
}

// Lower Arduino, with the two exposed rear ports. The separate EQ32
// above it is the unchanged mesh loaded from the board file.
function uno() {
  return [
    ...box(0,.736,-.34,2.35,.08,3.018,"blue"),
    ...box(.51,.93,-1.72,.55,.35,.72,"aluminum","polished"),
    ...box(.51,.93,-2.086,.461,.273,.022,"rimEdge"),
    ...box(.51,.93,-2.102,.325,.174,.017,"nylon"),
    ...box(-.65,.925,-1.71,.411,.329,.568,"rimEdge"),
    ...cylinder(-.65,.925,-1.999,.138,.025,"z","sumoTyre"),
    ...cylinder(-.65,.925,-2.016,.098,.018,"z","recess"),
    ...cylinder(-.65,.925,-2.029,.026,.014,"z","polished"),
    ...sides.flatMap(side=>box(side*1.058,.95,-.17,.114,.34,2.6,"black")),
  ];
}

// The rectangular openings at the ends of the plates are through slots.
function deck(top) {
  const y = top ? .609 : -.45, t = top ? .164 : .15;
  const plate = (x0,x1,z0,z1) => box((x0+x1)/2,y,(z0+z1)/2,x1-x0,t,z1-z0,"plyEdge","ply");
  const rear = -2.046;
  return [
    ...plate(-1.6,1.6,-1.446,top ? 1.94 : 1.758),
    ...plate(-1.196,1.196,rear,-1.446),
    ...plate(-1.6,1.6,rear-.101,rear),
    ...sides.flatMap(side=>[
      ...box(side*1.544,y,-1.746,.112,t,.6,"plyEdge","ply"),
      ...screw(side*.735,y+t/2,-1.984,"y",1,.081),
      ...(top ? [
        ...box(side*1.969,y,1.516,.117,t,.852,"plyEdge","ply"),
        ...[1.146,1.884].flatMap(z=>box(side*1.755,y,z,.31,t,.112,"plyEdge","ply")),
        ...[-1.266,.128,.735].flatMap(z=>cylinder(side*1.395,.691,z,.053,.005,"y","plyEdge","recess",10)),
      ] : [
        ...screw(side*1.406,-.376,1.541,"y",1,.074),
        ...cylinder(side*1.408,.08,-1.362,.057,.92,"y","aluminum"),
      ]),
    ]),
    ...(top ? [-1.056,-.504,-.247,.247,.504,1.056].flatMap(x=>
      cylinder(x,.692,-2.025,.052,.006,"y","plyEdge","recess",12)) : []),
  ];
}

function ramp() {
  // Thin printed scoop, curved into a contact lip just above the floor.
  const path = [[-.518,1.681],[-1.164,1.838],[-1.278,1.877],[-1.343,1.948],
    [ground+.039,2.026],[ground+.032,2.124]];
  const section = ([y,z],dz) => [[-1.6,y,z+dz],[1.6,y,z+dz]];
  return [
    ...box(0,-.585,1.456,3.18,.129,.474,"bracket"),
    ...path.slice(1).flatMap((point,i)=>{
      const profile = dz=>[...section(path[i],dz),...section(point,dz).reverse()];
      return solid(profile(0),profile(.071),"bracket","scoop");
    }),
  ];
}

// A wide optical window and a round receiver share each black housing.
// Reuse this module, including its socket, in the right-hand bracket.
function sharp() {
  const lens = x=>[
    ...cylinder(x,0,.154,.139,.031,"z","rimEdge","sumoRim",22),
    ...cylinder(x,0,.172,.12,.019,"z","rimEdge","recess",20),
    ...cylinder(x,0,.181,.089,.023,"z","optic","glass",18),
    ...cylinder(x-.025,.037,.196,.019,.008,"z","indicator", "indicator",8),
  ];
  return [
    ...box(0,0,-.104,1.541,.384,.176,"pcb"),
    ...[-.58,-.487,.487,.58].flatMap(x=>cylinder(x,0,-.212,.029,.052,"z","aluminum","polished",8)),
    ...box(0,0,-.216,.314,.231,.081,"rimEdge"),
    ...box(0,0,.008,1.37,.437,.208,"rimEdge"),
    ...box(-.233,0,.119,.841,.361,.048,"sumoRim"),
    ...box(-.233,0,.145,.756,.286,.018,"recess"),
    ...box(.408,0,.11,.41,.377,.079,"sumoRim"),
    ...lens(-.423), ...lens(.408),
    ...box(0,.292,-.038,.291,.249,.255,"nylon"),
    ...box(0,.421,-.038,.227,.015,.152,"seam"),
    ...[-1,0,1].flatMap(i=>box(i*.068,.429,-.038,.034,.014,.078,"gold")),
  ];
}

function placed(faces, x, y, z, lateral=false) {
  const rotate = ([u,v,w]) => lateral ? [-w,v,u] : [u,v,w];
  return faces.map(({points,normal,material,reverse})=>({
    points: points.map(p=>{ const [a,b,c]=rotate(p); return [x+a,y+b,z+c]; }),
    normal: rotate(normal), material, reverse,
  }));
}

function frontSensors() {
  // Two notches leave the white connector mouths exposed above the panel.
  return [
    ...box(0,1.003,1.895,4.087,.623,.151,"bracket"),
    ...box(0,1.395,1.895,1.604,.161,.151,"bracket"),
    ...sides.flatMap(side=>[
      ...box(side*1.616,1.395,1.895,.856,.161,.151,"bracket"),
      ...placed(sharp(),side*.995,.977,1.949),
      ...sides.flatMap(end=>[
        ...cylinder(side*.995+end*.79,.982,1.976,.074,.026,"z","bracket","recess",12),
        ...cylinder(side*.995+end*.754,.982,1.664,.089,.323,"z","bracket","titanium",12),
      ]),
    ]),
    ...[-1,0,1].flatMap(i=>screw(i*1.124,.61,1.946,"z",1,.098)),
  ];
}

function sideSensor() {
  return [
    ...box(-1.37,1.401,.3,.151,1.415,1.776,"rimEdge"),
    ...sides.flatMap(side=>screw(-1.293,1.937,.3+side*.799,"x",1,.068)),
    ...box(-1.473,.76,.3,.346,.134,1.776,"sumoRim"),
    ...placed(sharp(),-1.688,1.934,.3,true),
    ...sides.flatMap(side=>[
      ...cylinder(-1.592,1.94,.3+side*.803,.13,.286,"x","rimEdge","rimEdge",16),
      ...screw(-1.735,1.94,.3+side*.803,"x",-1,.097),
    ]),
  ];
}

function receiver() {
  return [
    ...box(0,1.505,-1.937,.79,.861,.056,"red"),
    ...box(0,1.679,-1.856,.218,.268,.12,"rimEdge"),
    ...cylinder(0,1.681,-1.785,.086,.041,"z","aluminum","glass"),
    ...box(0,1.115,-1.937,.478,.172,.177,"ivory"),
    ...sides.flatMap(side=>screw(side*.312,1.174,-1.966,"z",-1,.064)),
    ...[1.261,1.72].flatMap(y=>[-1,0,1].flatMap(i=>
      cylinder(i*.102,y,-1.986,.037,.053,"z","polished","aluminum",8))),
  ];
}

function lineSensors() {
  const eye = (x,z) => [
    ...box(x,-1.223,z,.273,.214,.299,"rimEdge"),
    ...[-1,0,1].flatMap(i=>cylinder(x+i*.067,-1.047,z,.023,.042,"y","polished","polished",8)),
  ];
  return [
    ...box(0,-1.084,1.449,3.526,.072,.341,"pcb"),
    ...box(0,-1.084,-1.908,2.05,.072,.382,"pcb"),
    ...box(0,-.786,-1.908,1.608,.521,.31,"purple"),
    ...eye(0,-1.908),
    ...sides.flatMap(side=>[
      ...eye(side*1.575,1.449),
      ...cylinder(side*.729,-.791,1.449,.111,.544,"y","bracket"),
      ...screw(side*.729,-1.126,1.449,"y",-1,.081),
      ...screw(side*.552,-1.126,-1.908,"y",-1,.079),
    ]),
  ];
}

// Open tray. The lower deck closes it when assembled. Only its exterior
// is visible in the reference photos, so the weights are schematic.
const ballastX = [-.964,0,.964], ballastZ = [-.794,.331];
const drawerX = 1.497, drawerY = -1.857, drawerZ = 2.136;
const drawerDrop = -1.64;
function ballastTray() {
  return [
    ...box(0,-1.2,-.234,3.129,.098,2.544,"bracket"),
    ...box(0,-1.146,-.234,2.952,.024,2.37,"trayInside"),
    ...sides.flatMap(side=>[
      ...box(side*1.518,-.84,-.234,.093,.63,2.544,"bracket","printedEdge"),
      ...box(0,-.84,-.234+side*1.226,2.943,.63,.092,"bracket","printedEdge"),
    ]),
    ...[[0,1.041],[-.894,-1.56],[.894,-1.56]].flatMap(([x,z])=>[
      ...cylinder(x,-.883,z,.148,.684,"y","bracket","printedEdge"),
      ...cylinder(x,-.537,z,.102,.016,"y","titanium","aluminum"),
      ...cylinder(x,-.528,z,.063,.006,"y","recess"),
      ...screw(x,-1.23,z,"y",-1,.088),
    ]),
  ];
}

function weights() {
  return ballastX.flatMap(x=>ballastZ.flatMap(z=>[
    ...cylinder(x,-.912,z,.429,.435,"y","titanium","aluminum",32),
    ...cylinder(x,-.672,z,.398,.047,"y","polished","weight",32),
    ...cylinder(x,-.647,z,.115,.008,"y","titanium","titanium",16),
    ...cylinder(x,-.641,z,.082,.008,"y","rimEdge","rimEdge",16),
  ]));
}

function miniSumo() {
  return [
    { id:"frame", shift:[0,-.643,-.45], label:"Châssis", anchor:[1.26,-.375,1.131], faces:deck(false) },
    { id:"deck", shift:[0,.374,-.328], faces:deck(true) },
    { id:"blade", shift:[-2.02,-.58,.714], label:"Rampe", anchor:[-1.26,-1.164,1.909], faces:ramp() },
    ...sides.flatMap(side=>[
      { id:side<0?"leftWheel":"rightWheel", shift:[side*1.834,.045,-.36], label:"Roue", anchor:[side*2.15,axleY,axleZ], faces:miniWheel(side) },
      { id:side<0?"leftDrive":"rightDrive", shift:[side*1.19,.084,.307], label:"Moteur GM3", anchor:[side*1.036,.081,1.5], faces:drive(side) },
    ]),
    { id:"power", shift:[0,.045,.58], label:"LiPo 2S", anchor:[0,.49,1.07], faces:battery() },
    { id:"board", shift:[0,1.077,-.15], label:"UNO + shield", anchor:[1.063,.965,.484], faces:uno() },
    { id:"ir", shift:[2.285,.749,-.69], label:"Récepteur IR", anchor:[0,1.68,-1.76], faces:receiver() },
    { id:"sensor", shift:[-.42,1.197,1.001], label:"Sharp avant", anchor:[-.995,.98,2.108], faces:frontSensors() },
    { id:"lateral", shift:[-1.731,1.015,-.17], label:"Sharp latéral", anchor:[-1.52,1.93,.32], faces:sideSensor() },
    { id:"line", shift:[0,-.643,-.45], faces:lineSensors() },
    { id:"tray", shift:[drawerX,drawerY,drawerZ], drop:drawerDrop, label:"Boîtier vissé", anchor:[1.415,-.883,1.044], faces:ballastTray() },
    { id:"ballast", shift:[drawerX,drawerY+.256,drawerZ], drop:drawerDrop, label:"Lest", anchor:[-.964,-.644,.331], faces:weights() },
  ];
}

export const robotModels = {
  miniSumo: {
    parts: miniSumo,
    floor: ground,
    center: .28,
    explodeCenter: .11,
    focusCenter: 2.12,
    scale: 1,
    annotationIds: ["lateral", "ir", "board", "sensor", "power", "rightDrive", "blade", "frame", "ballast", "tray"],
    focusIds: ["board", "lateral"],
  },
};
