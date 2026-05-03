
CREATE DATABASE IF NOT EXISTS guedes_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE guedes_db;

CREATE TABLE IF NOT EXISTS categorias (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL UNIQUE,
  descricao VARCHAR(255),
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha VARCHAR(255) NOT NULL,
  perfil VARCHAR(20) NOT NULL DEFAULT 'ADMIN',
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS produtos (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(150) NOT NULL,
  descricao TEXT,
  preco DECIMAL(10,2) NOT NULL,
  estoque INT NOT NULL DEFAULT 0,
  imagem_url VARCHAR(255),
  disponivel BOOLEAN NOT NULL DEFAULT TRUE,
  destaque_home BOOLEAN NOT NULL DEFAULT FALSE,
  tipo_produto VARCHAR(20) NOT NULL,
  categoria_visual VARCHAR(20) NOT NULL DEFAULT 'natural',
  categoria_id BIGINT NOT NULL,
  criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_produtos_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

CREATE TABLE IF NOT EXISTS pedidos (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  cliente_nome VARCHAR(120),
  cliente_telefone VARCHAR(30),
  subtotal DECIMAL(10,2) NOT NULL,
  desconto DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total_final DECIMAL(10,2) NOT NULL,
  total_itens INT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'NOVO',
  observacoes TEXT,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pedido_itens (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  pedido_id BIGINT NOT NULL,
  produto_id BIGINT NULL,
  nome_referencia VARCHAR(150),
  quantidade INT NOT NULL,
  preco_unitario DECIMAL(10,2) NOT NULL,
  subtotal_item DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_item_pedido FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  CONSTRAINT fk_item_produto FOREIGN KEY (produto_id) REFERENCES produtos(id)
);

INSERT INTO categorias (id, nome, descricao, ativo)
VALUES
(1, 'Picolés', 'Linha de picolés artesanais', TRUE),
(2, 'Sorvetes 2L', 'Linha premium de sorvetes artesanais', TRUE)
AS new
ON DUPLICATE KEY UPDATE nome = new.nome, descricao = new.descricao, ativo = new.ativo;

INSERT INTO usuarios (id, nome, email, senha, perfil, ativo, criado_em)
VALUES (1, 'Administrador', 'admin@guedespicoles.com', '123456', 'ADMIN', TRUE, NOW())
AS new
ON DUPLICATE KEY UPDATE nome = new.nome, email = new.email, senha = new.senha, perfil = new.perfil, ativo = new.ativo;

INSERT INTO produtos (id, nome, descricao, preco, estoque, imagem_url, disponivel, destaque_home, tipo_produto, categoria_visual, categoria_id, criado_em, atualizado_em)
VALUES
(1, 'Amendoim', 'Sabor tradicional e cremoso.', 6.50, 20, 'img/amendoin.jpg', TRUE, TRUE, 'PICOLE', 'premium', 1, NOW(), NOW()),
(2, 'Mangaba', 'Fruta típica do cerrado.', 8.50, 14, 'img/mangaba.jpg', TRUE, TRUE, 'PICOLE', 'premium', 1, NOW(), NOW()),
(3, 'Melancia', 'Leve, refrescante e perfeita para o calor.', 4.00, 18, 'img/melancia.jpg', TRUE, TRUE, 'PICOLE', 'natural', 1, NOW(), NOW()),
(4, 'Morango ao Leite', 'Clássico, cremoso e irresistível.', 6.50, 12, 'img/morango-leite.jpg', TRUE, TRUE, 'PICOLE', 'premium', 1, NOW(), NOW()),
(5, 'Picolé de Café', 'Ideal para quem ama café.', 5.00, 8, 'img/cafe.jpg', TRUE, FALSE, 'PICOLE', 'premium', 1, NOW(), NOW()),
(6, 'Jaca', 'Sabor doce e marcante.', 4.00, 10, 'img/jaca.png', TRUE, FALSE, 'PICOLE', 'natural', 1, NOW(), NOW()),
(7, 'Chocolate Belga 2L', 'Sorvete artesanal cremoso e intenso.', 34.90, 6, 'img/chocolate-belga-2l.jpg', TRUE, TRUE, 'SORVETE_2L', 'premium', 2, NOW(), NOW()),
(8, 'Ninho com Nutella 2L', 'Combinação premium e muito cremosa.', 36.90, 6, 'img/ninho-com-nutella-2l.jpg', TRUE, TRUE, 'SORVETE_2L', 'premium', 2, NOW(), NOW()),
(9, 'Morango Cremoso 2L', 'Sorvete artesanal de morango.', 32.90, 7, 'img/morango-cremoso-2l.jpg', TRUE, TRUE, 'SORVETE_2L', 'natural', 2, NOW(), NOW()),
(10, 'Açaí 2L', 'Mais energia e sabor para o dia.', 33.90, 7, 'img/acai-2l.jpg', TRUE, TRUE, 'SORVETE_2L', 'natural', 2, NOW(), NOW())
AS new
ON DUPLICATE KEY UPDATE nome = new.nome, descricao = new.descricao, preco = new.preco, estoque = new.estoque, imagem_url = new.imagem_url, disponivel = new.disponivel, destaque_home = new.destaque_home, tipo_produto = new.tipo_produto, categoria_visual = new.categoria_visual, categoria_id = new.categoria_id, atualizado_em = NOW();
