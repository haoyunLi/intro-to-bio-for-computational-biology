/* Authored semantics after inspecting all 171 visible chapter flow arrays. */
(function () {
  'use strict';
  const groups={
  "sequence": [
    "b04",
    "g03",
    "g04",
    "x02",
    "x05",
    "x08",
    "x09",
    "x13",
    "x15",
    "x16",
    "x18",
    "x21",
    "m01",
    "m05",
    "c04",
    "c05",
    "t01",
    "t02",
    "t04",
    "d02",
    "d03",
    "d04",
    "d06",
    "r03",
    "r05",
    "r06",
    "s02",
    "s03",
    "s04",
    "s07",
    "k04",
    "k05",
    "k06",
    "k10",
    "q02",
    "q04",
    "q05",
    "q07",
    "q09",
    "u02",
    "u05",
    "h03",
    "h06",
    "h07",
    "l02",
    "l03",
    "l05",
    "v02",
    "i03",
    "i04",
    "i06",
    "i07",
    "n01",
    "n02",
    "n03",
    "n04",
    "n05",
    "o04",
    "a02",
    "a03",
    "a05",
    "a10",
    "w01",
    "w02",
    "w03",
    "w04",
    "w05",
    "w06",
    "w07",
    "w08",
    "w09",
    "w10",
    "z06",
    "z07",
    "j01",
    "j02",
    "j04",
    "j06",
    "j08",
    "y05"
  ],
  "parallel": [
    "b03",
    "g05",
    "c06",
    "t03",
    "d07",
    "s05",
    "k07",
    "u01",
    "u03",
    "o02",
    "i05",
    "q08",
    "a06"
  ],
  "relations": [
    "b01",
    "b02",
    "g01",
    "g06",
    "x01",
    "x03",
    "x04",
    "x06",
    "x07",
    "x10",
    "x11",
    "x12",
    "x14",
    "x17",
    "x19",
    "x20",
    "x22",
    "m03",
    "m04",
    "m06",
    "m07",
    "c03",
    "d01",
    "d05",
    "d08",
    "r01",
    "r02",
    "r04",
    "s06",
    "s08",
    "k02",
    "k03",
    "k08",
    "k09",
    "q03",
    "e01",
    "e02",
    "e03",
    "e04",
    "e05",
    "u04",
    "h01",
    "h02",
    "h04",
    "h05",
    "l01",
    "l04",
    "l06",
    "v01",
    "v03",
    "v04",
    "v05",
    "i01",
    "i02",
    "i08",
    "i09",
    "i10",
    "o01",
    "o03",
    "o05",
    "a01",
    "a04",
    "a07",
    "a08",
    "a09",
    "z01",
    "z02",
    "z03",
    "z04",
    "z05",
    "j03",
    "j05",
    "j07",
    "y01",
    "y02",
    "y03",
    "y04",
    "y06"
  ]
};
  const types=Object.freeze(Object.fromEntries(Object.entries(groups).flatMap(([type,ids])=>ids.map(id=>[id,type]))));
  const notes={
  "g01": "圆形表示磷酸，五边形表示糖，带字母的方块表示碱基。横线代表骨架，竖线表示配对。双螺旋已经展开，图中只标示读序方向。",
  "b04": "橙色圆形表示底物，蓝色三角表示产物。图中画出成功转化的一次循环。ES 也可能先分开，底物原样离开。",
  "b01": "同一位患者的四个观察尺度。橙色标出下一幅要看的部分。组织图左侧有 8 个细胞，右侧有 4 个。图中数量为教学示例，大小未按比例绘制。",
  "b03": "依次画出一段核酸、一条折叠的肽链、一片磷脂双层和一小段支化糖链。沿着线找相连的单元，注意磷脂彼此之间没有连线。各图省略化学细节，大小不按比例。",
  "u01": "Boundary、Information、Machinery 与 Energy 是细胞协作要素，布局不表示发生先后。",
  "o02": "出生、死亡和迁移共同进入数量收支；density/stage 改变各项 rate，布局不表示发生先后。",
  "q08": "按分析目标选择并组合处理；log/VST、z-score 与 batch model 不构成所有任务都必走的管线。",
  "s05": "并列平台类型供选型比较；研究问题是选择依据，不是最后执行的一种平台。",
  "i05": "Tolerance、activation、memory 与 checkpoint 是相互作用的调控主题；checkpoint 不只在 memory 之后发生。"
};
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function scaleDrawings() {
    const cells = [[17,13],[40,13],[17,31],[40,31],[17,49],[40,49],[17,67],[40,67],[78,18],[100,33],[78,51],[100,63]];
    const pictures = [
      `<circle cx="60" cy="13" r="10"/>
       <path d="M48 25 Q38 26 38 32 L35 53 Q39 58 42 53 L47 35 L48 51 L50 76 H57 L60 54 L63 76 H70 L72 51 L73 35 L78 53 Q81 58 85 53 L82 32 Q82 26 72 25 Z"/>
       <rect x="60" y="34" width="10" height="10" fill="#cf601e" stroke="#943f13"/>`,
      `<rect x="4" y="3" width="112" height="74" rx="5" fill="#fff" stroke="#71998f"/>
       <path d="M60 3V77" stroke-dasharray="3 3"/>
       ${cells.map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${i%2?20:-15})"><ellipse rx="9" ry="7" ${i===3?'fill="#ffd7af" stroke="#b54b11" stroke-width="2.5"':''}/><circle r="2.9" fill="#126360"/></g>`).join('')}`,
      `<path d="M23 40 C21 12 42 5 66 7 S101 21 99 42 S84 73 57 73 S24 60 23 40Z" stroke-width="2"/>
       <circle cx="62" cy="39" r="19" fill="#fff" stroke="#17686c"/>
       <path d="M52 43Q70 19 70 35T53 35T70 48" fill="none" stroke="#b54b11" stroke-width="2.8"/>
       <path d="M37 28q-9 10-3 18M50 62q9 4 16 1M90 36q0 8-4 15" fill="none" stroke-width="3"/>`,
      `<g fill="none" stroke-linecap="round">
        <path d="M10 20V60 M18 23V57 M26 30V50 M44 25V55 M52 20V60 M60 19V61 M68 20V60 M76 25V55 M94 30V50 M102 23V57 M110 20V60" stroke="#709f96" stroke-width="2"/>
        <path d="M9 20 C34 20 34 61 60 61 S86 20 111 20" stroke-width="4"/>
        <path d="M9 60 C34 60 34 19 60 19 S86 60 111 60" stroke="#294d80" stroke-width="4"/>
      </g>`
    ];
    return pictures.map(picture => `<svg viewBox="0 0 120 80" aria-hidden="true" fill="#c2e3dc" stroke="#176664" stroke-width="1.4">${picture}</svg>`);
  }
  function lipid(x,y,scale,angle=0) {
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
      <path d="M-3 5v11l-2 6v8 M3 5v12l2 5v8" fill="none" stroke="#9c4816" stroke-width="3.2" stroke-linecap="round"/>
      <circle r="7" stroke="#125658" stroke-width="1.5" fill="#8ad3cb"/>
    </g>`;
  }
  function bilayer(lower) {
    return Array.from({length:11},(_,i)=>lipid(40+i*22,lower?135:67,1,lower?180:0)).join('');
  }
  function moleculeDrawings() {
    const chain=[[12,62],[12,41],[12,20],[34,20],[34,41],[54,50],[75,48],[94,59],[108,44],[98,25],[77,20],[58,25]];
    const sugars=[[12,54],[36,54],[60,54],[84,54],[108,54],[72,33],[84,12]];
    const pictures=[
      `<path d="M16 52H105" stroke-width="3"/>
       ${['A','C','G','T'].map((letter,i)=>`<g transform="translate(${18+28*i} 52)">
        <path d="M0 0V-16"/><circle r="7"/><rect x="-11" y="-40" width="22" height="24" rx="3" fill="#eef4fa"/>
        <text y="-23" text-anchor="middle" fill="#174c85" stroke="none" font-size="15">${letter}</text></g>`).join('')}`,
      `<polyline points="${chain.map(p=>p.join(',')).join(' ')}" fill="none" stroke-width="3"/>
       ${chain.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="7" fill="${['#bfded7','#fbd5ae','#bfd8fa'][i%3]}"/>`).join('')}`,
      Array.from({length:6},(_,i)=>lipid(13+19*i,14,.8)+lipid(13+19*i,66,.8,180)).join(''),
      `<path d="M12 54H108M60 54L84 12" fill="none" stroke-width="3"/>
       ${sugars.map(([x,y])=>`<path transform="translate(${x} ${y})" d="M-10 0L-5 -9H5L10 0L5 9H-5Z" fill="#fbd5ae" stroke="#914412"/>`).join('')}`
    ];
    return pictures.map(picture=>`<svg viewBox="0 0 120 80" aria-hidden="true" fill="#c2e3dc" stroke="#176664" stroke-width="1.6">${picture}</svg>`);
  }
  function dnaDrawings() {
    const run=(letters,y,color)=>`<path d="M8 ${y}H112" stroke="${color}" stroke-width="3"/>`+
      [...letters].map((base,i)=>`<g transform="translate(${21+i*26} ${y})"><rect x="-11" y="-12" width="22" height="24" rx="3" fill="white" stroke="${color}"/><text y="6" stroke="none" fill="${color}">${base}</text></g>`).join('');
    const top=run('ATCG',21,'#18528c');
    return [
      '<path d="M20 29L49 41H91"/><circle cx="20" cy="29" r="12" fill="#c1dfed"/><path d="M35 35l17-13 17 13-7 20H42Z" fill="#e1f2e8"/><rect x="81" y="26" width="27" height="30" rx="4" fill="white"/><text x="95" y="47" stroke="none" fill="#18528c">A</text>',
      top+'<path d="M13 50H107l-8-6m8 6-8 6" fill="none"/><text x="17" y="72" stroke="none" fill="#18528c">5′</text><text x="103" y="72" stroke="none" fill="#18528c">3′</text>',
      top+'<path d="M21 34V47M47 34V47M73 34V47M99 34V47" stroke-dasharray="3 2"/>'+run('TAGC',60,'#106257'),
      '<text x="60" y="47" stroke="none" fill="#18528c" font-size="16">5′–ATCG–3′</text>'
    ].map(pic=>`<svg viewBox="0 0 120 80" font-size="17" text-anchor="middle" aria-hidden="true" font-weight="600" stroke="#176664" stroke-width="1.8">${pic}</svg>`);
  }
  function render(chapter) {
    const requested=chapter.flowType||types[chapter.id];
    const type=['sequence','parallel','relations'].includes(requested)?requested:'relations';
    const sequential=type==='sequence';
    const label=sequential?'过程或工作流顺序':type==='parallel'?'并列要素或选项':'关联概念概览';
    const summary=chapter.flow.map(item=>`${item[0]}：${item[1]}`).join(sequential?'；接着，':'；');
    const pictures = chapter.id==='g01' ? dnaDrawings() : chapter.id==='b01' ? scaleDrawings() : chapter.id==='b03' ? moleculeDrawings() : chapter.id==='b04' ? enzymeDrawings() : null;
    const boxes=chapter.flow.map((item,i)=>`${sequential&&i?'<span aria-hidden="true">→</span>':''}<div>${pictures?.[i] || ''}<b>${escape(item[0])}</b><small>${escape(item[1])}</small></div>`).join('');
    const note=notes[chapter.id]||(sequential?'所示过程或工作流的顺序概览；省略的分支、循环与适用条件见正文。':type==='parallel'?'并列要素或类型，布局不规定先后；细节与限制见正文。':'关联概念概览；布局不规定先后或单一路径，具体关系与分支见正文。');
    return `<figure class="concept-figure"${chapter.id==='b01'?' id="observation-scales" tabindex="-1"':''}><div class="concept-flow concept-flow-${type}${chapter.id==='b04'?' enzyme-cycle':pictures?' observation-scales':''}" data-flow-type="${type}" role="img" aria-label="${escape(label+'：'+summary)}">${boxes}</div><figcaption>原创概念图 · ${escape(note)} 依据本章来源。</figcaption></figure>`;
  }
  // Both diagrams stay beside the paragraph that introduces the concept.
  function mountWater(remember) {
    const pair = document.querySelector('[data-water-pair]');
    const acid = document.querySelector('[data-water-ph]');
    if (!pair || !acid) return;
    const key = 'biocs-water-v1';
    let split = false, ph = 6;
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      split = saved?.split === true;
      if (Number.isInteger(saved?.ph) && saved.ph >= 5 && saved.ph <= 9) ph = saved.ph;
    } catch (_) {}
    function save(step) {
      try { sessionStorage.setItem(key,JSON.stringify({split,ph})); } catch (_) {}
      remember('step-b02-'+step);
    }
    function atom(symbol,x,y,dx,dy) {
      const oxygen=symbol==='O';
      return `<g transform="translate(${x} ${y})">
        <circle r="${oxygen?21:15}" fill="${oxygen?'#174c85':'#def0ed'}" stroke="${oxygen?'#174c85':'#1a7068'}" stroke-width="1.5"/>
        <text y="6" font-size="17" fill="${oxygen?'white':'#105753'}">${symbol}</text>
        <text x="${dx}" y="${dy}" font-size="15" fill="#284760">${oxygen?'δ−':'δ+'}</text>
      </g>`;
    }
    pair.innerHTML=`<figure class="water-demo">
      <figcaption>两个水分子之间，哪条线会消失？</figcaption>
      <svg viewBox="0 0 300 185" role="img" text-anchor="middle" font-weight="600">
        <path class="h-link" d="M128 96H174" stroke="#b54b11" stroke-dasharray="5 4" stroke-width="3"/>
        <g class="water-left">
          <path d="M48 46L61 96H113" fill="none" stroke="#174c85" stroke-width="4"/>
          ${atom('O',61,96,0,39)}${atom('H',48,46,0,-23)}${atom('H',113,96,0,-24)}
        </g>
        <g class="water-right">
          <path d="M227 55L195 96L227 137" fill="none" stroke="#174c85" stroke-width="4"/>
          ${atom('O',195,96,0,-30)}${atom('H',227,55,18,-19)}${atom('H',227,137,18,31)}
        </g>
      </svg>
      <div class="water-legend"><span>共价键 · 分子内</span><span>氢键 · 分子间</span></div>
      <button type="button" data-separate></button>
      <div role="status"></div>
    </figure>`;
    const toggle=pair.querySelector('button');
    function drawPair() {
      pair.classList.toggle('separated',split);
      toggle.textContent=split?'让两个分子靠近':'拉开两个分子';
      const state=split?'拉开后，虚线消失。4 条 O–H 共价键都还在，仍是两个完整的水分子。':'图中有 4 条实线。虚线表示氢键（Hydrogen bond），左侧的 H 与右侧的 O 相互吸引。';
      pair.querySelector('svg').setAttribute('aria-label','每个水分子含一个偏负的氧和两个偏正的氢。'+state);
      pair.querySelector('[role=status]').textContent=state;
    }
    toggle.addEventListener('click',()=>{ split=!split; drawPair(); save(2); });
    const stops=[5,6,7,8,9];
    const ratio=n=>n<=7?String(10**(7-n)):'1/'+10**(n-7);
    acid.innerHTML=`<figure class="water-demo">
      <figcaption>把 pH 7 时的氢离子活度定为 1</figcaption>
      <label for="water-ph">当前 pH <b></b></label>
      <input type="range" id="water-ph" min="5" max="9" step="1" autocomplete="off">
      <div class="ph-scale" aria-hidden="true">${stops.map(n=>`<span>${n}<b>${ratio(n)}×</b></span>`).join('')}</div>
      <output for="water-ph"></output>
    </figure>`;
    const slider=acid.querySelector('input');
    function drawPH() {
      slider.value=String(ph);
      acid.querySelector('label b').textContent=String(ph);
      acid.querySelectorAll('.ph-scale span').forEach((item,i)=>item.classList.toggle('chosen',stops[i]===ph));
      const delta=7-ph;
      const change=delta===0?'正好在参照点。':(delta>0?'降低 ':'升高 ')+Math.abs(delta)+' 格，每格'+(delta>0?'乘':'除以')+' 10。';
      const by=delta>0?' × 10':' ÷ 10';
      acid.querySelector('output').textContent=change+'氢离子活度比为 1'+by.repeat(Math.abs(delta))+(delta?' = '+ratio(ph):'')+'。';
    }
    slider.addEventListener('input',()=>{ ph=slider.valueAsNumber; drawPH(); save(3); });
    function sync() { drawPair(); drawPH(); }
    sync();
    window.addEventListener('pageshow',sync);
    return ()=>window.removeEventListener('pageshow',sync);
  }
  function mountMembrane(remember) {
    const host=document.querySelector('[data-bilayer]');
    if (!host) return;
    const key='biocs-bilayer-v1';
    const options=['面向细胞内的水','面向膜中央'];
    let choice='', whole=false;
    try {
      const saved=JSON.parse(sessionStorage.getItem(key));
      if (['water','middle'].includes(saved?.choice)) choice=saved.choice;
      whole=choice==='water' && saved?.whole===true;
    } catch (_) {}
    // A local cross-section enlarged, then the same two rows on a closed loop.
    const circle=Array.from({length:36},(_,i)=>{
      const angle=i*10;
      return `<g transform="rotate(${angle})">${lipid(0,-86,.53)}${lipid(0,-52,.53,180)}</g>`;
    }).join('');
    host.innerHTML=`<figure id="bilayer" class="water-demo membrane-demo" tabindex="-1">
      <figcaption>细胞里面也有水。内层磷脂的亲水头朝哪边？</figcaption>
      <svg viewBox="0 0 300 202" role="img" text-anchor="middle" fill="#173e60" font-size="15">
        <rect width="300" height="202" fill="#e7f3fa"/>
        <g data-slice>
          <rect y="68" width="300" height="66" fill="#fff3e2"/>
          <text x="150" y="32">细胞外 · 水</text>${bilayer(false)}
          <g data-inside>${bilayer(true)}</g>
          <g data-exposed>
            <rect x="20" y="131" width="260" height="24" fill="none" stroke="#993b0a" stroke-dasharray="5 3" stroke-width="2"/>
            ${Array.from({length:11},(_,i)=>lipid(40+i*22,115,1)).join('')}
          </g>
          <text data-gap x="150" y="129">内层怎样放？</text>
          <text x="150" y="183">细胞内 · 水</text>
        </g>
        <g data-cell transform="translate(150 101)">
          <circle r="69" stroke="#fff3e2" stroke-width="34" fill="none"/>
          ${circle}
          <text y="5">细胞内</text><text x="-119" y="5">细胞外</text>
        </g>
      </svg>
      <div class="lipid-legend"><span>亲水头</span><span>疏水尾</span></div>
      <div role="group" aria-label="选择内层亲水头的方向">
        <button type="button" data-choice="water">${options[0]}</button>
        <button type="button" data-choice="middle">${options[1]}</button>
      </div>
      <div role="status"></div>
      <button type="button" data-scale></button>
    </figure>`;
    const zoom=host.querySelector('[data-scale]');
    const choices=host.querySelectorAll('[data-choice]');
    function draw() {
      host.querySelector('[data-slice]').style.display=whole?'none':'';
      host.querySelector('[data-cell]').style.display=whole?'':'none';
      host.querySelector('[data-gap]').style.display=choice?'none':'';
      host.querySelector('[data-inside]').style.opacity=choice==='water'?'1':'0';
      host.querySelector('[data-exposed]').style.display=choice==='middle'?'':'none';
      choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===choice)));
      const description=whole?'一张细胞膜围住一个细胞。外层的头朝外，内层的头朝里，两排尾部夹在中间。这里只画磷脂，真实的膜还含有蛋白质等成分。'
        : !choice?'图中先画出外层。圆形是头，下面的两条线是尾。选一个方向，看看内层怎样排列。'
        : choice==='water'?'对。内层的头朝向细胞内的水。两排疏水尾相对，组成同一张膜的中间部分。'
        :'这个方向不合适。虚线框里，疏水尾露在细胞内的水中。试试把内层翻过来，让两排尾部相对。';
      host.querySelector('[role=status]').textContent=description;
      host.querySelector('svg').setAttribute('aria-label',whole?'细胞横截面。两排磷脂围成一圈。':choice==='middle'?'错误示范。内层磷脂的尾部伸进了细胞内的水中。':choice==='water'?'局部截面。两层磷脂的尾部相向，头部分别朝两侧的水。':'局部截面。外层磷脂的头朝向细胞外的水，内层待补充。');
      zoom.hidden=choice!=='water';
      zoom.textContent=whole?'放大看膜的截面':'缩小看整个细胞';
    }
    function update() {
      draw();
      try {sessionStorage.setItem(key,JSON.stringify({choice,whole}));} catch (_) {}
      remember('bilayer');
    }
    choices.forEach(b=>b.addEventListener('click',()=>{choice=b.dataset.choice;whole=false;update();}));
    zoom.addEventListener('click',()=>{whole=!whole;update();});
    draw();
  }
  function mountScales(remember) {
    const scale=document.querySelector('[data-scale-bar]');
    const bulk=document.querySelector('[data-bulk-puzzle]');
    if (!scale || !bulk) return;
    const key='biocs-b05-scales-v1';
    const samples=[
      {label:'A · 起点',tumor:90,signal:10,why:'每个圆或方块代表 10 个细胞。先数图形，再看每个细胞贡献多少。'},
      {label:'B · 改比例',tumor:50,signal:10,why:'单个细胞的指标不变。免疫细胞从 10 个增至 50 个，平均值从 19 升到 55。'},
      {label:'C · 改表达',tumor:90,signal:50,why:'两类细胞的数量和 A 一样。只把每个肿瘤细胞的指标从 10 调到 50，平均也达到 55。'}
    ];
    let length=40,selected=0;
    try {
      const saved=JSON.parse(sessionStorage.getItem(key));
      if (Number.isInteger(saved?.length) && saved.length>=8 && saved.length<=80 && saved.length%8===0) length=saved.length;
      if (Number.isInteger(saved?.selected) && samples[saved.selected]) selected=saved.selected;
    } catch (_) {}
    function save(section) {
      try {sessionStorage.setItem(key,JSON.stringify({length,selected}));} catch (_) {}
      remember(section);
    }
    const ten=draw=>Array.from({length:10},(_,i)=>draw(i)).join('');
    scale.innerHTML=`<figure id="cell-ruler" tabindex="-1" class="water-demo b05-demo">
      <figcaption>80 μm 能排下几个红细胞的直径？</figcaption>
      <div>假设每个直径是 8 μm。拖动标尺，看看它会覆盖多长的一排。</div>
      <svg viewBox="0 0 280 99" aria-hidden="true">
        ${ten(i=>`<g transform="translate(${23+i*26} 30)"><circle r="12.5" fill="#f9e3dc" stroke="#a64c37"/><circle r="6" fill="none" stroke="#ce7b63"/></g>`)}
        <path d="M10 53h260" stroke="#b7cbd1"/>
        ${ten(i=>`<path d="M${10+i*26} 49v8" stroke="#507080"/>`)}
        <path d="M270 49v8" stroke="#507080"/>
        <path data-measure stroke="#145682" stroke-width="3" fill="none"/>
        <text x="10" y="87">0</text><text x="270" y="87" text-anchor="end">80 μm</text>
      </svg>
      <label for="ruler-length">标尺长度 <strong></strong></label>
      <input id="ruler-length" type="range" min="8" max="80" step="8" autocomplete="off">
      <output for="ruler-length"></output>
    </figure>`;
    const input=scale.querySelector('input');
    function measure(){
      const count=length/8;
      input.value=String(length);
      input.setAttribute('aria-valuetext',length+' 微米');
      scale.querySelector('strong').textContent=length+' μm';
      scale.querySelector('[data-measure]').setAttribute('d','M10 48v12h'+count*26+'v-12');
      scale.querySelectorAll('svg g').forEach((g,i)=>g.style.opacity=i<count?'1':'.24');
      scale.querySelector('output').textContent=length+' ÷ 8 = '+count+' 个直径。这是长度换算。实际图像里有多少细胞，还要看它们的位置和边界。';
    }
    input.addEventListener('input',()=>{length=Number(input.value);measure();save('cell-ruler');});
    bulk.innerHTML=`<figure id="bulk-mean" tabindex="-1" class="water-demo b05-demo">
      <figcaption>从 19 到 55，哪一项变了？</figcaption>
      <div role="group" aria-label="对比三份模拟样本">
        ${samples.map(s=>`<button type="button">${s.label}</button>`).join('')}
      </div>
      <div data-units aria-hidden="true">${ten(()=>'<i></i>')}</div>
      <div>每个图形代表 10 个细胞</div>
      <div class="bulk-counts"><span>细胞类型</span><span>数量</span><span>每个的指标</span>
        <b>● 肿瘤</b><b></b><b></b><b>■ 免疫</b><b></b><b>100</b>
      </div>
      <div role="status" aria-atomic="true"><strong></strong><div></div></div>
    </figure>`;
    const buttons=bulk.querySelectorAll('button');
    function compare(){
      const {tumor,signal,why}=samples[selected];
      const immune=100-tumor;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
      bulk.querySelectorAll('i').forEach((g,i)=>g.classList.toggle('immune',i>=tumor/10));
      const counts=bulk.querySelectorAll('.bulk-counts b');
      counts[1].textContent=tumor;
      counts[2].textContent=signal;
      counts[4].textContent=immune;
      const mean=(tumor*signal+immune*100)/100;
      bulk.querySelector('[role=status] strong').textContent=`(${tumor}×${signal} + ${immune}×100) ÷ 100 = ${mean}`;
      bulk.querySelector('[role=status] div').textContent=why;
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>{selected=i;compare();save('bulk-mean');}));
    function paint(){measure();compare();}
    paint();
    // A browser can restore native form values after navigating back.
    const sync=()=>requestAnimationFrame(paint);
    window.addEventListener('pageshow',sync);
    window.addEventListener('popstate',sync);
    return ()=>{
      window.removeEventListener('pageshow',sync);
      window.removeEventListener('popstate',sync);
    };
  }
  function enzymeDrawings() {
    const enzyme='<path d="M20 52Q20 20 44 20V39Q54 49 64 39V20Q88 20 88 52Q88 73 54 73T20 52Z" fill="#9ed8d0" stroke="#176664" stroke-width="2"/>';
    const substrate=y=>`<circle cx="54" cy="${y}" r="9" fill="#f2bc85" stroke="#94420b" stroke-width="2"/>`;
    const product='<path d="M92 5L103 23H81Z" fill="#b7cff4" stroke="#24528b" stroke-width="2"/>';
    return [substrate(10),substrate(33),product,substrate(10)].map((shape,i)=>
      `<svg viewBox="0 0 112 80" aria-hidden="true">${enzyme}${shape}<text x="54" y="65" fill="#12494a" text-anchor="middle" font-size="16">E</text>${i===3?'<path d="M89 6l-13 12m1-8-1 8 8-1" fill="none" stroke="#94420b" stroke-width="2"/>':''}</svg>`);
  }

  function mountEnzymes(remember) {
    const energy=document.querySelector('[data-barrier]');
    const speed=document.querySelector('[data-saturation]');
    if(!energy || !speed) return;
    const key='biocs-b04-curve-v1';
    let catalyst=false,amount=2;
    try {
      const saved=JSON.parse(sessionStorage.getItem(key));
      catalyst=saved?.catalyst===true;
      if(Number.isInteger(saved?.amount) && saved.amount>=0 && saved.amount<=12) amount=saved.amount;
    } catch (_) {}
    function save(section) {
      try {sessionStorage.setItem(key,JSON.stringify({catalyst,amount}));} catch (_) {}
      remember(section);
    }
    energy.innerHTML=`<figure class="water-demo enzyme-demo" id="energy-gap" tabindex="-1">
      <figcaption>加上酶，哪一段高度会变？</figcaption>
      <div role="group" aria-label="比较同一反应的两条路径">
        <button type="button">无酶</button><button type="button">有酶</button>
      </div>
      <svg viewBox="0 0 300 221" role="img">
        <path d="M32 21V184H290M32 114H275" fill="none" stroke="#92a7ba" stroke-dasharray="3 3"/>
        <text x="2" y="14">自由能</text><text x="98" y="211">反应进程 →</text>
        <text x="26" y="119" text-anchor="end">4</text><text x="26" y="164" text-anchor="end">1</text>
        <path d="M32 159H277" stroke="#92a7ba" stroke-dasharray="3 3"/>
        <path data-peak fill="none" stroke-width="3.5"/>
        <path data-rise fill="none" stroke-width="2" stroke="#87431a"/>
        <text data-height text-anchor="end"></text>
        <text data-level x="150" text-anchor="middle"></text>
        <path d="M273 114h6v45h-6" fill="none" stroke="#193d68" stroke-width="2"/>
        <text x="290" y="82" text-anchor="end">ΔG = −3</text>
        <text x="48" y="135">底物</text><text x="245" y="178">产物</text>
        <circle cx="44" cy="114" r="4" fill="#143a60"/>
        <circle cx="265" cy="159" r="4" fill="#143a60"/>
      </svg>
      <div role="status"></div>
      <small>示意数值，纵轴单位相同。只画一处峰，省略中间状态。</small>
    </figure>`;
    const buttons=energy.querySelectorAll('button');
    function drawBarrier(){
      const peak=catalyst?6:10;
      const y=114-15*(peak-4);
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(catalyst))));
      const line=energy.querySelector('[data-peak]');
      line.setAttribute('d',`M44 114 C98 114 103 ${y} 150 ${y} S206 159 265 159`);
      line.setAttribute('stroke',catalyst?'#136e6b':'#a74b19');
      energy.querySelector('[data-rise]').setAttribute('d',`M146 ${y}h8m-4 0V114m-4 0h8`);
      const text=energy.querySelector('[data-height]');
      text.setAttribute('x','143');
      text.setAttribute('y',String((y+114)/2+5));
      text.textContent=peak-4;
      const level=energy.querySelector('[data-level]');
      level.setAttribute('y',y-7);
      level.textContent=peak;
      const caption=`${catalyst?'有酶':'无酶'}时，能垒为 ${peak} − 4 = ${peak-4}。从起点 4 到终点 1，自由能变化为 1 − 4 = −3。`;
      energy.querySelector('[role=status]').textContent=caption;
      energy.querySelector('svg').setAttribute('aria-label',caption);
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>{catalyst=i===1;drawBarrier();save('energy-gap');}));

    const rate=s=>100*s/(2+s);
    const x=s=>40+20*s, y=v=>176-1.4*v;
    const curve=Array.from({length:121},(_,i)=>
      (i?'L':'M')+x(i/10)+' '+y(rate(i/10)).toFixed(3)).join(' ');
    speed.innerHTML=`<figure class="water-demo enzyme-demo" id="rate-curve" tabindex="-1">
      <figcaption>把底物浓度从 2 调到 6，速度会变成三倍吗？</figcaption>
      <svg viewBox="0 0 300 223" role="img">
        <text x="2" y="15">初速度 v（单位 / 分钟）</text>
        <path d="M40 26V176H283" fill="none" stroke="#50718c"/>
        <path d="M40 36H280M40 106H80V176" stroke="#59748a" stroke-dasharray="4 3" fill="none"/>
        <text x="279" y="31" font-size="13" text-anchor="end">Vmax</text>
        ${[0,50,100].map(v=>`<text x="34" y="${y(v)+5}" text-anchor="end">${v}</text>`).join('')}
        ${[0,2,4,6,8,10,12].map(s=>`<text x="${x(s)}" y="194" text-anchor="middle">${s}</text>`).join('')}
        <text x="280" y="218" text-anchor="end">[S]（μM）</text>
        <path d="${curve}" fill="none" stroke="#176664" stroke-width="3"/>
        <circle cx="80" cy="106" r="7.5" fill="none" stroke="#244a85" stroke-width="2"/>
        <text x="44" y="218" font-size="13" fill="#244a85">Km = 2</text>
        <path data-lines stroke="#a74b19" stroke-dasharray="3 3" fill="none" stroke-width="1.7"/>
        <circle data-position r="5" fill="#b8470a" stroke="white" stroke-width="1"/>
      </svg>
      <label for="substrate">底物浓度 [S] <strong></strong></label>
      <input id="substrate" type="range" min="0" max="12" step="1" autocomplete="off">
      <output for="substrate"><b></b><span></span></output>
    </figure>`;
    const input=speed.querySelector('input');
    function drawRate(){
      const v=rate(amount);
      const point=speed.querySelector('[data-position]');
      point.setAttribute('cx',x(amount));
      point.setAttribute('cy',y(v));
      speed.querySelector('[data-lines]').setAttribute('d',`M40 ${y(v)}H${x(amount)}V176`);
      input.value=String(amount);
      input.setAttribute('aria-valuetext',amount+' 微摩尔每升');
      speed.querySelector('strong').textContent=amount+' μM';
      const label=+v.toFixed(2);
      speed.querySelector('output b').textContent=`100 × ${amount} ÷ (2 + ${amount}) ${v===label?'=':'≈'} ${label}`;
      const why=amount===0?'没有底物，模型的初速度为 0。':amount===2?'蓝圈是半最大点。此时 [S] = Km。':amount===6?'浓度是 2 μM 时的三倍，速度只变成 1.5 倍。':amount<2?'低于半最大速度，曲线还很陡。':'浓度继续提高，曲线变平，速度逐渐接近 100。';
      speed.querySelector('output span').textContent=why;
      speed.querySelector('svg').setAttribute('aria-label',`[S] 为 ${amount} μM，初速度约为每分钟 ${label} 单位。蓝圈是 (2, 50)。`);
    }
    input.addEventListener('input',()=>{amount=Number(input.value);drawRate();save('rate-curve');});
    drawBarrier();drawRate();
    const sync=()=>requestAnimationFrame(drawRate);
    window.addEventListener('pageshow',sync);
    window.addEventListener('popstate',sync);
    return ()=>{
      window.removeEventListener('pageshow',sync);
      window.removeEventListener('popstate',sync);
    };
  }
  function mountTransport(remember) {
    const host=document.querySelector('[data-net-transport]');
    if (!host) return;
    const key='biocs-c01-net-flow-v1';
    const total=16;
    let outside=12,open=true;
    try {
      const data=JSON.parse(sessionStorage.getItem(key));
      if (Number.isInteger(data?.outside) && !(data.outside%2) && data.outside>=0 && data.outside<=total) outside=data.outside;
      open=data?.open!==false;
    } catch (_) {}
    const dots=x=>Array.from({length:total},(_,i)=>
      `<circle cx="${x+i%4*18}" cy="${48+Math.floor(i/4)*19}" r="6"/>`).join('');
    host.innerHTML=`<figure class="water-demo flux-demo" id="net-flow" tabindex="-1">
      <figcaption>净移动为 0，粒子还在交换吗？</figcaption>
      <div role="group" aria-label="唯一的跨膜通路"><button type="button">通路开放</button><button type="button">通路关闭</button></div>
      <svg viewBox="0 0 296 146" role="img" text-anchor="middle" font-size="16" fill="#163957">
        <text x="48" y="22" data-outer></text><text x="248" y="22" data-inner></text>
        <text x="148" y="22">膜</text>
        <g data-start fill="#19578a">${dots(21)}</g>
        <g data-start fill="#19578a">${dots(221)}</g>
        <path stroke="#b5c7cf" stroke-width="14" d="M148 29V40 M148 106V122"/>
        <path data-block stroke="#7a8f9d" stroke-width="14" d="M148 59V106"/>
        <g fill="#086555">
          <text x="148" y="54" data-in></text>
          <g data-arrow><path d="M103 66H188" stroke="#086555"/><path d="M181 57l14 9-14 9Z"/></g>
        </g>
        <g fill="#a9471d">
          <text x="148" y="141" data-out></text>
          <g data-arrow><path d="M193 90H107" stroke="#a9471d"/><path d="M115 81l-14 9 14 9Z"/></g>
        </g>
      </svg>
      <label for="outer-particles">起始粒子数 <strong></strong></label>
      <input id="outer-particles" type="range" min="0" max="16" step="2" autocomplete="off">
      <output for="outer-particles"><b></b><span></span></output>
    </figure>`;
    const one=q=>host.querySelector(q);
    const input=one('input');
    const buttons=host.querySelectorAll('button');
    const arrows=host.querySelectorAll('[data-arrow]');
    const sides=host.querySelectorAll('[data-start]');
    function draw() {
      const inside=total-outside;
      const incoming=open?outside/2:0, outgoing=open?inside/2:0, delta=incoming-outgoing;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===0?open:!open)));
      one('[data-outer]').textContent='外侧 '+outside;
      one('[data-inner]').textContent='内侧 '+inside;
      sides.forEach((side,i)=>[...side.children].forEach((c,j)=>c.setAttribute('opacity',j<(i?inside:outside)?'1':'0')));
      one('[data-block]').setAttribute('opacity',open?'0':'1');
      [incoming,outgoing].forEach((n,i)=>{
        arrows[i].setAttribute('opacity',n?'1':'0');
        arrows[i].querySelector('path').setAttribute('stroke-width',String(n+1));
      });
      one('[data-in]').textContent='预计进 '+incoming;
      one('[data-out]').textContent='预计出 '+outgoing;
      const start='外 '+outside+' 个，内 '+inside+' 个';
      input.value=String(outside);
      input.setAttribute('aria-valuetext',start);
      one('strong').textContent=start;
      const result=delta===0?'净移动为 0':'净向'+(delta>0?'内':'外')+Math.abs(delta)+' 个';
      one('output b').textContent=`进 ${incoming} − 出 ${outgoing} = ${delta}　${result}`;
      one('output span').textContent=!open
        ? '通路关闭，两个方向都过不去。改变两侧的数量，再打开通路。'
        : delta===0?'预计进去 4 个，也出来 4 个。两个方向相抵，仍有交换。'
        : `预计内侧从 ${inside} 个变成 ${inside+delta} 个。${delta<0?'负号说明离开的更多。':'正号说明进入的更多。'}`;
      one('svg').setAttribute('aria-label',`起点${start}。预计进入 ${incoming} 个，离开 ${outgoing} 个，${result}。`);
    }
    function save(){
      draw();
      try {sessionStorage.setItem(key,JSON.stringify({outside,open}));} catch (_) {}
      remember('net-flow');
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>{open=i===0;save();}));
    input.addEventListener('input',()=>{outside=Number(input.value);save();});
    draw();
    const sync=()=>requestAnimationFrame(draw);
    window.addEventListener('pageshow',sync);
    window.addEventListener('popstate',sync);
    return ()=>{
      window.removeEventListener('pageshow',sync);
      window.removeEventListener('popstate',sync);
    };
  }
  // One fixed textbook diagram. Only the reading order changes.
  function mountStrands(remember) {
    const host=document.querySelector('[data-strand-reading]');
    if (!host) return;
    const key='biocs-g01-reading-v1';
    const top='ATCG',bottom='TAGC';
    let step=0;
    try {
      const saved=JSON.parse(sessionStorage.getItem(key));
      if(Number.isInteger(saved) && saved>=0 && saved<4) step=saved;
    } catch (_) {}
    const ticks=[0,1,2,3];
    const labels=['上链','配对','换方向','数长度'];
    const x=i=>65+i*56;
    const row=(letters,y,upper)=>`<g fill="${upper?'#174d81':'#106257'}">
      <text x="18" y="${y+6}">${upper?'5′':'3′'}</text>
      <text x="280" y="${y+6}">${upper?'3′':'5′'}</text>
      <path d="M38 ${y}H260" stroke="currentColor" color="${upper?'#174d81':'#106257'}" stroke-width="3"/>
      ${ticks.map(i=>`<rect x="${x(i)-17}" y="${y-17}" width="34" height="34" rx="5" fill="${upper?'#dfecfa':'#cff0e8'}"/>
        <text x="${x(i)}" y="${y+7}" font-size="21">${letters[i]}</text>`).join('')}
    </g>`;
    host.innerHTML=`<figure class="water-demo strand-demo" id="strand-reading" tabindex="-1">
      <figcaption>下链的第一个字母在哪一端？</figcaption>
      <div role="group" aria-label="逐步读同一段双链 DNA">
        ${labels.map((s,i)=>`<button type="button">${i+1} ${s}</button>`).join('')}
      </div>
      <svg viewBox="0 0 298 202" role="img" fill="#184677" text-anchor="middle" font-size="18" font-weight="600">
        <text x="148" y="18" font-size="15">上链　从左往右读</text>
        <path d="M47 32H252l-10-6m10 6-10 6" stroke="#174d81" fill="none" stroke-width="2.5"/>
        <g data-question fill="#476683" font-size="16">
          <text x="149" y="128">A 的下方应该放 T 还是 C？</text>
          <text x="149" y="158">选「配对」检查</text>
        </g>
        <g data-pairs>${ticks.map(i=>`<path stroke="#607f99" stroke-width="2" stroke-dasharray="4 3" d="M${x(i)} 80V118"/>`).join('')}</g>
        ${row(top,61,true)}
        <g data-bottom>${row(bottom,137,false)}</g>
        <g data-reverse fill="#106257"><path d="M252 166H47l10-6m-10 6 10 6" stroke="#106257" fill="none" stroke-width="2.5"/>
          <text x="148" y="193" font-size="15">下链　从右往左读</text>
        </g>
        <rect data-marker rx="8" fill="none" stroke="#b04919" stroke-width="2.6" width="42"/>
      </svg>
      <div role="status" aria-atomic="true"><b></b><span></span></div>
    </figure>`;
    const one=q=>host.querySelector(q);
    const buttons=host.querySelectorAll('button');
    const states=[
      ['上链　5′–A T C G–3′','先找 5′。上链左端是 5′，所以从 A 开始，读到右边的 G。','只看上链，从左往右是 A T C G。A 的下方应该放 T 还是 C？选配对检查。',0,61,42],
      ['对齐看下链　3′–T A G C–5′','竖着看每一对。上链的 A 对着下链的 T。此时从左到右写出的下链从 3′ 开始。','两链上下对齐，第一列是 A 和 T，下链右端是 5′。',0,61,118],
      ['单独读下链　5′–C G A T–3′','下链的 5′ 在右边，从 C 开始向左读。字母都没换，只是换了读的方向。','下链从右向左依次为 C G A T。',3,137,42],
      ['4 列 = 4 bp　两条链共 8 nt','框内有 1 对碱基（1 bp），共 2 个核苷酸（2 nt）。每条链各 4 nt，双链长 4 bp。','第四列的 G 和 C 是一对。四列共四对。',3,61,118]
    ];
    function draw(){
      const [headline,detail,description,column,y,height]=states[step];
      buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===step)));
      one('[data-question]').setAttribute('opacity',step===0?'1':'0');
      for (const attr of ['data-pairs','data-bottom','data-reverse']){
        one('['+attr+']').setAttribute('opacity',step>=(attr==='data-reverse'?2:1)?'1':'0');
      }
      one('[data-marker]').setAttribute('x',x(column)-21);
      one('[data-marker]').setAttribute('y',y-21);
      one('[data-marker]').setAttribute('height',height);
      one('svg').setAttribute('aria-label',description);
      one('b').textContent=headline;
      one('[role=status] span').textContent=detail;
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>{
      step=i;
      draw();
      try {sessionStorage.setItem(key,JSON.stringify(step));} catch (_) {}
      remember('strand-reading');
    }));
    draw();
  }
  function mountLengths(remember) {
    const host=document.querySelector('[data-gene-length]');
    if(!host) return;
    const key='biocs-g02-length-v1';
    let part=0;
    try{
      const saved=JSON.parse(sessionStorage.getItem(key));
      if(Number.isInteger(saved)&&saved>=0&&saved<=2) part=saved;
    } catch (_) {}
    // Fixed, illustrative transcript. Intervals use inclusive coordinates.
    const exons=[[100,109],[200,209]];
    const span=exons[1][1]-exons[0][0]+1;
    const length=exons.reduce((n,[a,b])=>n+b-a+1,0);
    const utr=4,cds=length-2*utr;
    const rows=[
      ['DNA','基因组跨度',span+' bp','209 − 100 + 1 = '+span+' bp','坐标从 1 开始，两端都算。中间的 90 bp 也在这段 DNA 里。'],
      ['RNA','成熟转录本',length+' nt','10 + 10 = '+length+' nt','剪接后保留两个 Exon。灰色间隔没有进入成熟 RNA，蓝色和绿色都要数。'],
      ['CDS','编码部分',cds+' nt','20 − 4 − 4 = '+cds+' nt','两端各有 4 nt 的 UTR。它们留在 RNA 中，但这里数的是中间绿色的编码区。']
    ];
    host.innerHTML=`<figure class="water-demo length-demo" id="gene-length" tabindex="-1">
      <figcaption>同一个例子，三种长度从哪儿来？</figcaption>
      <div role="group" aria-label="选择要数的部分">${rows.map(r=>`<button type="button">${r[0]}</button>`).join('')}</div>
      <svg viewBox="0 0 312 230" role="img" fill="#173957" font-size="16">
        <text x="8" y="17">DNA 坐标</text><text x="304" y="17" text-anchor="end">100 至 209</text>
        <text x="24" y="44">100–109</text><text x="288" y="44" text-anchor="end">200–209</text>
        <rect x="48" y="59" width="216" height="18" fill="#d3dbe3"/>
        <text x="156" y="73" text-anchor="middle" font-size="14">Intron · 90 bp</text>
        <g fill="#20558c"><rect x="24" y="54" width="24" height="28"/><rect x="264" y="54" width="24" height="28"/></g>
        <path d="M36 87L92 127M276 87L220 127" stroke="#698199" stroke-dasharray="5 4" fill="none" stroke-width="2"/>
        <text x="156" y="112" text-anchor="middle">剪接后放大</text>
        <rect x="26" y="134" width="260" height="34" fill="#18558b"/>
        <rect x="78" y="134" width="156" height="34" fill="#0d675d"/>
        <g fill="white" font-size="15" text-anchor="middle">
          <text x="52" y="156">UTR</text><text x="114" y="156">CDS</text>
          <text x="198" y="156">CDS</text><text x="260" y="156">UTR</text>
        </g>
        <path d="M156 134V168" stroke="white" stroke-width="2.5"/>
        <g text-anchor="middle" font-size="15">
          <text x="52" y="191">4</text><text x="117" y="191">6</text>
          <text x="195" y="191">6</text><text x="260" y="191">4</text>
          <text x="91" y="218">Exon 1 · 10 nt</text><text x="221" y="218">Exon 2 · 10 nt</text>
        </g>
        <rect data-length-frame rx="4" fill="none" stroke="#b44811" stroke-width="3"/>
      </svg>
      <div role="status" aria-atomic="true"><b></b><span></span></div>
    </figure>`;
    const one=q=>host.querySelector(q);
    const choices=host.querySelectorAll('button');
    function draw(){
      const [,label,number,formula,detail]=rows[part];
      choices.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===part)));
      const box=[[19,49,274,38],[21,129,270,44],[73,129,166,44]][part];
      ['x','y','width','height'].forEach((a,i)=>one('[data-length-frame]').setAttribute(a,box[i]));
      one('svg').setAttribute('aria-label',`橙框标出${label}，共 ${number}。上图为两个 Exon 和中间的 Intron，下图为拼接后放大的 RNA。`);
      one('b').textContent=label+'　'+formula;
      one('[role=status] span').textContent=detail;
    }
    choices.forEach((b,i)=>b.addEventListener('click',()=>{
      part=i;draw();
      try{sessionStorage.setItem(key,JSON.stringify(part));}catch(_){}
      remember('gene-length');
    }));
    draw();
  }
  function mountLayers(remember) {
    const host=document.querySelector('[data-layer-practice]');
    if(!host) return;
    const key='biocs-m02-layers-v1';
    const samples=[
      {id:'B',count:30,protein:'未检出',match:1,why:'有 RNA 读数，仍可能测不到蛋白。未检出只说明这次没有达到检测标准，不能断定蛋白不存在。'},
      {id:'A',count:0,protein:'检测到',match:0,why:'这次没计到 RNA，仍可能检测到先前合成的蛋白。检出蛋白也不能说明活性高。'}
    ];
    const answers=['一定检出','一定未检出','无法确定'];
    let sample=0;
    const guesses=[null,null];
    try {
      const saved=JSON.parse(sessionStorage.getItem(key));
      if(saved?.sample===1) sample=1;
      guesses.forEach((_,i)=>{
        const v=saved?.guesses?.[i];
        if(Number.isInteger(v)&&v>=0&&v<answers.length) guesses[i]=v;
      });
    } catch (_) {}
    host.innerHTML=`<figure class="water-demo layer-practice" id="read-layers" tabindex="-1">
      <figcaption>只看 DNA 和 RNA，蛋白一定能检出吗？</figcaption>
      <div role="group" aria-label="选择模拟样本">${samples.map(s=>`<button type="button">样本 ${s.id}</button>`).join('')}</div>
      <dl><div><dt>DNA 位点</dt><dd>存在</dd></div>
          <div><dt>RNA count</dt><dd data-count></dd></div>
          <div><dt>蛋白信号</dt><dd data-signal></dd></div></dl>
      <div role="group" aria-label="根据前两项预测蛋白检测结果">${answers.map(a=>`<button type="button">${a}</button>`).join('')}</div>
      <div role="status" aria-atomic="true"></div>
    </figure>`;
    const one=q=>host.querySelector(q);
    const groups=host.querySelectorAll('[role=group]');
    const status=one('[role=status]');
    function draw(){
      const current=samples[sample],answer=guesses[sample];
      groups.forEach((group,i)=>group.querySelectorAll('button').forEach((b,k)=>{
        b.setAttribute('aria-pressed',String(k===(i?answer:sample)));
      }));
      one('[data-count]').textContent=current.count;
      one('[data-signal]').textContent=answer===null?'待揭晓':current.protein;
      const label='样本 '+current.id+' 的 RNA count 为 '+current.count+'。';
      if(answer===null) {
        status.textContent=label+'先选一个判断，再看蛋白检测结果。';
        return;
      }
      const feedback=answer===2?'判断正确。':answer===current.match?'这次碰巧猜中了结果，但前两项不能保证这个结果。':'预测与实测不同。';
      status.textContent=feedback+'样本 '+current.id+' 的蛋白信号为“'+current.protein+'”。'+current.why;
    }
    groups.forEach((group,i)=>group.querySelectorAll('button').forEach((b,k)=>b.addEventListener('click',()=>{
      if(i===0) sample=k;
      else guesses[sample]=k;
      draw();
      try {sessionStorage.setItem(key,JSON.stringify({sample,guesses}));} catch (_) {}
      remember('read-layers');
    })));
    draw();
  }
  // This exercise uses the one fixed fragment in M03, with its orientation shown.
  function mountTemplate(remember) {
    const host=document.querySelector('[data-template-practice]');
    if(!host) return;
    const key='biocs-m03-template-v1';
    const coding='ATGGCTTAA', template='TACCGAATT', expected='AUGGCUUAA';
    const letters=['A','U','G','C'];
    const size=expected.length;
    let count=0,guess='';
    try {
      const saved=JSON.parse(sessionStorage.getItem(key));
      if(Number.isInteger(saved?.count)&&saved.count>=0&&saved.count<=size){
        count=saved.count;
        if(count<size&&letters.includes(saved.guess)&&saved.guess!==expected[count]) guess=saved.guess;
      }
    } catch (_) {}
    const row=(name,left,right,line)=>`<div class="template-row"><b>${name}</b>
      <div><span>${left}′</span>${[...line].map(base=>`<i>${base}</i>`).join('')}<span>${right}′</span></div></div>`;
    host.innerHTML=`<figure id="read-template" class="water-demo template-practice" tabindex="-1">
      <figcaption>读模板，给 RNA 添一个字母</figcaption>
      <div role="img" class="template-sequence">
        ${row('Coding · 编码链',5,3,coding)}
        ${row('Template · 模板链　读 →',3,5,template)}
        ${row('RNA · 新片段　写 →',5,3,'·········')}
      </div>
      <div role="group" aria-label="给 RNA 选择下一个字母">${letters.map(base=>`<button type="button">${base}</button>`).join('')}</div>
      <div role="status" aria-atomic="true"></div>
      <div class="template-nav"><button type="button">退一列</button><span></span><button type="button">从头写</button></div>
    </figure>`;
    const one=q=>host.querySelector(q);
    const rows=host.querySelectorAll('.template-row');
    const buttons=host.querySelectorAll('[role=group] button');
    const [back,restart]=host.querySelectorAll('.template-nav button');
    function draw(){
      const done=count===size, active=expected.slice(0,count);
      rows.forEach((row,j)=>row.querySelectorAll('i').forEach((el,k)=>{
        el.classList.toggle('current',count===k);
        if(j===2) el.textContent=active[k]||(count===k?'?':'·');
      }));
      one('[role=img]').setAttribute('aria-label',`编码链 5′ ${coding} 3′，模板链 3′ ${template} 5′。RNA 从 5′ 向 3′ 写，已写 ${active||'0 个字母'}。`);
      one('.template-nav span').textContent=`已写 ${count} / ${size}`;
      back.disabled=count===0;
      restart.disabled=!count&&!guess;
      buttons.forEach(b=>b.setAttribute('aria-disabled',String(done)));
      const prompt=`第 ${count+1} 列，模板是 ${template[count]}。RNA 应该写什么？`;
      const previous=count?`第 ${count} 列，${template[count-1]} 配 ${expected[count-1]}。`:'';
      one('[role=status]').textContent=done
        ? `完成了。5′–AUG GCU UAA–3′。对照最上排，只有第 2、6、7 列的 T 换成了 U。`
        : guess
          ? `第 ${count+1} 列选了 ${guess}。模板是 ${template[count]}，应配 ${expected[count]}。${template[count]==='T'?'只有对照编码链时，才直接把 T 换成 U。':'试着从中间一排重新配对。'}`
          : previous+prompt;
    }
    function update(){
      draw();
      try{sessionStorage.setItem(key,JSON.stringify({count,guess}));}catch(_){}
      remember('read-template');
    }
    buttons.forEach(b=>b.addEventListener('click',()=>{
      if(count===size)return;
      guess=b.textContent;
      if(guess===expected[count]){count++;guess='';}
      update();
    }));
    back.addEventListener('click',()=>{count=Math.max(0,count-1);guess='';update();if(!count) buttons[0].focus({preventScroll:true});});
    restart.addEventListener('click',()=>{count=0;guess='';update();buttons[0].focus({preventScroll:true});});
    draw();
  }
  function mountIsoforms(remember) {
    const host=document.querySelector('[data-isoform-mix]');
    if(!host)return;
    const key='biocs-m04-isoforms-v1';
    let a=80,fragment=0;
    const evidence=[
      ['E1 内部','A 和 B 都有 E1。只读到 E1 内部，无法判断这条读段来自哪个版本。'],
      ['E1 → E2','只有 A 把 E1 直接接到 E2。这个连接支持保留 E2，但单条读段无法告诉你 A 所占的比例。'],
      ['E1 → E3','只有 B 把 E1 直接接到 E3。这个连接支持跳过 E2，不能单凭它确定其他位置的结构。']
    ];
    try {
      const saved=JSON.parse(sessionStorage.getItem(key));
      if(Number.isInteger(saved?.a)&&saved.a>=0&&saved.a<=100&&saved.a%5===0) a=saved.a;
      if(Number.isInteger(saved?.fragment)&&evidence[saved.fragment]) fragment=saved.fragment;
    } catch (_) {}
    host.innerHTML=`<figure class="water-demo isoform-demo" id="isoform-mix" tabindex="-1">
      <figcaption>每个样本 100 条 RNA，组成能差多少？</figcaption>
      <label for="isoform-a">样本 2 中的 A <b></b></label>
      <input type="range" min="0" max="100" step="5" autocomplete="off" id="isoform-a">
      <div class="isoform-sample"><span>样本 1</span><b>A 80</b><b>B 20</b><span>共 100</span></div>
      <div class="isoform-bar" aria-hidden="true"><i style="width:80%"></i></div>
      <div class="isoform-sample"><span>样本 2</span><b></b><b></b><span>共 100</span></div>
      <div class="isoform-bar" aria-hidden="true"><i></i></div>
      <output for="isoform-a"></output>
      <strong>橙线标出的读段能对上哪种结构？</strong>
      <div role="group" aria-label="选择一段假想的短读段">${evidence.map(([name])=>`<button type="button">${name}</button>`).join('')}</div>
      <div class="isoform-row" aria-label="A 保留 E2"><b>A</b><span>E1</span><span>E2</span><span>E3</span></div>
      <div class="isoform-row" aria-label="B 跳过 E2"><b>B</b><span>E1</span><span>E3</span></div>
      <div role="status" aria-atomic="true"></div>
    </figure>`;
    const one=q=>host.querySelector(q);
    const slider=one('input'), counts=host.querySelectorAll('.isoform-sample b');
    const buttons=host.querySelectorAll('button'), rows=host.querySelectorAll('.isoform-row');
    function paint(){
      slider.value=String(a);
      slider.setAttribute('aria-valuetext',`A 有 ${a} 条，B 有 ${100-a} 条`);
      one('label b').textContent=a+' 条';
      counts[2].textContent='A '+a;
      counts[3].textContent='B '+(100-a);
      host.querySelectorAll('.isoform-bar i')[1].style.width=a+'%';
      const diff=Math.abs(a-80);
      const summary=diff?`A ${a<80?'少':'多'} ${diff}，B ${a<80?'多':'少'} ${diff}，总数变化为 0。`:'两个样本都是 80 + 20 = 100。向左调到 20，看看哪一部分增加。';
      one('output').textContent=summary+(diff?(a===0||a===100?'样本 2 只剩一个版本。':'两种版本都还在。'):'');
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===fragment)));
      rows.forEach((row,i)=>{
        const match=fragment===0||fragment===i+1;
        row.classList.toggle('matches',match);
        row.dataset.part=match?(fragment?'junction':'shared'):'';
      });
      const absent=(fragment===1&&a===0)||(fragment===2&&a===100);
      one('[role=status]').textContent=absent
        ? `只有 ${fragment===1?'A':'B'} 符合这段连接。样本 2 里这个版本有 0 条。这里比较的是候选结构，没有从样本 2 读到这段连接。`
        : evidence[fragment][1];
    }
    function save(){
      paint();
      try{sessionStorage.setItem(key,JSON.stringify({a,fragment}));}catch(_){}
      remember('isoform-mix');
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>{fragment=i;save();}));
    slider.addEventListener('input',()=>{a=Number(slider.value); save();});
    paint();
    const sync=()=>requestAnimationFrame(paint);
    window.addEventListener('pageshow',sync);
    window.addEventListener('popstate',sync);
    return ()=>{
      window.removeEventListener('pageshow',sync);
      window.removeEventListener('popstate',sync);
    };
  }
  function mountFrame(remember) {
    const host=document.querySelector('[data-frame-example]');
    if(!host)return;
    const key='biocs-m05-read-frame-v1';
    // Fixed illustrations only. The underline follows the same three original letters.
    const examples=[
      {label:'原片段',groups:['AUG','GCU','UAA'],marks:['Met','Ala','停止'],answer:0,
        why:'9 位分成 3 组。UAA 让核糖体停止，所以只得到 Met–Ala，共 2 个氨基酸。'},
      {label:'多 1 位',groups:['AUG','CGC','UUA','A'],marks:['Met','Arg','Leu','缺两位'],answer:2,
        why:'下划线分在两组。UUA 指定 Leu，末尾单独的 A 不够一组。已读到 3 个氨基酸，后面还有多长仍然未知。'},
      {label:'多 3 位',groups:['AUG','GCU','GCU','UAA'],marks:['Met','Ala','Ala','停止'],answer:1,
        why:'多出的三位占满一组，后面的 GCU 和 UAA 仍各占一组。链变成 Met–Ala–Ala，共 3 个氨基酸。'}
    ];
    const guesses=['2 个','3 个','还不能确定'];
    let index=0,answers=examples.map(()=>-1);
    try{
      const saved=JSON.parse(sessionStorage.getItem(key));
      if(Number.isInteger(saved?.index)&&examples[saved.index])index=saved.index;
      answers=answers.map((_,i)=>Number.isInteger(saved?.answers?.[i])&&guesses[saved.answers[i]]?saved.answers[i]:-1);
    }catch(_){}
    host.innerHTML=`<figure class="water-demo frame-demo" id="read-frame" tabindex="-1">
      <figcaption>同一起点，最后三位还能叫停吗？</figcaption>
      <div role="group" aria-label="对比三种分组">${examples.map(x=>`<button type="button">${x.label}</button>`).join('')}</div>
      <div class="frame-strip" role="img"></div>
      <div class="frame-question">按图中信息，整条链最终有几个氨基酸？</div>
      <div role="group" aria-label="判断整条链的长度">${guesses.map(x=>`<button type="button">${x}</button>`).join('')}</div>
      <div role="status" aria-atomic="true"></div>
      <button type="button" class="frame-retry">重新判断这一组</button>
    </figure>`;
    const [cases,choices]=host.querySelectorAll('[role=group]');
    const strip=host.querySelector('.frame-strip'), feedback=host.querySelector('[role=status]'),retry=host.querySelector('.frame-retry');
    function draw(){
      const {label,groups,marks,answer,why}=examples[index];
      const guess=answers[index],solved=guess===answer;
      [cases,choices].forEach((group,i)=>[...group.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===(i?guess:index)))));
      strip.innerHTML=groups.map((word,i)=>{
        const prefix=index===1?(i===2?1:i===3?0:3):i===groups.length-1?0:3;
        const tail=word.slice(prefix);
        return `<div><b>${word.slice(0,prefix)}${tail?`<u>${tail}</u>`:''}</b><span>${solved?marks[i]:i===0?'Met':'?'}</span></div>`;
      }).join('');
      strip.setAttribute('aria-label',label+'，从左向右 '+groups.join('，')+'。'+(index===1?'末尾 UAA 分在两个框里。':'最后一个框是 UAA。')+(solved?marks.join('，'):''));
      feedback.textContent=solved?'判断正确。'+why:guess<0
        ? label+'。每个框装三个字母。先找完整的停止指令，再数它前面有几组。'
        : index===1?'先找同一个框里的 UAA。片段结束时，还能确定核糖体已经停止吗？'
        : '末尾的 UAA 单独占了一组。停在这里时，这一组还会加一个氨基酸吗？再数一次。';
      retry.disabled=guess<0;
    }
    function update(){
      draw();
      try{sessionStorage.setItem(key,JSON.stringify({index,answers}));}catch(_){}
      remember('read-frame');
    }
    [...cases.children].forEach((b,i)=>b.addEventListener('click',()=>{index=i;update();}));
    [...choices.children].forEach((b,i)=>b.addEventListener('click',()=>{answers[index]=i;update();}));
    retry.addEventListener('click',()=>{answers[index]=-1;update();choices.children[0].focus({preventScroll:true});});
    draw();
  }
  function mountMethylation(remember) {
    const host=document.querySelector('[data-methyl-example]');
    if(!host)return;
    const key='biocs-m06-evidence-v1';
    const options=['一定下降','一定不变','还不能判断'];
    const tissues=[{name:'A',rna:4},{name:'B',rna:8}];
    let answers=[-1,-1];
    try{
      const saved=JSON.parse(sessionStorage.getItem(key));
      answers=answers.map((_,i)=>Number.isInteger(saved?.[i])&&options[saved[i]]?saved[i]:-1);
    }catch(_){}
    const dots=n=>Array.from({length:10},(_,i)=>`<i class="${i<n?'tagged':''}"></i>`).join('');
    host.innerHTML=`<figure id="methyl-compare" class="water-demo methyl-demo" tabindex="-1">
      <figcaption>同一个 CpG 位点 · 每组 10 份读数</figcaption>
      <div class="methyl-key">实心点带甲基，空心点未带甲基</div>
      ${[2,6].map((count,i)=>`<div class="methyl-row"><span>组 ${i+1}</span><div aria-hidden="true">${dots(count)}</div><b>${count}/10</b></div>`).join('')}
      <p>两个组织都从 20% 升到 60%，增加 40 个百分点。只凭这些点，能判断组 2 的 RNA 怎样变吗？</p>
      ${tissues.map(({name})=>`<div class="methyl-tissue">
        <strong>组织 ${name} · Gene X</strong>
        <div role="group" aria-label="组织 ${name} 的 RNA 能否确定">${options.map(s=>`<button type="button">${s}</button>`).join('')}</div>
        <div class="methyl-rna" aria-label="模拟 RNA 相对读数">
          <span>组 1</span><i><em style="width:80%"></em></i><b>8</b>
          <span>组 2</span><i><em></em></i><b></b>
        </div>
        <div role="status"></div>
      </div>`).join('')}
      <div class="methyl-summary" role="status"></div>
      <button class="methyl-retry" type="button">遮住读数再试</button>
    </figure>`;
    const rows=host.querySelectorAll('.methyl-tissue'), summary=host.querySelector('.methyl-summary');
    const retry=host.querySelector('.methyl-retry');
    function draw(){
      rows.forEach((row,i)=>{
        const chosen=answers[i], reveal=chosen!==-1, {name,rna}=tissues[i];
        row.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',String(chosen===k)));
        row.querySelector('.methyl-rna b:last-child').textContent=reveal?String(rna):'?';
        row.querySelector('.methyl-rna i:last-of-type em').style.width=reveal?rna*10+'%':'0%';
        row.querySelector('.methyl-rna').classList.toggle('masked',!reveal);
        const actual='组织 '+name+' 的 RNA '+(rna===8?'保持在 8。':'从 8 降至 4。');
        const verdict=chosen===2?'判断正确。':chosen===i?'猜中了结果，但单看甲基化还不能确定。':'读数与预测不同。';
        row.querySelector('[role=status]').textContent=reveal?verdict+actual:'选一个判断，揭开组 2 的 RNA 读数。';
      });
      const done=answers.every(n=>n>=0);
      summary.textContent=done?'同样的甲基化变化，RNA 有两种结果。组织 B 就能反驳“一定下降”。组织 A 也只显示两项一起变化，原因还不清楚。':'';
      retry.disabled=answers.every(n=>n<0);
    }
    function update(){
      draw();
      try{sessionStorage.setItem(key,JSON.stringify(answers));}catch(_){}
      remember('methyl-compare');
    }
    rows.forEach((row,i)=>row.querySelectorAll('button').forEach((b,k)=>b.addEventListener('click',()=>{answers[i]=k;update();})));
    retry.addEventListener('click',()=>{answers=[-1,-1];update();rows[0].querySelector('button').focus({preventScroll:true});});
    draw();
  }
  function mountPacking(remember) {
    const host=document.querySelector('[data-packing-example]');
    const worked=document.querySelector('.worked');
    if(!host || !worked)return;
    const key='biocs-x01-packing-v1', lengths=[20,40,60];
    let length=20, answer=-1, count=3;
    try{
      const saved=JSON.parse(sessionStorage.getItem(key));
      if(lengths.includes(saved?.length))length=saved.length;
      if([0,1,2].includes(saved?.answer))answer=saved.answer;
      if(Number.isInteger(saved?.count)&&saved.count>=0&&saved.count<=4)count=saved.count;
    }catch(_){}
    function save(id){
      try{sessionStorage.setItem(key,JSON.stringify({length,answer,count}));}catch(_){}
      remember(id);
    }
    const buttons=items=>items.map(label=>`<button type="button">${label}</button>`).join('');
    const cores=[0,1,2].map(i=>`<g class="pack-core">
      <circle r="31" fill="#d6e8ef" stroke="#91b7c6"/>
      <path d="M-32 0 C-32 -39 32 -39 32 0 C32 37 -32 37 -32 7 C-32 -24 32 -24 32 0" fill="none" stroke="#155489" stroke-width="5" stroke-linecap="round"/>
      <text y="10" fill="#103453" font-size="16" font-weight="700">${i+1}</text>
      <text y="51" fill="#155489" font-size="17">147</text></g>`).join('');
    host.innerHTML=`<figure id="packing-compare" class="water-demo pack-demo" tabindex="-1">
      <figcaption>沿 DNA 数一遍，有几段连接区？</figcaption>
      <svg viewBox="0 0 320 145" aria-hidden="true" text-anchor="middle">
        <g class="pack-links" fill="#af4a11"><rect y="39.5" height="5"/><rect y="39.5" height="5"/></g>
        ${cores}
        <g class="pack-bars" fill="#155489" transform="translate(6 111)">
          <rect width="80" height="16"/><rect fill="#af4a11" height="16"/><rect width="80" height="16"/><rect fill="#af4a11" height="16"/><rect width="80" height="16"/>
        </g>
      </svg>
      <div class="pack-key">上图看缠绕，下图按 bp 数比较长度。<br>蓝色是核心 DNA，橙色是连接区。</div>
      <strong>设定每段 Linker DNA 的长度</strong>
      <div class="pack-length" role="group" aria-label="每段连接 DNA 的长度">${buttons(lengths.map(n=>n+' bp'))}</div>
      <div class="pack-total" role="status"></div>
      <strong>能据此判断 Gene X 更容易被接触吗？</strong>
      <div class="pack-choices" role="group" aria-label="判断可及性">${buttons(['能，看长度','能，看数量','还不能'])}</div>
      <div class="pack-feedback" role="status"></div>
      <button class="pack-retry" type="button">恢复初始示例</button>
    </figure>`;
    const el=s=>host.querySelector(s);
    function draw(){
      const gap=length*0.65;
      const centers=[160-64-gap,160,160+64+gap];
      host.querySelectorAll('.pack-core').forEach((g,i)=>g.style.transform='translate('+centers[i]+'px,42px)');
      host.querySelectorAll('.pack-links rect').forEach((rect,i)=>{
        rect.style.transform='translateX('+(centers[i]+32)+'px)';
        rect.setAttribute('width',gap);
      });
      let x=0;
      host.querySelectorAll('.pack-bars rect').forEach((rect,i)=>{
        const width=i%2===0?80:length*80/147;
        rect.style.transform='translateX('+x+'px)';
        rect.setAttribute('width',width);
        x+=width;
      });
      const total=441+2*length;
      el('.pack-total').innerHTML=`3 × 147 + 2 × ${length} = <b>${total} bp</b><br>核心合计 441 bp，连接区共 ${length*2} bp。${length===20?'试着把每段增加 20 bp。':'比每段 20 bp 的例子多 '+(total-481)+' bp。'}`;
      host.querySelectorAll('.pack-length button').forEach((b,i)=>b.setAttribute('aria-pressed',String(length===lengths[i])));
      host.querySelectorAll('.pack-choices button').forEach((b,i)=>b.setAttribute('aria-pressed',String(answer===i)));
      el('.pack-feedback').textContent=answer<0?'选一个判断，看看还缺哪条信息。':[
        '连接区更长，增加的是这段示例的总长度。Gene X 的结合位点可能仍被核心覆盖。',
        '三个例子都有三个核心。要看的是结合位点与核心的位置关系，还要考虑其他结合蛋白。',
        '判断正确。图中没有标出 Gene X 的结合位点。只数碱基，无法知道这个位点有没有露出来。'
      ][answer];
      el('.pack-retry').disabled=answer===-1&&length===20;
    }
    const change=()=>{draw();save('packing-compare');};
    host.querySelectorAll('.pack-length button').forEach((b,i)=>b.addEventListener('click',()=>{length=lengths[i];change();}));
    host.querySelectorAll('.pack-choices button').forEach((b,i)=>b.addEventListener('click',()=>{answer=i;change();}));
    el('.pack-retry').addEventListener('click',()=>{length=20;answer=-1;change();el('.pack-length button').focus({preventScroll:true});});
    draw();

    const mix=document.createElement('figure');
    mix.id='peak-mix';mix.tabIndex=-1;mix.className='water-demo pack-demo';
    mix.innerHTML=`<figcaption>只换细胞比例，平均信号会怎样？</figcaption>
      <div class="pack-key">A 每个贡献 10，B 每个贡献 2。<br>条长表示平均信号，范围 0 到 10。</div>
      ${['样本一','样本二'].map(label=>`<div class="pack-sample"><strong>${label}</strong><div></div><span><i></i></span><b></b></div>`).join('')}
      <strong>样本二的 4 个细胞里，几个是 A？</strong>
      <div class="pack-count" role="group" aria-label="样本二的 A 类细胞数">${buttons([0,1,2,3,4])}</div>
      <div class="pack-result" role="status"></div>`;
    worked.after(mix);
    function drawMix(){
      mix.querySelectorAll('.pack-count button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===count)));
      mix.querySelectorAll('.pack-sample').forEach((row,i)=>{
        const a=i?count:1, signal=(10*a+2*(4-a))/4;
        row.querySelector('div').innerHTML='<em>A</em>'.repeat(a)+'<em class="cell-b">B</em>'.repeat(4-a);
        row.querySelector('i').style.width=signal*10+'%';
        row.querySelector('b').textContent=signal;
      });
      const mean=(10*count+2*(4-count))/4;
      mix.querySelector('.pack-result').innerHTML=`(${count} × 10 + ${4-count} × 2) ÷ 4 = <b>${mean}</b><br>${count===1?'两份样本的组成相同，均值也相同。':'样本二的均值是样本一的 '+mean/4+' 倍。两类细胞各自的信号都没有改变。'}`;
    }
    mix.querySelectorAll('.pack-count button').forEach((b,i)=>b.addEventListener('click',()=>{count=i;drawMix();save('peak-mix');}));
    drawMix();
  }
  function mountFork(remember) {
    const host=document.querySelector('[data-fork-example]');
    const worked=document.querySelector('.worked');
    if(!host||!worked)return;
    const key='biocs-x02-fork-v1', sides=['左','右'];
    let side=1,answers=[-1,-1],count=2,completed=false;
    try{
      const saved=JSON.parse(sessionStorage.getItem(key));
      if(saved?.side===0)side=0;
      answers=answers.map((_,i)=>[0,1].includes(saved?.answers?.[i])?saved.answers[i]:-1);
      if(Number.isInteger(saved?.count)&&saved.count>=0&&saved.count<=4)count=saved.count;
      completed=saved?.completed===true;
    }catch(_){}
    function save(id){
      try{sessionStorage.setItem(key,JSON.stringify({side,answers,count,completed}));}catch(_){}
      remember(id);
    }
    const buttons=labels=>labels.map(label=>`<button type="button">${label}</button>`).join('');
    function select(container,selector,n){
      container.querySelectorAll(selector+' button').forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
    }
    const arrow=(x,y,end)=>{
      const tail=end+(x<end?-7:7);
      return `<path d="M${x} ${y}H${end}M${tail} ${y-5}L${end} ${y}L${tail} ${y+5}"/>`;
    };
    const halves=[0,1].map(i=>{
      const left=63+101*i, right=left+93;
      const chain=(top,leading)=>{
        const y=top?85:147;
        const mark=(a,b)=>top?arrow(a,y,b):arrow(b,y,a);
        return `<g data-strand="${top?'top':'bottom'}">
          <g class="fork-new">${leading?mark(left,right):mark(left,left+38)+mark(right-38,right)}</g>
          <text x="${left+46}" y="${top?107:136}">${leading?'连续':'分段'}</text>
        </g>`;
      };
      return `<g class="fork-half">
        <g class="fork-guess fork-new">${arrow(left+19,85,right-19)}${arrow(right-19,147,left+19)}</g>
        <g class="fork-reveal">${chain(true,i===1)}${chain(false,i===0)}</g>
      </g>`;
    }).join('');
    host.innerHTML=`<figure id="fork-choice" class="water-demo fork-demo" tabindex="-1">
      <figcaption>同一个起点，两边的领先链在哪里？</figcaption>
      <div role="group" class="fork-sides" aria-label="选一侧复制叉">${buttons(['← 左侧复制叉','右侧复制叉 →'])}</div>
      <svg viewBox="0 0 320 198" role="img" text-anchor="middle">
        <rect class="fork-focus" x="41" y="52" width="119" height="128" rx="6" fill="#e0effb"/>
        <g font-size="16" fill="#173e60" font-weight="600">
          <text x="160" y="23">起点</text>
          <path d="M160 31V182" stroke="#8294aa" stroke-dasharray="4 4"/>
          <text x="76" y="43">← 向左开</text><text x="244" y="43">向右开 →</text>
          <path d="M9 111H36L62 64H258L284 111H311 M9 121H36L62 168H258L284 121H311" fill="none" stroke="#155489" stroke-width="4"/>
          <text x="17" y="98">3′</text><text x="303" y="98">5′</text>
          <text x="17" y="148">5′</text><text x="303" y="148">3′</text>
        </g>
        <g fill="#0c6154" font-size="16" font-weight="600">${halves}</g>
      </svg>
      <div class="fork-key">蓝线是旧模板，绿箭头指向新链的 3′ 端。<br>浅蓝底是当前侧。选出领先链，再看分段位置。</div>
      <strong class="fork-prompt"></strong>
      <div role="group" class="fork-options" aria-label="预测领先链的位置">${buttons(['上方新链','下方新链'])}</div>
      <div class="fork-feedback" role="status"></div>
      <button type="button" class="fork-retry">遮住两边答案</button>
    </figure>`;
    function draw(){
      const current=answers[side],correct=1-side;
      const where=side?'上方':'下方', dir=side?'右':'左';
      select(host,'.fork-sides',side);
      select(host,'.fork-options',current);
      host.querySelector('.fork-focus').style.transform='translateX('+side*119+'px)';
      const description=['上方旧模板从左到右为 3′ 到 5′，下方相反。上方新链向右长，下方新链向左长。'];
      host.querySelectorAll('.fork-half').forEach((g,i)=>{
        const reveal=answers[i]>=0;
        g.classList.toggle('is-revealed',reveal);
        if(reveal)description.push(sides[i]+'侧'+(i?'上':'下')+'方新链连续，另一条分段。');
      });
      host.querySelector('svg').setAttribute('aria-label',description.join(''));
      host.querySelector('.fork-prompt').textContent=dir+'侧复制叉向'+dir+'移，哪条新链能连续跟上？';
      host.querySelector('.fork-feedback').textContent=current<0?'比较开口方向与新链箭头，先选一条。':
        (current===correct?'判断正确。':'再看箭头。')+where+'新链的 3′ 端向'+dir+'延长，与复制叉同向。'+
        (answers[1-side]<0?'换到另一侧再试。':'换到另一侧，上下两条新链的角色互换，合成方向仍是 5′→3′。');
      host.querySelector('.fork-retry').disabled=answers.every(n=>n<0);
    }
    const change=()=>{draw();save('fork-choice');};
    host.querySelectorAll('.fork-sides button').forEach((b,i)=>b.addEventListener('click',()=>{side=i;change();}));
    host.querySelectorAll('.fork-options button').forEach((b,i)=>b.addEventListener('click',()=>{answers[side]=i;change();}));
    host.querySelector('.fork-retry').addEventListener('click',()=>{
      answers=[-1,-1];change();host.querySelector('.fork-options button').focus({preventScroll:true});
    });
    draw();

    const mix=document.createElement('figure');
    mix.id='copy-timing';mix.tabIndex=-1;mix.className='water-demo fork-demo';
    mix.innerHTML=`<figcaption>改变 4 个细胞的状态，比较两处 DNA 份数</figcaption>
      <div class="fork-key">中间四列各代表一个细胞，每点是一份 DNA。<br>蓝点是原有份数，绿点是新增加的份数。</div>
      <table><thead><tr><th scope="col">区间</th>${Array.from({length:4},()=>'<th scope="col"></th>').join('')}<th scope="col">总计</th></tr></thead>
      <tbody>${['E','L'].map(letter=>`<tr><th scope="row">${letter}</th><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody></table>
      <strong>最初有几个细胞在 S 期中途？</strong>
      <div role="group" class="fork-count" aria-label="S 期细胞的起始个数">${buttons([0,1,2,3,4])}</div>
      <div role="group" class="fork-phase" aria-label="继续观察这几个细胞">${buttons(['S 期中途','完成复制，未分裂'])}</div>
      <div class="fork-total" role="status"></div>`;
    worked.after(mix);
    function drawCopies(){
      const totalE=8+count*2,totalL=completed?totalE:8;
      select(mix,'.fork-count',count);
      select(mix,'.fork-phase',Number(completed));
      const phase=i=>i<count?(completed?'G2':'S'):'G1';
      mix.querySelectorAll('thead th').forEach((th,i)=>{
        if(i>0&&i<5){th.textContent=phase(i-1);th.setAttribute('aria-label','细胞 '+i+'，'+phase(i-1)+' 期');}
      });
      mix.querySelectorAll('tbody tr').forEach((tr,row)=>{
        tr.querySelectorAll('td').forEach((td,i)=>{
          if(i===4){td.textContent=row===0?totalE:totalL;return;}
          const n=(i<count&&(row===0||completed))?4:2;
          td.innerHTML='<span aria-hidden="true">'+'<i></i>'.repeat(n)+'</span>';
          td.setAttribute('aria-label',n+' 份');
        });
      });
      mix.querySelector('.fork-total').innerHTML=`E/L = ${totalE} ÷ ${totalL} = <b>${totalE/totalL}</b><br>`+
        (count===0?'全部停在 G1 期。两个区间各有 4 × 2 份。选几个 S 期细胞再比较。':
         completed?'这 '+count+' 个细胞已完成复制，进入 G2 期。L 也复制完了，两处份数重新相同。':
         '每个 S 期细胞的 E 比 L 多 2 份。合计多 '+count+' × 2 = '+(count*2)+' 份。让它们完成复制再比较。');
    }
    const sync=()=>{drawCopies();save('copy-timing');};
    mix.querySelectorAll('.fork-count button').forEach((b,i)=>b.addEventListener('click',()=>{count=i;sync();}));
    mix.querySelectorAll('.fork-phase button').forEach((b,i)=>b.addEventListener('click',()=>{completed=i===1;sync();}));
    drawCopies();
  }
  function mountTranscription(remember) {
    const host=document.querySelector('[data-transcript-direction]');
    const plot=document.querySelector('[data-rna-balance]');
    if(!host||!plot)return;
    const key='biocs-x05-transcription-v1',times=[0,5,10,20,40,Infinity];
    let way=0,answers=[-1,-1],index=2;
    try{
      const saved=JSON.parse(sessionStorage.getItem(key));
      if(saved?.way===1)way=1;
      answers=answers.map((_,i)=>[0,1].includes(saved?.answers?.[i])?saved.answers[i]:-1);
      if(Number.isInteger(saved?.index)&&times[saved.index]!==undefined)index=saved.index;
    }catch(_){}
    function save(id){
      try{sessionStorage.setItem(key,JSON.stringify({way,answers,index}));}catch(_){}
      remember(id);
    }
    const buttons=(name,label,labels)=>`<div class="rna-${name}" role="group" aria-label="${label}">${labels.map(text=>`<button type="button">${text}</button>`).join('')}</div>`;
    const group=(container,name)=>container.querySelectorAll('.rna-'+name+' button');
    const select=(container,name,current)=>group(container,name).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));

    host.innerHTML=`<figure class="water-demo fork-demo" id="transcript-direction" tabindex="-1">
      <figcaption>沿着转录方向，找出模板链</figcaption>
      ${buttons('way','切换转录方向',['向右转录 →','← 向左转录'])}
      <svg viewBox="0 0 280 152" role="img" fill="#183954" font-size="14" text-anchor="middle"></svg>
      <strong>聚合酶读哪一条 DNA 链？</strong>
      ${buttons('options','选择模板链',['上链','下链'])}
      <div class="rna-feedback" role="status"></div>
      <button class="rna-retry fork-retry" type="button">遮住两种答案</button>
    </figure>`;
    function drawStrands(){
      const answer=answers[way],reveal=answer>=0,template=1-way;
      const dir=way?'左':'右',which=way?'上':'下',side=way?'左端':'右端';
      select(host,'way',way);
      select(host,'options',answer);
      const arrow=(y,color)=>`<g stroke="${color}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(${way?312:0} ${y}) scale(${way?-1:1} 1)">
        <path class="rna-arrow" d="M74 0H238" pathLength="1"/><path d="M229 -6L238 0L229 6"/></g>`;
      const svg=host.querySelector('svg');
      svg.innerHTML=`<text x="22" y="18">转录</text>${arrow(13,'#174c85')}
        ${[0,1].map(i=>{
          const y=49+i*38,match=reveal&&template===i;
          return `<g fill="${match?'#006452':'#294966'}">
            <text x="22" y="${y+5}">${i?'下':'上'}链</text>
            <text x="56" y="${y+5}">${i?'3':'5'}′</text>
            <text x="256" y="${y+5}">${i?'5':'3'}′</text>
            <path d="M74 ${y}H238" stroke="${match?'#00715e':'#59718a'}" stroke-width="${match?5:2.5}"/>
            ${reveal?`<rect x="123" y="${y-12}" width="66" height="24" fill="#fff"/>
              <text x="156" y="${y+5}" font-weight="600">${match?'模板链':'非模板链'}</text>`:''}</g>`;
        }).join('')}
        <text x="22" y="133">RNA</text>
        ${reveal?`<text x="56" y="133">${way?'3':'5'}′</text>${arrow(128,'#ae450a')}<text x="256" y="133">${way?'5':'3'}′</text>`:
        '<text x="156" y="133" fill="#8a3c12">3′ 端往哪边长？</text>'}`;
      svg.setAttribute('aria-label','上链从左到右是 5′ 至 3′，下链为 3′ 至 5′。转录向'+dir+'。'+(reveal?which+'链为模板，RNA 的 3′ 端在'+side+'。':''));
      host.querySelector('.rna-feedback').textContent=!reveal?'先选一条链。顺着箭头，从哪条链的 3′ 端能走到 5′ 端？':
        (answer===template?'判断正确。':'再看两个端点。')+'向'+dir+'走时，聚合酶沿'+which+'链从 3′ 读到 5′。新 RNA 在'+side+'的 3′ 端延长。';
      host.querySelector('.rna-retry').disabled=answers.every(n=>n===-1);
    }
    const refresh=()=>{drawStrands();save('transcript-direction');};
    group(host,'way').forEach((b,i)=>b.onclick=()=>{way=i;refresh();});
    group(host,'options').forEach((b,i)=>b.onclick=()=>{answers[way]=i;refresh();});
    host.querySelector('.rna-retry').onclick=()=>{
      answers=[-1,-1];refresh();host.querySelector('.rna-options button').focus({preventScroll:true});
    };
    drawStrands();

    const amount=(t,k)=>200-100*Math.exp(-k*t);
    const rates=[0.1,0.05],colors=['#174c85','#b54b11'];
    const x=t=>40+5.5*t,y=r=>240-1.1*r;
    const line=k=>Array.from({length:81},(_,i)=>[x(i/2),y(amount(i/2,k)).toFixed(3)].join(',')).join(' ');
    plot.innerHTML=`<figure class="water-demo fork-demo" id="rna-balance" tabindex="-1">
      <figcaption>两条曲线都从 100 条 RNA 开始</figcaption>
      <div class="water-legend"><span>合成加倍</span><span>降解常数减半</span></div>
      <svg viewBox="0 0 280 166" fill="#193957" role="img" font-size="13">
        ${[100,150,200].map(r=>`<text x="33" y="${y(r)+4}" text-anchor="end">${r}</text>
          <path stroke="${r===100?'#59718a':'#c7d2d8'}" d="M40 ${y(r)}H260"/>`).join('')}
        <path stroke="#59718a" d="M40 20V130"/>
        ${[0,10,20,30,40].map(t=>`<text x="${x(t)}" y="148" text-anchor="middle">${t}</text>`).join('')}
        <text x="150" y="164" text-anchor="middle">时间（分钟）</text>
        ${rates.map((k,i)=>`<polyline points="${line(k)}" fill="none" stroke="${colors[i]}" stroke-width="2.5" stroke-dasharray="${i?'6 3':'none'}"/>`).join('')}
        <g class="rna-point"></g>
      </svg>
      ${buttons('time','选择时间（分钟）或稳态极限',['0','5','10','20','40','稳态'])}
      <table aria-label="两种情况下每个细胞的分子数和净变化率"><thead><tr><th scope="col">条件</th><th scope="col">RNA 条数</th><th scope="col">净增/分钟</th></tr></thead>
        <tbody><tr><th scope="row">合成加倍</th><td></td><td></td></tr><tr><th scope="row">k 减半</th><td></td><td></td></tr></tbody></table>
      <div role="status" class="rna-explain"></div>
      <details><summary>每个点怎么算？</summary><p>从 100 条到稳态 200 条，起初还差 100 条。经过 t 分钟，差距缩到原来的 e<sup>−kt</sup> 倍。因此 R(t) = 200 − 100 × e<sup>−kt</sup>。把 t 代成 10，合成加倍时 k 为 0.1，剩余差距约 36.8 条。用 200 减去它，就得到约 163.2 条。</p></details>
    </figure>`;
    function drawBalance(){
      const t=times[index],steady=!Number.isFinite(t),results=rates.map(k=>amount(t,k));
      select(plot,'time',index);
      const svg=plot.querySelector('svg');
      svg.querySelector('.rna-point').innerHTML=steady?
        '<path d="M40 20H260" stroke="#006452" stroke-width="2" stroke-dasharray="4 3"/><text x="42" y="14" fill="#006452">稳态极限</text>':
        `<path d="M${x(t)} 19V130" stroke="#60758a" stroke-dasharray="2 2"/>
          <circle cx="${x(t)}" cy="${y(results[0])}" r="4" fill="${colors[0]}"/>
          <rect x="${x(t)-6}" y="${y(results[1])-6}" width="12" height="12" stroke="${colors[1]}" fill="none" stroke-width="2"/>`;
      const time=steady?'稳态':'第 '+t+' 分钟';
      svg.setAttribute('aria-label','横轴为时间，纵轴为每个细胞的 RNA 条数。'+time+'，合成加倍时为 '+results[0].toFixed(1)+' 条，降解常数减半时为 '+results[1].toFixed(1)+' 条。');
      plot.querySelectorAll('tbody tr').forEach((row,i)=>{
        const cells=row.querySelectorAll('td');
        cells[0].textContent=results[i].toFixed(1);
        cells[1].textContent=(rates[i]*(200-results[i])).toFixed(1);
      });
      plot.querySelector('.rna-explain').textContent=steady?'稳态是两条曲线的极限。图只画到 40 分钟，此时两组都还没到 200 条。稳态下每分钟仍会分别合成 20 条和 10 条。':
        !t?'刚改变条件时，两组都有 100 条。合成加倍，每分钟净增 20 − 10 = 10 条。降解常数减半，每分钟净增 10 − 5 = 5 条。':
        time+'，合成加倍的一组多了约 '+(results[0]-results[1]).toFixed(1)+' 条。'+
        (t>=20?'它已经更接近稳态，当前净增速反而更慢。试试再看第 5 分钟。':'两组的 RNA 都还在增加。试试看，哪一组在第 20 分钟增加得更快？');
    }
    group(plot,'time').forEach((b,i)=>b.onclick=()=>{index=i;drawBalance();save('rna-balance');});
    drawBalance();
  }
  function mountRegulation(remember) {
    const tf=document.querySelector('[data-tf-evidence]');
    const targets=document.querySelector('[data-target-evidence]');
    if(!tf||!targets)return;
    const key='biocs-x06-evidence-v1';
    const state={layer:0,vote:-1,step:0,donor:0,prediction:-1};
    try{
      const saved=JSON.parse(sessionStorage.getItem(key));
      for(const [name,maximum] of Object.entries({layer:2,vote:1,step:2,donor:1,prediction:2})){
        const value=saved?.[name];
        if(Number.isInteger(value)&&value>=0&&value<=maximum)state[name]=value;
      }
    }catch(_){}
    const group=(name,question,labels)=>`<div class="${name}" role="group" aria-label="${question}">${labels.map(label=>`<button type="button">${label}</button>`).join('')}</div>`;
    function render(host){
      if(host===tf)drawTF();else drawTargets();
    }
    function change(host){
      render(host);
      try{sessionStorage.setItem(key,JSON.stringify(state));}catch(_){}
      remember(host.querySelector('figure').id);
    }
    function connect(host,name,property){
      host.querySelectorAll('.'+name+' button').forEach((button,i)=>{
        button.onclick=()=>{state[property]=i;change(host);};
      });
    }
    function mark(host,name,active){
      host.querySelectorAll('.'+name+' button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)));
    }
    tf.innerHTML=`<figure id="tf-evidence" tabindex="-1" class="water-demo fork-demo evidence-demo">
      <figcaption>同一区域 E，逐层比较两类细胞</figcaption>
      ${group('tf-level','选择已知证据',['1 · Motif','2 · ATAC','3 · TF 占据'])}
      <svg viewBox="0 0 290 144" role="img" font-size="14" fill="#193957" text-anchor="middle"></svg>
      <div class="tf-reading"></div>
      <strong>能断定 A、B 都有这个 TF 结合吗？</strong>
      ${group('tf-vote','根据当前证据判断',['两类都能确定','证据还不够'])}
      <div class="tf-result" role="status"></div>
      <button type="button" class="tf-retry fork-retry">重新判断</button>
    </figure>`;
    function drawTF(){
      const {layer,vote}=state;
      mark(tf,'tf-level',layer);mark(tf,'tf-vote',vote);
      const svg=tf.querySelector('svg');
      // Each row is a different observable. A concealed row is not a negative measurement.
      svg.innerHTML=`<text x="53" y="18">证据</text><text x="145" y="18">细胞 A</text><text x="242" y="18">细胞 B</text>
        ${['序列匹配','ATAC 峰','TF 占据'].map((label,i)=>{
          const y=44+39*i;
          return `<g><path d="M4 ${y-18}H286" stroke="#c8d5df"/><text x="53" y="${y+6}">${label}</text>
            ${[145,242].map((x,j)=>{
              if(i>layer)return `<text x="${x}" y="${y+6}" fill="#617287">待查看</text>`;
              if(i===2&&j===1)return `<text x="${x}" y="${y+6}" fill="#9c4417">未检出</text>`;
              const icon=i===0?
                '<path d="M-34 0H-12" stroke="#29547a" stroke-width="2"/><rect x="-29" y="-5" width="12" height="10" fill="#29547a"/>':
                i===1?'<path d="M-35 6H-30L-24 -8L-18 6H-11" stroke="#0b715e" fill="none" stroke-width="2.5"/>':
                '<path d="M-35 6H-11" stroke="#29547a" stroke-width="2"/><circle cx="-23" cy="-1" r="7" fill="#0b715e"/>';
              return `<g class="evidence-mark" transform="translate(${x} ${y})">${icon}<text x="13" y="6">${i===0?'匹配':i===1?'有峰':'检出'}</text></g>`;
            }).join('')}</g>`;
        }).join('')}`;
      const read=['两类细胞都有匹配的序列。下一层看这个区域是否容易接触。','两类细胞都能看到 ATAC 峰。还要看针对这个 TF 的信号。','只有 A 检出这个 TF 的占据信号。B 的信号也可能低于检测限。'][layer];
      svg.setAttribute('aria-label','两类细胞的 Motif 均匹配。'+(layer>=1?'两类细胞都有 ATAC 峰。':'')+(layer===2?'仅 A 检出这个 TF 的占据信号。':''));
      tf.querySelector('.tf-reading').textContent=read;
      tf.querySelector('.tf-result').textContent=vote===-1?'先选一个答案，再切换上方证据，看看原来的判断还成立吗？':
        (vote?'判断正确。':'再看这一层。')+['Motif 说明序列相似。蛋白是否在场仍未知。','可及性没有告诉我们是哪种蛋白在场。','现有数据仅支持 A 有占据信号。B 未检出也无法排除结合。'][layer];
      tf.querySelector('.tf-retry').disabled=layer===0&&vote===-1;
    }
    connect(tf,'tf-level','layer');connect(tf,'tf-vote','vote');
    tf.querySelector('.tf-retry').onclick=()=>{
      state.layer=0;state.vote=-1;change(tf);
      tf.querySelector('.tf-level button').focus({preventScroll:true});
    };
    drawTF();

    const pairs=[[[10,10],[8,4]],[[12,12],[12,6]]];
    targets.innerHTML=`<figure id="target-evidence" tabindex="-1" class="water-demo fork-demo evidence-demo">
      <figcaption>哪一个基因的 RNA 会随 E 改变？</figcaption>
      ${group('target-level','选择比较依据',['1 · 距离','2 · 接触','3 · RNA'])}
      <svg class="target-map" viewBox="0 0 290 112" role="img" font-size="14" fill="#193957" text-anchor="middle"></svg>
      <div class="target-prompt" role="status"></div>
      <div class="target-guess">
        <strong>先猜一个，再看 RNA 数据</strong>
        ${group('target-choice','预测响应的基因',['更近的 X','更远的 Y','还不确定'])}
      </div>
      <div class="target-data" hidden>
        ${group('target-donor','选择一对样本',['供体 1','供体 2'])}
        <div class="water-legend"><span>对照</span><span>E 活性降低</span></div>
        <svg class="target-bars" viewBox="0 0 290 120" role="img" font-size="14" fill="#193957"></svg>
        <table aria-label="同一供体的 RNA 相对表达量与比值">
          <thead><tr><th scope="col">基因</th><th scope="col">对照</th><th scope="col">E 降低</th><th scope="col">比值</th></tr></thead>
          <tbody></tbody>
        </table>
        <div class="target-equation" role="status"></div>
      </div>
    </figure>`;
    function drawTargets(){
      const {step,donor,prediction}=state;
      mark(targets,'target-level',step);mark(targets,'target-donor',donor);mark(targets,'target-choice',prediction);
      const map=targets.querySelector('.target-map');
      map.setAttribute('aria-label','从区域 E 沿 DNA 到基因 X 的起点有 10 kb，到 Y 有 50 kb。'+(step?'接触数据支持 E 与 Y 的启动子在空间上接近。':''));
      map.innerHTML=`<path d="M12 56H278" stroke="#24496b" stroke-width="3"/>
        ${step?'<path class="evidence-arc" d="M34 54C34 2 254 2 254 54" stroke="#007260" stroke-width="3" fill="none" pathLength="1"/><text x="144" y="37" fill="#006452">有接触信号</text>':'<text x="144" y="33">沿 DNA 量距离</text>'}
        <rect x="23" y="49" width="22" height="14" fill="#904313"/>
        ${[78,254].map(x=>`<path d="M${x} 48v16" stroke="#145592" stroke-width="6"/>`).join('')}
        <text x="34" y="82">E</text><text x="78" y="82">X</text><text x="254" y="82">Y</text>
        <text x="34" y="104">0</text><text x="78" y="104">10 kb</text><text x="254" y="104">50 kb</text>`;
      targets.querySelector('.target-guess').hidden=step===2;
      targets.querySelector('.target-data').hidden=step!==2;
      const guess=prediction<0?'':['你猜的是 X。','你猜的是 Y。','你选择了先保留判断。'][prediction];
      targets.querySelector('.target-prompt').textContent=[
        '这里的 1 kb 代表一千个碱基对。X 的起点离 E 更近，只看距离能确定谁会响应吗？',
        '弧线表示 E 与 Y 启动子的接触信号。它能提示空间接近，但没有测量表达量。',
        guess+'比较同一供体在两个条件下的 RNA 相对表达量。'
      ][step];
      if(step!==2)return;
      const values=pairs[donor];
      const bars=targets.querySelector('.target-bars');
      bars.setAttribute('aria-label',`供体 ${donor+1}，X 维持 ${values[0][0]}，Y 从 ${values[1][0]} 降到 ${values[1][1]}。两组共用 0 至 12 的刻度。`);
      bars.innerHTML=`${[0,4,8,12].map(n=>`<path d="M${38+n*18} 4V97" stroke="#bccbd7"/><text x="${38+n*18}" y="115" text-anchor="middle">${n}</text>`).join('')}
        ${values.map((pair,i)=>`<text x="9" y="${29+48*i}">${i?'Y':'X'}</text>${pair.map((v,j)=>{
          const y=6+48*i+19*j;
          return `<rect x="38" y="${y}" width="${18*v}" height="14" fill="${j?'#b54b11':'#174c85'}"/><text x="${44+18*v}" y="${y+12}">${v}</text>`;
        }).join('')}`).join('')}`;
      targets.querySelector('tbody').innerHTML=values.map(([base,after],i)=>`<tr><th scope="row">${i?'Y':'X'}</th><td>${base}</td><td>${after}</td><td>${after/base}</td></tr>`).join('');
      const [before,after]=values[1];
      const feedback=prediction===0?'距离最近的 X 没有响应。':prediction===1?'和你预测的一样，Y 有响应。':'Y 的变化更明显。';
      targets.querySelector('.target-equation').textContent=feedback+`供体 ${donor+1} 的 Y 为 ${after} ÷ ${before} = 0.5，减少了 ${before-after} 个单位。换一位供体，比例还一样吗？`;
    }
    connect(targets,'target-level','step');connect(targets,'target-donor','donor');connect(targets,'target-choice','prediction');
    drawTargets();
  }
  function mountSplicing(remember) {
    const paths=document.querySelector('[data-exon-path]');
    const counts=document.querySelector('[data-psi-counts]');
    if(!paths || !counts)return;
    const key='biocs-x08-splicing-v1';
    const presets=[[80,40],[4,2],[0,0]];
    const state={read:0,vote:-1,i:80,s:40,length:0};
    function restore(){
      try{
        const data=JSON.parse(sessionStorage.getItem(key));
        for(const [prop,min,max] of [['read',0,3],['vote',-1,2],['i',0,100],['s',0,100],['length',0,1]]){
          const v=data?.[prop];
          if(Number.isInteger(v)&&v>=min&&v<=max)state[prop]=v;
        }
      }catch(_){}
    }
    function update(host,patch){
      Object.assign(state,patch);
      if(host===paths)drawRead();else drawCounts();
      try{sessionStorage.setItem(key,JSON.stringify(state));}catch(_){}
      remember(host.querySelector('figure').id);
    }
    const group=(name,title,items)=>`<div class="${name}" role="group" aria-label="${title}">${items.map(t=>`<button type="button">${t}</button>`).join('')}</div>`;
    const buttons=(host,name)=>host.querySelectorAll('.'+name+' button');
    const mark=(host,name,n)=>buttons(host,name).forEach((b,k)=>b.setAttribute('aria-pressed',String(n===k)));
    const readNames=['A–B','B–C','A–C','只在 A'];
    paths.innerHTML=`<figure id="exon-path" class="water-demo fork-demo" tabindex="-1">
      <figcaption>这一小段来自哪条 RNA？</figcaption>
      ${group('exon-read','选择一条读段',readNames)}
      <svg viewBox="0 0 294 154" role="img" font-size="15" text-anchor="middle" fill="#153c60"></svg>
      <div class="fork-key">每个方块是一段外显子。读段中的字母必须按顺序紧挨着。</div>
      ${group('exon-vote','这条读段支持哪种判断？',['保留 B','跳过 B','无法区分'])}
      <div class="exon-feedback" role="status"></div>
      <button type="button" class="exon-retry fork-retry">重新判断</button>
    </figure>`;
    function drawRead(){
      const {read,vote}=state;
      mark(paths,'exon-read',read);
      mark(paths,'exon-vote',vote);
      const letters=['AB','BC','AC','A'][read];
      const answer=[0,0,1,2][read];
      const svg=paths.querySelector('svg');
      svg.setAttribute('aria-label',`读段${readNames[read]}。保留 B 的顺序是 A、B、C，跳过 B 的顺序是 A、C。`);
      function row(label,y,seq,small){
        const w=small?37:64, x=92;
        const start=seq.indexOf(letters);
        const match=!small&&vote!==-1&&start>=0;
        const center=x+(start+letters.length/2)*w;
        return `<text x="40" y="${y+6}">${label}</text>
          ${Array.from(seq,(letter,k)=>`<g transform="translate(${x+w*k} ${y})">
            <rect width="${w-2}" height="30" y="-15" fill="${small?'#974211':letter==='B'?'#067360':'#225582'}"/>
            <text x="${w/2-1}" y="6" fill="white">${letter}</text>
          </g>`).join('')}
          ${match?`<path d="M${center-19} ${y+20}h36" stroke="#974211" stroke-linecap="round" stroke-width="5" pathLength="1"/>`:''}`;
      }
      svg.innerHTML=row('读段',21,letters,true)+row('保留 B',74,'ABC',false)+row('跳过 B',125,'AC',false);
      const why=[
        'A 后直接连着 B。跳过 B 的分子在 A 后面接的是 C。',
        '读段从 B 跨到了 C。跳过 B 的分子里找不到这个接头。',
        '这条读段的 A 后紧接 C，二者中间没有 B。仅仅同时含有 A 和 C 还不够。',
        '两个版本都有 A。读段没有跨过 A 的末端，看不出下一个外显子是谁。'
      ][read];
      paths.querySelector('.exon-feedback').textContent=vote===-1?'先选一个判断，再对照图里标出的匹配位置。':
        (answer===vote?'判断正确。':'再看棕色短线。')+why;
      paths.querySelector('.exon-retry').disabled=read===0&&vote===-1;
    }
    buttons(paths,'exon-read').forEach((b,read)=>b.onclick=()=>{
      if(read!==state.read)update(paths,{read,vote:-1});
    });
    buttons(paths,'exon-vote').forEach((b,vote)=>b.onclick=()=>update(paths,{vote}));
    paths.querySelector('.exon-retry').onclick=()=>{
      update(paths,{read:0,vote:-1});
      buttons(paths,'exon-read')[0].focus({preventScroll:true});
    };

    const slider=(name,label)=>`<label for="psi-${name}">${label} <span></span></label>
      <input type="range" id="psi-${name}" min="0" max="100" step="1" autocomplete="off">`;
    counts.innerHTML=`<figure id="psi-counts" class="water-demo fork-demo" tabindex="-1">
      <figcaption>两种路径各有多少读段支持？</figcaption>
      ${group('psi-presets','切换示例计数',['80 与 40','4 与 2','没有读段'])}
      <div class="psi-sliders">${slider('i','保留 B · I')}${slider('s','跳过 B · S')}</div>
      ${group('psi-length','比较有效长度，依次为保留、跳过',['长度 200 与 100','长度 100 与 100'])}
      <div class="psi-calc"></div>
      <div class="psi-results" role="status"></div>
      <div class="psi-why"></div>
      <button type="button" class="psi-reset fork-retry">恢复初始示例</button>
    </figure>`;
    const ranges=['i','s'].map(name=>counts.querySelector('#psi-'+name));
    const results=counts.querySelector('.psi-results');
    results.innerHTML=['原始比例','校正后 PSI'].map(label=>`<div>${label}<span aria-hidden="true"><i></i></span><b></b></div>`).join('');
    function drawCounts(){
      const {i,s,length}=state;
      mark(counts,'psi-length',length);
      mark(counts,'psi-presets',presets.findIndex(([a,b])=>a===i&&b===s));
      ranges.forEach((el,k)=>{
        el.value=k?s:i;
        el.previousElementSibling.querySelector('span').textContent=el.value;
      });
      const li=length?100:200, inc=i/li, skip=s/100;
      const f=n=>n.toFixed(3);
      counts.querySelector('.psi-calc').innerHTML=`<span>${i} ÷ ${li} = <b>${f(inc)}</b></span><span>${s} ÷ 100 = <b>${f(skip)}</b></span>`;
      const raw=i+s?i/(i+s):null;
      const psi=i+s?inc/(inc+skip):null;
      results.dataset.missing=String(psi===null);
      [raw,psi].forEach((v,k)=>{
        const row=results.children[k];
        row.querySelector('b').textContent=v===null?'NA':f(v);
        row.querySelector('i').style.width=(v===null?0:100*v)+'%';
      });
      const info=!i&&!s?'两条路径都没有读段，分母为 0。NA 表示无从估计，不能说 B 一定被跳过。':
        !i||!s?'目前只有'+(i?'保留':'跳过')+'路径有支持。没有观察到另一种读段，不等于样本中没有另一种分子。':
        i===4&&s===2?'和 80 与 40 那组的比例相同。试着只多加 1 条支持跳过的读段，哪一组的 PSI 变化更大？':
        (i===4&&s===3)||(i===80&&s===41)?(length?
          '各多 1 条跳过读段。4 与 2 这组从 0.667 降到 0.571，80 与 40 那组只降到 0.661。读段越少，单条的影响越大。':
          '各多 1 条跳过读段。4 与 2 这组从 0.500 降到 0.400，80 与 40 那组只降到 0.494。读段越少，单条的影响越大。'):
        length?'两条路径的计数机会相同，两项都除以 100，比例不变。切回不同长度试试。':
        '保留路径的计数机会是另一条的 2 倍。先按长度校正，保留 B 的估计比例就会比原始比例低。';
      counts.querySelector('.psi-why').textContent=(psi===null?'':`PSI = ${f(inc)} ÷ ${f(inc+skip)} ≈ ${f(psi)}。`)+info;
    }
    ranges.forEach((el,k)=>el.oninput=()=>update(counts,{[k?'s':'i']:Number(el.value)}));
    buttons(counts,'psi-length').forEach((b,length)=>b.onclick=()=>update(counts,{length}));
    buttons(counts,'psi-presets').forEach((b,n)=>b.onclick=()=>{
      const [i,s]=presets[n];
      update(counts,{i,s});
    });
    counts.querySelector('.psi-reset').onclick=()=>update(counts,{i:80,s:40,length:0});
    function sync(){restore();drawRead();drawCounts();}
    sync();
    // Browsers may restore range values after a history navigation.
    const afterHistory=()=>requestAnimationFrame(sync);
    window.addEventListener('pageshow',afterHistory);
    window.addEventListener('popstate',afterHistory);
    return ()=>{
      window.removeEventListener('pageshow',afterHistory);
      window.removeEventListener('popstate',afterHistory);
    };
  }
  function mountEnergy(remember) {
    const reaction=document.querySelector('[data-reaction-direction]');
    const coupling=document.querySelector('[data-energy-coupling]');
    if(!reaction||!coupling)return;
    const key='biocs-a01-energy-v1';
    const state={ratio:0,rate:0,vote:-1,cost:12,link:0};
    const concentrations=[[4,1],[2,2],[1,4]];
    const presets=[12,30,35];
    function restore(){
      try{
        const stored=JSON.parse(sessionStorage.getItem(key));
        for(const [prop,min,max] of [['ratio',0,2],['rate',0,1],['vote',-1,2],['cost',5,45],['link',0,1]]){
          const v=stored?.[prop];
          if(Number.isInteger(v)&&v>=min&&v<=max)state[prop]=v;
        }
      }catch(_){}
    }
    function change(host,patch){
      Object.assign(state,patch);
      if(host===reaction)drawDirection();else drawCoupling();
      try{sessionStorage.setItem(key,JSON.stringify(state));}catch(_){}
      remember(host.querySelector('figure').id);
    }
    const group=(name,label,choices)=>`<div class="${name}" role="group" aria-label="${label}">${choices.map(t=>`<button type="button">${t}</button>`).join('')}</div>`;
    const buttons=(host,group)=>host.querySelectorAll('.'+group+' button');
    const mark=(host,name,index)=>buttons(host,name).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    const signed=n=>n>0?'+'+n:String(n);
    reaction.innerHTML=`<figure id="reaction-direction" tabindex="-1" class="water-demo fork-demo energy-demo">
      <figcaption>交换 X 和 Y，再让酶加速</figcaption>
      ${group('energy-ratio','改变 X 和 Y 的起始浓度',['X 4 · Y 1','X 2 · Y 2','X 1 · Y 4'])}
      ${group('energy-rate','同时改变正逆方向的速率常数',['原速度 · k = 1','酶加速 · k = 3'])}
      <div class="fork-key">浓度 × k = 瞬时速率。两根条都以每分钟的相对浓度变化计，刻度从 0 到 12。</div>
      <svg viewBox="0 0 298 84" role="img" fill="#173e60" font-size="15">
        <text x="5" y="23">X → Y</text><text x="5" y="51">Y → X</text>
        ${[0,3,6,9,12].map(n=>`<path d="M${65+n*18} 4V61" stroke="#b8c9d8"/><text x="${65+n*18}" y="78" text-anchor="middle">${n}</text>`).join('')}
        <rect x="65" y="10" height="15" fill="#195184"/>
        <rect x="65" y="38" height="15" fill="#077262"/>
      </svg>
      <div class="energy-values" role="status"></div>
      <strong>Y 在此刻净增加、保持不变还是净减少？</strong>
      ${group('energy-vote','预测 Y 的净变化',['增加','不变','减少'])}
      <div class="energy-feedback" role="status"></div>
      <button type="button" class="energy-retry fork-retry">重新判断</button>
    </figure>`;
    function drawDirection(){
      const {ratio,rate,vote}=state;
      mark(reaction,'energy-ratio',ratio);
      mark(reaction,'energy-rate',rate);
      mark(reaction,'energy-vote',vote);
      const [x,y]=concentrations[ratio];
      const k=rate?3:1;
      const forward=k*x,backward=k*y,net=forward-backward;
      const dg=Number((2.48*Math.log(y/x)).toFixed(2));
      const svg=reaction.querySelector('svg');
      svg.setAttribute('aria-label',`正向速率 ${forward}，逆向速率 ${backward}。单位为相对浓度每分钟。`);
      svg.querySelectorAll('rect').forEach((bar,i)=>bar.setAttribute('width',18*(i?backward:forward)));
      reaction.querySelector('.energy-values').innerHTML=`<span>正向 ${k} × ${x} = <b>${forward}</b></span><span>逆向 ${k} × ${y} = <b>${backward}</b></span>
        <span>正向减逆向 = <b>${signed(net)}</b></span><span>ΔG ≈ <b>${signed(dg)}</b> kJ/mol</span>`;
      const reason=[
        `每分钟生成 Y 的速率比消耗它的速率大 ${net}。ΔG 为负，正向有利。`,
        `两边的速率都是 ${forward}，净值为 0。反应在平衡时仍双向进行。`,
        `消耗 Y 的速率比生成它的速率大 ${-net}。正向 ΔG 为正，逆向有利。`
      ][ratio];
      reaction.querySelector('.energy-feedback').textContent=vote===-1?
        '先选一个答案。蓝条表示生成 Y，绿条表示消耗 Y。':
        (vote===ratio?'判断正确。':'再看两根条的长度。')+reason+(rate?'加速后，净方向没变。':'切换酶加速再比较。');
      reaction.querySelector('.energy-retry').disabled=!ratio&&!rate&&vote===-1;
    }
    buttons(reaction,'energy-ratio').forEach((b,ratio)=>b.onclick=()=>{
      if(state.ratio!==ratio)change(reaction,{ratio,vote:-1});
    });
    buttons(reaction,'energy-rate').forEach((b,rate)=>b.onclick=()=>change(reaction,{rate}));
    buttons(reaction,'energy-vote').forEach((b,vote)=>b.onclick=()=>change(reaction,{vote}));
    reaction.querySelector('.energy-retry').onclick=()=>{
      change(reaction,{ratio:0,rate:0,vote:-1});
      buttons(reaction,'energy-ratio')[0].focus({preventScroll:true});
    };

    coupling.innerHTML=`<figure id="energy-coupling" class="water-demo fork-demo energy-demo" tabindex="-1">
      <figcaption>从合成到总反应，哪一步能算进去？</figcaption>
      ${group('energy-link','两件事之间的联系',['独立发生','共享中间产物'])}
      <div class="energy-path"></div>
      <label for="energy-cost">合成的 ΔG <span></span></label>
      <input type="range" id="energy-cost" min="5" max="45" step="1" autocomplete="off">
      ${group('energy-presets','选择合成反应的 ΔG，单位为 kJ/mol',presets.map(n=>'+'+n))}
      <div class="energy-result" role="status"></div>
      <svg viewBox="0 0 300 104" font-size="14" role="img" fill="#173e60" text-anchor="middle">
        <rect x="18" y="9" width="105.6" height="48" fill="#e1f3ec"/>
        <rect x="123.6" y="9" width="158.4" height="48" fill="#f9eadf"/>
        <path d="M18 56H282 M123.6 5V61" stroke="#36597a" stroke-width="1.5"/>
        ${[-30,-15,0,15,30,45].map(n=>`<text x="${18+3.52*(n+30)}" y="77">${signed(n)}</text>`).join('')}
        <text x="67" y="100" fill="#065f50">正向有利</text>
        <text x="211" y="100" fill="#8d3c13">正向不利</text>
        <line stroke="#225582" stroke-width="3" stroke-dasharray="4 3" y1="30" y2="30"/>
        <circle cy="30" r="6" stroke="#225582" stroke-width="2" fill="white"/>
        <circle cy="30" r="5" fill="#225582"/>
      </svg>
      <div class="fork-key">○ 单独合成　● 当前判断　单位 kJ/mol</div>
      <div class="energy-explain"></div>
      <button type="button" class="energy-reset fork-retry">恢复初始示例</button>
    </figure>`;
    const input=coupling.querySelector('input');
    function drawCoupling(){
      const {cost,link}=state;
      mark(coupling,'energy-link',link);
      mark(coupling,'energy-presets',presets.indexOf(cost));
      input.value=cost;
      coupling.querySelector('label span').textContent='+'+cost+' kJ/mol';
      const result=link?cost-30:cost;
      coupling.querySelector('.energy-path').innerHTML=link?
        '<div>A + ATP → <strong>A*</strong> + ADP<br><strong>A*</strong> + B → AB + Pᵢ</div><small>A* 先生成再消耗，两步相连。</small>':
        '<div>A + B → AB + 水<br>ATP + 水 → ADP + Pᵢ</div><small>两条路径互不相连，各看自己的 ΔG。</small>';
      coupling.querySelector('.energy-result').innerHTML=`<div>合成 <b>+${cost}</b>　ATP 水解 <b>-30</b></div>
        <div>${link?'总反应 ΔG = '+cost+' − 30 =':'只看合成 ΔG ='} <b>${signed(result)}</b> kJ/mol</div>`;
      const svg=coupling.querySelector('svg');
      const x=n=>18+3.52*(n+30);
      svg.setAttribute('aria-label',`单独合成 ΔG 为正 ${cost}，${link?'耦联后总反应为':'独立时合成仍为'} ${result} kJ/mol。`);
      svg.querySelector('line').setAttribute('x1',x(cost));
      svg.querySelector('line').setAttribute('x2',x(result));
      svg.querySelectorAll('circle').forEach((el,j)=>el.setAttribute('cx',x(j?result:cost)));
      coupling.querySelector('.energy-explain').textContent=!link?
        '两点重合。即使 ATP 在别处水解，单独合成仍然不利。试着让两步共享中间产物。':
        result<0?'总反应落在零线左侧，正向有利。仅凭这个数还不知道反应有多快。':
        result===0?'总反应恰好落在零线上。正、逆方向都没有净优势。试着把合成的 ΔG 加 1 或减 1。':
        '水解一次 ATP 仍不足以让正向有利。酶降低能垒，不能把这个正值改成负值。';
    }
    buttons(coupling,'energy-link').forEach((b,link)=>b.onclick=()=>change(coupling,{link}));
    buttons(coupling,'energy-presets').forEach((b,i)=>b.onclick=()=>change(coupling,{cost:presets[i]}));
    input.oninput=()=>change(coupling,{cost:Number(input.value)});
    coupling.querySelector('.energy-reset').onclick=()=>change(coupling,{link:0,cost:12});
    function sync(){restore();drawDirection();drawCoupling();}
    sync();
    const afterHistory=()=>requestAnimationFrame(sync);
    window.addEventListener('pageshow',afterHistory);
    window.addEventListener('popstate',afterHistory);
    return ()=>{
      window.removeEventListener('pageshow',afterHistory);
      window.removeEventListener('popstate',afterHistory);
    };
  }
  function mountRedox(remember){
    const carrier=document.querySelector('[data-electron-transfer]');
    const pool=document.querySelector('[data-pool-balance]');
    if(!carrier||!pool)return;
    const key='biocs-a02-redox-v1';
    const state={phase:0,vote:-1,inflow:2,outflow:2};
    const phases=[
      {from:'D',to:'NAD⁺',answer:2,question:'谁在这一步被还原？',summary:'NAD⁺ 收到一个氢负离子，变成 NADH。',why:'D 交出两个电子，被氧化。接收电子的 NAD⁺ 被还原。'},
      {from:'NADH',to:'A',answer:1,question:'谁在这一步被还原？',summary:'NADH 交出一个氢负离子，变回 NAD⁺。',why:'NADH 交出两个电子，被氧化。接收电子的 A 被还原。'},
      {from:'D',to:'A',answer:0,question:'合看两步，谁净失去两个电子？',summary:'载体一收一放，回到 NAD⁺。',why:'两步相加，D 净失去两个电子，A 净得到两个。载体没有净得失。'}
    ];
    const presets=[[2,2],[6,6],[6,4],[2,0]];
    function restore(){
      try{
        const stored=JSON.parse(sessionStorage.getItem(key));
        for(const [prop,min,max] of [['phase',0,2],['vote',-1,2],['inflow',0,8],['outflow',0,8]]){
          const v=stored?.[prop];
          if(Number.isInteger(v)&&v>=min&&v<=max)state[prop]=v;
        }
      }catch(_){}
    }
    function change(host,patch){
      Object.assign(state,patch);
      if(host===carrier)drawTransfer();else drawPool();
      try{sessionStorage.setItem(key,JSON.stringify(state));}catch(_){}
      remember(host.querySelector('figure').id);
    }
    const group=(name,label,items)=>`<div class="${name}" role="group" aria-label="${label}">${items.map(t=>`<button type="button">${t}</button>`).join('')}</div>`;
    const buttons=(host,name)=>host.querySelectorAll('.'+name+' button');
    const mark=(host,name,index)=>buttons(host,name).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    carrier.innerHTML=`<figure id="electron-transfer" class="water-demo fork-demo redox-demo" tabindex="-1">
      <figcaption>跟着两个电子走完两步</figcaption>
      ${group('redox-phase','查看哪一次交接',['1 · 接收','2 · 交出','合看两步'])}
      <svg viewBox="0 0 300 82" role="img" fill="#173e60" font-size="16" text-anchor="middle"></svg>
      <div class="redox-summary" aria-live="polite"></div>
      <strong class="redox-question"></strong>
      ${group('redox-vote','选出一个分子',['D','A','NAD⁺'])}
      <div class="redox-feedback" role="status"></div>
      <button type="button" class="fork-retry redox-reset">从第一步重试</button>
    </figure>`;
    function drawTransfer(){
      const {phase,vote}=state;
      const {from,to,question,summary,answer,why}=phases[phase];
      mark(carrier,'redox-phase',phase);
      mark(carrier,'redox-vote',vote);
      const svg=carrier.querySelector('svg');
      if(svg.dataset.phase!==String(phase)){
        svg.dataset.phase=String(phase);
        svg.setAttribute('aria-label',from+' 将两个电子'+(phase===2?'经载体':'')+'交给 '+to+'。');
        svg.innerHTML=`
          <text x="39" y="46" font-weight="700">${from}</text>
          <text x="261" y="46" font-weight="700">${to}</text>
          <path d="M77 40H221M212 33L221 40L212 47" fill="none" stroke="#165389" stroke-width="2.5"/>
          <text x="150" y="20">${phase===2?'经载体转交':'转交'} 2 e⁻</text>
          <g fill="#077261" stroke="white" stroke-width="1.5" class="redox-electrons">
            <circle cx="143" cy="40" r="6"/><circle cx="157" cy="40" r="6"/>
          </g>
          <text x="39" y="74" font-size="14">交出</text><text x="261" y="74" font-size="14">接收</text>`;
      }
      carrier.querySelector('.redox-summary').textContent=summary;
      carrier.querySelector('.redox-question').textContent=question;
      buttons(carrier,'redox-vote')[2].textContent=['NAD⁺','NADH','载体'][phase];
      carrier.querySelector('.redox-feedback').textContent=vote<0?'先看箭头从谁出发，又指向谁。':
        vote===answer?'判断正确。'+why:phase===2?'再看两步相加后的箭头。找出最初交出电子的分子。':'再看箭头指向谁。接收电子的分子被还原。';
    }
    buttons(carrier,'redox-phase').forEach((b,phase)=>b.onclick=()=>change(carrier,{phase,vote:-1}));
    buttons(carrier,'redox-vote').forEach((b,vote)=>b.onclick=()=>change(carrier,{vote}));
    carrier.querySelector('.redox-reset').onclick=()=>change(carrier,{phase:0,vote:-1});

    pool.innerHTML=`<figure id="pool-balance" class="water-demo fork-demo redox-demo" tabindex="-1">
      <figcaption>从 12 nmol 开始，过一分钟还剩多少？</figcaption>
      ${group('flux-presets','比较两种稳态和两种积累',['稳态 · 低通量','稳态 · 高通量','积累 · 6 进 4 出','积累 · 2 进 0 出'])}
      <div class="flux-control"><label for="flux-in">流入</label><input type="range" id="flux-in" min="0" max="8" step="1" autocomplete="off" aria-describedby="flux-units"><b></b></div>
      <div class="flux-control"><label for="flux-out">流出</label><input type="range" id="flux-out" min="0" max="8" step="1" autocomplete="off" aria-describedby="flux-units"><b></b></div>
      <div id="flux-units" class="fork-key">两条滑块都以 nmol/min 计。虚线表示初始库存。</div>
      <svg viewBox="0 0 300 148" role="img" fill="#173e60" font-size="14">
        <text x="8" y="16">库存 (nmol)</text>
        ${[4,8,12,16,20].map(n=>`<text x="25" y="${134-5*n}" text-anchor="end">${n}</text><path d="M35 ${129-5*n}H264" stroke="${n===12?'#4e6983':'#d2dde5'}" stroke-dasharray="${n===12?'4 3':'none'}"/>`).join('')}
        ${[0,30,60].map(t=>`<path d="M${35+t*3.8} 29V115" stroke="#bfcfda"/><text x="${35+t*3.8}" y="138" text-anchor="middle">${t} 秒</text>`).join('')}
        <line x1="35" y1="69" x2="263" stroke="#087261" stroke-width="3"/>
        <circle cx="35" cy="69" r="4" fill="#087261"/>
        <circle cx="263" r="5" fill="#087261"/>
        <text x="298" text-anchor="end" font-weight="700" fill="#066857"></text>
      </svg>
      <div class="flux-result" role="status"></div>
      <div class="flux-explain"></div>
      <button type="button" class="fork-retry flux-reset">恢复初始示例</button>
    </figure>`;
    const incoming=pool.querySelector('#flux-in'),outgoing=pool.querySelector('#flux-out');
    function drawPool(){
      const {inflow,outflow}=state;
      const net=inflow-outflow,end=12+net,sign=net>0?'+':'';
      const index=presets.findIndex(([a,b])=>a===inflow&&b===outflow);
      mark(pool,'flux-presets',index);
      for(const [input,n] of [[incoming,inflow],[outgoing,outflow]]){
        input.value=n;
        input.nextElementSibling.textContent=n;
        input.setAttribute('aria-valuetext',n+' nmol/min');
      }
      const svg=pool.querySelector('svg');
      const y=129-5*end;
      svg.setAttribute('aria-label',`0 秒库存 12，30 秒 ${12+net/2}，60 秒 ${end} nmol。`);
      svg.querySelector('line').setAttribute('y2',y);
      svg.querySelector('circle:last-of-type').setAttribute('cy',y);
      svg.lastElementChild.setAttribute('y',y+5);
      svg.lastElementChild.textContent=end;
      pool.querySelector('.flux-result').innerHTML=`净变化率 = ${inflow} − ${outflow} = <b>${sign}${net}</b> nmol/min<br>一分钟后，12 + ${inflow} − ${outflow} = <b>${end}</b> nmol`;
      pool.querySelector('.flux-explain').textContent=index===0||index===1?
        '两组稳态的线都停在 12。高通量组每分钟流出 6 nmol，是低通量组的 3 倍。':
        index===2||index===3?'两组积累都从 12 升到 14。只看曲线，分不出每分钟流入了 6 还是 2 nmol。':
        !net?(inflow?'流入和流出相等。两条通路都有分子通过，库存却没有变化。':'这次两个通量都为零。换到高通量稳态，看看库存曲线有什么区别。'):
        net>0?'流入多于流出，库存上升。试着同时改变两条滑块，让差值保持不变。':
        '流出多于流入，库存下降。这里只看一分钟，库存用完后就不能维持这样的消耗。';
    }
    buttons(pool,'flux-presets').forEach((b,i)=>b.onclick=()=>change(pool,{inflow:presets[i][0],outflow:presets[i][1]}));
    incoming.oninput=()=>change(pool,{inflow:Number(incoming.value)});
    outgoing.oninput=()=>change(pool,{outflow:Number(outgoing.value)});
    pool.querySelector('.flux-reset').onclick=()=>change(pool,{inflow:2,outflow:2});
    function sync(){restore();drawTransfer();drawPool();}
    sync();
    const afterHistory=()=>requestAnimationFrame(sync);
    window.addEventListener('pageshow',afterHistory);
    window.addEventListener('popstate',afterHistory);
    return ()=>{
      window.removeEventListener('pageshow',afterHistory);
      window.removeEventListener('popstate',afterHistory);
    };
  }
  function mountGlycolysis(remember){
    const split=document.querySelector('[data-glucose-split]');
    const end=document.querySelector('[data-lactate-balance]');
    if(!split||!end)return;
    const key='biocs-a03-glycolysis-v1';
    const state={phase:0,vote:-1,count:1,lactate:0};
    function restore(){
      try{
        const stored=JSON.parse(sessionStorage.getItem(key));
        for(const [name,min,max] of [['phase',0,2],['vote',-1,2],['count',1,5],['lactate',0,1]]){
          if(Number.isInteger(stored?.[name])&&stored[name]>=min&&stored[name]<=max)state[name]=stored[name];
        }
      }catch(_){}
    }
    const group=(cls,label,buttons)=>`<div role="group" aria-label="${label}" class="${cls}">${buttons.map(t=>`<button type="button">${t}</button>`).join('')}</div>`;
    split.innerHTML=`<figure id="glucose-split" class="water-demo fork-demo glyco-demo" tabindex="-1">
      <figcaption>一个圆点代表一个碳原子</figcaption>
      ${group('glyco-phase','按阶段追踪碳和能量',['1 · 投入','2 · 拆分','3 · 回收'])}
      <svg viewBox="0 0 300 100" role="img" text-anchor="middle" fill="#173e60" font-size="15">
        <text x="150" y="18"></text>
        ${Array.from({length:6},(_,i)=>`<circle cx="${85+26*i}" cy="45" r="10" fill="${i<3?'#175389':'#087261'}"/>`).join('')}
        <text x="150" y="84"></text>
      </svg>
      <div class="glyco-cumulative" role="status"></div>
      <strong>走完三段后，每个葡萄糖净增多少 ATP？</strong>
      ${group('glyco-vote','选择 ATP 净增量',['0','2','4'])}
      <div class="glyco-feedback" role="status"></div>
      <button type="button" class="glyco-retry fork-retry">从投入重试</button>
    </figure>`;
    end.innerHTML=`<figure id="lactate-balance" class="water-demo fork-demo glyco-demo" tabindex="-1">
      <figcaption>同一起点，算到哪里？</figcaption>
      ${group('glyco-end','切换计算终点',['到丙酮酸','再到乳酸'])}
      <label for="glucose-count">葡萄糖分子数 <b></b></label>
      <input type="range" id="glucose-count" min="1" max="5" step="1" autocomplete="off">
      <div class="glyco-carbon"></div>
      <div class="glyco-amounts" role="status">
        ${['ATP','NADH'].map(item=>`<div><strong>${item}</strong><span>净增 <b></b></span></div>
          <div class="glyco-bar"><span>形成</span><i></i><b></b></div>
          <div class="glyco-bar used"><span>消耗</span><i></i><b></b></div>`).join('')}
      </div>
      <div class="fork-key">每行满格都是 20 个分子。</div>
      <div class="glyco-net"></div>
      <button type="button" class="glyco-reset fork-retry">恢复初始示例</button>
    </figure>`;
    const input=end.querySelector('input');
    const buttons=(host,cls)=>host.querySelectorAll('.'+cls+' button');
    const mark=(host,cls,n)=>buttons(host,cls).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
    function drawSplit(){
      const {phase,vote}=state;
      mark(split,'glyco-phase',phase);
      mark(split,'glyco-vote',vote);
      const svg=split.querySelector('svg');
      const [label,action]=svg.querySelectorAll('text');
      label.textContent=['1 个六碳分子','2 份 G3P，每份 3 个碳','2 个丙酮酸，每个 3 个碳'][phase];
      action.textContent=['第 1 步和第 3 步各消耗 1 ATP','6 = 3 + 3，拆分时不产生 ATP','每份 G3P 形成 2 ATP 和 1 NADH'][phase];
      svg.setAttribute('aria-label',label.textContent+'。'+action.textContent);
      svg.querySelectorAll('circle').forEach((circle,i)=>circle.setAttribute('cx',85+26*i+(phase?(i<3?-35:35):0)));
      split.querySelector('.glyco-cumulative').textContent=phase===2?'累计净增 2 × 2 − 2 = 2 ATP，形成 2 NADH。':'累计消耗 2 ATP，尚未形成 ATP 或 NADH。';
      split.querySelector('.glyco-feedback').textContent=vote===-1?(phase===2?'已到回收阶段。对照上面的净增量，选择你的答案。':'先预测，再点「回收」核对。'):
        vote===1?'判断正确。两份共形成 4 ATP，扣掉先前使用的 2 ATP，净增 2。':
        vote===0?'再数一次。每份 G3P 都会产生 2 ATP，一共有两份。':'4 是总生成量。净增量还要扣掉投入的 2 ATP。';
    }
    function drawEnd(){
      const {count:n,lactate}=state;
      mark(end,'glyco-end',lactate);
      input.value=n;
      end.querySelector('label b').textContent=n;
      end.querySelector('.glyco-carbon').textContent=n+' × 6 个碳 → '+(2*n)+' 个'+(lactate?'乳酸':'丙酮酸')+' × 3 个碳';
      const used=lactate?2*n:0;
      end.querySelectorAll('.glyco-bar').forEach((row,i)=>{
        const value=[4*n,2*n,2*n,used][i];
        row.querySelector('i').style.width=value*5+'%';
        row.querySelector('b').textContent=value;
      });
      end.querySelectorAll('.glyco-amounts span b').forEach((b,i)=>b.textContent=i?2*n-used:2*n);
      end.querySelector('.glyco-net').textContent=`ATP 净增 ${4*n} − ${2*n} = ${2*n}。`+(lactate?
        `转成乳酸没有额外形成 ATP。消耗 ${used} NADH，补回 ${used} NAD⁺，NADH 净增 0。`:
        `糖酵解消耗 ${2*n} NAD⁺，形成 ${2*n} NADH。再转成乳酸，哪些数会改变？`);
    }
    function update(host,patch){
      Object.assign(state,patch);
      if(host===split)drawSplit();else drawEnd();
      try{sessionStorage.setItem(key,JSON.stringify(state));}catch(_){}
      remember(host.querySelector('figure').id);
    }
    buttons(split,'glyco-phase').forEach((b,phase)=>b.onclick=()=>update(split,{phase}));
    buttons(split,'glyco-vote').forEach((b,vote)=>b.onclick=()=>update(split,{vote}));
    buttons(end,'glyco-end').forEach((b,lactate)=>b.onclick=()=>update(end,{lactate}));
    input.oninput=()=>update(end,{count:Number(input.value)});
    split.querySelector('.glyco-retry').onclick=()=>update(split,{phase:0,vote:-1});
    end.querySelector('.glyco-reset').onclick=()=>update(end,{count:1,lactate:0});
    function sync(){restore();drawSplit();drawEnd();}
    sync();
    const afterHistory=()=>requestAnimationFrame(sync);
    window.addEventListener('pageshow',afterHistory);
    window.addEventListener('popstate',afterHistory);
    return ()=>{
      window.removeEventListener('pageshow',afterHistory);
      window.removeEventListener('popstate',afterHistory);
    };
  }
  function mountTca(remember){
    const host=document.querySelector('[data-tca-balance]');
    if(!host)return;
    const key='biocs-a05-balance-v1';
    const state={unit:0,stage:0};
    host.innerHTML=`<figure id="tca-balance" class="water-demo fork-demo tca-demo" tabindex="-1">
      <figcaption>比较两种起点，先把糖酵解放在图外</figcaption>
      <div class="tca-unit" role="group" aria-label="选择起点"><button type="button">1 个丙酮酸</button><button type="button">1 个葡萄糖</button></div>
      <div class="tca-stage" role="group" aria-label="选择计算范围"><button type="button">只算入口</button><button type="button">再算循环</button></div>
      <div class="tca-input"></div>
      <div class="fork-key">蓝色是入口，斜线是循环。满格为 8 个分子。</div>
      <div class="tca-results" role="status"></div>
      <div class="tca-note"></div>
      <button type="button" class="fork-retry tca-reset">恢复初始示例</button>
    </figure>`;
    const buttons=field=>host.querySelectorAll('.tca-'+field+' button');
    function draw(){
      for(const field of ['unit','stage'])buttons(field).forEach((button,i)=>button.setAttribute('aria-pressed',String(state[field]===i)));
      const n=state.unit+1;
      host.querySelector('.tca-input').textContent=(n===2?'1 个葡萄糖提供 2 个丙酮酸。':'1 个丙酮酸进入。')+(state.stage?'计入 '+n+' 圈。':'暂不计入循环。');
      host.querySelector('.tca-results').innerHTML=['CO₂','NADH','FADH₂','GTP 或 ATP'].map((label,i)=>{
        const entry=[1,1,0,0][i]*n,cycle=[2,3,1,1][i]*n*state.stage;
        return `<div><span>${label}</span><span>${entry} + ${cycle} = <b>${entry+cycle}</b></span>
          <div class="tca-track" aria-hidden="true"><i style="width:${entry*12.5}%"></i><i style="width:${cycle*12.5}%"></i></div></div>`;
      }).join('');
      host.querySelector('.tca-note').textContent=state.stage?
        `入口产生 ${n} NADH，循环产生 ${n} × 3 NADH，共 ${4*n} NADH。这里还没有计算氧化磷酸化产生的 ATP。`:
        `入口放出 ${n} CO₂，还剩 ${2*n} 个碳在乙酰基里。点「再算循环」看看还会产生多少载体。`;
    }
    function change(patch){
      Object.assign(state,patch);draw();
      try{sessionStorage.setItem(key,JSON.stringify(state));}catch(_){}
      remember('tca-balance');
    }
    for(const field of ['unit','stage'])buttons(field).forEach((button,i)=>button.onclick=()=>change({[field]:i}));
    host.querySelector('.tca-reset').onclick=()=>change({unit:0,stage:0});
    function sync(){
      try{
        const stored=JSON.parse(sessionStorage.getItem(key));
        for(const field of ['unit','stage'])if([0,1].includes(stored?.[field]))state[field]=stored[field];
      }catch(_){}
      draw();
    }
    sync();
    window.addEventListener('pageshow',sync);
    window.addEventListener('popstate',sync);
    return ()=>{
      window.removeEventListener('pageshow',sync);
      window.removeEventListener('popstate',sync);
    };
  }
  const api={types,render,mountTca,mountGlycolysis,mountRedox,mountEnergy,mountSplicing,mountRegulation,mountTranscription,mountFork,mountPacking,mountMethylation,mountFrame,mountIsoforms,mountTemplate,mountLayers,mountLengths,mountStrands,mountWater,mountMembrane,mountScales,mountEnzymes,mountTransport};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(typeof window!=='undefined')window.BIOCS_FLOWS=api;
})();
