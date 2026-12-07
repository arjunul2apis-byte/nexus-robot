const toast = document.getElementById('toast');
let toastTimer;
function notify(message){
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.classList.remove('show'),2600);
}
document.getElementById('followBtn').addEventListener('click',()=>notify('Follow mode will be available after safe robot connection is implemented.'));
document.getElementById('voiceBtn').addEventListener('click',()=>notify('Voice assistant is planned for the next development phase.'));
document.getElementById('stopBtn').addEventListener('click',()=>notify('Dashboard demo only: no robot is connected, so no command was sent.'));
document.getElementById('connectBtn').addEventListener('click',()=>{
  const address = document.getElementById('robotAddress').value.trim();
  if(!address){notify('Enter the robot address first.');return;}
  notify('Connection testing will be implemented after the ESP32 communication API is ready.');
});
document.querySelectorAll('.nav-item').forEach(button=>{
  button.addEventListener('click',()=>{
    document.querySelectorAll('.nav-item').forEach(item=>item.classList.remove('active'));
    button.classList.add('active');
    if(button.dataset.tab!=='Home') notify(button.dataset.tab+' screen will be built in a later phase.');
  });
});
if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
