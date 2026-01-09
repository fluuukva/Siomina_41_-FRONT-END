document.addEventListener('DOMContentLoaded', () => {
    const editableRatingContainer = document.querySelector('.write-review__rating--editable');
    if (editableRatingContainer) {
        const stars = Array.from(editableRatingContainer.querySelectorAll('.star'));
        const ratingText = editableRatingContainer.querySelector('.write-review__rating-text');
        let currentRating = 4;

        function updateStars(rating, isHover = false) {
            stars.forEach((star, index) => {
                if (index < rating) {
                    star.classList.add('selected');
                    star.classList.remove('unselected');
                } else {
                    star.classList.remove('selected');
                    if (!isHover) {
                        star.classList.add('unselected');
                    } else {
                         star.classList.remove('unselected');
                    }
                }
                if (isHover && index < rating) {
                    star.classList.add('hover');
                } else {
                    star.classList.remove('hover');
                }
            });
            if (ratingText) {
                ratingText.textContent = `${rating}/5`;
            }
        }

        updateStars(currentRating);

        stars.forEach(star => {
            star.addEventListener('mouseover', () => {
                const value = parseInt(star.dataset.value);
                updateStars(value, true);
            });

            star.addEventListener('mouseout', () => {
                updateStars(currentRating);
            });

            star.addEventListener('click', () => {
                currentRating = parseInt(star.dataset.value);
                updateStars(currentRating);
            });
        });
    }

    const reviewsCarousel = document.querySelector('.reviews-carousel');
    if (reviewsCarousel) {
        const carouselInner = reviewsCarousel.querySelector('.reviews-carousel__inner');
        const prevArrow = reviewsCarousel.querySelector('.carousel-arrow--prev');
        const nextArrow = reviewsCarousel.querySelector('.carousel-arrow--next');

        prevArrow.addEventListener('click', () => {
            const scrollAmount = carouselInner.firstElementChild.offsetWidth + 30;
            carouselInner.scrollBy({
                left: -scrollAmount,
                behavior: 'smooth'
            });
        });

        nextArrow.addEventListener('click', () => {
            const scrollAmount = carouselInner.firstElementChild.offsetWidth + 30;
            carouselInner.scrollBy({
                left: scrollAmount,
                behavior: 'smooth'
            });
        });
    }
});