/* ---------- knoppen om mee te spelen: breuken aftrekken ---------- */
const WID={
  gelijk:b=>frStep(b,[[frPlan(4,5,1,5,'−'),'Gelijke noemers.'],[frPlan(5,6,1,6,'−'),'Daarna vereenvoudigen.']]),
  ongelijk:b=>frStep(b,[[frPlan(1,2,1,3,'−'),''],[frPlan(3,4,1,8,'−'),''],[frPlan(5,6,1,4,'−'),'']]),
  helen:b=>frStep(b,[[mixPlan(2,3,5,1,1,5,'−'),'Zonder inwisselen.'],[mixPlan(3,4,7,0,6,7,'−'),'Inwisselen.'],[mixPlan(2,0,3,0,1,3,'−'),'Een heel getal min een breuk.']]),
  film:b=>filmW(b,{id:'_QSmg2zIZxE',title:'Rekenen – Breuken, plus en min',credit:'Filmpje: "Rekenen – Breuken, plus en min" van WisWereld (CC BY).'})};
