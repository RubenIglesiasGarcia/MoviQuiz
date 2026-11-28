import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
for(const path of ['index.html','cast-receiver.html','cast-test.html']){
 test(path+' installs Object.hasOwn only when missing, before other scripts',()=>{
  const html=readFileSync(new URL('../public/'+path,import.meta.url),'utf8');
  const m=html.match(/<script id="mq-browser-compat">([\s\S]*?)<\/script>/);
  assert.ok(m);assert.equal(html.indexOf('<script'),m.index);
  const context=vm.createContext({});
  vm.runInContext('delete Object.hasOwn;',context);
  vm.runInContext(m[1],context);
  assert.equal(vm.runInContext("Object.hasOwn({a:1},'a') && !Object.hasOwn({},'toString') && Object.hasOwn(Object.assign(Object.create(null),{a:1}),'a') && Object.hasOwn('x',0)",context),true);
  assert.equal(vm.runInContext("try{Object.hasOwn(null,'x');false}catch(e){e instanceof TypeError}",context),true);
  assert.equal(vm.runInContext("Object.getOwnPropertyDescriptor(Object,'hasOwn').enumerable",context),false);
  vm.runInContext('var original=Object.hasOwn;',context);
  vm.runInContext(m[1],context);
  assert.equal(vm.runInContext('original===Object.hasOwn',context),true);
 });
}
