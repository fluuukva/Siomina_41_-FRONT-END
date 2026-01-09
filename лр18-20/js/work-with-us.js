document.addEventListener('DOMContentLoaded', () => {
    const applicationForm = document.getElementById('application-form');
    const successMessage = document.getElementById('success-message');

    if (applicationForm) {
        applicationForm.setAttribute('novalidate', true);
    }

    // 1. Регулярные выражения
    const regexNameBase = /^[a-zA-Zа-яА-ЯёЁ\s\-]+$/; 
    const regexPhone = /^\+375\s\(\d{2}\)\s\d{3}-\d{2}-\d{2}$/;
    const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    // 2. Функция маски телефона
    const applyPhoneMask = (e) => {
        let input = e.target;
        let value = input.value.replace(/\D/g, ''); 
        if (value.length === 0) { input.value = ""; return; }
        if (!value.startsWith('375')) { value = '375' + value; }

        let formatted = "+";
        if (value.length > 0) formatted += value.substring(0, 3);
        if (value.length > 3) formatted += " (" + value.substring(3, 5);
        if (value.length > 5) formatted += ") " + value.substring(5, 8);
        if (value.length > 8) formatted += "-" + value.substring(8, 10);
        if (value.length > 10) formatted += "-" + value.substring(10, 12);

        input.value = formatted.substring(0, 19);
    };

    // 3. Отображение ошибок
    const showError = (inputElement, message) => {
        let errorSpan = inputElement.parentNode.querySelector('.error-msg-live');
        if (!errorSpan) {
            errorSpan = document.createElement('span');
            errorSpan.className = 'error-msg-live';
            errorSpan.style.cssText = 'color:#ff4d4d; font-size:12px; margin-top:5px; display:block; font-family:Montserrat,sans-serif;';
            inputElement.parentNode.appendChild(errorSpan);
        }
        errorSpan.textContent = message;
        inputElement.style.borderColor = '#ff4d4d';
    };

    const hideError = (inputElement) => {
        const errorSpan = inputElement.parentNode.querySelector('.error-msg-live');
        if (errorSpan) errorSpan.textContent = '';
        inputElement.style.borderColor = '';
    };

    // 4. Настройка валидации
    const setupValidation = (formId, fields) => {
        const form = document.getElementById(formId);
        if (!form) return;

        fields.forEach(field => {
            const input = document.getElementById(field.id);
            if (!input) return;

            if (field.id.includes('phone')) {
                input.addEventListener('input', applyPhoneMask);
            }

            input.addEventListener('input', () => {
                const val = input.value.trim();
                const res = field.validate(val);
                if (val !== "" && res.isValid) {
                    hideError(input);
                } else if (val !== "" && !res.isValid) {
                    showError(input, res.message);
                }
            });
        });

        form.addEventListener('submit', function(e) {
            e.preventDefault();
            let hasErrors = false;
            let formDataCollected = {};

            fields.forEach(field => {
                const input = document.getElementById(field.id);
                const val = input.value.trim();
                const res = field.validate(val);

                if (val === "" || !res.isValid) {
                    showError(input, val === "" ? "Заполните это поле" : res.message);
                    hasErrors = true;
                } else {
                    hideError(input);
                    formDataCollected[field.label] = val;
                }
            });

            const interest = form.querySelector('input[name="interest"]:checked');
            if (!interest) {
                alert("Выберите интересующую вакансию/курс");
                hasErrors = true;
            }

            if (!hasErrors) {
                localStorage.setItem('last_form_data', JSON.stringify(formDataCollected));
                if (successMessage) {
                    successMessage.style.display = 'block';
                    form.reset();
                    setTimeout(() => { successMessage.style.display = 'none'; }, 7000);
                }
            }
        });
    };

    // Инициализация валидации
    setupValidation('application-form', [
        { 
            id: 'name', 
            label: 'Имя', 
            validate: v => {
                if (/\d/.test(v)) return { isValid: false, message: "Цифры в имени недопустимы" };
                if (!regexNameBase.test(v)) return { isValid: false, message: "Используйте только буквы" };
                if (v.length < 2) return { isValid: false, message: "Минимум 2 буквы" };
                return { isValid: true };
            } 
        },
        { 
            id: 'email', 
            label: 'Email', 
            validate: v => {
                if (/[а-яА-ЯёЁ]/.test(v)) return { isValid: false, message: "Email должен быть на латинице (английском)" };
                if (!v.includes('@')) return { isValid: false, message: "Адрес должен содержать символ @" };
                if (!regexEmail.test(v)) return { isValid: false, message: "Неверный формат. Пример: name@mail.ru" };
                return { isValid: true };
            } 
        },
        { 
            id: 'phone', 
            label: 'Телефон', 
            validate: v => ({ isValid: regexPhone.test(v), message: "Введите номер полностью" }) 
        },
        { 
            id: 'message', 
            label: 'Сообщение', 
            validate: v => ({ isValid: v.length >= 5, message: "Напишите чуть подробнее" }) 
        }
    ]);
});