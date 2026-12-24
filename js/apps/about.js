(() => {
  /* ---------- DỮ LIỆU (sửa ở đây) ---------- */
  const PHOTOS = [
    {
      key: "about_ngoc",
      name: "Ngoc",
      src: "assets/files/me1.webp",
      w: 444,
      h: 487,
    },
    {
      key: "about_sang",
      name: "Sang",
      src: "assets/files/me2.webp",
      w: 444,
      h: 314,
    },
  ];

  const TEXT_EN = [
    "Hi, I'm Ngọc Sang, a Product Designer based in Ho Chi Minh City, Vietnam.",
    "With a software engineering background and 3+ years of experience, I design websites, mobile apps, Zalo Mini Apps and brand identities. I bring brand stories into digital products and optimize user journeys from brand discovery to customer retention.",
    "I'm always curious about new technologies and passionate about learning through real-world projects. I believe great design comes from finding the right balance between creativity, functionality, and user experience.",
    "I'm constantly seeking new ideas, fresh challenges, and opportunities to grow while continuously refining my design thinking and skills.",
    "Welcome to my portfolio — feel free to explore my work and discover the projects I've created.",
  ];

  const TEXT_VI = [
    "Xin chào, mình là Ngọc Sang, một Product Designer đang sống tại TP. Hồ Chí Minh, Việt Nam.",
    "Với nền tảng kỹ thuật phần mềm và hơn 3 năm kinh nghiệm, mình thiết kế website, ứng dụng di động, Zalo Mini App và nhận diện thương hiệu. Mình đưa câu chuyện thương hiệu vào sản phẩm số và tối ưu hành trình người dùng, từ lúc biết đến thương hiệu cho tới khi quay lại.",
    "Mình luôn tò mò về công nghệ mới và đam mê học hỏi qua các dự án thực tế. Mình tin thiết kế tốt đến từ sự cân bằng giữa sáng tạo, tính năng và trải nghiệm người dùng.",
    "Mình không ngừng tìm kiếm ý tưởng mới, thử thách mới và cơ hội để phát triển, đồng thời liên tục trau dồi tư duy và kỹ năng thiết kế.",
    "Chào mừng bạn đến với portfolio của mình — hãy thoải mái khám phá các dự án mình đã thực hiện.",
  ];
  const TEXT = { en: TEXT_EN, vi: TEXT_VI };

  // Bố cục (px, giữ nguyên kích thước thật): [x, y, rộng, cao]
  // Gốc (0,0) là góc trên trái của cả cụm; cả cụm được căn giữa màn hình.
  const DOCK = 96; // chừa chỗ cho dock phía dưới
  const GROUP = [1120, 740]; // kích thước cả cụm, dùng để căn giữa
  const LAYOUT = {
    about_ngoc: [0, 0, 444, 487], // trái trên
    about_sang: [676, 20, 444, 314], // phải trên, cách Ngoc 232px
    about: [266, 340, 588, 400], // giữa dưới, chỉ chạm góc dưới của hai ảnh (~178px)
  };

  /* ---------- CỬA SỔ CHỮ "About" ---------- */
  function buildAbout(body, _title, api) {
    const { h } = api;
    body.classList.add("flush");

    const page = h("div", "about-page");

    const pics = h("div", "about-pics"); // chỉ hiện trên tablet / điện thoại (xem about.css)
    PHOTOS.forEach((p) => {
      const f = h("figure");
      const im = new Image();
      im.src = p.src;
      im.alt = p.name;
      im.draggable = false;
      f.append(im, h("figcaption", null, p.name));
      pics.append(f);
    });

    const text = h("div", "about-text");
    const paintText = () =>
      text.replaceChildren(...Lang.pick(TEXT).map((t) => h("p", null, t)));
    paintText();
    Lang.watch(page, paintText);

    page.append(pics, text);
    body.append(page);

    // Desktop: mở thêm các cửa sổ còn lại sau khi cửa sổ About đã tạo xong
    if (!api.isMobile()) queueMicrotask(() => layout(api));
  }

  /* Mở đủ 4 cửa sổ rồi ghim vào đúng vị trí.
     - Cửa sổ mới mở bị ẩn ngay (class about-hide) nên không thấy cảnh chạy từ giữa màn hình ra.
     - Chờ hệ thống mở cửa sổ xong (style ngừng thay đổi) rồi hủy animation, ghim vị trí, hiện ra.
     - Cửa sổ đã được xếp trước đó (người dùng có thể đã kéo đi) thì giữ nguyên. */
  function layout(api) {
    const set = [
      ["about_ngoc", api.open("about_ngoc")],
      ["about_sang", api.open("about_sang")],
      ["about", api.open("about")],
    ];
    const host = set[2][1] && set[2][1].el.parentElement;
    if (!host) return;

    const fresh = set.filter(([, w]) => w && w.el && !w.el.dataset.aboutPlaced);
    if (!fresh.length) return;

    // About đóng thì island tắt theo
    const aboutEl = set[2][1].el;
    const closeWatch = new MutationObserver(() => {
      if (aboutEl.isConnected) return;
      closeWatch.disconnect();
      if (window.Island && window.Island.close) window.Island.close();
    });
    closeWatch.observe(host, { childList: true });

    fresh.forEach(([, w]) => {
      w.el.dataset.aboutPlaced = "1";
      w.el.classList.add("about-hide");
    });

    const place = () => {
      const cw = host.clientWidth,
        ch = host.clientHeight - DOCK;
      const ox = Math.max(12, Math.round((cw - GROUP[0]) / 2));
      const oy = Math.max(12, Math.round((ch - GROUP[1]) / 2));

      fresh.forEach(([key, w]) => {
        const [x, y, ww, hh] = LAYOUT[key];
        const el = w.el;
        if (el.getAnimations) el.getAnimations().forEach((a) => a.cancel());
        Object.assign(el.style, {
          transition: "none",
          animation: "none",
          transform: "none",
          clipPath: "none",
          filter: "none",
          opacity: "1",
          left: ox + x + "px",
          top: oy + y + "px",
          width: ww + "px",
          height: hh + "px",
        });
      });
    };

    place();

    let settle,
      hard,
      done = false;
    const mo = new MutationObserver(() => {
      // hệ thống còn đang ghi style -> chờ thêm
      clearTimeout(settle);
      settle = setTimeout(finish, 150);
    });
    function finish() {
      if (done) return;
      done = true;
      mo.disconnect();
      clearTimeout(settle);
      clearTimeout(hard);
      place(); // ghi đè lần cuối rồi mới hiện
      fresh.forEach(([, w]) => {
        // gỡ các style tạm: để CSS / chế độ "xem tất cả cửa sổ" tự điều khiển transform, opacity...
        ["transform", "clip-path", "filter", "opacity", "transition"].forEach(
          (p) => w.el.style.removeProperty(p),
        );
        w.el.classList.remove("about-hide");
      });
      if (window.Island && window.Island.open) window.Island.open(); // bung Dynamic Island Spotify
    }
    fresh.forEach(([, w]) =>
      mo.observe(w.el, { attributes: true, attributeFilter: ["style"] }),
    );
    settle = setTimeout(finish, 150);
    hard = setTimeout(finish, 1500); // chốt chặn: tối đa 1.5s
  }

  /* ---------- CỬA SỔ ẢNH ---------- */
  const buildPhoto = (p) => (body, _title, api) => {
    body.classList.add("flush");
    const im = new Image();
    im.src = p.src;
    im.alt = p.name;
    im.draggable = false;
    im.className = "about-photo";
    body.append(im);
  };

  /* ---------- ĐĂNG KÝ ---------- */
  const reg = (window.WMApps = window.WMApps || {});

  reg.about = {
    title: "About",
    w: 588,
    h: 400,
    cls: "is-about",
    build: buildAbout,
  };

  PHOTOS.forEach((p) => {
    reg[p.key] = {
      title: p.name,
      w: p.w,
      h: p.h,
      cls: "is-photo",
      build: buildPhoto(p),
    };
  });
})();
