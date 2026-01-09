
document.addEventListener('DOMContentLoaded', () => {
    // 1. Регулярные выражения
    const regexName = /^[a-zA-Zа-яА-ЯёЁ\s\-]{2,50}$/;
    const regexPhone = /^\+375\s\(\d{2}\)\s\d{3}-\d{2}-\d{2}$/;
    const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    // 2. Функция маски телефона (автоматические скобки и дефисы)
    const applyPhoneMask = (e) => {
        let input = e.target;
        let value = input.value.replace(/\D/g, ''); // Только цифры
        let formatted = "";

        if (value.startsWith('375')) {
        } else if (value.length > 0) {
            value = '375' + value;
        }

        if (value.length > 0) formatted += "+" + value.substring(0, 3);
        if (value.length > 3) formatted += " (" + value.substring(3, 5);
        if (value.length > 5) formatted += ") " + value.substring(5, 8);
        if (value.length > 8) formatted += "-" + value.substring(8, 10);
        if (value.length > 10) formatted += "-" + value.substring(10, 12);

        input.value = formatted;
    };

    // 3. Функции отображения ошибок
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

    // 4. Главная функция настройки валидации
    const setupValidation = (formId, fields) => {
        const form = document.getElementById(formId);
        if (!form) return;

        fields.forEach(field => {
            const input = document.getElementById(field.id);
            if (!input) return;

            // Если поле телефонное — вешаем маску
            if (field.id.includes('phone')) {
                input.addEventListener('input', applyPhoneMask);
                input.setAttribute('placeholder', '+375 (XX) XXX-XX-XX');
                input.setAttribute('maxlength', '19');
            }

            // Валидация при вводе
            input.addEventListener('input', () => {
                const val = input.value.trim();
                const res = field.validate(val);
                if (val === "") {
                    showError(input, "Поле обязательно для заполнения");
                } else if (!res.isValid) {
                    showError(input, res.message);
                } else {
                    hideError(input);
                }
            });
        });

        // Обработка кнопки "Отправить"
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            e.stopImmediatePropagation();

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
                    formDataCollected[field.label] = val;
                }
            });

            if (formId === 'application-form') {
                const interest = document.querySelector('input[name="interest"]:checked');
                if (!interest) {
                    alert("Выберите интересующую вакансию/курс");
                    hasErrors = true;
                } else {
                    formDataCollected["Интерес"] = interest.value;
                }
            }

            if (hasErrors) {
                console.log("Валидация не прошла");
            } else {
                
                // 1. Собираем данные об услуге, если это форма записи
                if (formId === 'main-appointment-form') {
                    const svc = document.getElementById('service-select');
                    formDataCollected["Услуга"] = svc.options[svc.selectedIndex].text;
                }

                // 2. Выводим результат 
                let summary = "ДАННЫЕ ФОРМЫ (ЛР №18):\n\n";
                for (let key in formDataCollected) summary += `${key}: ${formDataCollected[key]}\n`;
                alert(summary);

                // 3. сохранилось в Cookies/Storage
                const saveEvent = new CustomEvent('formValidated', { 
                    detail: { formId: formId, data: formDataCollected } 
                });
                window.dispatchEvent(saveEvent);

                // 4. Очистка
                form.reset();
                fields.forEach(f => hideError(document.getElementById(f.id)));
                
                const modal = document.getElementById('appointment-modal');
                if (modal) modal.classList.remove('is-visible');
            }
        }, true);
    };

    // 5. Инициализация для ГЛАВНОЙ ФОРМЫ (Запись)
    setupValidation('main-appointment-form', [
        { id: 'user-name', label: 'Имя', validate: v => ({ isValid: regexName.test(v), message: "Минимум 2 буквы, без цифр" }) },
        { id: 'user-phone', label: 'Телефон', validate: v => ({ isValid: regexPhone.test(v), message: "Введите номер полностью" }) },
        { id: 'appointment-date', label: 'Дата', validate: v => ({ isValid: v !== "", message: "Нужно выбрать дату" }) }
    ]);

    // 6. Инициализация для ВТОРОЙ ФОРМЫ (Работа с нами)
    setupValidation('application-form', [
        { id: 'name', label: 'ФИО', validate: v => ({ isValid: regexName.test(v), message: "Введите имя и фамилию буквами" }) },
        { id: 'email', label: 'Email', validate: v => ({ isValid: regexEmail.test(v), message: "Неверный формат почты (пример@mail.ru)" }) },
        { id: 'phone', label: 'Телефон', validate: v => ({ isValid: regexPhone.test(v), message: "Введите номер полностью" }) },
        { id: 'message', label: 'Сообщение', validate: v => ({ isValid: v.length >= 10, message: "Напишите хотя бы 10 символов" }) }
    ]);
});