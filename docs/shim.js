// Γέφυρα: ό,τι στο claude.ai έδινε το claude.use(), εδώ το δίνει το Firebase.
// db: κοινή βάση Firestore (ίδια μέθοδοι doc/collection/onSnapshot/add/set/delete), λειτουργεί και χωρίς σύνδεση.
// Σύνδεση με email και κωδικό· μόνο τα email του config.js έχουν πρόσβαση (το επιβάλλουν οι κανόνες firestore.rules).
(function(){
  var C=window.FAMILY_COST_CONFIG||{}, cfg=C.firebase||{};
  var allowed=(C.allowedEmails||[]).map(function(e){return String(e).toLowerCase()});
  var ready=!!(cfg.apiKey&&cfg.projectId&&window.firebase);
  var dbPromise=null;

  function css(){
    var s=document.createElement("style");
    s.textContent=".gate{position:fixed;inset:0;z-index:50;background:var(--bg,#f3f5f4);color:var(--ink,#18221f);display:grid;place-items:center;"+
      "padding:max(16px,env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) max(16px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));font-family:var(--body,system-ui)}"+
      ".gate .box{width:100%;max-width:360px;background:var(--surface,#fff);border:1px solid var(--line,#dbe2df);border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:12px}"+
      ".gate h1{font-family:var(--display,system-ui);font-size:1.4rem;margin:0}.gate p{margin:0;color:var(--muted,#5d6b66);font-size:.9rem}"+
      ".gate input{font:inherit;font-size:16px;color:inherit;background:var(--bg,#f3f5f4);border:1px solid var(--line,#dbe2df);border-radius:10px;padding:11px 12px;width:100%}"+
      ".gate button{font:inherit;cursor:pointer;border-radius:10px;padding:11px 12px;border:1px solid var(--line,#dbe2df);background:var(--surface,#fff);color:inherit}"+
      ".gate .pri{background:var(--accent,#1f6f5c);color:var(--accent-ink,#fff);border-color:var(--accent,#1f6f5c);font-weight:600}"+
      ".gate .link{border:0;background:none;padding:4px;color:var(--accent,#1f6f5c);font-size:.88rem}"+
      ".gate .msg{font-size:.88rem;min-height:1.2em}.gate .msg.err{color:var(--warn,#b4541b)}";
    document.head.appendChild(s);
  }
  function el(t,a,txt){var e=document.createElement(t);for(var k in a)e.setAttribute(k,a[k]);if(txt)e.textContent=txt;return e}

  function gate(auth){
    return new Promise(function(done){
      css();
      var g=el("div",{"class":"gate"}),b=el("form",{"class":"box",novalidate:""});
      var h=el("h1",{},"Κοινά Έξοδα"),p=el("p",{},"Συνδέσου με το email σου. Την πρώτη φορά πάτα «Νέος λογαριασμός».");
      var em=el("input",{type:"email",autocomplete:"username",placeholder:"Email",id:"gEmail"});
      var pw=el("input",{type:"password",autocomplete:"current-password",placeholder:"Κωδικός (τουλάχιστον 6 χαρακτήρες)",id:"gPass"});
      var go=el("button",{type:"submit","class":"pri"},"Σύνδεση");
      var nu=el("button",{type:"button"},"Νέος λογαριασμός");
      var fg=el("button",{type:"button","class":"link"},"Ξέχασα τον κωδικό");
      var msg=el("div",{"class":"msg",role:"status"});
      b.append(h,p,em,pw,go,nu,fg,msg);g.appendChild(b);document.body.appendChild(g);
      function say(t,err){msg.textContent=t;msg.className="msg"+(err?" err":"")}
      function err(e){var c=e&&e.code||"";
        if(/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c))return "Λάθος email ή κωδικός.";
        if(/email-already-in-use/.test(c))return "Υπάρχει ήδη λογαριασμός με αυτό το email. Πάτα «Σύνδεση».";
        if(/weak-password/.test(c))return "Ο κωδικός θέλει τουλάχιστον 6 χαρακτήρες.";
        if(/invalid-email/.test(c))return "Το email δεν είναι σωστό.";
        if(/network/.test(c))return "Δεν υπάρχει σύνδεση στο ίντερνετ.";
        if(/too-many/.test(c))return "Πολλές προσπάθειες. Δοκίμασε ξανά σε λίγο.";
        return "Κάτι πήγε στραβά ("+c+").";}
      function check(){var e=em.value.trim().toLowerCase();
        if(allowed.length&&allowed.indexOf(e)<0){say("Αυτό το email δεν έχει πρόσβαση στην εφαρμογή.",true);return null}return e}
      b.addEventListener("submit",function(ev){ev.preventDefault();var e=check();if(!e)return;say("Σύνδεση…");
        auth.signInWithEmailAndPassword(e,pw.value).catch(function(x){say(err(x),true)})});
      nu.onclick=function(){var e=check();if(!e)return;say("Δημιουργία λογαριασμού…");
        auth.createUserWithEmailAndPassword(e,pw.value).catch(function(x){say(err(x),true)})};
      fg.onclick=function(){var e=check();if(!e)return;
        auth.sendPasswordResetEmail(e).then(function(){say("Σου στείλαμε email για νέο κωδικό.")}).catch(function(x){say(err(x),true)})};
      var off=auth.onAuthStateChanged(function(u){if(u){off();g.remove();done(u)}});
    });
  }

  function getDb(){
    if(dbPromise)return dbPromise;
    if(!ready){
      dbPromise=new Promise(function(){
        var show=function(){css();var g=el("div",{"class":"gate"}),b=el("div",{"class":"box"});
          b.append(el("h1",{},"Κοινά Έξοδα"),el("p",{},"Η εφαρμογή δεν έχει ρυθμιστεί ακόμη (λείπουν οι ρυθμίσεις Firebase στο config.js)."));
          g.appendChild(b);document.body.appendChild(g)};
        document.body?show():document.addEventListener("DOMContentLoaded",show);
      });
      return dbPromise;
    }
    var app=firebase.initializeApp(cfg), auth=firebase.auth(), fs=firebase.firestore();
    fs.enablePersistence({synchronizeTabs:true}).catch(function(){});
    window.claude.account={
      email:function(){return auth.currentUser&&auth.currentUser.email||""},
      signOut:function(){return auth.signOut().then(function(){location.reload()})}
    };
    dbPromise=new Promise(function(resolve){
      var start=function(){
        var off=auth.onAuthStateChanged(function(u){off();
          (u?Promise.resolve(u):gate(auth)).then(function(){resolve(fs)});
        });
      };
      document.body?start():document.addEventListener("DOMContentLoaded",start);
    });
    return dbPromise;
  }

  window.claude={use:function(n){return n==="db"?getDb():Promise.resolve(null)}};
  if("serviceWorker" in navigator&&location.protocol==="https:")
    window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});
})();
