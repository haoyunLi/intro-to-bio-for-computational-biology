/* Free text stays in the current tab. Never include it in URLs or reading markers. */
(() => {
  const fallback = new Map();
  const prefix = 'biocs-response-v1:';
  const ratings = ['','low','medium','high'];
  const initial = '回答只保存在此标签页。文本不会自动评分，已读标记单独记录。';
  function previousAnswer(item) {
    if (typeof item?.text !== 'string' || !item.text.trim() || item.text.length>2000 ||
        !item.rating || !ratings.includes(item.rating)) return null;
    return {text:item.text,rating:item.rating};
  }
  function load(chapter) {
    let item;
    const key=prefix+chapter.id;
    if (fallback.has(key)) item=fallback.get(key);
    else try { item=JSON.parse(sessionStorage.getItem(key)); } catch (_) {}
    if (!item || item.prompt!==chapter.check[0] || typeof item.text!=='string' ||
        item.text.length>2000 || !ratings.includes(item.rating)) return null;
    if (item.locked===true && (!item.rating || !item.text.trim())) return null;
    return {...item, previous:previousAnswer(item.previous)};
  }
  function attach(section,chapter,reviewNow=false) {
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
    retry.insertAdjacentHTML('beforebegin','<button type="button" data-blind-retry hidden>遮住旧答重试</button>');
    submit.insertAdjacentHTML('afterend','<button type="button" data-old-answer hidden>恢复上次回答</button>');
    answer.querySelector('.review-assess').insertAdjacentHTML('beforebegin',`
      <details data-review-compare hidden>
        <summary>对照上次回答</summary>
        <p></p>
      </details>`);
    const blind = section.querySelector('[data-blind-retry]');
    const recover = section.querySelector('[data-old-answer]');
    const comparison = section.querySelector('[data-review-compare]');
    let backup, previous;
    function read() {
      return {prompt:chapter.check[0], text:input.value, rating:confidence.value,
        locked:section.dataset.attempted==='true', open:answer.open, previous};
    }
    function save(message) {
      if (!section.isConnected) return;
      const item=read();
      clear.hidden=!item.text && !item.rating && !previous;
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
      previous=previousAnswer(item?.previous);
      blind.hidden=!locked;
      recover.hidden=locked || !previous;
      clear.hidden=!input.value && !confidence.value && !previous;
      comparison.open=false;
      comparison.hidden=!locked || !previous;
      comparison.querySelector('p').textContent='';
      if (!comparison.hidden) {
        const oldConfidence=[...confidence.options].find(o=>o.value===previous.rating);
        comparison.querySelector('p').textContent='上次信心 · '+oldConfidence.text+'\n'+previous.text;
      }
      answer.hidden=!locked;
      answer.open=locked && item.open===true;
      snapshot.hidden=!locked;
      snapshot.textContent=locked ? '本轮信心 · '+confidence.options[confidence.selectedIndex].text : '';
    }
    function conceal(item) {
      paint({previous:previousAnswer(item)});
      save('上次回答和理由已遮住。这次先凭记忆解释，再对照两次回答。');
    }
    blind.addEventListener('click',()=>{
      conceal(read());
      input.focus();
    });
    recover.addEventListener('click',()=>{
      // Preserve an unfinished retry even if the learner revisits the previous answer.
      backup=read();
      paint({...previous,locked:true});
      undo.hidden=false;
      undo.textContent='返回本轮草稿';
      save('已恢复上次回答。可以返回刚才的草稿。');
      undo.focus();
    });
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
      backup=read(); paint(null); undo.hidden=false; undo.textContent='撤销清空';
      save('本题已清空。开始新回答或离开本章前可撤销。');
      undo.focus();
    });
    undo.addEventListener('click',()=>{
      if(!backup)return;
      paint(backup); backup=null; undo.hidden=true;
      save('已恢复本题。'); input.focus();
    });
    function restore(entering=false) {
      const saved=load(chapter);
      if (entering && saved?.locked) {
        conceal(saved);
        return;
      }
      paint(saved);
      if (saved?.locked) note.textContent='已恢复本轮回答和信心。可重新思考，也可展开理由。';
      else if (saved?.previous) note.textContent='上次回答已遮住。完成本轮后可对照两次回答。';
      else note.textContent=saved ? '已恢复此标签页的草稿。' : initial;
    }
    restore(reviewNow);
    return {restore};
  }
  window.BIOCS_RESPONSE={attach,load};
})();
