CREATE TABLE utilizador (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome varchar(120) NOT NULL,
  email varchar(160) NOT NULL UNIQUE,
  password_hash varchar(255) NOT NULL,
  papel varchar(20) NOT NULL DEFAULT 'cliente' CHECK (papel IN ('cliente', 'admin')),
  data_registo timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categoria (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome varchar(80) NOT NULL UNIQUE,
  descricao text
);

CREATE TABLE software (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome varchar(80) NOT NULL UNIQUE
);

CREATE TABLE lut (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  categoria_id integer NOT NULL REFERENCES categoria(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  nome varchar(140) NOT NULL,
  descricao text,
  preco numeric(8,2) NOT NULL CHECK (preco >= 0),
  espaco_cor varchar(50) NOT NULL,
  perfil_entrada varchar(60) NOT NULL,
  imagem_preview varchar(255),
  ativo boolean NOT NULL DEFAULT true
);

CREATE TABLE pack (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome varchar(140) NOT NULL,
  descricao text,
  preco numeric(8,2) NOT NULL CHECK (preco >= 0),
  desconto_percentagem integer NOT NULL DEFAULT 0 CHECK (desconto_percentagem BETWEEN 0 AND 90),
  ativo boolean NOT NULL DEFAULT true
);

CREATE TABLE pack_lut (
  pack_id integer NOT NULL REFERENCES pack(id) ON DELETE CASCADE ON UPDATE CASCADE,
  lut_id integer NOT NULL REFERENCES lut(id) ON DELETE CASCADE ON UPDATE CASCADE,
  PRIMARY KEY (pack_id, lut_id)
);

CREATE TABLE lut_software (
  lut_id integer NOT NULL REFERENCES lut(id) ON DELETE CASCADE ON UPDATE CASCADE,
  software_id integer NOT NULL REFERENCES software(id) ON DELETE CASCADE ON UPDATE CASCADE,
  PRIMARY KEY (lut_id, software_id)
);

CREATE TABLE encomenda (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  utilizador_id integer NOT NULL REFERENCES utilizador(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  data_criacao timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado varchar(30) NOT NULL DEFAULT 'concluida' CHECK (estado IN ('concluida', 'cancelada')),
  total numeric(8,2) NOT NULL CHECK (total >= 0)
);

CREATE TABLE item_encomenda (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  encomenda_id integer NOT NULL REFERENCES encomenda(id) ON DELETE CASCADE ON UPDATE CASCADE,
  lut_id integer REFERENCES lut(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  pack_id integer REFERENCES pack(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  quantidade integer NOT NULL DEFAULT 1 CHECK (quantidade > 0),
  preco_unitario numeric(8,2) NOT NULL CHECK (preco_unitario >= 0),
  CHECK ((lut_id IS NOT NULL AND pack_id IS NULL) OR (lut_id IS NULL AND pack_id IS NOT NULL))
);

INSERT INTO utilizador (nome, email, password_hash, papel) VALUES
  ('Administrador', 'admin@allluts.pt', '$2b$10$exemploHashAdminApenasParaTeste123456', 'admin'),
  ('Joao Silva', 'joao@allluts.pt', '$2b$10$exemploHashClienteApenasParaTeste123', 'cliente');

INSERT INTO categoria (nome, descricao) VALUES
  ('Cinematografico', 'Tons equilibrados para video narrativo e curtas'),
  ('Teal and Orange', 'Contraste entre sombras frias e tons de pele quentes'),
  ('Vintage', 'Inspiracao em pelicula analogica');

INSERT INTO software (nome) VALUES
  ('DaVinci Resolve'),
  ('Premiere Pro'),
  ('Final Cut Pro'),
  ('Lightroom');

INSERT INTO lut (categoria_id, nome, descricao, preco, espaco_cor, perfil_entrada, imagem_preview, ativo) VALUES
  (1, 'Cinema Warm 35', 'LUT quente e suave para cenas de interior e exterior', 14.99, 'Rec.709', 'Log / Flat', '/images/cinema-warm.jpg', true),
  (2, 'Teal Orange Pro', 'LUT para realce de pele e fundos azulados', 19.99, 'Rec.709', 'S-Log3 / C-Log', '/images/teal-orange.jpg', true),
  (3, 'Kodak 80s Film', 'Grain e tons classicos de pelicula antiga', 12.99, 'Rec.709', 'Standard', '/images/kodak-80s.jpg', true);

INSERT INTO pack (nome, descricao, preco, desconto_percentagem, ativo) VALUES
  ('Pack Essencial Criadores', 'Conjunto com LUTs cinematograficas com desconto', 24.99, 25, true);

INSERT INTO pack_lut (pack_id, lut_id) VALUES
  (1, 1),
  (1, 2);

INSERT INTO lut_software (lut_id, software_id) VALUES
  (1, 1),
  (1, 2),
  (2, 1),
  (2, 3),
  (3, 1),
  (3, 4);

INSERT INTO encomenda (utilizador_id, estado, total) VALUES
  (2, 'concluida', 14.99);

INSERT INTO item_encomenda (encomenda_id, lut_id, pack_id, quantidade, preco_unitario) VALUES
  (1, 1, NULL, 1, 14.99);