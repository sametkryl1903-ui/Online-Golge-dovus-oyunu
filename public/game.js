const $ = id => document.getElementById(id);
let socket, myId, players = [], held = {};
function setStatus(t){$("status").textContent=t;}
function connect(code){
  const url=window.GAME_SERVER_URL;
  if(!url){setStatus("Henüz çevrimiçi sunucu adresi ayarlanmadı. Önce sunucuyu kuracağız.");return;}
  socket=new WebSocket(url);
  socket.onopen=()=>socket.send(JSON.stringify({type:"join",room:code}));
  socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==="joined"){myId=m.id;$("lobby").hidden=true;$("game").hidden=false;setStatus("Bağlandı");}if(m.type==="state"){players=m.players;draw();}if(m.type==="error")setStatus(m.message);};
  socket.onerror=()=>setStatus("Bağlantı hatası.");socket.onclose=()=>setStatus("Bağlantı kapandı.");
}
$("create").onclick=()=>{const code=Math.random().toString(36).slice(2,7).toUpperCase();$("room").value=code;connect(code);setStatus("Oda kodun: "+code);};
$("join").onclick=()=>connect($("room").value.trim().toUpperCase());
function sendInput(){if(socket?.readyState===1)socket.send(JSON.stringify({type:"input",left:!!held.left,right:!!held.right,hit:!!held.hit}));}
document.querySelectorAll("[data-key]").forEach(b=>{const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();held[k]=true;sendInput();};["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>{held[k]=false;sendInput();}));});
function draw(){const c=$("arena"),x=c.getContext("2d");x.clearRect(0,0,c.width,c.height);x.fillStyle="#454a54";x.fillRect(0,330,800,90);players.forEach((p,i)=>{x.save();x.translate(p.x,p.y);x.fillStyle="#030406";x.beginPath();x.arc(0,-48,23,0,Math.PI*2);x.fill();x.fillRect(-18,-27,36,70);x.fillRect(-25,35,15,38);x.fillRect(10,35,15,38);x.restore();});const me=players.find(p=>p.id===myId),op=players.find(p=>p.id!==myId);$("hp1").style.width=(me?.hp??100)+"%";$("hp2").style.width=(op?.hp??100)+"%";}
setInterval(sendInput,80);