const API_BASE = window.APP_CONFIG?.API_BASE_URL || "http://localhost:8080/api";
const token = localStorage.getItem("admin_token");

if (!token) {
  window.location.href = "admin-login.html";
}

const formatBRL = (v) =>
  Number(v || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

let produtos = [];
let pedidos = [];

const modal = document.getElementById("produto-modal");
const form = document.getElementById("produto-form");
const previewImg = document.getElementById("produto-preview");
const imagemInput = document.getElementById("produto-imagem");
const categoriaSelect = document.getElementById("produto-categoria");
const tipoSelect = document.getElementById("produto-tipo");

const FALLBACK_IMAGE = "img/home-hero-1.jpg";

async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Erro HTTP ${response.status}`);
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  return contentType.includes("application/json")
    ? response.json()
    : response.text();
}

function logout() {
  localStorage.removeItem("admin_token");
  localStorage.removeItem("admin_usuario");
  window.location.href = "admin-login.html";
}

document.getElementById("logout-btn")?.addEventListener("click", logout);

function ordenarProdutos() {
  produtos.sort((a, b) => String(a.nome || "").localeCompare(String(b.nome || "")));
}

function atualizarStats() {
  const totalProdutos = produtos.length;
  const totalEstoque = produtos.reduce((acc, p) => acc + Number(p.estoque || 0), 0);
  const foraEstoque = produtos.filter((p) => Number(p.estoque || 0) <= 0).length;
  const valorTotal = produtos.reduce(
    (acc, p) => acc + (Number(p.preco || 0) * Number(p.estoque || 0)),
    0
  );

  document.getElementById("stat-total-produtos").textContent = totalProdutos;
  document.getElementById("stat-em-estoque").textContent = totalEstoque;
  document.getElementById("stat-fora-estoque").textContent = foraEstoque;
  document.getElementById("stat-valor-total").textContent = formatBRL(valorTotal);
}

function renderProdutos() {
  const tbody = document.getElementById("produtos-tbody");

  if (!produtos.length) {
    tbody.innerHTML =
      '<tr><td colspan="7" class="empty-state">Nenhum produto cadastrado.</td></tr>';
    atualizarStats();
    return;
  }

  tbody.innerHTML = produtos
    .map(
      (produto) => `
      <tr>
        <td>
          <img
            class="admin-thumb"
            src="${produto.imagemUrl || FALLBACK_IMAGE}"
            alt="${produto.nome}"
            onerror="this.src='${FALLBACK_IMAGE}'"
          >
        </td>
        <td>
          <strong>${produto.nome}</strong><br>
          <small>${produto.tipoProduto || ""}</small>
        </td>
        <td>${produto.categoriaNome || "-"}</td>
        <td>${formatBRL(produto.preco)}</td>
        <td>${produto.estoque ?? 0}</td>
        <td>
          <span class="status-pill ${produto.disponivel ? "status-true" : "status-false"}">
            ${produto.disponivel ? "Disponível" : "Oculto"}
          </span>
        </td>
        <td>
          <div class="admin-actions">
            <button class="admin-btn-mini edit-btn" onclick="editarProduto(${produto.id})">Editar</button>
            <button class="admin-btn-mini delete-btn" onclick="excluirProduto(${produto.id})">Excluir</button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");

  atualizarStats();
}

function renderPedidos() {
  const lista = document.getElementById("pedidos-lista");

  if (!pedidos.length) {
    lista.innerHTML = '<p class="empty-state">Nenhum pedido cadastrado ainda.</p>';
    return;
  }

  lista.innerHTML = pedidos
    .slice()
    .reverse()
    .slice(0, 10)
    .map(
      (pedido) => `
      <article class="pedido-card">
        <h3>Pedido #${pedido.id}</h3>
        <small>${pedido.clienteNome || "Cliente site"} · ${pedido.status}</small>
        <p><strong>Itens:</strong> ${pedido.totalItens} · <strong>Total:</strong> ${formatBRL(
        pedido.totalFinal
      )}</p>
        <p><strong>Telefone:</strong> ${pedido.clienteTelefone || "-"}</p>
        <p><strong>Observações:</strong> ${pedido.observacoes || "-"}</p>
      </article>
    `
    )
    .join("");
}

async function carregarTudo() {
  try {
    produtos = await apiFetch("/produtos");
    ordenarProdutos();
    renderProdutos();
  } catch (error) {
    document.getElementById(
      "produtos-tbody"
    ).innerHTML = `<tr><td colspan="7" class="empty-state">Erro ao carregar produtos: ${error.message}</td></tr>`;
  }

  try {
    pedidos = await apiFetch("/pedidos");
    renderPedidos();
  } catch (error) {
    document.getElementById(
      "pedidos-lista"
    ).innerHTML = `<p class="empty-state">Erro ao carregar pedidos: ${error.message}</p>`;
  }
}

function atualizarPreviewImagem(url) {
  previewImg.src = url?.trim() || FALLBACK_IMAGE;
}

previewImg?.addEventListener("error", () => {
  previewImg.src = FALLBACK_IMAGE;
});

function limparFormulario() {
  form.reset();
  document.getElementById("produto-id").value = "";
  document.getElementById("modal-title").textContent = "Adicionar Produto";
  document.getElementById("produto-disponivel").checked = true;
  document.getElementById("produto-destaque").checked = false;
  document.getElementById("produto-categoria").value = "1";
  document.getElementById("produto-tipo").value = "PICOLE";
  document.getElementById("produto-categoria-visual").value = "natural";
  atualizarPreviewImagem("");
}

function abrirModal() {
  modal.classList.add("active");
  document.body.style.overflow = "hidden";
}

function fecharModal() {
  modal.classList.remove("active");
  document.body.style.overflow = "";
  limparFormulario();
}

document.getElementById("novo-produto-btn")?.addEventListener("click", () => {
  limparFormulario();
  abrirModal();
});

document.getElementById("fechar-modal")?.addEventListener("click", fecharModal);
document.getElementById("cancelar-modal")?.addEventListener("click", fecharModal);

modal?.addEventListener("click", (event) => {
  if (event.target === modal) {
    fecharModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("active")) {
    fecharModal();
  }
});

imagemInput?.addEventListener("input", () => {
  atualizarPreviewImagem(imagemInput.value);
});

categoriaSelect?.addEventListener("change", (event) => {
  const categoriaId = Number(event.target.value);
  tipoSelect.value = categoriaId === 2 ? "SORVETE_2L" : "PICOLE";
});

window.editarProduto = function editarProduto(id) {
  const produto = produtos.find((item) => item.id === id);
  if (!produto) return;

  document.getElementById("modal-title").textContent = "Editar Produto";
  document.getElementById("produto-id").value = produto.id;
  document.getElementById("produto-nome").value = produto.nome || "";
  document.getElementById("produto-preco").value = produto.preco || 0;
  document.getElementById("produto-categoria").value = String(produto.categoriaId || 1);
  document.getElementById("produto-estoque").value = produto.estoque ?? 0;
  document.getElementById("produto-imagem").value = produto.imagemUrl || "";
  document.getElementById("produto-descricao").value = produto.descricao || "";
  document.getElementById("produto-disponivel").checked = !!produto.disponivel;
  document.getElementById("produto-destaque").checked = !!produto.destaqueHome;
  document.getElementById("produto-tipo").value = produto.tipoProduto || "PICOLE";
  document.getElementById("produto-categoria-visual").value =
    produto.categoriaVisual || "natural";

  atualizarPreviewImagem(produto.imagemUrl || "");
  abrirModal();
};

window.excluirProduto = async function excluirProduto(id) {
  const produto = produtos.find((item) => item.id === id);
  if (!produto) return;

  const confirmar = confirm(`Excluir o produto "${produto.nome}"?`);
  if (!confirmar) return;

  try {
    await apiFetch(`/produtos/${id}`, { method: "DELETE" });
    produtos = produtos.filter((item) => item.id !== id);
    renderProdutos();
  } catch (error) {
    alert(`Não foi possível excluir: ${error.message}`);
  }
};

form?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const id = document.getElementById("produto-id").value.trim();

  const payload = {
    nome: document.getElementById("produto-nome").value.trim(),
    descricao: document.getElementById("produto-descricao").value.trim(),
    preco: Number(document.getElementById("produto-preco").value || 0),
    estoque: Number(document.getElementById("produto-estoque").value || 0),
    imagemUrl: document.getElementById("produto-imagem").value.trim(),
    disponivel: document.getElementById("produto-disponivel").checked,
    destaqueHome: document.getElementById("produto-destaque").checked,
    tipoProduto: document.getElementById("produto-tipo").value,
    categoriaVisual: document.getElementById("produto-categoria-visual").value,
    categoriaId: Number(document.getElementById("produto-categoria").value)
  };

  try {
    const salvo = await apiFetch(id ? `/produtos/${id}` : "/produtos", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(payload)
    });

    const index = produtos.findIndex((item) => item.id === salvo.id);

    if (index >= 0) {
      produtos[index] = salvo;
    } else {
      produtos.push(salvo);
    }

    ordenarProdutos();
    renderProdutos();
    fecharModal();
  } catch (error) {
    alert(`Não foi possível salvar: ${error.message}`);
  }
});

async function carregarRanking() {
  const el = document.getElementById("ranking-produtos");
  if (!el) return;

  try {
    const ranking = await apiFetch("/produtos/ranking");

    if (!ranking.length) {
      el.innerHTML = '<p class="empty-state">Nenhum clique registrado ainda.</p>';
      return;
    }

    el.innerHTML = ranking.map((item, index) => `
      <article class="pedido-card">
        <h3>${index + 1}. ${item.nome}</h3>
        <p><strong>Cliques:</strong> ${item.quantidade}</p>
      </article>
    `).join("");

  } catch (error) {
    el.innerHTML = `<p class="empty-state">Erro ao carregar ranking: ${error.message}</p>`;
  }
}
carregarTudo();
carregarRanking();