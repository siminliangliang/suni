const Cart = (() => {
    const STORAGE_KEY = 'suni-cart';

    let items = {};

    // Recuperar el carrito guardado
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || '{}'
        );

        PRODUCTS.forEach(p => {
            const quantity = Number(saved?.[p.id]);

            if (Number.isSafeInteger(quantity) && quantity > 0) {
                items[p.id] = quantity;
            }
        });
    } catch {
        items = {};
    }

    const panel = document.getElementById('cart-panel');
    const counter = document.getElementById('cart-count');
    const container = document.getElementById('cart-items');
    const totalElement = document.getElementById('cart-total');
    const whatsapp = document.getElementById('cart-whatsapp');
    const toast = document.getElementById('cart-toast');

    let toastTimer;

    function getItems() {
        return PRODUCTS.filter(p => items[p.id] > 0)
            .map(p => ({
                ...p,
                quantity: items[p.id]
            }));
    }

    function getTotal() {
        return getItems().reduce(
            (total, p) => total + p.price * p.quantity,
            0
        );
    }

    function getCount() {
        return getItems().reduce(
            (total, p) => total + p.quantity,
            0
        );
    }

    function save() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(items)
            );
        } catch {
            // El carrito sigue funcionando sin almacenamiento.
        }

        render();
    }

    function notify(message) {
        toast.textContent = message;
        toast.classList.add('visible');

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            toast.classList.remove('visible');
        }, 2400);
    }

    function add(id) {
        const product = PRODUCTS.find(p => p.id === id);

        if (!product) return;

        items[id] = (items[id] || 0) + 1;

        save();
        notify(product.name + ' agregado al carrito');

        counter.classList.remove('bump');
        void counter.offsetWidth;
        counter.classList.add('bump');
    }

    function change(id, amount) {
        if (!items[id]) return;

        items[id] += amount;

        if (items[id] <= 0) {
            delete items[id];
        }

        save();
    }

    function remove(id) {
        delete items[id];
        save();
    }

    function clear() {
        items = {};
        save();
    }

    // Cierre animado: el panel se desliza hacia la derecha antes de cerrarse
    let closeTimer = null;

    function finishClose() {
        clearTimeout(closeTimer);
        closeTimer = null;
        panel.removeEventListener('animationend', onCloseEnd);
        panel.classList.remove('is-closing');
        if (panel.open) panel.close();
    }

    function onCloseEnd(e) {
        if (e.target === panel) finishClose();
    }

    function open() {
        if (closeTimer) {
            // Se vuelve a abrir mientras se estaba cerrando
            clearTimeout(closeTimer);
            closeTimer = null;
            panel.removeEventListener('animationend', onCloseEnd);
            panel.classList.remove('is-closing');
        }
        if (!panel.open) {
            panel.showModal();
        }
    }

    function close() {
        if (!panel.open || closeTimer) return;
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
            panel.close();
            return;
        }
        panel.classList.add('is-closing');
        panel.addEventListener('animationend', onCloseEnd);
        // Respaldo por si la animación no llega a terminar
        closeTimer = setTimeout(finishClose, 450);
    }

    // La tecla Escape también cierra con la animación
    panel.addEventListener('cancel', e => {
        e.preventDefault();
        close();
    });

    panel.addEventListener('close', () => {
        if (closeTimer) finishClose();
    });

    function getWhatsAppMessage() {
        const lines = getItems().map(p =>
            p.quantity + ' x ' + p.name + ' - ' +
            money(p.price * p.quantity)
        );

        return [
            '¡Hola, SUNI!',
            'Me gustaría consultar por los siguientes productos:',
            '',
            ...lines,
            '',
            'Total de artículos: ' + getCount(),
            'Total estimado: ' + money(getTotal()),
            '',
            '¿Me podrían confirmar la disponibilidad?',
            '¡Muchas gracias!'
        ].join('\n');
    }

    function render() {
        const products = getItems();

        counter.textContent = getCount();
        totalElement.textContent = money(getTotal());

        document.getElementById('cart-title').textContent = 'Mi carrito (' + getCount() + ')';
        document.querySelector('.cart-total-row span').textContent = 'Subtotal:';

        whatsapp.disabled = products.length === 0;

        document.getElementById('cart-clear').hidden =
            products.length === 0;

        if (products.length === 0) {
            container.innerHTML = `
                <div class="cart-empty">
                    <span>♡</span>
                    <h3>Tu carrito está vacío</h3>
                    <p>Agrega tus productos favoritos.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = products.map(p =>

            '<article class="cart-item">' +

                '<img src="' + esc(p.image) + '"' +
                ' alt="' + esc(p.name) + '">' +

                '<div class="cart-item-info">' +

                    '<h3>' + esc(p.name) + '</h3>' +

                    '<span class="cart-item-category">' +
                        esc(p.subcategory || '') +
                    '</span>' +

                    '<p>' + money(p.price) + '</p>' +

                    '<div class="cart-quantity">' +

                        '<button type="button" ' +
                            'data-cart-minus="' + p.id + '" ' +
                            'aria-label="Reducir cantidad">' +
                            '−' +
                        '</button>' +

                        '<span>' + p.quantity + '</span>' +

                        '<button type="button" ' +
                            'data-cart-plus="' + p.id + '" ' +
                            'aria-label="Aumentar cantidad">' +
                            '+' +
                        '</button>' +

                    '</div>' +

                    '<div class="cart-actions">' +

                        '<button type="button" ' +
                            'data-cart-remove="' + p.id + '" ' +
                            'aria-label="Eliminar producto" ' +
                            'title="Eliminar producto">' +

                            '<svg viewBox="0 0 24 24" ' +
                                'fill="none" ' +
                                'stroke="currentColor" ' +
                                'stroke-width="1.5" ' +
                                'stroke-linecap="round" ' +
                                'stroke-linejoin="round">' +

                                '<path d="M3 6h18"/>' +
                                '<path d="M8 6V4h8v2"/>' +
                                '<path d="M5 6l1 15h12l1-15"/>' +
                                '<path d="M10 10v7"/>' +
                                '<path d="M14 10v7"/>' +

                            '</svg>' +

                        '</button>' +

                    '</div>' +

                '</div>' +

            '</article>'

        ).join('');
    }

    // Botones dinámicos de productos y cantidades
    document.addEventListener('click', e => {
        const addButton = e.target.closest('[data-cart-add]');
        const plus = e.target.closest('[data-cart-plus]');
        const minus = e.target.closest('[data-cart-minus]');
        const removeButton = e.target.closest('[data-cart-remove]');

        if (addButton) {
            add(Number(addButton.dataset.cartAdd));
        }

        if (plus) {
            change(Number(plus.dataset.cartPlus), 1);
        }

        if (minus) {
            change(Number(minus.dataset.cartMinus), -1);
        }

        if (removeButton) {
            remove(Number(removeButton.dataset.cartRemove));
        }
    });

    document.getElementById('cart-open')
        .addEventListener('click', open);

    document.getElementById('cart-close')
        .addEventListener('click', close);

    document.getElementById('cart-continue')
        .addEventListener('click', close);

    document.getElementById('cart-clear')
        .addEventListener('click', () => {
            if (confirm('¿Deseas vaciar tu carrito?')) {
                clear();
            }
        });

    panel.addEventListener('click', e => {
        if (e.target === panel) {
            close();
        }
    });

    whatsapp.addEventListener('click', () => {
        if (!getCount()) return;

        const message = encodeURIComponent(
            getWhatsAppMessage()
        );

        window.open(
            'https://wa.me/' + STORE.whatsapp + '?text=' + message,
            '_blank',
            'noopener,noreferrer'
        );
    });

    window.addEventListener('storage', e => {
        if (e.key !== STORAGE_KEY) return;
        try {
            items = JSON.parse(e.newValue || '{}') || {};
        } catch {
            items = {};
        }
        render();
    });

    render();

    return {
        add,
        remove,
        open,
        close,
        clear,
        getCount,
        getTotal
    };
})();