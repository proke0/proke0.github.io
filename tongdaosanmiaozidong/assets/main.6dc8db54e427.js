
(function(){
  "use strict";

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function(){
      var isOpen = siteNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    siteNav.addEventListener('click', function(e){
      if (e.target.tagName === 'A') {
        siteNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){
      toastEl.classList.remove('show');
    }, 2200);
  }

  /* ---------- 标签筛选 + 搜索 ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('#tipGrid .card'));
  var filterNote = document.getElementById('filterNote');
  var searchInput = document.getElementById('kwSearch');
  var searchBtn = document.getElementById('searchBtn');
  var resetBtn = document.getElementById('resetBtn');
  var activeFilter = 'all';
  var activeKeyword = '';

  function applyFilter(){
    var shown = 0;
    var kw = activeKeyword.trim().toLowerCase();
    cards.forEach(function(card){
      var tag = card.getAttribute('data-tag') || '';
      var text = card.textContent.toLowerCase();
      var matchTag = (activeFilter === 'all') || (tag === activeFilter);
      var matchKw = kw === '' || text.indexOf(kw) !== -1;
      var visible = matchTag && matchKw;
      card.style.display = visible ? '' : 'none';
      if (visible) shown++;
    });
    if (filterNote) {
      var parts = [];
      parts.push('当前筛选：' + (activeFilter === 'all' ? '全部场景' : chipLabel(activeFilter)));
      if (kw !== '') parts.push('关键词“' + activeKeyword.trim() + '”');
      parts.push('显示 ' + shown + ' / ' + cards.length + ' 条');
      filterNote.textContent = shown === 0
        ? '没有匹配的条目，请更换关键词或点击“重置”。'
        : parts.join(' · ');
    }
    if (shown === 0 && kw !== '') {
      /* 无结果的即时提示 */
      showToast('未找到匹配内容');
    }
  }

  function chipLabel(filterKey){
    for (var i = 0; i < chips.length; i++) {
      if (chips[i].getAttribute('data-filter') === filterKey) {
        return chips[i].textContent;
      }
    }
    return filterKey;
  }

  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.classList.remove('active'); });
      chip.classList.add('active');
      activeFilter = chip.getAttribute('data-filter') || 'all';
      applyFilter();
    });
  });

  function doSearch(){
    if (searchInput) activeKeyword = searchInput.value || '';
    applyFilter();
  }
  if (searchBtn) searchBtn.addEventListener('click', doSearch);
  if (searchInput) {
    searchInput.addEventListener('keydown', function(e){
      if (e.key === 'Enter') {
        e.preventDefault();
        doSearch();
      }
    });
    var debounceTimer = null;
    searchInput.addEventListener('input', function(){
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(doSearch, 220);
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', function(){
      if (searchInput) searchInput.value = '';
      activeKeyword = '';
      activeFilter = 'all';
      chips.forEach(function(c){ c.classList.remove('active'); });
      if (chips.length) chips[0].classList.add('active');
      applyFilter();
      showToast('已重置筛选');
    });
  }
  applyFilter();

  /* ---------- 点赞 ---------- */
  var likeBtn = document.getElementById('likeBtn');
  var likeCount = document.getElementById('likeCount');
  var liked = false;
  if (likeBtn && likeCount) {
    likeBtn.addEventListener('click', function(){
      var n = parseInt(likeCount.textContent, 10) || 0;
      liked = !liked;
      likeCount.textContent = liked ? (n + 1) : (n - 1);
      likeBtn.classList.toggle('liked', liked);
      likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
      showToast(liked ? '感谢反馈，已记录为有用' : '已取消“有用”标记');
    });
  }

  /* ---------- 收藏 ---------- */
  var favBtn = document.getElementById('favBtn');
  var favText = document.getElementById('favText');
  var faved = false;
  if (favBtn && favText) {
    favBtn.addEventListener('click', function(){
      faved = !faved;
      favBtn.classList.toggle('active', faved);
      favBtn.setAttribute('aria-pressed', faved ? 'true' : 'false');
      favText.textContent = faved ? '已收藏' : '收藏本页';
      var ico = favBtn.querySelector('.act-ico');
      if (ico) ico.textContent = faved ? '★' : '☆';
      showToast(faved ? '已收藏本页，方便稍后查阅' : '已取消收藏');
    });
  }

  /* ---------- 复制链接 ---------- */
  var copyBtn = document.getElementById('copyBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function(){
      var url = window.location.href;
      function done(msg){ showToast(msg); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function(){
          done('链接已复制到剪贴板');
        }).catch(function(){
          fallbackCopy(url, done);
        });
      } else {
        fallbackCopy(url, done);
      }
    });
  }
  function fallbackCopy(text, cb){
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      cb(ok ? '链接已复制到剪贴板' : '复制失败，请手动复制地址栏链接');
    } catch (err) {
      cb('复制失败，请手动复制地址栏链接');
    }
  }

  /* ---------- 分享提示 ---------- */
  var shareBtn = document.getElementById('shareBtn');
  if (shareBtn) {
    shareBtn.addEventListener('click', function(){
      var data = {
        title: document.title,
        text: '通道三秒自动进入91：入口跳转速度与可达性观察',
        url: window.location.href
      };
      if (navigator.share) {
        navigator.share(data).then(function(){
          showToast('已调起系统分享');
        }).catch(function(){
          showToast('已取消分享，可改用“复制链接”');
        });
      } else {
        showToast('当前浏览器不支持系统分享，请使用“复制链接”');
      }
    });
  }

  /* ---------- FAQ 折叠 ---------- */
  var faqButtons = Array.prototype.slice.call(document.querySelectorAll('.faq-q'));
  faqButtons.forEach(function(btn){
    btn.addEventListener('click', function(){
      var item = btn.closest('.faq-item');
      if (!item) return;
      var isOpen = item.classList.contains('open');
      /* 手风琴：关闭同组其他项 */
      var allItems = Array.prototype.slice.call(document.querySelectorAll('.faq-item'));
      allItems.forEach(function(it){
        it.classList.remove('open');
        var q = it.querySelector('.faq-q');
        if (q) q.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- 回到顶部 ---------- */
  var toTop = document.getElementById('toTop');
  function onScroll(){
    if (!toTop) return;
    if (window.pageYOffset > 320) {
      toTop.classList.add('show');
    } else {
      toTop.classList.remove('show');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) {
    toTop.addEventListener('click', function(){
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 结构数据 ---------- */
  try {
    var ld = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "通道三秒自动进入91",
      "url": window.location.href,
      "description": "通道三秒自动进入91，聚焦链接可达性、跳转等待与入口体验，提供速度自检方法、常见卡顿原因及改善建议。",
      "inLanguage": "zh-CN"
    };
    var script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(ld);
    document.head.appendChild(script);
  } catch (e) {
    /* 忽略结构化数据异常 */
  }
})();
