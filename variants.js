const requestedVariant = new URLSearchParams(location.search).get('model');
const variant = ['efg216','efg550','dfg435s'].includes(requestedVariant) ? requestedVariant : 'efg216';
const variantInfo = {
  efg216: {title:'EFG 216', source:''},
  efg550: {title:'EFG 550 · Heavy electric', source:'https://www.jungheinrich.com/newsroom/pressemitteilungen/jungheinrich-auf-der-drinktec-2013--4228'},
  dfg435s: {title:'DFG 435s · Diesel', source:'https://www.jungheinrich.com/newsroom/pressemitteilungen/jungheinrich-auf-der-bauma-2010-4218?fcid=42187554'}
};
const picker = document.getElementById('modelpick');
picker.value = variant;
picker.onchange = () => {
  const u = new URL(location.href);
  if (picker.value === 'efg216') u.searchParams.delete('model');
  else u.searchParams.set('model',picker.value);
  location.href = u.href;
};
const variantParts = new Map();
function addVariantPart(name,system,description) {
  const id = manualData.assemblies.length + 1;
  manualData.assemblies.push({id,name,system,description,pages:[]});
  variantParts.set(name,id);
  return id;
}
function boxPart(name,center,size,color) {
  const vertices = [];
  for (let z of [-1,1]) for (let y of [-1,1]) for (let x of [-1,1])
    vertices.push([center[0]+x*size[0]/2,center[1]+y*size[1]/2,center[2]+z*size[2]/2]);
  model.push({name,group:'fixed',color,vertices,faces:[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]]});
}
function cylinderPart(name,center,radius,length,axis,color) {
  const vertices=[],faces=[],n=18,other=[0,1,2].filter(k=>k!==axis);
  for (let side of [-1,1]) for (let j=0;j<n;j++) {
    const v=center.slice(),a=2*Math.PI*j/n;
    v[axis]+=side*length/2;v[other[0]]+=radius*Math.cos(a);v[other[1]]+=radius*Math.sin(a);vertices.push(v);
  }
  faces.push(Array.from({length:n},(_,j)=>n-1-j),Array.from({length:n},(_,j)=>n+j));
  for(let j=0;j<n;j++)faces.push([j,(j+1)%n,(j+1)%n+n,j+n]);
  model.push({name,group:'fixed',color,vertices,faces});
}
if (variant !== 'efg216') {
  const info=variantInfo[variant];
  document.getElementById('modelsubtitle').textContent=info.title+' · Educational prototype';
  document.getElementById('modelnote').textContent='Illustrative geometry. Consult the manufacturer for the applicable operating manual and rated capacity.';
  document.getElementById('openmanual').hidden=true;
  const source=document.getElementById('modelsource');
  source.hidden=false;source.href=info.source;
  const descriptions=[
    'The overhead guard surrounds the operator position and supports the roof.',
    'The mast guides the fork carriage as the hydraulic lift system raises and lowers it.',
    'The seat supports the operator at the controls.',
    'The steering wheel commands the rear steering system.',
    'The display presents operating information and warnings.',
    'The lift controls command lifting, lowering and mast tilt.',
    'The fork arms support the load.',
    'The carriage carries the fork arms along the mast.',
    'The drive system delivers power to the front wheels.',
    'The emergency control interrupts truck operation.',
    'The rear coupling provides a towing connection where fitted.',
    'The side cover provides access to the power compartment.',
    'The rear counterweight helps balance the load at the forks.',
    'The rear axle supports and steers the rear wheels.',
    'The chassis supports the principal truck assemblies.',
    'The traction battery supplies electrical energy to the drive and lift systems.',
    'The hydraulic system supplies pressure for lifting and tilting.',
    'The operator platform provides a footwell and access to the seat.',
    'The brake pedal commands service braking.',
    'The travel pedal commands vehicle speed.'
  ];
  manualData.assemblies.forEach((a,i)=>{a.description=descriptions[i]||a.description;a.pages=[]});
  manualData.subassemblies=[];
  if (variant==='efg550') {
    // Broader chassis and rear body represent the heavy electric class.
    for(let i=model.length-1;i>=0;i--)if(/^Roof slat /.test(model[i].name))model.splice(i,1);
    boxPart('Roof canopy',[0,0,2.38],[1.50,1.34,.07],[.095,.12,.14]);
    for(let x of [-.57,0,.57])boxPart('Roof canopy rib',[x,0,2.425],[.045,1.26,.035],[.16,.19,.21]);
    for (const p of model) {
      const n=p.name.toLowerCase();
      p.vertices=p.vertices.map(([x,y,z])=>[
        x+(x>.35?(x-.35)*.20:0), y*1.20, z*(/mast|guard|roof/.test(n)?1.08:1.04)
      ]);
    }
  } else {
    // Remove electric traction and battery internals before adding the diesel powertrain.
    const remove=/battery tray|battery module|battery terminal|battery connector|traction motor|motor stator|motor rotor|motor shaft|motor cooling|stator winding|motor bearing|reduction gear|drive output|brake disc|brake caliper/;
    for(let i=model.length-1;i>=0;i--)if(remove.test(model[i].name.toLowerCase()))model.splice(i,1);
    manualData.assemblies[11].name='Engine cover';
    manualData.assemblies[15].description='The diesel model does not use a traction battery. A starter battery may be fitted.';
    addVariantPart('Diesel engine','Powertrain','The diesel engine converts fuel energy into rotation to drive the hydraulic pumps. The block and head are illustrative.');
    addVariantPart('Diesel cooling system','Powertrain','The radiator and fan remove heat from the engine coolant.');
    addVariantPart('Diesel exhaust system','Powertrain','The exhaust system carries combustion gases away from the engine. The muffler reduces exhaust noise.');
    addVariantPart('Diesel fuel system','Powertrain','The fuel tank stores diesel and supplies the engine through the fuel system.');
    addVariantPart('Hydrostatic transmission','Powertrain','A variable displacement pump supplies hydraulic power to the drive motors. The illustrated units show the principle of hydrostatic drive.');
    const iron=[.11,.14,.16],steel=[.30,.35,.38],dark=[.045,.055,.065],bronze=[.42,.23,.07];
    boxPart('Diesel engine',[.16,0,.83],[.65,.49,.36],iron);
    boxPart('Diesel engine',[.16,0,1.04],[.68,.48,.12],steel);
    boxPart('Diesel engine',[.16,0,.61],[.55,.40,.12],dark);
    for(let i=0;i<4;i++)boxPart('Diesel engine',[-.09+i*.16,0,1.12],[.11,.36,.06],iron);
    boxPart('Diesel cooling system',[.65,0,.92],[.10,.62,.52],dark);
    for(let i=0;i<8;i++)boxPart('Diesel cooling system',[.71,0,.70+i*.06],[.035,.55,.018],steel);
    cylinderPart('Diesel cooling system',[.55,0,.94],.18,.07,0,steel);
    cylinderPart('Diesel exhaust system',[.32,.37,1.02],.10,.47,0,iron);
    cylinderPart('Diesel exhaust system',[.49,.37,1.28],.035,.51,2,dark);
    cylinderPart('Diesel exhaust system',[.94,.48,1.63],.045,1.04,2,dark);
    boxPart('Diesel exhaust system',[.96,.48,2.15],[.16,.10,.055],iron);
    boxPart('Diesel cooling system',[1.105,0,.96],[.025,.72,.32],dark);
    for(let i=0;i<6;i++)boxPart('Diesel cooling system',[1.123,0,.83+i*.05],[.022,.65,.014],steel);
    boxPart('Diesel fuel system',[.13,-.48,.69],[.53,.18,.27],iron);
    cylinderPart('Diesel fuel system',[.26,-.55,.86],.05,.06,2,bronze);
    cylinderPart('Hydrostatic transmission',[-.29,0,.66],.16,.28,0,steel);
    for(let y of [-.43,.43])cylinderPart('Hydrostatic transmission',[-.61,y,.38],.13,.27,1,iron);
  }
  const originalDetailedAssemblyId=detailedAssemblyId;
  detailedAssemblyId=p=>{
    const exact=variantParts.get(p.name);
    if(exact)return exact;
    if(variant==='dfg435s'&&/battery/.test(p.name.toLowerCase()))return 12;
    return originalDetailedAssemblyId(p);
  };
}
