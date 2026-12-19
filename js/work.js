const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
const projectCards = Array.from(document.querySelectorAll('.project-card'));

filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const filter = button.dataset.filter;
        filterButtons.forEach((item) => item.classList.toggle('is-active', item === button));
        projectCards.forEach((card) => {
            card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.category !== filter);
        });
    });
});

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

projectCards.forEach((card, index) => {
    card.style.transitionDelay = `${(index % 3) * 90}ms`;
    revealObserver.observe(card);
});

const cursor = document.querySelector('.project-cursor-follow');
document.querySelectorAll('.project-card figure').forEach((figure) => {
    figure.addEventListener('pointerenter', () => cursor?.classList.add('is-visible'));
    figure.addEventListener('pointerleave', () => cursor?.classList.remove('is-visible'));
    figure.addEventListener('pointermove', (event) => {
        if (!cursor) return;
        cursor.style.left = `${event.clientX}px`;
        cursor.style.top = `${event.clientY}px`;
    });
});
