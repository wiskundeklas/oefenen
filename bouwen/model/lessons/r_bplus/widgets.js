/* ---------- knoppen om mee te spelen: breuken optellen ---------- */
const WID={
  gelijk:b=>frStep(b,[[frPlan(1,5,2,5,'+'),'Gelijke noemers.'],[frPlan(2,8,4,8,'+'),'Daarna vereenvoudigen.'],[frPlan(3,4,3,4,'+'),'Meer dan 1 hele.']]),
  ongelijk:b=>frStep(b,[[frPlan(1,3,1,2,'+'),''],[frPlan(2,5,3,10,'+'),''],[frPlan(6,15,4,5,'+'),'Een grotere som.']]),
  helen:b=>frStep(b,[[mixPlan(1,1,4,2,2,4,'+'),''],[mixPlan(1,3,4,2,2,4,'+'),'Meer dan 1 hele bij de breuken.'],[mixPlan(2,1,2,1,1,4,'+'),'Verschillende noemers.']]),
  film:b=>filmW(b,{id:'_QSmg2zIZxE',title:'Rekenen – Breuken, plus en min',credit:'Filmpje: "Rekenen – Breuken, plus en min" van WisWereld (CC BY).'})};
