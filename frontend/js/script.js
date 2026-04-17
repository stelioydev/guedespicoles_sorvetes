/* =========================================================
   CONFIGURAÇÃO BÁSICA
========================================================= */

// Número do WhatsApp que receberá o pedido
const WHATSAPP_NUMBER = window.APP_CONFIG?.WHATSAPP_NUMBER || "5561999990000";

// Regras de negócio do pedido
const MIN_ORDER_ITEMS = window.APP_CONFIG?.MIN_ORDER_ITEMS ?? 10;
const WHOLESALE_MIN_ITEMS = window.APP_CONFIG?.WHOLESALE_MIN_ITEMS ?? 20;
const WHOLESALE_DISCOUNT = window.APP_CONFIG?.WHOLESALE_DISCOUNT ?? 0.10;
const API_BASE = window.APP_CONFIG?.API_BASE_URL || "http://localhost:8080/api";

// Recupera a sacola salva no navegador ou inicia vazia
let cart = JSON.parse(localStorage.getItem("cart")) || [];

/* =========================================================
   FUNÇÕES DA SACOLA
========================================================= */

// Salva a sacola no localStorage
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// Atualiza o contador do ícone da sacola
function updateCartCount() {
  const countElement = document.getElementById("cart-count");
  if (!countElement) return;

  countElement.textContent = getTotalItems();
}


// Retorna a quantidade total de itens da sacola
function getTotalItems() {
  return cart.reduce((acc, item) => acc + item.qtd, 0);
}

// Retorna o valor bruto da sacola sem desconto
function getSubtotalValue() {
  return cart.reduce((acc, item) => acc + (item.preco * item.qtd), 0);
}

// Verifica se o pedido já atingiu a regra de atacado
function hasWholesaleDiscount() {
  return getTotalItems() >= WHOLESALE_MIN_ITEMS;
}

// Calcula o desconto automaticamente quando o pedido entra em atacado
function getDiscountValue() {
  return hasWholesaleDiscount() ? getSubtotalValue() * WHOLESALE_DISCOUNT : 0;
}

// Retorna o valor final da sacola já considerando desconto de atacado
function getFinalTotal() {
  return getSubtotalValue() - getDiscountValue();
}

// Formata valores em real brasileiro
function formatBRL(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

// Adiciona produto à sacola
function add(nomeOuProduto, preco) {
  showToast("Seu pedido foi adicionado à sacola.");

  const payload = typeof nomeOuProduto === "object" && nomeOuProduto !== null
    ? {
        id: nomeOuProduto.id ?? null,
        nome: nomeOuProduto.nome,
        preco: Number(nomeOuProduto.preco || 0),
        qtd: 1,
        imagemUrl: nomeOuProduto.imagemUrl || ""
      }
    : {
        id: null,
        nome: nomeOuProduto,
        preco,
        qtd: 1,
        imagemUrl: ""
      };

  if (payload.id) {
    registrarCliqueProduto(payload.id);
  }

  const item = cart.find((produto) => produto.nome === payload.nome);

  if (item) {
    item.qtd += 1;
  } else {
    cart.push(payload);
  }

  saveCart();
  renderCart();
  updateCartCount();

  const cartButton = document.querySelector(".cart-button");
  if (cartButton) {
    cartButton.classList.add("cart-bounce");
    setTimeout(() => cartButton.classList.remove("cart-bounce"), 350);
  }
}

// Renderiza os itens da sacola na lateral
function renderCart() {
  const cartItems = document.getElementById("cart-items");
  const cartTotal = document.getElementById("cart-total");
  const cartCountText = document.getElementById("cart-count-text");

  if (cartCountText) {
    cartCountText.textContent = `${getTotalItems()} item(ns) na sacola`;
  }

  if (!cartItems || !cartTotal) return;

  if (cart.length === 0) {
    cartItems.innerHTML = `<div class="empty-cart">Sua sacola está vazia. Adicione sabores e monte seu pedido por aqui.</div>`;
    cartTotal.textContent = "Total: R$ 0,00";
    return;
  }

  const subtotal = getSubtotalValue();
  const totalItens = getTotalItems();
  const desconto = getDiscountValue();
  const totalFinal = getFinalTotal();

  const resumoPedido = `
    <div class="cart-summary">
      <p><strong>Itens no pedido:</strong> ${totalItens}</p>
      <p><strong>Pedido mínimo:</strong> ${MIN_ORDER_ITEMS} itens</p>
      <p><strong>Atacado:</strong> a partir de ${WHOLESALE_MIN_ITEMS} itens</p>
      ${
        desconto > 0
          ? `<p class="cart-discount">Desconto atacado aplicado: -${formatBRL(desconto)}</p>`
          : `<p class="cart-tip">Adicione mais ${Math.max(WHOLESALE_MIN_ITEMS - totalItens, 0)} item(ns) para liberar o desconto de atacado.</p>`
      }
    </div>
  `;

  const itensHTML = cart
    .map((item, index) => {
      const subtotalItem = item.preco * item.qtd;

      return `
        <div class="cart-item">
          <h4>${item.nome}</h4>
          <p>Subtotal: ${item.preco === 0 ? "A consultar" : formatBRL(subtotalItem)}</p>

          <div class="cart-actions">
            <div class="qty-controls">
              <button type="button" class="btn-cart-minus" data-index="${index}" aria-label="Diminuir quantidade de ${item.nome}">-</button>
              <span>${item.qtd}</span>
              <button type="button" class="btn-cart-plus" data-index="${index}" aria-label="Aumentar quantidade de ${item.nome}">+</button>
            </div>

            <button class="remove-btn btn-cart-remove" type="button" data-index="${index}" aria-label="Remover ${item.nome}">
              Remover
            </button>
          </div>
        </div>
      `;
    })
    .join("");

  cartItems.innerHTML = resumoPedido + itensHTML;

  cartTotal.innerHTML =
    desconto > 0
      ? `Subtotal: ${formatBRL(subtotal)} <br><span class="cart-total-highlight">Total com desconto: ${formatBRL(totalFinal)}</span>`
      : `Total: ${formatBRL(totalFinal)}`;

  cartItems.querySelectorAll(".btn-cart-minus").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.index);
      if (cart[index]) {
        cart[index].qtd -= 1;
        if (cart[index].qtd <= 0) {
          cart.splice(index, 1);
        }
        saveCart();
        renderCart();
        updateCartCount();
      }
    });
  });

  cartItems.querySelectorAll(".btn-cart-plus").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.index);
      if (cart[index]) {
        cart[index].qtd += 1;
        saveCart();
        renderCart();
        updateCartCount();
      }
    });
  });

  cartItems.querySelectorAll(".btn-cart-remove").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.index);
      if (cart[index]) {
        cart.splice(index, 1);
        saveCart();
        renderCart();
        updateCartCount();
      }
    });
  });
}

// Abre/fecha a sacola lateral
function toggleCart() {
  const cartElement = document.getElementById("cart");
  const overlay = document.getElementById("cartOverlay");

  if (!cartElement || !overlay) return;

  cartElement.classList.toggle("active");
  overlay.classList.toggle("active");
}

// Fecha a sacola
function closeCart() {
  const cartElement = document.getElementById("cart");
  const overlay = document.getElementById("cartOverlay");

  if (!cartElement || !overlay) return;

  cartElement.classList.remove("active");
  overlay.classList.remove("active");
}

// Envia o pedido para o backend e abre o WhatsApp
async function finalizar() {
  if (cart.length === 0) {
    showToast("Sua sacola está vazia.");
    alert("Sua sacola está vazia!");
    return;
  }

  const totalItens = getTotalItems();

  if (totalItens < MIN_ORDER_ITEMS) {
    showToast(`Faltam ${MIN_ORDER_ITEMS - totalItens} item(ns) para atingir o pedido mínimo.`);
    alert(`O pedido mínimo é de ${MIN_ORDER_ITEMS} itens. Faltam ${MIN_ORDER_ITEMS - totalItens} item(ns) para finalizar.`);
    return;
  }

  const subtotal = getSubtotalValue();
  const desconto = getDiscountValue();
  const totalFinal = getFinalTotal();

  const payload = {
    clienteNome: 'Cliente site',
    clienteTelefone: '',
    subtotal,
    desconto,
    totalFinal,
    totalItens,
    observacoes: 'Pedido enviado pelo catálogo web',
    itens: cart.map((item) => ({
      produtoId: item.id,
      nome: item.nome,
      quantidade: item.qtd,
      precoUnitario: item.preco
    }))
  };

  try {
    await apiFetchJson('/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (error) {
    console.error('Erro ao salvar pedido:', error);
  }

  let mensagem = "🍦 *Pedido - Guedes Picolés*%0A%0A";
  cart.forEach((item) => {
    const subtotalItem = item.preco * item.qtd;
    const valorTexto = item.preco === 0 ? "A consultar" : `R$ ${subtotalItem.toFixed(2).replace(".", ",")}`;
    mensagem += `• ${item.nome} x${item.qtd} = ${valorTexto}%0A`;
  });
  mensagem += `%0A*Quantidade total:* ${totalItens} item(ns)`;
  mensagem += `%0A*Subtotal:* R$ ${subtotal.toFixed(2).replace(".", ",")}`;
  if (desconto > 0) mensagem += `%0A*Desconto atacado:* -R$ ${desconto.toFixed(2).replace(".", ",")}`;
  mensagem += `%0A*Total final:* R$ ${totalFinal.toFixed(2).replace(".", ",")}`;
  mensagem += `%0A%0AOlá! Gostaria de finalizar esse pedido.`;
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${mensagem}`;
  window.open(url, "_blank");
}


// Mensagem visual rápida ao adicionar produto ou informar algo importante
function showToast(message) {
  let toast = document.getElementById("siteToast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "siteToast";
    toast.className = "site-toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

async function apiFetchJson(path, options) {
  const response = await fetch(`${API_BASE}${path}`, options);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Erro HTTP ${response.status}`);
  }
  return response.headers.get('content-type')?.includes('application/json') ? response.json() : response.text();
}
async function registrarCliqueProduto(produtoId) {
  if (!produtoId) return;

  try {
    await fetch(`${API_BASE}/produtos/clique/${produtoId}`, {
      method: "POST"
    });
  } catch (error) {
    console.error("Erro ao registrar clique do produto:", error);
  }
}

function getCardCategory(produto) {
  if (produto.tipoProduto === 'SORVETE_2L') return 'sorvete';
  if (String(produto.categoriaVisual || '').toLowerCase() === 'premium') return 'premium';
  return 'natural';
}

function buildProductCard(produto) {
  const categoria = getCardCategory(produto);
  const precoNumero = Number(produto.preco || 0);
  const precoTexto = precoNumero > 0 ? formatBRL(precoNumero) : "Consulte";

  const badge = produto.destaqueHome ? `<span class="badge">Destaque</span>` : "";
  const nome = escapeHtml(produto.nome || "Produto");
  const descricao = escapeHtml(produto.descricao || "Produto cadastrado no backend.");
  const chipLabel =
    categoria === "sorvete"
      ? "Sorvete 2L"
      : categoria === "premium"
      ? "Premium"
      : "Natural";

  const imagePath =
    produto.imagemUrl && String(produto.imagemUrl).trim()
      ? String(produto.imagemUrl).trim()
      : "img/home-hero-1.jpg";

  const searchable = [
    produto.nome || "",
    produto.descricao || "",
    produto.categoriaNome || "",
    produto.tipoProduto || "",
    produto.categoriaVisual || ""
  ].join(" ").toLowerCase();

  return `
    <div class="product-card show" data-category="${categoria}" data-name="${escapeHtml(searchable)}">
      ${badge}
      <img src="${imagePath}" alt="${nome}" onerror="this.src='img/home-hero-1.jpg'">
      <div class="product-info">
        <div class="product-tags">
          <span class="product-chip ${categoria === "sorvete" ? "sorvete" : categoria}">
            ${chipLabel}
          </span>
        </div>
        <h3>${nome}</h3>
        <p>${descricao}</p>
        <div class="product-bottom">
          <strong>${precoTexto}</strong>
          <button
            type="button"
            class="btn-add-api"
            data-id="${produto.id ?? ""}"
            data-nome="${escapeHtml(produto.nome || "")}"
            data-preco="${precoNumero}"
            data-imagem="${escapeHtml(imagePath)}"
          >
            Adicionar à sacola
          </button>
        </div>
      </div>
    </div>
  `;
}

async function carregarCatalogoDoBackend() {
  const catalogGridEl = document.getElementById("catalog-grid");
  if (!catalogGridEl) return;

  catalogGridEl.innerHTML = `<div class="empty-state">Carregando produtos...</div>`;

  try {
    const produtosApi = await apiFetchJson("/produtos");
    console.log("Produtos vindos da API:", produtosApi);

    if (!Array.isArray(produtosApi) || produtosApi.length === 0) {
      catalogGridEl.innerHTML = `<div class="empty-state">Nenhum produto encontrado no banco.</div>`;
      return;
    }

    catalogGridEl.innerHTML = produtosApi.map(buildProductCard).join("");

    catalogGridEl.querySelectorAll(".btn-add-api").forEach((button) => {
      button.addEventListener("click", () => {
        const produto = {
          id: Number(button.dataset.id || 0),
          nome: button.dataset.nome || "",
          preco: Number(button.dataset.preco || 0),
          imagemUrl: button.dataset.imagem || ""
        };
        add(produto);
      });
    });

    window.__catalogCards = () =>
      Array.from(catalogGridEl.querySelectorAll(".product-card"));

    applyCatalogFilters();
    showToast(`${produtosApi.length} produtos carregados do banco.`);
  } catch (error) {
    console.error("Erro ao carregar catálogo:", error);
    catalogGridEl.innerHTML = `
      <div class="empty-state">
        Não foi possível carregar o catálogo do backend.<br>
        <small>${error.message}</small>
      </div>
    `;
  }
}

/* =========================================================
   MENU MOBILE
========================================================= */

const menuToggle = document.getElementById("menuToggle");

if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    const menu = document.getElementById("menu");
    const expanded = menu.classList.toggle("active");
    menuToggle.setAttribute("aria-expanded", expanded ? "true" : "false");
  });
}

/* =========================================================
   FILTRO DO CATÁLOGO + BUSCA
========================================================= */

const tabs = document.querySelectorAll(".tab");
const catalogGrid = document.getElementById("catalog-grid");
const getProductCards = () => window.__catalogCards ? window.__catalogCards() : (catalogGrid ? Array.from(catalogGrid.querySelectorAll(".product-card")) : []);
const filterEmpty = document.getElementById("filterEmpty");
const productSearch = document.getElementById("productSearch");

let activeFilter = "todos";

function applyCatalogFilters() {
  const productCards = getProductCards();
  if (!productCards.length) return;

  const searchTerm = (productSearch?.value || "").trim().toLowerCase();
  let visibleCount = 0;

  productCards.forEach((card) => {
    const category = card.getAttribute("data-category") || "";
    const searchableText = `${card.getAttribute("data-name") || ""} ${card.textContent}`.toLowerCase();

    const matchFilter = activeFilter === "todos" || category === activeFilter;
    const matchSearch = !searchTerm || searchableText.includes(searchTerm);

    if (matchFilter && matchSearch) {
      card.classList.remove("hide");
      visibleCount += 1;
    } else {
      card.classList.add("hide");
    }
  });

  if (filterEmpty) {
    filterEmpty.hidden = visibleCount > 0;
  }
}

if (tabs.length) {
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((btn) => btn.classList.remove("active"));
      tab.classList.add("active");
      activeFilter = tab.getAttribute("data-filter") || "todos";
      applyCatalogFilters();
    });
  });
}

if (productSearch) {
  productSearch.addEventListener("input", applyCatalogFilters);
}

/* =========================================================
   CARROSSEL DA HOME
========================================================= */

let currentSlide = 0;
const slides = document.querySelectorAll(".hero-slide");
const dots = document.querySelectorAll(".hero-dot");
let slideInterval;

// Atualiza slide e bolinhas
function showSlide(index) {
  if (!slides.length) return;

  slides.forEach((slide) => slide.classList.remove("active"));
  dots.forEach((dot) => dot.classList.remove("active"));

  slides[index].classList.add("active");
  if (dots[index]) dots[index].classList.add("active");
}

// Vai para próximo slide
function nextSlide() {
  if (!slides.length) return;
  currentSlide = (currentSlide + 1) % slides.length;
  showSlide(currentSlide);
}

// Vai para slide anterior
function prevSlide() {
  if (!slides.length) return;
  currentSlide = (currentSlide - 1 + slides.length) % slides.length;
  showSlide(currentSlide);
}

// Vai para um slide específico
function goToSlide(index) {
  if (!slides.length) return;
  currentSlide = index;
  showSlide(currentSlide);
  restartSlider();
}

// Inicia rotação automática
function startSlider() {
  if (!slides.length) return;
  slideInterval = setInterval(nextSlide, 4500);
}

// Para a rotação automática
function stopSlider() {
  if (slideInterval) clearInterval(slideInterval);
}

// Reinicia a rotação
function restartSlider() {
  stopSlider();
  startSlider();
}

// Ativa carrossel só se existir na página
if (slides.length) {
  showSlide(currentSlide);
  startSlider();

  const hero = document.querySelector(".hero");

  if (hero) {
    hero.addEventListener("mouseenter", stopSlider);
    hero.addEventListener("mouseleave", startSlider);
  }
}

/* =========================================================
   EFEITO REVEAL AO ROLAR
========================================================= */

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12
    }
  );

  revealElements.forEach((el) => observer.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add("show"));
}

/* =========================================================
   FORMULÁRIO DE CONTATO
========================================================= */

const contactForm = document.getElementById("contactForm");
const formFeedback = document.getElementById("formFeedback");

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const nome = document.getElementById("nome")?.value.trim();
    const email = document.getElementById("email")?.value.trim();
    const telefone = document.getElementById("telefone")?.value.trim();
    const mensagem = document.getElementById("mensagem")?.value.trim();

    if (!nome || !email || !mensagem) {
      if (formFeedback) {
        formFeedback.textContent = "Preencha os campos obrigatórios.";
        formFeedback.style.color = "#b91c1c";
      }
      return;
    }

    const texto = `Olá! Meu nome é ${nome}.%0AEmail: ${email}%0ATelefone: ${telefone || "Não informado"}%0A%0AMensagem:%0A${mensagem}`;

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${texto}`, "_blank");

    if (formFeedback) {
      formFeedback.textContent = "Abrimos o WhatsApp com sua mensagem preenchida.";
      formFeedback.style.color = "#15803d";
    }

    contactForm.reset();
  });
}

/* =========================================================
   FECHAR SACOLA COM TECLA ESC
========================================================= */

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    const cartElement = document.getElementById("cart");
    if (cartElement?.classList.contains("active")) {
      closeCart();
    }
  }
});

/* =========================================================
   INICIALIZAÇÃO
========================================================= */

// Renderiza a sacola ao carregar a página
renderCart();
updateCartCount();
carregarCatalogoDoBackend();
