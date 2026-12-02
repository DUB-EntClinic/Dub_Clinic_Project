// Store patient names and addresses in uppercase, including pasted/autofilled values.
(() => {
    const fields = new Set(['first_name', 'middle_name', 'last_name', 'suffix', 'address']);
    const forms = '#patient-registration-form, #patient-edit-form, #admin-patient-form';
    const normalize = input => {
        if (!fields.has(input.name) || !input.closest(forms) || input.tagName === 'SELECT') return;
        const start = input.selectionStart;
        const end = input.selectionEnd;
        const value = input.value.toUpperCase();
        if (value === input.value) return;
        input.value = value;
        if (typeof start === 'number' && typeof input.setSelectionRange === 'function') input.setSelectionRange(start, end);
    };
    for (const type of ['input', 'change', 'compositionend']) {
        document.addEventListener(type, event => {
            if (!event.isComposing) normalize(event.target);
        });
    }
    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll(forms).forEach(form => {
            form.querySelectorAll('input').forEach(input => {
                if (fields.has(input.name)) input.setAttribute('autocapitalize', 'characters');
                normalize(input);
            });
        });
    });
})();
