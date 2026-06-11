/* =========================
スクロールでふわっと表示
========================= */
document.addEventListener("DOMContentLoaded", () => {
    const targets = document.querySelectorAll(
        '.item, .card, .flow-card, .philosophy-image, .offer-card, .fade, .plan-card'
    );

    setTimeout(() => {
        document.querySelectorAll(
            '.item, .card, .offer-card, .fade, .plan-card'
        )
            .forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.top < window.innerHeight) {
                    el.classList.add('show');
                }
            });
    }, 100);

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
            }
        });
    }, {
        threshold: 0.2
    });

    targets.forEach(el => observer.observe(el));
});

/* =========================
横スクロール（無限ループ）
========================= */
document.addEventListener("DOMContentLoaded", () => {
    const slider = document.querySelector('.gallery-scroll');
    const track = document.querySelector('.track');

    if (!slider || !track) return;

    let isDown = false;
    let startX;
    let scrollLeft;
    let autoScroll;

    /* 自動スクロール */
    function startAutoScroll() {
        stopAutoScroll();
        autoScroll = setInterval(() => {
            slider.scrollLeft += 1;
            const maxScroll = track.scrollWidth - slider.clientWidth;
            if (slider.scrollLeft >= maxScroll) {
                slider.scrollLeft = 0;
            }
        }, 20);
    }

    function stopAutoScroll() {
        clearInterval(autoScroll);
    }

    /* 画像読み込み後に開始 */
    window.addEventListener('load', () => {
        if (!track.dataset.cloned) {
            track.innerHTML += track.innerHTML;
            track.dataset.cloned = "true";

            if (typeof initImageModal === 'function') {
                // initImageModal内にある関数を外出しするか、再実行のトリガーを仕込んでおきます
            }
        }
        setTimeout(() => {
            startAutoScroll();
            initImageModal();
        }, 300);
    });

    /* PC hover */
    slider.addEventListener('mouseenter', stopAutoScroll);
    slider.addEventListener('mouseleave', startAutoScroll);

    /* DRAG */
    slider.addEventListener('mousedown', (e) => {
        isDown = true;
        slider.classList.add('dragging');
        startX = e.pageX - slider.offsetLeft;
        scrollLeft = slider.scrollLeft;
        stopAutoScroll();
    });

    slider.addEventListener('mouseup', () => {
        isDown = false;
        slider.classList.remove('dragging');
        startAutoScroll();
    });

    slider.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - slider.offsetLeft;
        const walk = (x - startX) * 2;
        slider.scrollLeft = scrollLeft - walk;
    });

    /* スマホ対応 */
    slider.addEventListener('touchstart', stopAutoScroll);
    slider.addEventListener('touchend', startAutoScroll);

    /* 矢印 */
    const prevBtn = document.querySelector('.gallery-arrow.prev');
    const nextBtn = document.querySelector('.gallery-arrow.next');

    function restartAutoLater() {
        setTimeout(() => {
            startAutoScroll();
        }, 2000);
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            stopAutoScroll();
            slider.scrollBy({ left: -300, behavior: 'smooth' });
            restartAutoLater();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            stopAutoScroll();
            slider.scrollBy({ left: 300, behavior: 'smooth' });
            restartAutoLater();
        });
    }
});

/* =========================
IMAGE MODAL（タップで拡大＆左右スライド対応）
========================= */
function initImageModal() {
    const modal = document.querySelector('.image-modal');
    const modalImg = document.querySelector('.image-modal img');
    const closeBtn = document.querySelector('.modal-close');
    const prevBtn = document.querySelector('.prev-img');
    const nextBtn = document.querySelector('.next-img');

    if (!modal || !modalImg) return;

    let srcList = [];
    let currentIndex = 0;

    function registerImageClicks() {
        // ※ カルーセル複製後もカバーできるよう、全ての対象画像を取得し直す
        const allImgs = document.querySelectorAll(
            '.gallery .item img, .gallery .card img'
        );

        // 重複するsrcを排除せずシンプルにリスト化（左右スライドのインデックスを保つため）
        srcList = Array.from(allImgs).map(img => img.src);

        allImgs.forEach((img) => {
            img.removeEventListener('click', onImageClick);
            img.addEventListener('click', onImageClick);
        });
    }

    function onImageClick(e) {
        const currentSrc = e.currentTarget.src;
        // 同じ画像がスライダー等で複製されている場合、最初に見つかったインデックスを取得
        currentIndex = srcList.indexOf(currentSrc);
        if (currentIndex !== -1) {
            openImage(currentIndex);
        }
    }

    function openImage(index) {
        currentIndex = index;
        modalImg.src = srcList[currentIndex];
        modal.classList.add('active');
    }

    function showNext(e) {
        if (e) e.stopPropagation();
        currentIndex = (currentIndex + 1) % srcList.length;
        modalImg.src = srcList[currentIndex];
    }

    function showPrev(e) {
        if (e) e.stopPropagation();
        currentIndex = (currentIndex - 1 + srcList.length) % srcList.length;
        modalImg.src = srcList[currentIndex];
    }

    // 初回バインド
    registerImageClicks();

    // カルーセルの無限クローン作成後（window.load内など）にもう一度呼び出せるようにグローバルに公開、または再実行を設定
    // ※ 無限ループのクローン処理（track.innerHTML += track.innerHTML）の直後にも registerImageClicks(); を追加すると完璧です。

    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            modal.classList.remove('active');
        });
    }

    // ★修正：モーダルの背景部分（グレーの枠外や黒背景）をクリックしたときだけ閉じるように修正（画像自体をクリックしても閉じないようにする）
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });

    if (nextBtn) {
        nextBtn.removeEventListener('click', showNext);
        nextBtn.addEventListener('click', showNext);
    }
    if (prevBtn) {
        prevBtn.removeEventListener('click', showPrev);
        prevBtn.addEventListener('click', showPrev);
    }

    document.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('active')) return;
        if (e.key === 'ArrowRight') showNext();
        if (e.key === 'ArrowLeft') showPrev();
        if (e.key === 'Escape') modal.classList.remove('active');
    });
}

document.addEventListener("DOMContentLoaded", initImageModal);

/* =========================
HAMBURGER MENU
========================= */
document.addEventListener("DOMContentLoaded", () => {
    const hamburger = document.querySelector('.hamburger');
    const spMenu = document.querySelector('.sp-menu');

    if (!hamburger || !spMenu) return;

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        spMenu.classList.toggle('active');
    });
});

/* =========================
LOADING
========================= */
window.addEventListener("load", () => {
    const loading = document.getElementById("loading");

    if (!loading) return;

    setTimeout(() => {
        loading.style.opacity = "0";

        setTimeout(() => {
            loading.style.display = "none";
        }, 800);
    }, 2000);
});

/* =========================
VIDEO MODAL (VIMEO)
========================= */
document.addEventListener("DOMContentLoaded", () => {
    const videoButtons = document.querySelectorAll(".video-open");
    const videoModal = document.querySelector(".video-modal");
    const iframe = document.getElementById("plan-video");
    const closeBtn = document.querySelector(".video-close");

    if (!videoButtons.length || !videoModal || !iframe || !closeBtn) {
        return;
    }

    videoButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const videoUrl = button.dataset.video;
            iframe.src = videoUrl + "?autoplay=1&title=0&byline=0&portrait=0";
            videoModal.classList.add("active");
        });
    });

    closeBtn.addEventListener("click", () => {
        iframe.src = "";
        videoModal.classList.remove("active");
    });

    videoModal.addEventListener("click", (e) => {
        if (e.target === videoModal) {
            iframe.src = "";
            videoModal.classList.remove("active");
        }
    });
});

/* =========================
PLAN SLIDER
========================= */
const planGrid = document.querySelector('.plan-grid');
const prevPlan = document.querySelector('.prev-plan');
const nextPlan = document.querySelector('.next-plan');

if (planGrid && prevPlan && nextPlan) {
    prevPlan.addEventListener('click', () => {
        planGrid.scrollBy({ left: -300, behavior: 'smooth' });
    });
    nextPlan.addEventListener('click', () => {
        planGrid.scrollBy({ left: 300, behavior: 'smooth' });
    });
}

/* =========================
SOCIAL SLIDER
========================= */
document.addEventListener("DOMContentLoaded", () => {
    const socialGrid = document.querySelector('.social-grid');
    const prevSocial = document.querySelector('.prev-social');
    const nextSocial = document.querySelector('.next-social');

    if (!socialGrid || !prevSocial || !nextSocial) return;

    nextSocial.addEventListener('click', () => {
        socialGrid.scrollBy({ left: 300, behavior: 'smooth' });
    });

    prevSocial.addEventListener('click', () => {
        socialGrid.scrollBy({ left: -300, behavior: 'smooth' });
    });
});

/* =========================
FIXED LINE BUTTON
========================= */
document.addEventListener("DOMContentLoaded", () => {
    const lineBtn = document.querySelector('.fixed-line-btn');

    if (!lineBtn) return;

    function toggleLineBtn() {
        const trigger = window.innerHeight * 1.2;

        if (window.scrollY > trigger) {
            lineBtn.classList.add('show');
        } else {
            lineBtn.classList.remove('show');
        }
    }

    window.addEventListener('scroll', toggleLineBtn);
    toggleLineBtn();
});