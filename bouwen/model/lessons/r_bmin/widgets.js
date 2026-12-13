/* ---------- knoppen om mee te spelen: breuken min ---------- */
const FILM=b=>filmW(b,{id:'_QSmg2zIZxE',title:'Rekenen – Breuken, plus en min',credit:'Filmpje: "Rekenen – Breuken, plus en min" van WisWereld (CC BY).'});
const WID={
  gelijk:b=>frStep(b,[[frPlan(4,5,1,5,'−'),''],[frPlan(5,7,2,7,'−'),''],[frPlan(7,8,3,8,'−'),'']]),
  past:b=>frStep(b,[[frPlan(5,6,1,3,'−'),''],[frPlan(3,4,1,8,'−'),''],[frPlan(7,10,2,5,'−'),'']]),
  rest:b=>frStep(b,[[frPlan(1,3,1,5,'−'),''],[frPlan(1,2,1,3,'−'),''],[frPlan(3,4,2,5,'−'),'']]),
  gemengd:b=>frStep(b,[[mixPlan(5,3,4,2,1,4,'−'),'Dezelfde noemer.'],[mixPlan(8,1,2,2,1,6,'−'),'Andere noemers, geen rest.'],[mixPlan(4,2,3,1,1,4,'−'),'Andere noemers, met rest.']]),
  wissel:b=>frStep(b,[[mixPlan(3,1,4,1,3,4,'−'),'De breuk bovenaan is te klein.'],[mixPlan(5,2,7,2,6,7,'−'),''],[mixPlan(2,0,3,0,1,3,'−'),'Een heel getal min een breuk.']]),
  film:FILM};
