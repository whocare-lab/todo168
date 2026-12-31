// 在展覽裡打開作品。上方固定有「回到深海」，手機的返回手勢也能關閉
export function reader(box,labels,changed){
 // Claude 的私人預覽不允許內嵌其他網站，只能另開分頁
 const inside=!/claude/.test(location.hostname);
 const back=box.querySelector('button'),name=box.querySelector('b'),out=box.querySelector('a');
 let frame,from,pushed=false;
 function close(){
  if(!frame)return;
  frame.remove();frame=null;
  box.hidden=true;
  document.documentElement.style.overflow='';
  document.querySelector('main').inert=false;
  changed(false);
  from?.focus({preventScroll:true});
 }
 back.onclick=()=>pushed?history.back():close();
 addEventListener('popstate',()=>{pushed=false;close()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&frame)back.click()});
 return{open(e,url,title){
  if(!inside||e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();
  from=e.currentTarget;
  back.textContent=labels().back;out.textContent=labels().out;out.href=url;name.textContent=title;
  frame=document.createElement('iframe');
  frame.title=title;frame.allow='autoplay; fullscreen; clipboard-write';frame.src=url;
  box.append(frame);
  box.hidden=false;
  document.documentElement.style.overflow='hidden';
  document.querySelector('main').inert=true;
  // iframe 內的瀏覽也會寫進歷史，所以只在開啟時加一筆
  try{history.pushState({work:1},'');pushed=true}catch{}
  changed(true);
  back.focus();
 }};
}
