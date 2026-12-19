const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const name = data.get('name') || '';
    const email = data.get('email') || '';
    const budget = data.get('budget') || 'Not specified';
    const message = data.get('message') || '';
    const services = data.getAll('service');
    const subject = encodeURIComponent(`Project inquiry from ${name}`);
    const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nServices: ${services.length ? services.join(', ') : 'Not specified'}\nBudget: ${budget}\n\nProject details:\n${message}`
    );
    formStatus.textContent = 'Opening your email application…';
    window.location.href = `mailto:hello@soulnix.com?subject=${subject}&body=${body}`;
});
