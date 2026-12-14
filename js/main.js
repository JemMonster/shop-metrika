// ==========================================
// КОНФИГУРАЦИЯ ЯНДЕКС МЕТРИКИ
// ==========================================
// ЗАМЕНИТЕ 00000000 НА РЕАЛЬНЫЙ НОМЕР ВАШЕГО СЧЁТЧИКА
const YM_ID = 00000000; 

// ==========================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ==========================================

/**
 * Отправляет событие (цель) в Яндекс Метрику
 * @param {string} goalName - Идентификатор цели (например, 'ADD_TO_CART')
 */
function trackGoal(goalName) {
    if (typeof ym === 'function') {
        ym(YM_ID, 'reachGoal', goalName);
        console.log(`[Метрика] Отправлена цель: ${goalName}`);
    } else {
        console.warn(`[Метрика] Функция ym не найдена. Цель ${goalName} не отправлена.`);
    }
}

// ==========================================
// ДАННЫЕ ТОВАРОВ
// ==========================================
const products = [
    { id: 1, name: "Смартфон Pro Max", price: 89990, emoji: "📱" },
    { id: 2, name: "Ноутбук Ultra", price: 124990, emoji: "💻" },
    { id: 3, name: "Беспроводные наушники", price: 12990, emoji: "🎧" },
    { id: 4, name: "Умные часы", price: 24990, emoji: "⌚" },
    { id: 5, name: "Книга 'Чистый код'", price: 1200, emoji: "📚" },
    { id: 6, name: "Рюкзак городской", price: 4500, emoji: "🎒" }
];

// ==========================================
// ЛОГИКА КОРЗИНЫ
// ==========================================
let cartCount = parseInt(localStorage.getItem('cartCount')) || 0;

function updateCartUI() {
    const cartBadge = document.getElementById('cart-count');
    if (cartBadge) {
        cartBadge.textContent = cartCount;
    }
}

function addToCart(productId) {
    cartCount++;
    localStorage.setItem('cartCount', cartCount);
    updateCartUI();
    
    // Отправка цели в Метрику
    trackGoal('ADD_TO_CART');
    
    // Визуальный фидбек для демонстрации
    const btn = document.querySelector(`button[data-id="${productId}"]`);
    if (btn) {
        const originalText = btn.textContent;
        btn.textContent = "Добавлено! ✓";
        btn.style.backgroundColor = "#16a34a";
        btn.style.color = "white";
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.backgroundColor = "";
            btn.style.color = "";
        }, 1000);
    }
}

// ==========================================
// ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ СТРАНИЦЫ
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    updateCartUI();

    // 1. Рендер товаров (только на главной странице)
    const productsContainer = document.getElementById('products-container');
    if (productsContainer) {
        products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <div class="product-emoji">${product.emoji}</div>
                <div class="product-title">${product.name}</div>
                <div class="product-price">${product.price.toLocaleString('ru-RU')} ₽</div>
                <button class="btn btn--outline add-to-cart-btn" data-id="${product.id}">
                    В корзину
                </button>
            `;
            productsContainer.appendChild(card);
        });

        // Навешиваем обработчики на кнопки "В корзину"
        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(e.target.getAttribute('data-id'));
                addToCart(productId);
            });
        });
    }

    // 2. Обработчик кнопки "Оформить заказ"
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (cartCount === 0) {
                alert("Корзина пуста! Добавьте товары перед оформлением.");
                return;
            }
            // Отправляем цель ПЕРЕД переходом
            trackGoal('ORDER');
            // Небольшая задержка для гарантии отправки хита перед уходом со страницы
            setTimeout(() => {
                window.location.href = 'thanks.html';
            }, 300);
        });
    }

    // 3. Обработчик формы подписки
    const subscribeForm = document.getElementById('subscribe-form');
    if (subscribeForm) {
        subscribeForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Предотвращаем реальную отправку формы и перезагрузку
            
            const emailInput = subscribeForm.querySelector('input[name="email"]');
            const messageEl = document.getElementById('subscribe-message');
            
            if (emailInput.value) {
                trackGoal('FORM_SUBMIT');
                messageEl.textContent = `Спасибо, ${emailInput.value}! Вы успешно подписаны.`;
                emailInput.value = ''; // Очистить поле
                
                // Скрыть сообщение через 3 секунды
                setTimeout(() => {
                    messageEl.textContent = '';
                }, 4000);
            }
        });
    }
});