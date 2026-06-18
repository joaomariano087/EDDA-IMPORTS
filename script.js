const subcategoriesData = {
    eletronicos: ["Celulares", "Notebooks", "Tablets", "Apple Watch"],
    perfumes: ["Perfumes Masculinos", "Perfumes Femininos", "Perfumes Unissex"],
    cosmeticos: ["Cabelos", "Skincare", "Maquiagem", "Body Splash"]
};

let cart = [];

const categoryNames = {
    eletronicos: "Eletrônicos",
    perfumes: "Perfumes",
    cosmeticos: "Cosméticos"
};

// Máscara inteligente para formatar o CPF em tempo de digitação (000.000.000-00)
function maskCPF(input) {
    let value = input.value.replace(/\D/g, ""); // Remove tudo que não for número
    if (value.length > 3) value = value.substring(0,3) + '.' + value.substring(3);
    if (value.length > 7) value = value.substring(0,7) + '.' + value.substring(7);
    if (value.length > 11) value = value.substring(0,11) + '-' + value.substring(11);
    input.value = value;
}

function updateSubcategories() {
    const categorySelect = document.getElementById('select-category');
    const subcategoryWrapper = document.getElementById('wrapper-subcategory');
    const subcategorySelect = document.getElementById('select-subcategory');
    const subcategoryLabel = document.getElementById('label-subcategory');
    const specificationWrapper = document.getElementById('wrapper-specification');

    const selectedCat = categorySelect.value;

    if (!selectedCat) {
        subcategoryWrapper.classList.add('hidden', 'opacity-0');
        specificationWrapper.classList.add('hidden', 'opacity-0');
        return;
    }

    subcategoryLabel.textContent = `2. Qual ${categoryNames[selectedCat].toLowerCase()} você gostaria?`;

    subcategorySelect.innerHTML = `<option value="">-- Selecione o Tipo --</option>`;
    subcategoriesData[selectedCat].forEach(sub => {
        const opt = document.createElement('option');
        opt.value = sub;
        opt.textContent = sub;
        subcategorySelect.appendChild(opt);
    });

    subcategoryWrapper.classList.remove('hidden');
    setTimeout(() => subcategoryWrapper.classList.remove('opacity-0'), 50);

    specificationWrapper.classList.remove('hidden');
    setTimeout(() => specificationWrapper.classList.remove('opacity-0'), 100);
}

function addCustomItemToList() {
    const catSelect = document.getElementById('select-category');
    const subSelect = document.getElementById('select-subcategory');
    const specInput = document.getElementById('input-specification');

    const category = catSelect.value;
    const subcategory = subSelect.value;
    const specification = specInput.value.trim();

    if (!category || !subcategory || !specification) {
        alert("Por favor, preencha todos os campos para adicionar o item.");
        return;
    }

    const customItem = {
        id: Date.now(),
        name: `${subcategory} -> ${specification}`,
        category: category,
        rawSub: subcategory,
        rawSpec: specification
    };

    const existing = cart.find(i => i.product.name === customItem.name);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ product: customItem, qty: 1 });
    }

    updateCartUI();
    showToast("Adicionado à sua lista com sucesso!");
    specInput.value = '';
}

function switchTab(tabId) {
    const contents = document.querySelectorAll('.tab-content');
    contents.forEach(content => {
        content.classList.add('hidden');
        content.classList.remove('block', 'animate-slide-up');
    });

    const target = document.getElementById(`tab-${tabId}`);
    if (target) {
        target.classList.remove('hidden');
        target.classList.add('block', 'animate-slide-up');
    }

    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        btn.classList.remove('text-brand-cream', 'border-brand-cream');
        btn.classList.add('text-brand-cream/70', 'border-transparent');
    });

    const activeBtn = document.getElementById(`nav-${tabId}`);
    if (activeBtn) {
        activeBtn.classList.add('text-brand-cream', 'border-brand-cream');
        activeBtn.classList.remove('text-brand-cream/70', 'border-transparent');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMobileMenu() {
    document.getElementById('mobile-menu').classList.toggle('hidden');
}

function toggleFaq(id) {
    const ans = document.getElementById(`faq-ans-${id}`);
    const icon = document.getElementById(`faq-icon-${id}`);
    if (ans.classList.contains('hidden')) {
        ans.classList.remove('hidden');
        icon.textContent = '−';
    } else {
        ans.classList.add('hidden');
        icon.textContent = '+';
    }
}

function toggleCart() {
    document.getElementById('cart-drawer').classList.toggle('hidden');
}

function removeFromCart(id) {
    cart = cart.filter(i => i.product.id !== id);
    updateCartUI();
    showToast("Item removido.");
}

function updateCartUI() {
    const itemsContainer = document.getElementById('cart-items');
    const badge = document.getElementById('cart-count');

    if (cart.length === 0) {
        itemsContainer.innerHTML = `<p class="text-brand-cream/50 text-center py-8">Sua lista está vazia atualmente.</p>`;
        badge.textContent = "0";
        return;
    }

    itemsContainer.innerHTML = '';
    let count = 0;

    cart.forEach(item => {
        count += item.qty;
        const element = document.createElement('div');
        element.className = "flex items-center justify-between bg-brand-blue/50 p-3 rounded-xl border border-brand-cream/10 animate-slide-up";
        element.innerHTML = `
            <div class="flex-grow pr-3">
                <span class="font-semibold text-sm block text-brand-cream">${item.product.name}</span>
                <span class="text-xs text-brand-darkCream">Quantidade: ${item.qty}</span>
            </div>
            <button onclick="removeFromCart(${item.product.id})" class="text-xs text-red-400 hover:text-red-300 transition-colors p-1">Remover</button>
        `;
        itemsContainer.appendChild(element);
    });

    badge.textContent = count;
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    toastMessage.textContent = message;
    toast.classList.remove('translate-y-24', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
    setTimeout(() => {
        toast.classList.add('translate-y-24', 'opacity-0');
        toast.classList.remove('translate-y-0', 'opacity-100');
    }, 2500);
}

function sendWhatsAppOrder() {
    if (cart.length === 0) {
        showToast("Seu carrinho está vazio!");
        return;
    }

    // Capturando os novos dados de validação de segurança
    const clientName = document.getElementById('checkout-name').value.trim();
    const clientCPF = document.getElementById('checkout-cpf').value.trim();
    const clientEmail = document.getElementById('checkout-email').value.trim();
    const payment = document.getElementById('checkout-payment').value;
    const address = document.getElementById('checkout-address').value.trim();

    // Verificações de segurança obrigatórias
    if (!clientName || !clientCPF || !clientEmail || !address) {
        alert("Por favor, preencha todos os campos de identificação e endereço para realizar seu pedido com segurança.");
        return;
    }

    if (clientCPF.length < 14) {
        alert("Por favor, insira um CPF válido.");
        return;
    }

    const headersMap = {
        eletronicos: "🔌 ELETRÔNICOS",
        perfumes: "✨ PERFUMES",
        cosmeticos: "💄 COSMÉTICOS"
    };

    let groupedItems = {};
    cart.forEach(item => {
        const cat = item.product.category;
        if (!groupedItems[cat]) groupedItems[cat] = [];
        groupedItems[cat].push(item);
    });

    // Montando o texto estruturado com os dados de validação no topo
    let text = `Olá EDDA Imports, gostaria de solicitar uma cotação:\n\n`;
    
    text += `🔐 *DADOS DE SEGURANÇA DO CLIENTE:*\n`;
    text += `👤 *Nome:* ${clientName}\n`;
    text += `🆔 *CPF:* ${clientCPF}\n`;
    text += `📧 *E-mail:* ${clientEmail}\n\n`;
    
    text += `📦 *LISTA DE DESEJOS:*\n`;

    for (const cat in groupedItems) {
        text += `\n*${headersMap[cat] || cat.toUpperCase()}*\n`;
        groupedItems[cat].forEach(item => {
            text += `- ${item.product.name} (Qtd: ${item.qty})\n`;
        });
    }

    text += `\n💳 *FORMA DE PAGAMENTO SELECIONADA:* ${payment}\n`;
    text += `📍 *ENDEREÇO DE ENTREGA:* ${address}\n`;

    const url = `https://api.whatsapp.com/send/?phone=595994379826&text=${encodeURIComponent(text)}&type=phone_number&app_absent=0`;
    window.open(url, '_blank');
}