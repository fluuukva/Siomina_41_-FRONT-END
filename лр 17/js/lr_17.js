
document.addEventListener('DOMContentLoaded', () => {
    
    // Получение основных элементов
    const header = document.querySelector('.header');
    const logo = document.querySelector('.header .logo'); 
    const appointmentModal = document.getElementById('appointment-modal');

    // Назначаем базовый transition и позицию для хедера 
    if (header) {
        header.style.transition = 'all 0.3s ease';
        header.style.position = 'fixed'; 
        header.style.width = '100%';
        header.style.zIndex = '999';
    }

    // Сохраняем оригинальные стили хедера для возврата
    const originalHeaderBg = header ? header.style.backgroundColor : ''; 
    const originalHeaderPaddingTop = header ? header.style.paddingTop : '';
    const originalHeaderPaddingBottom = header ? header.style.paddingBottom : '';


    // 1. События мыши (Mouse Events) - Эффект "убегания" логотипа
   
    if (logo) {
        logo.style.position = 'relative'; 
        logo.style.transition = 'transform 0.1s ease-out'; 

        document.addEventListener('mousemove', (e) => {
            const logoRect = logo.getBoundingClientRect();
            // Смещение только когда курсор рядом
            if (e.clientX >= logoRect.left - 50 && e.clientX <= logoRect.right + 50 &&
                e.clientY >= logoRect.top - 50 && e.clientY <= logoRect.bottom + 50) {
                
                const deltaX = e.clientX - (logoRect.left + logoRect.width / 2);
                const deltaY = e.clientY - (logoRect.top + logoRect.height / 2);

                const finalShiftX = Math.min(Math.max(-deltaX * 0.15, -10), 10);
                const finalShiftY = Math.min(Math.max(-deltaY * 0.15, -10), 10);

                logo.style.transform = `translate(${finalShiftX}px, ${finalShiftY}px)`;
            } else {
                 logo.style.transform = 'translate(0, 0)'; 
            }
        });
        console.log("1. Событие мыши: Эффект смещения логотипа активирован.");
    }

    // 2. События, связанные с таймером (Timer Events) - КОНЕЦ АКЦИИ
   
    const notificationBanner = document.createElement('div');
    // Inline-стили для баннера
    notificationBanner.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; background-color: #e0b06b;
        color: #1a1a1a; text-align: center; padding: 10px; font-family: 'Montserrat', sans-serif;
        font-weight: 700; z-index: 1001; transform: translateY(-100%); transition: transform 0.5s ease-out;
    `;
    document.body.prepend(notificationBanner); 

    // 1. Показ уведомления
    setTimeout(() => { 
        notificationBanner.style.transform = 'translateY(0)'; 
    }, 2000); 

    // 2. Обратный отсчет до конца акции
    let seconds = 5;
    const intervalId = setInterval(() => {
        if (seconds > 0) {
            notificationBanner.textContent = `2. 🔥 АКЦИЯ "Кератиновый блеск" заканчивается через ${seconds} сек.!`;
            seconds--;
        } else {
            // КОНЕЦ АКЦИИ
            clearInterval(intervalId);
            notificationBanner.textContent = `Акция завершена! Цена вернулась к базовой.`;
            notificationBanner.style.backgroundColor = '#1a1a1a';
            notificationBanner.style.color = '#e0b06b';
            
            // Скрытие баннера через 3 секунды после окончания
            setTimeout(() => {
                 notificationBanner.style.transform = 'translateY(-100%)';
                 setTimeout(() => { notificationBanner.remove(); }, 500);
            }, 3000);
        }
    }, 1000); 
    console.log("2. Событие таймера: Уведомление об окончании акции активировано.");


    // 3. События клавиатуры (Hotkeys) - Открытие модального окна
    if (appointmentModal) {
        document.addEventListener('keydown', (e) => {
            const isA = (e.key === 'A' || e.key === 'a' || e.key === 'Ф' || e.key === 'ф');
            const isModalClosed = !appointmentModal.classList.contains('is-visible');

            if (isA && isModalClosed) {
                e.preventDefault(); 
                appointmentModal.classList.add('is-visible');
                document.body.style.overflow = 'hidden';
                console.log("3. Событие клавиатуры: Модальное окно открыто (кнопка 'A').");
            }
            // Закрытие по Esc
            if (e.key === 'Escape' && !isModalClosed) {
                appointmentModal.classList.remove('is-visible');
                document.body.style.overflow = '';
            }
        });
        console.log("3. Событие клавиатуры: Горячие клавиши активированы.");
    }


    // 4. События полосы прокрутки (Scroll Events) - Изменение хедера
    window.addEventListener('scroll', () => {
        const scrollPosition = window.scrollY;

        if (header) {
            if (scrollPosition > 50) {
                // При прокрутке меняем inline-стили на более темные
                header.style.backgroundColor = 'rgba(26, 26, 26, 0.95)';
                header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.5)';
                header.style.paddingTop = '10px';
                header.style.paddingBottom = '10px';
            } else {
                // Возвращаем исходные стили
                header.style.backgroundColor = originalHeaderBg;
                header.style.boxShadow = 'none';
                header.style.paddingTop = originalHeaderPaddingTop; 
                header.style.paddingBottom = originalHeaderPaddingBottom; 
            }
        }
    });
    console.log("4. Событие скролла: Эффект хедера активирован.");
});