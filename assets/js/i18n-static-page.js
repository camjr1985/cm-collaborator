/* Only for explicitly marked, trusted static documentation. Never load on user-content surfaces. */
(function () {
  "use strict";
  function start() {
    const root=document.querySelector('[data-cm-static-page]');
    if(!root||!window.CMUI)return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){return n.parentElement.closest('script,style,pre,code,.no-i18n,input,textarea')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});
    let node;while((node=walker.nextNode()))node.nodeValue=window.CMUI.text(node.nodeValue);
    document.title=window.CMUI.text(document.title);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
