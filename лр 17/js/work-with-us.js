document.addEventListener('DOMContentLoaded', function() {
    const applicationForm = document.getElementById('application-form');
    const successMessage = document.getElementById('success-message');

    if (applicationForm) {
        applicationForm.addEventListener('submit', function(event) {
            event.preventDefault(); 
            successMessage.style.display = 'block';
            this.reset();
            setTimeout(() => {
                successMessage.style.display = 'none';
            }, 7000);
        });
    }
});