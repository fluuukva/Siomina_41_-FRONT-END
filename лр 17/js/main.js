document.addEventListener('DOMContentLoaded', () => {
    const serviceItems = document.querySelectorAll('.price-services__item');
    const appointmentModal = document.getElementById('appointment-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const serviceSelect = document.getElementById('service-select');
    const hairLengthGroup = document.getElementById('hair-length-group');
    const hairLengthSlider = document.getElementById('hair-length-slider');
    const hairLengthValueSpan = document.getElementById('hair-length-value');
    const servicePriceSpan = document.getElementById('service-price');
    const appointmentDateInput = document.getElementById('appointment-date');
    const openAppointmentModalNav = document.getElementById('open-appointment-modal-nav');

    const servicePrices = {
        keratin: {
            min: 100,
            increment: 5
        },
        botox: {
            min: 80,
            increment: 4
        },
        recovery: {
            min: 70,
            increment: 3
        },
        courses: {
            fixed: 300
        }
    };

    if (typeof flatpickr !== 'undefined') {
        flatpickr(appointmentDateInput, {
            dateFormat: "d.m.Y",
            minDate: "today",
            locale: "ru"
        });
    }

    const updatePrice = () => {
        const selectedService = serviceSelect.value;
        const hairLength = parseInt(hairLengthSlider.value);
        let price = 0;

        hairLengthGroup.style.display = 'none';

        if (selectedService && servicePrices[selectedService]) {
            if (servicePrices[selectedService].fixed) {
                price = servicePrices[selectedService].fixed;
            } else {
                const { min, increment } = servicePrices[selectedService];
                const lengthDifference = (hairLength - 30) / 5;
                price = min + (lengthDifference * increment);
                hairLengthGroup.style.display = 'block';
            }
        }

        hairLengthValueSpan.textContent = `${hairLength}см`;
        servicePriceSpan.textContent = `${price} BYN`;
    };

    serviceItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const serviceType = item.dataset.service;

            serviceSelect.value = serviceType;
            appointmentModal.classList.add('is-visible');
            document.body.style.overflow = 'hidden';

            hairLengthSlider.value = 30;
            updatePrice();
        });
    });

    if (openAppointmentModalNav) {
        openAppointmentModalNav.addEventListener('click', (e) => {
            e.preventDefault();
            appointmentModal.classList.add('is-visible');
            document.body.style.overflow = 'hidden';
            serviceSelect.value = "";
            hairLengthSlider.value = 30;
            updatePrice();
        });
    }

    closeModalBtn.addEventListener('click', () => {
        appointmentModal.classList.remove('is-visible');
        document.body.style.overflow = '';
    });

    window.addEventListener('click', (e) => {
        if (e.target === appointmentModal) {
            appointmentModal.classList.remove('is-visible');
            document.body.style.overflow = '';
        }
    });

    serviceSelect.addEventListener('change', updatePrice);
    hairLengthSlider.addEventListener('input', updatePrice);

    document.getElementById('main-appointment-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        console.log("Отправленные данные:", data);

        alert('Вы успешно записались! (Эта функция пока не отправляет данные на сервер)');
        appointmentModal.classList.remove('is-visible');
        document.body.style.overflow = '';
        e.target.reset();
    });

    const reviewsCarouselInner = document.querySelector('.reviews-carousel__inner');
    const prevArrow = document.querySelector('.carousel-arrow--prev');
    const nextArrow = document.querySelector('.carousel-arrow--next');
    const reviewCards = document.querySelectorAll('.review-card');
    const cardWidth = reviewCards.length > 0 ? reviewCards[0].offsetWidth + 20 : 0;
    let currentIndex = 0;

    const editableStars = document.querySelectorAll('.write-review__rating--editable .star');
    const editableRatingText = document.querySelector('.write-review__rating--editable .write-review__rating-text');
    let currentRating = 0;

    function updateCarousel() {
        if (reviewsCarouselInner) {
            const offset = -currentIndex * cardWidth;
            reviewsCarouselInner.style.transform = `translateX(${offset}px)`;

            prevArrow.disabled = currentIndex === 0;
            nextArrow.disabled = currentIndex >= reviewCards.length - 1;
        }
    }

    if (prevArrow) {
        prevArrow.addEventListener('click', () => {
            if (currentIndex > 0) {
                currentIndex--;
                updateCarousel();
            }
        });
    }

    if (nextArrow) {
        nextArrow.addEventListener('click', () => {
            if (currentIndex < reviewCards.length - 1) {
                currentIndex++;
                updateCarousel();
            }
        });
    }

    editableStars.forEach(star => {
        star.addEventListener('mouseover', () => {
            const value = parseInt(star.dataset.value);
            editableStars.forEach((s, i) => {
                if (i < value) {
                    s.classList.add('hover');
                } else {
                    s.classList.remove('hover');
                }
            });
        });

        star.addEventListener('mouseout', () => {
            editableStars.forEach(s => s.classList.remove('hover'));
        });

        star.addEventListener('click', () => {
            currentRating = parseInt(star.dataset.value);
            editableStars.forEach((s, i) => {
                if (i < currentRating) {
                    s.classList.add('filled');
                } else {
                    s.classList.remove('filled');
                }
            });
            editableRatingText.textContent = `${currentRating}/5`;
        });
    });

    updateCarousel();

    const sendReviewButton = document.querySelector('.write-review__button');
    const reviewInput = document.querySelector('.write-review__input');

    if (sendReviewButton) {
        sendReviewButton.addEventListener('click', () => {
            const reviewText = reviewInput.value.trim();
            if (reviewText === "" || currentRating === 0) {
                alert("Пожалуйста, оставьте ваш отзыв и выберите рейтинг.");
                return;
            }

            console.log("Отправлен отзыв:", {
                text: reviewText,
                rating: currentRating,
                user: "Username 5"
            });
            alert("Ваш отзыв отправлен на модерацию!");

            reviewInput.value = "";
            currentRating = 0;
            editableStars.forEach(s => s.classList.remove('filled'));
            editableRatingText.textContent = "0/5";
        });
    }
});