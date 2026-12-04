document.addEventListener('DOMContentLoaded', function () {

    const menuButton = document.querySelector('.menu-btn');
    const menu = document.querySelector('.gnb');
    const menuLinks = document.querySelectorAll('.gnb a');

    function setMenu(open) {

        if (!menuButton || !menu) return;

        menu.classList.toggle('active', open);
        menuButton.classList.toggle('active', open);
        menuButton.setAttribute('aria-expanded', String(open));
        menuButton.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');

    }

    if (menuButton && menu) {

        menuButton.addEventListener('click', function () {
            setMenu(!menu.classList.contains('active'));
        });

        menuLinks.forEach(function (link) {

            link.addEventListener('click', function () {
                setMenu(false);
            });

        });

        document.addEventListener('keydown', function (event) {

            if (event.key === 'Escape' && menu.classList.contains('active')) {
                setMenu(false);
                menuButton.focus();
            }

        });

        window.addEventListener('resize', function () {

            if (window.innerWidth > 768) {
                setMenu(false);
            }

        });

    }


    const buttons = document.querySelectorAll('#collection .category button');
    const products = document.querySelectorAll('#collection .product-list .product');

    function filterProducts(category) {

        buttons.forEach(function (button) {

            const selected = button.dataset.category === category;

            button.classList.toggle('active', selected);
            button.setAttribute('aria-pressed', String(selected));

        });

        products.forEach(function (product) {

            product.hidden = category !== 'all' && product.dataset.category !== category;

        });

    }

    buttons.forEach(function (button) {

        button.addEventListener('click', function () {
            filterProducts(button.dataset.category);
        });

    });

    filterProducts('all');


    const sections = document.querySelectorAll('main section[id]');

    function updateMenu() {

        const header = document.querySelector('#header');
        const offset = (header ? header.offsetHeight : 0) + 20;

        let current = sections.length ? sections[0].id : '';

        sections.forEach(function (section) {

            if (section.getBoundingClientRect().top <= offset) {
                current = section.id;
            }

        });

        menuLinks.forEach(function (link) {

            const selected = link.getAttribute('href') === '#' + current;

            link.classList.toggle('active', selected);

            if (selected) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }

        });

    }

    window.addEventListener('scroll', updateMenu, { passive: true });
    window.addEventListener('resize', updateMenu);

    updateMenu();


    const visual = document.getElementById('mainVisualImage');

    const slides = [

        {
            src: 'img/main-visual-sakura.png',
            alt: '카드캡터 체리'
        },

        {
            src: 'img/main-visual-fullmoon.png',
            alt: '달빛천사'
        }

    ];

    if (visual) {

        const nextImage = new Image();

        nextImage.src = slides[1].src;

        let index = 0;

        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {

            setInterval(function () {

                index = (index + 1) % slides.length;

                visual.src = slides[index].src;
                visual.alt = slides[index].alt;

            }, 5000);

        }

    }

});