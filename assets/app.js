(() => {
  const header = document.querySelector('.site-header');
  const top = document.querySelector('.to-top');
  const bar = document.querySelector('.read-progress');
  const article = document.querySelector('.article');

  const onScroll = () => {
    header.classList.toggle('scrolled', scrollY > 30);
    top.classList.toggle('show', scrollY > 500);
    if (bar && article) {
      const end = article.offsetTop + article.offsetHeight - innerHeight;
      bar.style.transform = `scaleX(${end > 0 ? Math.min(1, scrollY / end) : 1})`;
    }
  };
  // Menu máy tính: mục nào không đủ chỗ thì gom vào nút "Chuyên mục"
  const menu = document.querySelector('#menu .navbar-nav');
  const all = menu.querySelector('.nav-all');
  const cats = [...menu.querySelectorAll('.nav-cat')];
  const hadMore = all && all.classList.contains('has-more');
  const fit = () => {
    if (!all) return;
    cats.forEach(c => c.classList.remove('gon'));
    all.classList.toggle('has-more', hadMore);
    if (!matchMedia('(min-width: 992px)').matches) return;
    const wrapped = () => {
      const items = [...menu.children].filter(li => li.offsetParent);
      return items.some(li => li.offsetTop > items[0].offsetTop + items[0].offsetHeight / 2);
    };
    for (let i = cats.length - 1; i >= 0 && wrapped(); i--) {
      cats[i].classList.add('gon');
      all.classList.add('has-more');
    }
  };
  addEventListener('resize', fit);
  document.fonts?.ready.then(fit);

  // Cỡ chữ
  const SIZES = [100, 115, 130, 150, 175, 200];
  const root = document.documentElement;
  const out = document.querySelector('.font-tools output');
  const buttons = document.querySelectorAll('[data-font]');
  let size = SIZES.indexOf(parseInt(root.style.fontSize, 10) || 100);
  const apply = () => {
    const v = SIZES[size];
    root.style.fontSize = v === 100 ? '' : `${v}%`;
    root.classList.toggle('chu-to', v >= 130);
    out.textContent = `${v}%`;
    buttons[0].disabled = size === 0;
    buttons[1].disabled = size === SIZES.length - 1;
    try { localStorage.setItem('co-chu', v); } catch (e) {}
    fit();
    onScroll();
  };
  buttons.forEach(b => b.addEventListener('click', () => {
    size = Math.max(0, Math.min(SIZES.length - 1, size + Number(b.dataset.font)));
    apply();
  }));
  const reset = () => { size = 0; apply(); };
  out.addEventListener('click', reset);
  out.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reset(); } });
  apply();

  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  // Thẻ bài viết hiện dần khi cuộn tới
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.remove('wait'); io.unobserve(en.target); }
    }));
    document.querySelectorAll('.reveal').forEach(el => { el.classList.add('wait'); io.observe(el); });
  }

  // Mục lục tự tạo từ h2, h3 trong bài
  const toc = document.querySelector('.toc');
  const heads = document.querySelectorAll('.content h2, .content h3');
  if (toc && heads.length > 1) {
    heads.forEach((h, i) => {
      h.id ||= `muc-${i + 1}`;
      const li = document.createElement('li');
      const a = document.createElement('a');
      if (h.tagName === 'H3') li.className = 'sub';
      a.href = `#${h.id}`;
      a.textContent = h.textContent;
      li.append(a);
      toc.querySelector('ol').append(li);
    });
    toc.hidden = false;
  }
})();

// Ảnh lỗi: thay bằng ô chữ cái (ảnh đầu bài thì ẩn đi)
document.querySelectorAll('img[data-fb]').forEach(img => {
  const fail = () => {
    if (!img.dataset.fb) return img.remove();
    const s = document.createElement('span');
    s.className = 'thumb-empty';
    s.textContent = img.dataset.fb;
    img.replaceWith(s);
  };
  if (img.complete && !img.naturalWidth && !/\.svg(\?|$)/i.test(img.src)) fail();
  else img.addEventListener('error', fail, { once: true });
});

// Chia sẻ bài viết
document.querySelectorAll('.share').forEach(box => {
  const { title } = box.dataset;
  // Đang chạy trên web: chia sẻ đúng địa chỉ đang mở
  const url = location.protocol.startsWith('http') ? location.href.split('#')[0] : box.dataset.url;
  box.querySelector('.share-fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
  box.querySelector('.zalo-share-button')?.setAttribute('data-href', url);
  const note = box.querySelector('.share-note');
  const copy = async done => {
    try { await navigator.clipboard.writeText(url); note.textContent = done; }
    catch (e) { note.textContent = url; }
  };
  box.querySelector('.share-copy').addEventListener('click', () => copy('Đã sao chép link'));
  box.querySelector('.share-zalo')?.addEventListener('click', async () => {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title, url }); } catch (e) {}
    } else copy('Đã sao chép link, anh/chị dán vào Zalo để gửi');
  });
});
