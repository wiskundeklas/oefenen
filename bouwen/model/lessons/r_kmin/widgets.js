/* ---------- knoppen om mee te spelen: kommagetallen min ---------- */
const WID={komma:b=>wKomma(b,[['12,35','4,5'],['8','2,75'],['15,6','3,25']],'−'),
  lenen:b=>cijfStep(b,[[subDec('8,2','3,7'),'Lenen over de komma.'],[subDec('12,5','4,35'),'Vul aan met een 0.'],[subDec('7,25','2,6'),'']]),
  nul:b=>cijfStep(b,[[subDec('10','3,25'),'10 = 10,00. Lenen over de nullen.'],[subDec('20','13,45'),'Je betaalt met € 20. Het kost € 13,45.'],[subDec('5','1,8'),'5 = 5,0.']])};
