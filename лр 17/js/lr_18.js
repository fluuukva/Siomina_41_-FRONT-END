document.addEventListener('DOMContentLoaded', () => {
    // --- ЭЛЕМЕНТЫ ---
    const mainForm = document.getElementById('main-appointment-form');
    const serviceSelect = document.getElementById('service-select');
    const appointmentDateInput = document.getElementById('appointment-date');
    const userNameInput = document.getElementById('user-name');
    const userPhoneInput = document.getElementById('user-phone');
    const appointmentModal = document.getElementById('appointment-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    
    const hairLengthGroup = document.getElementById('hair-length-group');
    const hairLengthSlider = document.getElementById('hair-length-slider');
    const hairLengthValueSpan = document.getElementById('hair-length-value');
    const servicePriceSpan = document.getElementById('service-price');

    const servicePrices = {
        keratin: { min: 100, increment: 5 },
        botox: { min: 80, increment: 4 },
        recovery: { min: 70, increment: 3 },
        courses: { fixed: 300 }
    };

    // --- 1. РАБОТА С COOKIES ---
    function setCookie(name, value, days) {
        let date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        document.cookie = `${name}=${encodeURIComponent(value)}; expires=${date.toUTCString()}; path=/`;
    }

    function getCookie(name) {
        let matches = document.cookie.match(new RegExp(
            "(?:^|; )" + name.replace(/([\.$?*|{}\(\)\[\]\\\/\+^])/g, '\\$1') + "=([^;]*)"
        ));
        return matches ? decodeURIComponent(matches[1]) : undefined;
    }

    // --- 2. АВТОЗАПОЛНЕНИЕ ПРИ ЗАГРУЗКЕ ---
    const loadSavedData = () => {
        // Проверяем LocalStorage
        const savedName = localStorage.getItem('urbash_name') || getCookie('user_name');
        const savedPhone = localStorage.getItem('urbash_phone') || getCookie('user_phone');

        if (savedName) userNameInput.value = savedName;
        if (savedPhone) userPhoneInput.value = savedPhone;
    };
    loadSavedData();

    // --- 3. ВАЛИДАЦИЯ ---
    const showError = (inputId, message) => {
        const input = document.getElementById(inputId);
        const errorSpan = document.getElementById('err-' + inputId.replace('user-', '').replace('service-select', 'service').replace('appointment-date', 'date'));
        
        input.style.borderColor = "#ff4d4d";
        if (errorSpan) {
            errorSpan.textContent = message;
            errorSpan.style.color = "#ff4d4d";
            errorSpan.style.display = "block";
        }
    };

    const clearErrors = () => {
        const inputs = [serviceSelect, appointmentDateInput, userNameInput, userPhoneInput];
        inputs.forEach(input => {
            input.style.borderColor = "";
        });
        document.querySelectorAll('.error-msg').forEach(span => {
            span.textContent = "";
        });
    };

    // --- 4. ОБРАБОТКА ОТПРАВКИ ---
    mainForm.addEventListener('submit', (e) => {
        // ОСТАНАВЛИВАЕМ ОТПРАВКУ СРАЗУ
        e.preventDefault(); 
        e.stopPropagation();

        clearErrors();
        let isValid = true;

        // Проверка Услуги
        if (!serviceSelect.value) {
            showError('service-select', 'Выберите услугу');
            isValid = false;
        }

        // Проверка Даты
        if (!appointmentDateInput.value.trim()) {
            showError('appointment-date', 'Укажите дату');
            isValid = false;
        }

        // Проверка Имени
        if (userNameInput.value.trim().length < 2) {
            showError('user-name', 'Минимум 2 символа');
            isValid = false;
        }

        // Проверка Телефона (хотя бы 9 цифр)
        const phoneDigits = userPhoneInput.value.replace(/\D/g, '');
        if (phoneDigits.length < 9) {
            showError('user-phone', 'Введите корректный номер');
            isValid = false;
        }

        // ЕСЛИ ВСЕ ОК
        if (isValid) {
            const name = userNameInput.value.trim();
            const phone = userPhoneInput.value.trim();

            // СОХРАНЕНИЕ
            localStorage.setItem('urbash_name', name);
            localStorage.setItem('urbash_phone', phone);
            setCookie('user_name', name, 30);
            setCookie('user_phone', phone, 30);

            alert(`Запись успешно создана!\nИмя: ${name}\nУслуга: ${serviceSelect.options[serviceSelect.selectedIndex].text}\nЦена: ${servicePriceSpan.textContent}`);
            
            closeModal();
            mainForm.reset();
            loadSavedData(); // Возвращаем сохраненное имя/тел в пустую форму
        } else {
            console.log("Форма содержит ошибки, запись не произведена.");
        }
    });

    // --- 5. КАЛЬКУЛЯТОР И МОДАЛКА ---
    if (typeof flatpickr !== 'undefined') {
        flatpickr(appointmentDateInput, { 
            dateFormat: "d.m.Y", 
            minDate: "today", 
            locale: "ru",
            onChange: () => clearErrors() // убирать ошибку при выборе даты
        });
    }

    const updatePrice = () => {
        const selected = serviceSelect.value;
        const length = parseInt(hairLengthSlider.value);
        let price = 0;

        if (selected && servicePrices[selected]) {
            if (servicePrices[selected].fixed) {
                price = servicePrices[selected].fixed;
                hairLengthGroup.style.display = 'none';
            } else {
                const { min, increment } = servicePrices[selected];
                price = min + ((length - 30) / 5 * increment);
                hairLengthGroup.style.display = 'block';
            }
        }
        hairLengthValueSpan.textContent = `${length}см`;
        servicePriceSpan.textContent = `${price} BYN`;
    };

    const openModal = (type = "") => {
        if (type) serviceSelect.value = type;
        appointmentModal.classList.add('is-visible');
        appointmentModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        updatePrice();
    };

    const closeModal = () => {
        appointmentModal.classList.remove('is-visible');
        setTimeout(() => { appointmentModal.style.display = 'none'; }, 300);
        document.body.style.overflow = '';
        clearErrors();
    };

    // Слушатели для открытия
    document.querySelectorAll('.price-services__item').forEach(item => {
        item.addEventListener('click', (e) => { 
            e.preventDefault(); 
            openModal(item.getAttribute('data-service')); 
        });
    });

    document.getElementById('open-appointment-modal-nav')?.addEventListener('click', (e) => {
        e.preventDefault(); openModal();
    });

    closeModalBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => { if (e.target === appointmentModal) closeModal(); });
    serviceSelect.addEventListener('change', updatePrice);
    hairLengthSlider.addEventListener('input', updatePrice);
});