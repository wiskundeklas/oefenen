/* ---------- knoppen om mee te spelen: kommagetallen plus ---------- */
const WID={komma:b=>wKomma(b,[['12,35','4,5'],['8','2,75'],['3,6','15,25']],'+'),
  plus:b=>cijfStep(b,[[addDec('3,7','4,5'),'Komma onder komma.'],[addDec('12,35','4,8'),'Vul aan met een 0.'],[addDec('8','2,75'),'Een heel getal: 8 = 8,00.']]),
  echt:b=>cijfStep(b,[[addDec('2,85','1,75'),'Een broodje van € 2,85 en een drankje van € 1,75.'],[addDec('1,35','0,9'),'Een plank van 1,35 meter en een plank van 0,9 meter.'],[addDec('1,25','0,8'),'1,25 kilo appels en 0,8 kilo peren.']])};
