function setErr(form, name, message) {
    const error = form.querySelector(`[data-err=${name}]`);
    if (error) error.textContent = message;
    return !message;
}

function validateRegistration(form) {
    const value = name => form.elements[name]?.value.trim() || '';
    let valid = true;
    const check = (condition, name, message) => {
        valid = setErr(form, name, condition ? '' : message) && valid;
    };

    check(value('name'), 'name', 'Please enter your full name.');
    check(/^\S+@\S+\.\S+$/.test(value('email')), 'email', 'Enter a valid email address.');
    check(value('password').length >= 8, 'password', 'Password must be at least 8 characters.');
    check(value('confirm') && value('confirm') === value('password'), 'confirm', 'Passwords do not match.');
    check(value('city'), 'city', 'Please enter your city or locality.');
    check(form.consent.checked, 'consent', 'Consent is required to continue.');
    if (form.donor.checked) check(form.bg.value, 'bg', 'Choose a blood group.');

    return valid;
}

function startSession({ name, email = '', phone = '', city = '' }) {
    sessionStorage.setItem('yd_user', JSON.stringify({
        name,
        email,
        phone,
        city,
        donations: 0
    }));
    location.href = 'profile.html';
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form[data-auth]');
    if (!form) return;

    if (form.dataset.auth === 'register') {
        fillSelect(form.elements.bg);
        form.elements.bg.firstElementChild.textContent = 'Select';
        form.donor.onchange = () => {
            document.getElementById('donorFields').hidden = !form.donor.checked;
        };
        form.onsubmit = event => {
            event.preventDefault();
            if (validateRegistration(form)) {
                startSession({
                    name: form.elements.name.value.trim(),
                    email: form.elements.email.value.trim(),
                    city: form.elements.city.value.trim()
                });
            }
        };
        return;
    }

    const method = form.elements.method;
    const identifier = form.elements.identifier;
    const otpStep = document.getElementById('otpStep');
    const message = document.getElementById('otpMessage');
    let sentTo = '';
    let sentBy = '';

    method.onchange = () => {
        const isPhone = method.value === 'phone';
        document.getElementById('identifierLabel').firstChild.textContent =
            isPhone ? 'Phone number' : 'Email address';
        identifier.type = isPhone ? 'tel' : 'email';
        identifier.inputMode = isPhone ? 'tel' : 'email';
        identifier.autocomplete = isPhone ? 'tel' : 'email';
        identifier.placeholder = isPhone ? '10-digit mobile number' : 'you@example.com';
        otpStep.hidden = true;
        sentTo = '';
        sentBy = '';
        setErr(form, 'identifier', '');
        setErr(form, 'otp', '');
        message.textContent = '';
    };

    document.getElementById('sendCode').onclick = () => {
        const value = identifier.value.trim();
        const valid = method.value === 'phone'
            ? /^(?:\+91[\s-]?)?[6-9]\d{9}$/.test(value)
            : /^\S+@\S+\.\S+$/.test(value);

        if (!setErr(form, 'identifier', valid ? '' : method.value === 'phone'
            ? 'Enter a valid 10-digit Indian mobile number.'
            : 'Enter a valid email address.')) return;

        sentTo = value;
        sentBy = method.value;
        form.elements.otp.value = '';
        setErr(form, 'otp', '');
        message.textContent = 'Preview code: 123456. No SMS or email was sent.';
        otpStep.hidden = false;
        form.elements.otp.focus();
    };

    form.onsubmit = event => {
        event.preventDefault();
        if (otpStep.hidden) return;

        if (identifier.value.trim() !== sentTo || method.value !== sentBy) {
            otpStep.hidden = true;
            setErr(form, 'identifier', 'Get a new code for this contact.');
            return;
        }

        if (!setErr(form, 'otp', form.elements.otp.value.trim() === '123456' ? '' : 'That code does not match the preview code.')) return;

        startSession({
            name: sentBy === 'email' ? sentTo.split('@')[0] : 'YourDrop member',
            email: sentBy === 'email' ? sentTo : '',
            phone: sentBy === 'phone' ? sentTo : ''
        });
    };
});
