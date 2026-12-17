'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
// Test pure production functions without requiring a browser DOM.
const functions=script.slice(0,script.indexOf('function renderResolution'));
const ctx=vm.createContext({TextEncoder,console});
vm.runInContext(functions,ctx);
const run=s=>JSON.parse(JSON.stringify(vm.runInContext(s,ctx)));
assert.deepEqual(run('calcResolution(25.4,25.4,300,0).pixels'),[300,300]);
assert.deepEqual(run('calcResolution(210,297,300,3).pixels'),[2552,3579]);
assert.equal(run("calcLayout(100,100,20,20,0,0,0,'auto').count"),25);
assert.equal(run("calcLayout(100,100,200,20,0,0,0,'auto').count"),0);
assert.equal(run("calcLayout(100,50,20,40,0,0,0,'auto').count"),5);
assert.deepEqual(run('rgbToCmyk([0,0,0])'),[0,0,0,100]);
assert.deepEqual(run('rgbToCmyk([255,255,255])'),[0,0,0,0]);
assert.deepEqual(run('cmykToRgb([0,100,100,0])'),[255,0,0]);
assert.deepEqual(run('hexToRgb("#166B58")'),[22,107,88]);
assert.throws(()=>run('hexToRgb("invalid")'));
assert.ok(Math.abs(run('calcCost(100,100,2,50,10,20,25,5).total')-170.625)<1e-8);
assert.throws(()=>run('qrMatrix("x".repeat(107))'));
assert.throws(()=>run('qrMatrix("")'));
const payloads=['a','https://example.com','x'.repeat(32),'x'.repeat(53),'x'.repeat(78),'x'.repeat(106),'Hello café'];
const qr=payloads.map(text=>({text,...run('qrMatrix('+JSON.stringify(text)+')')}));
for(const r of qr){assert.equal(r.matrix.length,17+4*r.version);assert.ok(r.matrix.every(row=>row.every(x=>x===0||x===1)));}
assert.match(run('qrSvg(qrMatrix("a").matrix,40)'),/width="40mm"/);
assert.match(run('svgLayout(100,100,calcLayout(100,100,20,20,0,0,0,"auto"),0,0,0)'),/width="100mm"/);
if(process.argv.includes('--qr-json'))console.log(JSON.stringify(qr));else console.log('All calculation, SVG and QR structure tests passed.');
