/* Free text stays in the current tab. Never include it in URLs or reading markers. */
(() => {
  const fallback = new Map();
  const prefix = 'biocs-response-v1:';
  const ratings = ['','low','medium','high'];
  const initial = '回答只保存在此标签页。文本不会自动评分，已读标记单独记录。';
  function load(chapter) {
    let item;
    const key=prefix+chapter.id;
    if (fallback.has(key)) item=fallback.get(key);
    else try { item=JSON.parse(sessionStorage.getItem(key)); } catch (_) {}
    if (!item || item.prompt!==chapter.check[0] || typeof item.text!=='string' ||
        item.text.length>2000 || !ratings.includes(item.rating)) return null;
    if (item.locked===true && (!item.rating || !item.text.trim())) return null;
    return item;
  }
  function attach(section,chapter) {
    if (!section) return;
    const key=prefix+chapter.id;
    const input=section.querySelector('[data-attempt-text]');
    const confidence=section.querySelector('[data-attempt-confidence]');
    const submit=section.querySelector('[data-submit-attempt]');
    const retry=section.querySelector('[data-rethink]');
    const clear=section.querySelector('[data-clear-draft]');
    const undo=section.querySelector('[data-undo-clear]');
    const answer=section.querySelector('.check-answer');
    const note=section.querySelector('[data-attempt-status]');
    const snapshot=section.querySelector('[data-attempt-snapshot]');
    let backup;
    function read() {
      return {prompt:chapter.check[0], text:input.value, rating:confidence.value,
        locked:section.dataset.attempted==='true', open:answer.open};
    }
    function save(message) {
      if (!section.isConnected) return;
      const item=read();
      clear.hidden=!item.text && !item.rating;
      const value = clear.hidden ? null : item;
      try {
        if (value) sessionStorage.setItem(key,JSON.stringify(value));
        else sessionStorage.removeItem(key);
        fallback.delete(key);
        if (message) note.textContent=message;
      } catch (_) {
        fallback.set(key,value);
        note.textContent='浏览器未能更新存储。当前页面可用，刷新后可能丢失改动。';
      }
    }
    function paint(item) {
      const locked=item?.locked===true;
      section.dataset.attempted=String(locked);
      input.value=item?.text || '';
      confidence.value=item?.rating || '';
      input.removeAttribute('aria-invalid');
      confidence.removeAttribute('aria-invalid');
      input.readOnly=locked;
      confidence.disabled=locked;
      submit.hidden=locked;
      retry.hidden=!locked;
      clear.hidden=!input.value && !confidence.value;
      answer.hidden=!locked;
      answer.open=locked && item.open===true;
      snapshot.hidden=!locked;
      snapshot.textContent=locked ? '本轮信心 · '+confidence.options[confidence.selectedIndex].text : '';
    }
    function changed() {
      backup=null; undo.hidden=true;
      input.removeAttribute('aria-invalid');
      confidence.removeAttribute('aria-invalid');
      save(input.value || confidence.value ? '草稿保存在此标签页。写好后选信心，再对照理由。' : initial);
    }
    input.addEventListener('input',changed);
    confidence.addEventListener('change',changed);
    answer.addEventListener('toggle',()=>{ if(section.dataset.attempted==='true') save(); });
    submit.addEventListener('click',()=>{
      const error=window.BIOCS_PRACTICE.attemptError(input.value,confidence.value);
      if(error) {
        const field=input.value.trim()?confidence:input;
        field.setAttribute('aria-invalid','true');
        field.focus();
        note.textContent=error;
        return;
      }
      paint({...read(),locked:true});
      save('已记录回答。展开理由，核对自己的解释和证据边界。');
      answer.querySelector('summary').focus();
    });
    retry.addEventListener('click',()=>{
      paint({...read(),locked:false});
      save('已收起理由。修改回答后可以再次对照。');
      input.focus();
    });
    clear.addEventListener('click',()=>{
      backup=read(); paint(null); undo.hidden=false;
      save('本题已清空。开始新回答或离开本章前可撤销。');
      undo.focus();
    });
    undo.addEventListener('click',()=>{
      if(!backup)return;
      paint(backup); backup=null; undo.hidden=true;
      save('已恢复本题。'); input.focus();
    });
    const saved=load(chapter);
    paint(saved);
    note.textContent=saved ? (saved.locked?'已恢复本轮回答和信心。可重新思考，也可展开理由。':'已恢复此标签页的草稿。') : initial;
  }
  window.BIOCS_RESPONSE={attach,load};
})();
