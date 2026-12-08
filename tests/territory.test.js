import {test} from 'node:test';
import assert from 'node:assert/strict';
import {branchTerritory,selectBranches} from '../assets/model.js';
import {BRANCHES,TERRITORIES} from '../assets/data.js';
import {branchCard} from '../assets/cards.js';

test('la farmacia de la captura muestra departamento, municipio y distrito propios',()=>{
  assert.deepEqual(branchTerritory(TERRITORIES,BRANCHES.find(b=>b.codigo==='E10F1245')),{department:'Usulután',municipality:'Usulután Este',district:'Usulután'});
});
test('el municipio se obtiene del catálogo territorial incluso si el registro contiene otro',()=>{
  const branch={departamento:'La Libertad',municipio:'La Libertad Este',distrito:'Santa Tecla'};
  assert.deepEqual(branchTerritory(TERRITORIES,branch),{department:'La Libertad',municipality:'La Libertad Sur',district:'Santa Tecla'});
});
test('los distritos homónimos se resuelven dentro de su departamento',()=>{
  assert.equal(branchTerritory(TERRITORIES,{departamento:'Morazán',distrito:'San Fernando'}).municipality,'Morazán Norte');
  assert.equal(branchTerritory(TERRITORIES,{departamento:'Chalatenango',distrito:'San Fernando'}).municipality,'Chalatenango Norte');
});

test('las sucursales de El Encuentro quedan en Sonsonate Centro sin atribuirles un distrito',()=>{
  const central=TERRITORIES.flatMap(zone=>zone.departamentos).find(d=>d.nombre==='Sonsonate').municipios.find(m=>m.nombre==='Sonsonate Centro');
  const scope={department:'Sonsonate',municipality:central.nombre,districts:central.distritos,status:'ACTIVO'};
  for(const code of ['E10F3612','E10F1115']){
    const branch=BRANCHES.find(b=>b.codigo===code);
    assert.equal(branch.distrito,null);
    assert.deepEqual(branchTerritory(TERRITORIES,branch),{department:'Sonsonate',municipality:'Sonsonate Centro',district:'Distrito pendiente de verificar'});
    assert.deepEqual(selectBranches([branch],scope),[branch]);
    for(const district of central.distritos)assert.deepEqual(selectBranches([branch],{...scope,district}),[]);
    assert.deepEqual(selectBranches([branch],{...scope,municipality:'Sonsonate Oeste',districts:['Acajutla']}),[]);
    assert.deepEqual(selectBranches([branch],{...scope,status:'RETIRADO'}),[]);
    assert.match(branchCard(branch,0),/Distrito pendiente de verificar/);
  }
});

test('Plaza Merliot pertenece al distrito Santa Tecla, La Libertad Sur',()=>{
  const branch=BRANCHES.find(b=>b.codigo==='E10F2255');
  assert.deepEqual(branchTerritory(TERRITORIES,branch),{department:'La Libertad',municipality:'La Libertad Sur',district:'Santa Tecla'});
  assert.deepEqual(selectBranches([branch],{department:'La Libertad',municipality:'La Libertad Sur',districts:['Santa Tecla'],district:'Santa Tecla'}),[branch]);
  assert.deepEqual(selectBranches([branch],{department:'La Libertad',municipality:'La Libertad Costa',districts:['Chiltiupán']}),[]);
  assert.match(branchCard(branch,0),/SANTA TECLA/);
});
