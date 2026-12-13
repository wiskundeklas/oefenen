/* ---------- knoppen om mee te spelen: breuken plus ---------- */
const FILM=b=>filmW(b,{id:'_QSmg2zIZxE',title:'Rekenen – Breuken, plus en min',credit:'Filmpje: "Rekenen – Breuken, plus en min" van WisWereld (CC BY).'});
const WID={
  gelijk:b=>frStep(b,[[frPlan(1,5,3,5,'+'),''],[frPlan(2,7,3,7,'+'),''],[frPlan(3,8,4,8,'+'),'']]),
  past:b=>frStep(b,[[frPlan(1,3,1,6,'+'),''],[frPlan(1,4,3,8,'+'),''],[frPlan(2,5,3,10,'+'),'']]),
  rest:b=>frStep(b,[[frPlan(1,3,1,5,'+'),''],[frPlan(1,4,1,3,'+'),''],[frPlan(1,3,1,7,'+'),'']]),
  gemengd:b=>frStep(b,[[mixPlan(1,2,5,4,1,5,'+'),'Dezelfde noemer.'],[mixPlan(6,1,4,2,2,4,'+'),'Dezelfde noemer.'],[mixPlan(2,1,8,3,1,4,'+'),'Kleine noemer wordt de grote.'],[mixPlan(8,1,3,2,1,6,'+'),'Kleine noemer wordt de grote.'],[mixPlan(2,1,3,1,1,2,'+'),'Noemers keer elkaar.']]),
  film:FILM};
