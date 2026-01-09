document.addEventListener('DOMContentLoaded', () => {

    function setCookie(name, value, days = 7) {
        const d = new Date();
        d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
        let expires = "expires=" + d.toUTCString();
        document.cookie = name + "=" + encodeURIComponent(JSON.stringify(value)) + ";" + expires + ";path=/";
    }

    function getCookie(name) {
        let nameEQ = name + "=";
        let ca = document.cookie.split(';');
        for (let i = 0; i < ca.length; i++) {
            let c = ca[i].trim();
            if (c.indexOf(nameEQ) === 0) {
                return JSON.parse(decodeURIComponent(c.substring(nameEQ.length, c.length)));
            }
        }
        return null;
    }

    window.clearLabCookies = () => {
        document.cookie = "last_order_cookie=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        alert("Cookie очищены!");
    };

    function saveToLocal(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function getFromLocal(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    }

    window.addEventListener('formValidated', (event) => {
        const formData = event.detail.data;
        const jsonOutput = JSON.stringify(formData, null, 2);

        setCookie("last_order_cookie", formData);
        saveToLocal("last_order_local", formData);

        console.log("Данные формы в формате JSON:");
        console.log(jsonOutput);
        
        alert("ЛР 19: Данные успешно сохранены!");
    });

    const favoritesKey = 'user_favorites';
    let servicesData = [];

    async function loadServices() {
        try {
            const response = await fetch('services.json');
            servicesData = await response.json();
            renderCatalogUI(); 
            renderFavoritesUI();
        } catch (error) {
            console.error(error);
        }
    }

    function renderCatalogUI() {
        const grid = document.querySelector('.price-services__grid');
        if (!grid) return;
        grid.innerHTML = '';
        servicesData.forEach(service => {
            const item = document.createElement('div');
            item.className = 'price-services__item';
            item.innerHTML = `
                <div class="content-wrapper">
                    <div class="price-services__icon-wrapper">
                        <img src="${service.img}" alt="${service.name}" class="price-services__icon">
                    </div>
                    <p class="price-services__text">${service.name}</p>
                    <p style="color: #e0b06b; font-weight: bold; margin-top: 5px;">${service.price} BYN</p>
                    <button onclick="event.preventDefault(); toggleFavorite(${service.id})" 
                            style="background: none; border: 1px solid #e0b06b; color: #e0b06b; cursor: pointer; padding: 5px 10px; font-size: 12px; margin-top: 10px; border-radius: 4px; transition: 0.3s;">
                        ❤ В избранное
                    </button>
                </div>
            `;
            grid.appendChild(item);
        });
    }

    window.toggleFavorite = (id) => {
        let favorites = getFromLocal(favoritesKey) || [];
        const index = favorites.indexOf(id);
        if (index === -1) {
            favorites.push(id);
            alert("Добавлено в Избранное!");
        } else {
            favorites.splice(index, 1);
            alert("Удалено из Избранного");
        }
        saveToLocal(favoritesKey, favorites);
        renderFavoritesUI();
    };

    function renderFavoritesUI() {
        let favSection = document.getElementById('favorites-section');
        if (!favSection) {
            favSection = document.createElement('section');
            favSection.id = 'favorites-section';
            favSection.style.cssText = 'padding: 50px 0; background: #1a1a1a; color: white; text-align: center; border-top: 1px solid #333;';
            favSection.innerHTML = `
                <div class="site-wrapper">
                    <h2 style="font-family: Playfair Display, serif; color: #e0b06b; font-size: 32px; margin-bottom: 20px;">Ваше Избранное</h2>
                    <div id="favorites-list" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 20px;"></div>
                </div>
            `;
            const footer = document.querySelector('footer');
            footer.parentNode.insertBefore(favSection, footer);
        }
        const listContainer = document.getElementById('favorites-list');
        const favIds = getFromLocal(favoritesKey) || [];
        if (favIds.length === 0) {
            listContainer.innerHTML = "<p style='opacity:0.5;'>Вы еще ничего не добавили в избранное.</p>";
            return;
        }
        const favItems = servicesData.filter(item => favIds.includes(item.id));
        listContainer.innerHTML = favItems.map(item => `
            <div style="background: #2a2a2a; padding: 20px; border-radius: 10px; border: 1px solid #e0b06b; width: 250px;">
                <img src="${item.img}" style="width: 30px; margin-bottom: 10px;">
                <h3 style="font-size: 16px; margin-bottom: 10px;">${item.name}</h3>
                <p style="color: #e0b06b; font-weight: bold;">${item.price} BYN</p>
                <button onclick="toggleFavorite(${item.id})" style="background: #ff4d4d; border: none; color: white; padding: 5px 10px; cursor: pointer; border-radius: 5px; margin-top: 10px;">Удалить</button>
            </div>
        `).join('');
    }

    loadServices();
});