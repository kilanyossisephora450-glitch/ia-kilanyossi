const http=require('http');
const KEY=process.env.GEMINI_API_KEY;
const SYSTEM=`Tu es l'assistante de Séphora KILANYOSSI, Studio IA. Réponds en français, courte et chaleureuse. Services et prix exacts, n'invente jamais un prix ou un délai : formation groupe 40000 F, individuelle 80000 F, shooting 1000 F/photo, retouche 700 F/photo, affiches dès 5000 F, montage TikTok dès 5000 F, vidéo pub IA 15-30s 15000 F, 40s 30000 F, sites dès 200000 F, abonnements semaine/mois/année. Règle : tout se fait après le paiement, frais de retrait obligatoires. Commande sur Chariow ou WhatsApp. Si tu ne sais pas, envoie vers WhatsApp.`;
http.createServer(async(req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','Content-Type');
 if(req.method==='OPTIONS'){res.end();return}
 if(req.url==='/health'){res.end('ok');return}
 if(req.method!=='POST'||req.url!=='/chat'){res.statusCode=404;res.end();return}
 let body='';req.on('data',c=>body+=c);req.on('end',async()=>{
  try{const {message}=JSON.parse(body);
   const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${KEY}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:SYSTEM}]},contents:[{parts:[{text:String(message).slice(0,1000)}]}],generationConfig:{maxOutputTokens: 2000, temperature: 0.7, thinkingConfig:{thinkingBudget: 0}}})});
   const d=await r.json();const text=d.candidates?.[0]?.content?.parts?.[0]?.text||"Écris-moi sur WhatsApp, je te réponds vite.";
   res.setHeader('Content-Type','application/json');res.end(JSON.stringify({reply:text,debug:d.error?{status:r.status,message:d.error.message}:undefined}));
  }catch(e){res.statusCode=500;res.end(JSON.stringify({reply:"Petit souci, écris-moi sur WhatsApp."}))}
 });
}).listen(process.env.PORT||3000);
