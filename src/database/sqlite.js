const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "..", "..", "metalDados.db");
const state = { db: null };

const ready = (async () => {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    state.db = new SQL.Database(fs.readFileSync(DB_PATH));
  } else {
    state.db = new SQL.Database();
  }

  const db = state.db;
  db.run("PRAGMA foreign_keys = ON");

  // Migração simples: a estrutura antiga era de um sistema diferente.
  // Mantemos o arquivo SQLite, mas recriamos as tabelas do novo MetalTech.
  const tables = queryUnsafe(`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'`);
  const hasNewSchema = tables.some(t => t.name === "ordens_producao") && tables.some(t => t.name === "itens_pedido");
  if (!hasNewSchema) {
    [
      "historico_status", "ordens_producao", "itens_pedido", "pedidos",
      "notificacoes", "produtos", "categorias", "clientes", "usuarios"
    ].forEach(t => db.run(`DROP TABLE IF EXISTS ${t}`));
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      senha TEXT NOT NULL,
      perfil TEXT NOT NULL DEFAULT 'Administrador',
      ativo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS clientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      senha TEXT NOT NULL,
      telefone TEXT NOT NULL DEFAULT '',
      cpf_cnpj TEXT NOT NULL DEFAULT '',
      endereco TEXT NOT NULL DEFAULT '{}',
      ativo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS categorias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL UNIQUE,
      ativo INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS produtos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      categoria_id INTEGER REFERENCES categorias(id),
      nome TEXT NOT NULL,
      descricao TEXT NOT NULL DEFAULT '',
      material TEXT NOT NULL DEFAULT '',
      dimensoes TEXT NOT NULL DEFAULT '',
      preco REAL NOT NULL DEFAULT 0,
      estoque INTEGER NOT NULL DEFAULT 0,
      prazo_dias INTEGER NOT NULL DEFAULT 5,
      imagem TEXT NOT NULL DEFAULT '',
      ativo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS pedidos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      numero_pedido INTEGER NOT NULL UNIQUE,
      cliente_id INTEGER NOT NULL REFERENCES clientes(id),
      subtotal REAL NOT NULL DEFAULT 0,
      frete REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL DEFAULT 0,
      pagamento TEXT NOT NULL,
      recebimento TEXT NOT NULL DEFAULT 'retirada',
      endereco_entrega TEXT NOT NULL DEFAULT '{}',
      observacoes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'aguardando_confirmacao',
      prazo TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS itens_pedido (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
      produto_id INTEGER NOT NULL REFERENCES produtos(id),
      nome_produto TEXT NOT NULL,
      quantidade INTEGER NOT NULL,
      preco_unitario REAL NOT NULL,
      subtotal REAL NOT NULL
    );
    CREATE TABLE IF NOT EXISTS ordens_producao (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pedido_id INTEGER NOT NULL UNIQUE REFERENCES pedidos(id) ON DELETE CASCADE,
      prioridade TEXT NOT NULL DEFAULT 'normal',
      status TEXT NOT NULL DEFAULT 'aguardando_producao',
      prazo TEXT,
      observacoes TEXT NOT NULL DEFAULT '',
      iniciado_em TEXT,
      finalizado_em TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS historico_status (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
      status TEXT NOT NULL,
      usuario_tipo TEXT NOT NULL,
      usuario_id INTEGER,
      observacao TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS notificacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER REFERENCES clientes(id) ON DELETE CASCADE,
      usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
      titulo TEXT NOT NULL,
      mensagem TEXT NOT NULL,
      lida INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  salvar();
  return db;
})();

function queryUnsafe(sql, params=[]) {
  const stmt=state.db.prepare(sql); stmt.bind(params);
  const out=[]; while(stmt.step()) out.push(stmt.getAsObject()); stmt.free(); return out;
}
function query(sql, params=[]) {
  if (!state.db) throw new Error("Banco ainda não inicializado");
  return queryUnsafe(sql, params);
}
function get(sql, params=[]) { return query(sql,params)[0] || null; }
function run(sql, params=[]) {
  state.db.run(sql, params);
  const m=get("SELECT last_insert_rowid() id, changes() changes");
  salvar();
  return {lastInsertRowid:m?.id, changes:m?.changes};
}
function salvar() {
  if (!state.db) return;
  fs.writeFileSync(DB_PATH, Buffer.from(state.db.export()));
}
module.exports={ready,query,get,run,salvar,DB_PATH};
