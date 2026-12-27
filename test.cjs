const vm=require('vm'),fs=require('fs'),assert=require('assert/strict'),{stripTypeScriptTypes}=require('node:module');
let handler,paid=0,reserved=0,on=false,pilot=true,quota=true,auth=true,providerReply={action:{name:'create_plate',args:{length:300,width:200,thickness:3,material:'Aço carbono'}},question:''},providerBody;
const env={SUPABASE_URL:'https://test.example',SUPABASE_SERVICE_ROLE_KEY:'service',SUPABASE_ANON_KEY:'anon',RADAR_OPENAI_API_KEY:'fake'};
const ans=(d,status=200)=>new Response(JSON.stringify(d),{status});
const fetch=async(u,opts)=>{
 if(u.includes('/auth/v1/user'))return auth?ans({id:'11111111-1111-1111-1111-111111111111'}):ans({},401);
 if(u.includes('furcin_ai_config?'))return ans([{enabled:on,text_enabled:true,model:'test'}]);
 if(u.endsWith('furcin_ai_check_pilot'))return ans(pilot);
 if(u.endsWith('estrutura_ai_reserve_v43')){reserved++;return ans(quota?'22222222-2222-2222-2222-222222222222':null);}
 if(u.includes('estrutura_ai_usage_v43?'))return ans({});
 if(u==='https://api.openai.com/v1/responses'){
  paid++;providerBody=JSON.parse(opts.body);assert.equal(providerBody.store,false);assert.equal(providerBody.max_output_tokens,600);
  assert.equal(providerBody.text.format.strict,true);assert.equal(providerBody.text.format.schema.properties.action.anyOf.length,29);
  return ans({status:'completed',usage:{input_tokens:10,output_tokens:5},output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(providerReply)}]}]});
 }
 throw Error(u);
};
const source=fs.readFileSync('review/440/backend/supabase/functions/estrutura-ia-v44/index.ts','utf8');
vm.runInNewContext(stripTypeScriptTypes(source),{Deno:{env:{get:k=>env[k]},serve:h=>handler=h},fetch,Response,Request,AbortSignal,TextDecoder,Uint8Array,console});
const call=(body,{token=true,origin='https://henriquefurcin-cell.github.io'}={})=>handler(new Request('https://test.example/functions/v1/estrutura-ia-v44',{method:'POST',headers:{origin,'content-type':'application/json',...(token?{authorization:'Bearer test.token.example'}:{})},body:JSON.stringify(body)}));
const body={action:'interpret',protocol:'estrutura-tools-44',prompt:'faça uma chapa de trezentos por duzentos com 3 milímetros',context:{total:0,selected:[],pieces:[],selectedCount:0}};
(async()=>{
 let r=await call({action:'status'},{token:false});assert.equal(r.status,401);
 r=await call(body,{origin:'https://bad.example'});assert.equal(r.status,403);
 r=await call({action:'status'});assert.deepEqual(await r.json(),{ready:false,protocol:'estrutura-tools-44'});
 r=await call(body);assert.equal(r.status,403);assert.equal(paid,0);
 on=true;pilot=false;r=await call(body);assert.equal(r.status,403);pilot=true;
 r=await call({action:'status'});assert.equal((await r.json()).ready,true);
 r=await call({...body,protocol:'incorrect'});assert.equal(r.status,400);assert.equal(reserved,0);
 quota=false;r=await call(body);assert.equal(r.status,429);assert.equal(paid,0);quota=true;
 auth=false;r=await call(body);assert.equal(r.status,401);auth=true;
 r=await call(body);assert.equal(r.status,200);assert.deepEqual(await r.json(),{protocol:'estrutura-tools-44',...providerReply});
 const input=JSON.parse(providerBody.input[1].content);assert.equal(input.contexto.selectedCount,0);
 providerReply={action:null,question:'Qual a espessura?'};r=await call(body);assert.equal(r.status,200);assert.equal((await r.json()).question,'Qual a espessura?');
 providerReply={action:{name:'execute_code',args:{code:'alert(1)'}},question:''};r=await call(body);assert.equal(r.status,502);
 providerReply={action:{name:'create_plate',args:{length:'300',width:200,thickness:3,material:'Aço carbono'}},question:''};r=await call(body);assert.equal(r.status,502);
 providerReply={action:{name:'rotate',args:{axis:'z',angle:500}},question:''};r=await call(body);assert.equal(r.status,502);
 assert.equal(paid,5);assert.equal(reserved,6);
 console.log('PASS: status/protocol, JWT, pilot, origin, shared quota, strict schema, validated tool or question, invalid provider outputs rejected. No real model calls.');
})().catch(e=>{console.error(e);process.exit(1);});
