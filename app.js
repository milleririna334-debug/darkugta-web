// Firebase конфиг (замени на свой)
const firebaseConfig = {
  apiKey: "API_KEY",
  authDomain: "PROJECT_ID.firebaseapp.com",
  databaseURL: "https://PROJECT_ID-default-rtdb.firebaseio.com",
  projectId: "PROJECT_ID",
  storageBucket: "PROJECT_ID.appspot.com",
  messagingSenderId: "SENDER_ID",
  appId: "APP_ID"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// Вход / регистрация
function login(){
    const username = document.getElementById('username').value.trim();
    if(!username) return alert('Введите имя');
    localStorage.setItem('darkugta_user', username);
    window.location = 'chat.html';
    db.ref('users/'+username).once('value', snap=>{
        if(!snap.exists()){
            db.ref('users/'+username).set({stars:0,premium:false,anon:null,nfts:[]});
        }
    });
}

// Пользователь
const user = localStorage.getItem('darkugta_user');
if(!user && window.location.pathname!='/index.html') window.location='index.html';

const messagesDiv = document.getElementById('messages');
const userRef = db.ref('users/' + user);

// Чат
if(messagesDiv){
    function sendMessage(){
        const text = document.getElementById('msgInput').value.trim();
        if(!text) return;
        db.ref('messages').push({user,text,time:Date.now()});
        document.getElementById('msgInput').value='';
    }

    db.ref('messages').on('value', snap=>{
        messagesDiv.innerHTML='';
        snap.forEach(child=>{
            const m = child.val();
            const div = document.createElement('div');
            div.className='msg';
            div.innerHTML=`<b>${m.user}:</b> ${m.text}`;
            messagesDiv.appendChild(div);
        });
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    });

    function goDashboard(){ window.location='dashboard.html'; }
}

// Панель пользователя
if(userRef){
    userRef.on('value', snap=>{
        const data = snap.val();
        if(document.getElementById('username')) document.getElementById('username').innerText=user;
        if(document.getElementById('stars')) document.getElementById('stars').innerText=data.stars||0;
        if(document.getElementById('premium')) document.getElementById('premium').innerText=data.premium?'Да':'Нет';
        if(document.getElementById('anon')) document.getElementById('anon').innerText=data.anon||'Нет';
        if(document.getElementById('nfts')) document.getElementById('nfts').innerText=(data.nfts||[]).join(', ');
    });
}

function buyPremium(){ userRef.update({premium:true}); }
function buyStars(){ userRef.transaction(u=>{if(u) u.stars=(u.stars||0)+100; return u;}); }
function buyAnon(){ userRef.update({anon:'anon-'+Math.floor(Math.random()*100000)}); }
function buyNFT(){ 
    const nft = document.getElementById('nftInput').value.trim();
    if(!nft) return;
    userRef.child('nfts').push(nft);
    document.getElementById('nftInput').value='';
}
function backToChat(){ window.location='chat.html'; }
