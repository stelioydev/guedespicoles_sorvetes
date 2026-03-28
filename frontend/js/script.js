/* =========================================================
   CONFIGURAÇÃO BÁSICA
========================================================= */

// Número do WhatsApp que receberá o pedido
const WHATSAPP_NUMBER = "5561999990000";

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

  const totalItens = cart.reduce((acc, item) => acc + item.qtd, 0);
  countElement.textContent = totalItens;
}

// Formata valores em real brasileiro
function formatBRL(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

// Adiciona produto à sacola
function add(nome, preco) {
  const item = cart.find((produto) => produto.nome === nome);

  if (item) {
    item.qtd += 1;
  } else {
    cart.push({ nome, preco, qtd: 1 });
  }

  saveCart();
  renderCart();
  updateCartCount();

  // Efeito visual no botão da sacola
  const cartButton = document.querySelector(".cart-button");
  if (cartButton) {
    cartButton.classList.add("cart-bounce");
    setTimeout(() => cartButton.classList.remove("cart-bounce"), 350);
  }
}

// Remove um item inteiro da sacola
function removeItem(nome) {
  cart = cart.filter((item) => item.nome !== nome);
  saveCart();
  renderCart();
  updateCartCount();
}

// Altera quantidade do item
function changeQuantity(nome, delta) {
  const item = cart.find((produto) => produto.nome === nome);
  if (!item) return;

  item.qtd += delta;

  if (item.qtd <= 0) {
    removeItem(nome);
    return;
  }

  saveCart();
  renderCart();
  updateCartCount();
}

// Renderiza os itens da sacola na lateral
function renderCart() {
  const cartItems = document.getElementById("cart-items");
  const cartTotal = document.getElementById("cart-total");

  if (!cartItems || !cartTotal) return;

  // Quando a sacola estiver vazia
  if (cart.length === 0) {
    cartItems.innerHTML = `<div class="empty-cart">Sua sacola está vazia.</div>`;
    cartTotal.textContent = "Total: R$ 0,00";
    return;
  }

  let total = 0;

  cartItems.innerHTML = cart
    .map((item) => {
      const subtotal = item.preco * item.qtd;
      total += subtotal;

      // Protege aspas simples em nomes
      const nomeSeguro = item.nome.replace(/'/g, "\\'");

      return `
        <div class="cart-item">
          <h4>${item.nome}</h4>
          <p>Subtotal: ${item.preco === 0 ? "A consultar" : formatBRL(subtotal)}</p>

          <div class="cart-actions">
            <div class="qty-controls">
              <button type="button" onclick="changeQuantity('${nomeSeguro}', -1)" aria-label="Diminuir quantidade de ${item.nome}">-</button>
              <span>${item.qtd}</span>
              <button type="button" onclick="changeQuantity('${nomeSeguro}', 1)" aria-label="Aumentar quantidade de ${item.nome}">+</button>
            </div>

            <button class="remove-btn" type="button" onclick="removeItem('${nomeSeguro}')" aria-label="Remover ${item.nome}">
              Remover
            </button>
          </div>
        </div>
      `;
    })
    .join("");

  cartTotal.textContent = `Total: ${formatBRL(total)}`;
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

// Envia o pedido para o WhatsApp
function finalizar() {
  if (cart.length === 0) {
    alert("Sua sacola está vazia!");
    return;
  }

  let mensagem = "🍦 *Pedido - Guedes Picolés*%0A%0A";
  let total = 0;

  cart.forEach((item) => {
    const subtotal = item.preco * item.qtd;
    total += subtotal;

    const valorTexto =
      item.preco === 0
        ? "A consultar"
        : `R$ ${subtotal.toFixed(2).replace(".", ",")}`;

    mensagem += `• ${item.nome} x${item.qtd} = ${valorTexto}%0A`;
  });

  mensagem += `%0A*Total:* R$ ${total.toFixed(2).replace(".", ",")}`;
  mensagem += `%0A%0AOlá! Gostaria de finalizar esse pedido.`;

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${mensagem}`;
  window.open(url, "_blank");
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
   FILTRO DO CATÁLOGO
========================================================= */

const tabs = document.querySelectorAll(".tab");
const catalogGrid = document.getElementById("catalog-grid");
const productCards = catalogGrid ? catalogGrid.querySelectorAll(".product-card") : [];
const filterEmpty = document.getElementById("filterEmpty");

if (tabs.length && productCards.length) {
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      // Remove classe ativa de todos os botões
      tabs.forEach((btn) => btn.classList.remove("active"));

      // Ativa a aba clicada
      tab.classList.add("active");

      // Descobre o filtro atual
      const filter = tab.getAttribute("data-filter");

      let visibleCount = 0;

      // Mostra ou esconde produtos
      productCards.forEach((card) => {
        const category = card.getAttribute("data-category");

        if (filter === "todos" || category === filter) {
          card.classList.remove("hide");
          visibleCount += 1;
        } else {
          card.classList.add("hide");
        }
      });

      // Mensagem se não houver produto
      if (filterEmpty) {
        filterEmpty.hidden = visibleCount > 0;
      }
    });
  });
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
