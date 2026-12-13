

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const PASSWORD = process.env.ADMIN_PASSWORD || "Degistir123!";
const DB = path.join(__dirname, "visitors.json");

function records() {
  try {
    return JSON.parse(fs.readFileSync(DB, "utf8"));
  } catch {
    return [];
  }
}

function json(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8"
  });
  res.end(JSON.stringify(data));
}

const home = `<!DOCTYPE html>
<html lang="tr">
<head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>IP Test</title>
<style>
body{background:#0b1020;color:white;font-family:Arial;text-align:center;padding:30px}
main{max-width:500px;margin:50px auto;background:#17223b;padding:25px;border-radius:15px}
button{padding:13px 25px;background:#2563eb;color:white;border:0;border-radius:8px;cursor:pointer}
a{color:#60a5fa}
</style></head>
<body><main>
<h1>IP Test Paneli</h1>
<p>Selamın aleyküm nasılsın?</p>
<label><input type="checkbox" id="ok"> Aleyküm selam</label><br><br>
<button onclick="test()">El sıkışalım gel</button>
<p id="result"></p>
<p><a href="/admin">Yönetici girişi</a></p>
</main>
<script>
async function test(){
if(!document.getElementById("ok").checked){
alert("Önce onay vermelisin.");return;
}
const r=await fetch("/test",{method:"POST"});
const d=await r.json();
document.getElementById("result").textContent=
r.ok?"Test tamamlandı. IP: "+d.ip:"Test başarısız.";
}
</script></body></html>`;

const admin = `<!DOCTYPE html>
<html lang="tr">
<head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Yönetici Paneli</title>
<style>
body{background:#0b1020;color:white;font-family:Arial;padding:25px}
main{max-width:700px;margin:40px auto;background:#17223b;padding:25px;border-radius:15px}
input,button{padding:12px;border-radius:7px;margin:5px}
button{background:#2563eb;color:white;border:0;cursor:pointer}
input{background:#0b1020;color:white;border:1px solid #475569}
table{width:100%;margin-top:20px;border-collapse:collapse}
td,th{padding:12px;border-bottom:1px solid #475569;text-align:left}
</style></head>
<body><main>
<h1>Yönetici Paneli</h1>
<p>Yönetici şifreni gir.</p>
<input id="pw" type="password" placeholder="Yönetici şifresi">
<button onclick="login()">Giriş Yap</button>
<p id="msg"></p>
<div id="records"></div>
</main>
<script>
async function login(){
const r=await fetch("/admin/data",{
headers:{Authorization:"Bearer "+document.getElementById("pw").value}
});
const d=await r.json();
if(!r.ok){
document.getElementById("msg").textContent="Şifre hatalı.";
return;
}
document.getElementById("msg").textContent="Giriş başarılı!";
document.getElementById("records").innerHTML=
"<h2>Test kayıtları</h2><table><tr><th>IP</th><th>Tarih</th></tr>"+
d.map(x=>"<tr><td></td><td></td></tr>").map((row,i)=>
"<tr><td>"+d[i].ip+"</td><td>"+d[i].date+"</td></tr>"
).join("")+"</table>";
}
</script></body></html>`;

http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200, {"Content-Type":"text/html; charset=utf-8"});
    return res.end(home);
  }

  if (req.method === "GET" && req.url === "/admin") {
    res.writeHead(200, {"Content-Type":"text/html; charset=utf-8"});
    return res.end(admin);
  }

  if (req.method === "POST" && req.url === "/test") {
    const list = records();
    const entry = {
      ip: req.socket.remoteAddress || "Bilinmiyor",
      console.log("IP bağlantısı:", req.socket.remoteAddress);
console.log("Cloudflare IP:", req.headers["cf-connecting-ip"] ? "Mevcut" : "Yok");
    date: new Date().toLocaleString("tr-TR")
    };
    list.push(entry);
    fs.writeFileSync(DB, JSON.stringify(list, null, 2));
    return json(res, 200, entry);
  }

  if (req.method === "GET" && req.url === "/admin/data") {
    if (req.headers.authorization !== "Bearer " + PASSWORD) {
      return json(res, 401, {error:"Yetkisiz"});
    }
    return json(res, 200, records());
  }

  res.writeHead(404);
  res.end("Bulunamadı");
}).listen(PORT, "0.0.0.0", () => {
  console.log("Site: http://localhost:" + PORT);
});
