
(function(){
  "use strict";

  /* Toast */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2200);
  }

  /* Mobile nav */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  navToggle.addEventListener('click', function(){
    var expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    siteNav.classList.toggle('open', !expanded);
    navToggle.setAttribute('aria-label', !expanded ? '收起导航菜单' : '展开导航菜单');
  });
  siteNav.addEventListener('click', function(e){
    if(e.target.tagName === 'A' && window.innerWidth < 900){
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
      navToggle.setAttribute('aria-label','展开导航菜单');
    }
  });

  /* Active nav highlight */
  var navLinks = Array.prototype.slice.call(siteNav.querySelectorAll('a'));
  var sections = navLinks.map(function(a){
    var id = a.getAttribute('href').slice(1);
    return document.getElementById(id);
  }).filter(Boolean);

  function updateActive(){
    var pos = window.scrollY + 140;
    var current = null;
    sections.forEach(function(sec){
      if(sec.offsetTop <= pos) current = sec.id;
    });
    navLinks.forEach(function(a){
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', updateActive, {passive:true});
  updateActive();

  /* Like */
  var likeBtn = document.getElementById('likeBtn');
  var likeCount = document.getElementById('likeCount');
  likeBtn.addEventListener('click', function(){
    var liked = likeBtn.classList.toggle('liked');
    likeBtn.setAttribute('aria-pressed', String(liked));
    var n = parseInt(likeCount.textContent, 10);
    likeCount.textContent = liked ? n + 1 : n - 1;
    showToast(liked ? '感谢你的认可，已记录点赞' : '已取消点赞');
  });

  /* Save */
  var saveBtn = document.getElementById('saveBtn');
  saveBtn.addEventListener('click', function(){
    var saved = saveBtn.classList.toggle('saved');
    saveBtn.setAttribute('aria-pressed', String(saved));
    saveBtn.textContent = saved ? '🔖 已收藏本页' : '🔖 收藏本页';
    showToast(saved ? '已收藏，可稍后继续查看' : '已取消收藏');
  });

  /* Copy link */
  var copyBtn = document.getElementById('copyBtn');
  copyBtn.addEventListener('click', function(){
    var url = window.location.href;
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){
        showToast('链接已复制到剪贴板');
      }).catch(function(){
        showToast('复制失败，请手动复制地址栏链接');
      });
    } else {
      var ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try{ document.execCommand('copy'); showToast('链接已复制到剪贴板'); }
      catch(e){ showToast('复制失败，请手动复制地址栏链接'); }
      document.body.removeChild(ta);
    }
  });

  /* Share */
  document.getElementById('shareBtn').addEventListener('click', function(){
    if(navigator.share){
      navigator.share({title: document.title, url: window.location.href}).catch(function(){});
    } else {
      showToast('可复制本页链接后分享给邻居或物业');
    }
  });

  /* Service filter */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.filters .chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('#serviceGrid .card'));
  var searchInput = document.getElementById('serviceSearch');
  var resetFilter = document.getElementById('resetFilter');
  var emptyTip = document.getElementById('emptyTip');
  var activeCat = 'all';

  function applyFilter(){
    var q = (searchInput.value || '').trim().toLowerCase();
    var visible = 0;
    cards.forEach(function(card){
      var cat = card.getAttribute('data-cat');
      var text = card.textContent.toLowerCase();
      var matchCat = (activeCat === 'all' || cat === activeCat);
      var matchText = (!q || text.indexOf(q) !== -1);
      var show = matchCat && matchText;
      card.style.display = show ? '' : 'none';
      if(show) visible++;
    });
    emptyTip.classList.toggle('show', visible === 0);
  }

  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.classList.remove('active'); });
      chip.classList.add('active');
      activeCat = chip.getAttribute('data-cat');
      applyFilter();
    });
  });

  var searchTimer = null;
  searchInput.addEventListener('input', function(){
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applyFilter, 150);
  });

  resetFilter.addEventListener('click', function(){
    activeCat = 'all';
    chips.forEach(function(c){ c.classList.toggle('active', c.getAttribute('data-cat') === 'all'); });
    searchInput.value = '';
    applyFilter();
    showToast('已重置筛选条件');
  });

  /* FAQ accordion */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('.faq-item'));
  faqItems.forEach(function(item){
    var btn = item.querySelector('.faq-q');
    btn.addEventListener('click', function(){
      var isOpen = item.classList.contains('open');
      faqItems.forEach(function(other){
        if(other !== item){
          other.classList.remove('open');
          var oq = other.querySelector('.faq-q');
          if(oq) oq.setAttribute('aria-expanded','false');
        }
      });
      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  /* Modals */
  function openModal(el){ el.classList.add('show'); }
  function closeModal(el){ el.classList.remove('show'); }

  var reportModal = document.getElementById('reportModal');
  var contactModal = document.getElementById('contactModal');

  document.getElementById('reportBtn').addEventListener('click', function(){
    openModal(reportModal);
  });
  document.getElementById('reportClose').addEventListener('click', function(){
    closeModal(reportModal);
  });
  reportModal.addEventListener('click', function(e){
    if(e.target === reportModal) closeModal(reportModal);
  });
  document.getElementById('reportOptions').addEventListener('change', function(e){
    if(e.target && e.target.name === 'reportType'){
      showToast('已选择：' + e.target.value);
    }
  });

  document.getElementById('contactModalBtn').addEventListener('click', function(){
    openModal(contactModal);
  });
  document.getElementById('contactClose').addEventListener('click', function(){
    closeModal(contactModal);
  });
  contactModal.addEventListener('click', function(e){
    if(e.target === contactModal) closeModal(contactModal);
  });

  document.getElementById('docBtn').addEventListener('click', function(){
    showToast('可在小区公告栏与业主群同步索取服务清单模板');
  });

  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){
      closeModal(reportModal);
      closeModal(contactModal);
    }
  });

  /* Back to top */
  var toTop = document.getElementById('toTop');
  window.addEventListener('scroll', function(){
    toTop.classList.toggle('show', window.scrollY > 420);
  }, {passive:true});
  toTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });

  /* Smooth anchor with offset for sticky header */
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){
      var id = a.getAttribute('href');
      if(id.length < 2) return;
      var target = document.querySelector(id);
      if(!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({top: top, behavior:'smooth'});
    });
  });
})();
