const express=require("express");
const bcrypt=require("bcryptjs");
const jwt=require("jsonwebtoken");
const {ready,query,get,run}=require("../database/sqlite");
const auth=require("../middlewares/auth");
const router=express.Router();
const SECRET=process.env.JWT_SECRET || "metaltech_dev_secret";

const ADMIN=["Administrador","Atendente"];
const PROD=["Administrador","Atendente","Producao"];

function token(user,tipo){
  return jwt.sign({id:user.id,nome:user.nome,email:user.email,perfil:user.perfil,tipo},SECRET,{expiresIn:"8h"});
}
function role(...roles){ return (req,res,next)=>roles.includes(req.usuario.perfil)||req.usuario.tipo==="cliente"&&roles.includes("Cliente") ? next() : res.status(403).json({erro:"Sem permissão"}); }
function money(v){return Number(Number(v||0).toFixed(2));}
function clienteView(c){return c?{id:c.id,nome:c.nome,email:c.email,telefone:c.telefone,cpf_cnpj:c.cpf_cnpj,endereco:JSON.parse(c.endereco||"{}"),ativo:!!c.ativo,created_at:c.created_at}:null;}

router.get("/health",(req,res)=>res.json({ok:true,sistema:"MetalTech",versao:"3.0"}));

// Auth cliente
router.post("/auth/cliente/cadastro",async(req,res)=>{
  await ready;
  try{
    const {nome,email,senha,telefone="",cpf_cnpj="",endereco={}}=req.body;
    if(!nome||!email||!senha) return res.status(400).json({erro:"Nome, e-mail e senha são obrigatórios"});
    if(senha.length<6) return res.status(400).json({erro:"A senha deve ter pelo menos 6 caracteres"});
    if(get("SELECT id FROM clientes WHERE email=?",[(email||"").toLowerCase().trim()]))
      return res.status(409).json({erro:"Este e-mail já está cadastrado"});
    const hash=await bcrypt.hash(senha,10);
    const r=run("INSERT INTO clientes(nome,email,senha,telefone,cpf_cnpj,endereco) VALUES(?,?,?,?,?,?)",
      [nome.trim(),email.toLowerCase().trim(),hash,telefone,cpf_cnpj,JSON.stringify(endereco)]);
    const c=get("SELECT * FROM clientes WHERE id=?",[r.lastInsertRowid]);
    res.status(201).json({token:token(c,"cliente"),usuario:clienteView(c)});
  }catch(e){res.status(500).json({erro:e.message});}
});

router.post("/auth/cliente/login",async(req,res)=>{
  await ready;
  const {email,senha}=req.body;
  const c=get("SELECT * FROM clientes WHERE email=? AND ativo=1",[(email||"").toLowerCase().trim()]);
  if(!c || !(await bcrypt.compare(senha||"",c.senha))) return res.status(401).json({erro:"E-mail ou senha inválidos"});
  res.json({token:token(c,"cliente"),usuario:clienteView(c)});
});

router.post("/auth/login",async(req,res)=>{
  await ready;
  const {email,senha}=req.body;
  const u=get("SELECT * FROM usuarios WHERE email=? AND ativo=1",[(email||"").toLowerCase().trim()]);
  if(!u || !(await bcrypt.compare(senha||"",u.senha))) return res.status(401).json({erro:"E-mail ou senha inválidos"});
  res.json({token:token(u,"funcionario"),usuario:{id:u.id,nome:u.nome,email:u.email,perfil:u.perfil}});
});

router.get("/me",auth,async(req,res)=>{
  await ready;
  if(req.usuario.tipo==="cliente"){
    const c=get("SELECT * FROM clientes WHERE id=?",[req.usuario.id]);
    return res.json({tipo:"cliente",usuario:clienteView(c)});
  }
  const u=get("SELECT id,nome,email,perfil,ativo,created_at FROM usuarios WHERE id=?",[req.usuario.id]);
  res.json({tipo:"funcionario",usuario:u});
});

// Produtos
router.get("/produtos",async(req,res)=>{
  await ready;
  const {busca="",categoria=""}=req.query;
  let sql=`SELECT p.*, c.nome categoria_nome FROM produtos p LEFT JOIN categorias c ON c.id=p.categoria_id WHERE p.ativo=1`;
  const params=[];
  if(busca){sql+=" AND (p.nome LIKE ? OR p.descricao LIKE ? OR p.material LIKE ?)"; const b=`%${busca}%`; params.push(b,b,b);}
  if(categoria){sql+=" AND c.nome=?";params.push(categoria);}
  sql+=" ORDER BY p.id DESC";
  res.json(query(sql,params));
});
router.get("/produtos/:id",async(req,res)=>{
  await ready; const p=get("SELECT p.*,c.nome categoria_nome FROM produtos p LEFT JOIN categorias c ON c.id=p.categoria_id WHERE p.id=?",[req.params.id]);
  p?res.json(p):res.status(404).json({erro:"Produto não encontrado"});
});
router.post("/produtos",auth,role(...ADMIN),async(req,res)=>{
  await ready; const {nome,descricao="",material="",dimensoes="",preco=0,estoque=0,prazo_dias=5,categoria_id=null,imagem=""}=req.body;
  if(!nome) return res.status(400).json({erro:"Nome é obrigatório"});
  const r=run(`INSERT INTO produtos(categoria_id,nome,descricao,material,dimensoes,preco,estoque,prazo_dias,imagem) VALUES(?,?,?,?,?,?,?,?,?)`,
    [categoria_id,nome,descricao,material,dimensoes,money(preco),Math.max(0,Number(estoque)),Math.max(1,Number(prazo_dias)),imagem]);
  res.status(201).json(get("SELECT * FROM produtos WHERE id=?",[r.lastInsertRowid]));
});
router.put("/produtos/:id",auth,role(...ADMIN),async(req,res)=>{
  await ready; const p=get("SELECT * FROM produtos WHERE id=?",[req.params.id]); if(!p)return res.status(404).json({erro:"Produto não encontrado"});
  const d={...p,...req.body};
  run(`UPDATE produtos SET categoria_id=?,nome=?,descricao=?,material=?,dimensoes=?,preco=?,estoque=?,prazo_dias=?,imagem=?,ativo=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`,
    [d.categoria_id||null,d.nome,d.descricao||"",d.material||"",d.dimensoes||"",money(d.preco),Number(d.estoque),Number(d.prazo_dias),d.imagem||"",d.ativo?1:0,req.params.id]);
  res.json(get("SELECT * FROM produtos WHERE id=?",[req.params.id]));
});
router.delete("/produtos/:id",auth,role(...ADMIN),async(req,res)=>{
  await ready; run("UPDATE produtos SET ativo=0 WHERE id=?",[req.params.id]); res.json({ok:true});
});

router.get("/categorias",async(req,res)=>{await ready;res.json(query("SELECT * FROM categorias WHERE ativo=1 ORDER BY nome"));});
router.post("/categorias",auth,role(...ADMIN),async(req,res)=>{
  await ready; if(!req.body.nome)return res.status(400).json({erro:"Nome obrigatório"});
  try{const r=run("INSERT INTO categorias(nome) VALUES(?)",[req.body.nome.trim()]);res.status(201).json(get("SELECT * FROM categorias WHERE id=?",[r.lastInsertRowid]));}
  catch(e){res.status(409).json({erro:"Categoria já existe"});}
});

// Pedidos cliente
router.post("/pedidos",auth,async(req,res)=>{
  await ready;
  if(req.usuario.tipo!=="cliente") return res.status(403).json({erro:"Somente clientes podem criar pedidos por esta rota"});
  const {itens,pagamento="pix",recebimento="retirada",frete=0,endereco_entrega={},observacoes="",prazo=null}=req.body;
  if(!Array.isArray(itens)||!itens.length)return res.status(400).json({erro:"O carrinho está vazio"});
  const c=get("SELECT * FROM clientes WHERE id=? AND ativo=1",[req.usuario.id]); if(!c)return res.status(404).json({erro:"Cliente não encontrado"});
  let subtotal=0; const processados=[];
  try{
    for(const i of itens){
      const p=get("SELECT * FROM produtos WHERE id=? AND ativo=1",[i.produto_id]);
      const q=Math.floor(Number(i.quantidade));
      if(!p)throw new Error("Um dos produtos não existe");
      if(!q||q<1)throw new Error("Quantidade inválida");
      if(p.estoque<q)throw new Error(`Estoque insuficiente para ${p.nome}`);
      const sub=money(p.preco*q); subtotal+=sub;
      processados.push({p,q,sub});
    }
    const total=money(subtotal+Number(frete||0));
    const last=get("SELECT MAX(numero_pedido) n FROM pedidos"); const numero=(last?.n||1000)+1;
    const r=run(`INSERT INTO pedidos(numero_pedido,cliente_id,subtotal,frete,total,pagamento,recebimento,endereco_entrega,observacoes,status,prazo) VALUES(?,?,?,?,?,?,?,?,?,'aguardando_confirmacao',?)`,
      [numero,c.id,money(subtotal),money(frete),total,pagamento,recebimento,JSON.stringify(endereco_entrega),observacoes,prazo]);
    const pedidoId=r.lastInsertRowid;
    for(const x of processados){
      run("INSERT INTO itens_pedido(pedido_id,produto_id,nome_produto,quantidade,preco_unitario,subtotal) VALUES(?,?,?,?,?,?)",
        [pedidoId,x.p.id,x.p.nome,x.q,x.p.preco,x.sub]);
      run("UPDATE produtos SET estoque=estoque-? WHERE id=?",[x.q,x.p.id]);
    }
    run("INSERT INTO historico_status(pedido_id,status,usuario_tipo,usuario_id,observacao) VALUES(?,?,?,?,?)",
      [pedidoId,"aguardando_confirmacao","cliente",c.id,"Pedido realizado pelo cliente"]);
    res.status(201).json(pedidoCompleto(pedidoId));
  }catch(e){res.status(400).json({erro:e.message});}
});

function pedidoCompleto(id){
  const p=get(`SELECT p.*,c.nome cliente_nome,c.email cliente_email,c.telefone cliente_telefone
    FROM pedidos p JOIN clientes c ON c.id=p.cliente_id WHERE p.id=?`,[id]);
  if(!p)return null;
  p.itens=query("SELECT * FROM itens_pedido WHERE pedido_id=?",[id]);
  p.historico=query("SELECT * FROM historico_status WHERE pedido_id=? ORDER BY created_at ASC",[id]);
  p.producao=get("SELECT * FROM ordens_producao WHERE pedido_id=?",[id]);
  return p;
}
router.get("/pedidos/meus",auth,async(req,res)=>{
  await ready;if(req.usuario.tipo!=="cliente")return res.status(403).json({erro:"Acesso de cliente necessário"});
  res.json(query("SELECT p.*, (SELECT COUNT(*) FROM itens_pedido i WHERE i.pedido_id=p.id) itens_count FROM pedidos p WHERE cliente_id=? ORDER BY created_at DESC",[req.usuario.id]));
});
router.get("/pedidos/:id",auth,async(req,res)=>{
  await ready; const p=pedidoCompleto(req.params.id); if(!p)return res.status(404).json({erro:"Pedido não encontrado"});
  if(req.usuario.tipo==="cliente" && p.cliente_id!==req.usuario.id)return res.status(403).json({erro:"Acesso negado"});
  res.json(p);
});

// Admin/produção
router.get("/admin/dashboard",auth,role(...ADMIN),async(req,res)=>{
  await ready;
  const c=get("SELECT COUNT(*) n FROM clientes WHERE ativo=1").n;
  const prod=get("SELECT COUNT(*) n FROM produtos WHERE ativo=1").n;
  const pedidos=get("SELECT COUNT(*) n FROM pedidos").n;
  const faturamento=get("SELECT COALESCE(SUM(total),0) n FROM pedidos WHERE status!='cancelado'").n;
  const statuses=query("SELECT status,COUNT(*) quantidade FROM pedidos GROUP BY status");
  res.json({clientes:c,produtos:prod,pedidos,faturamento,movimentos:statuses});
});
router.get("/admin/pedidos",auth,role(...ADMIN),async(req,res)=>{
  await ready;
  const status=req.query.status;
  const sql=`SELECT p.*,c.nome cliente_nome FROM pedidos p JOIN clientes c ON c.id=p.cliente_id ${status?"WHERE p.status=?":""} ORDER BY p.created_at DESC`;
  res.json(query(sql,status?[status]:[]));
});
router.get("/admin/clientes",auth,role(...ADMIN),async(req,res)=>{
  await ready;res.json(query("SELECT id,nome,email,telefone,cpf_cnpj,ativo,created_at FROM clientes ORDER BY created_at DESC"));
});
router.patch("/admin/pedidos/:id/status",auth,role(...ADMIN),async(req,res)=>{
  await ready;
  const valid=["aguardando_confirmacao","aprovado","aguardando_producao","em_producao","producao_finalizada","pronto","em_entrega","concluido","cancelado"];
  const status=req.body.status;
  if(!valid.includes(status))return res.status(400).json({erro:"Status inválido"});
  const p=get("SELECT * FROM pedidos WHERE id=?",[req.params.id]);if(!p)return res.status(404).json({erro:"Pedido não encontrado"});
  run("UPDATE pedidos SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",[status,p.id]);
  run("INSERT INTO historico_status(pedido_id,status,usuario_tipo,usuario_id,observacao) VALUES(?,?,?,?,?)",
    [p.id,status,"funcionario",req.usuario.id,req.body.observacao||"Atualização administrativa"]);
  if(status==="aguardando_producao"||status==="aprovado"){
    if(!get("SELECT id FROM ordens_producao WHERE pedido_id=?",[p.id]))
      run("INSERT INTO ordens_producao(pedido_id,prazo) VALUES(?,?)",[p.id,p.prazo]);
  }
  run("INSERT INTO notificacoes(cliente_id,titulo,mensagem) VALUES(?,?,?)",
    [p.cliente_id,"Pedido atualizado",`O pedido #${p.numero_pedido} agora está: ${labelStatus(status)}.`]);
  res.json(pedidoCompleto(p.id));
});
router.get("/producao",auth,role(...PROD),async(req,res)=>{
  await ready;
  res.json(query(`SELECT o.*,p.numero_pedido,p.cliente_id,p.total,p.prazo,c.nome cliente_nome
    FROM ordens_producao o JOIN pedidos p ON p.id=o.pedido_id JOIN clientes c ON c.id=p.cliente_id
    WHERE o.status!='finalizada' ORDER BY CASE o.prioridade WHEN 'alta' THEN 0 ELSE 1 END,o.prazo,o.created_at`));
});
router.patch("/producao/:id",auth,role(...PROD),async(req,res)=>{
  await ready;
  const o=get("SELECT * FROM ordens_producao WHERE id=?",[req.params.id]);if(!o)return res.status(404).json({erro:"Ordem não encontrada"});
  const status=req.body.status;
  const map={aguardando_producao:"aguardando_producao",em_producao:"em_producao",producao_finalizada:"producao_finalizada"};
  if(!map[status])return res.status(400).json({erro:"Status de produção inválido"});
  run("UPDATE ordens_producao SET status=?,iniciado_em=CASE WHEN ?='em_producao' AND iniciado_em IS NULL THEN CURRENT_TIMESTAMP ELSE iniciado_em END,finalizado_em=CASE WHEN ?='producao_finalizada' THEN CURRENT_TIMESTAMP ELSE finalizado_em END,updated_at=CURRENT_TIMESTAMP WHERE id=?",[status,status,status,o.id]);
  run("UPDATE pedidos SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",[status,o.pedido_id]);
  run("INSERT INTO historico_status(pedido_id,status,usuario_tipo,usuario_id,observacao) VALUES(?,?,?,?,?)",
    [o.pedido_id,status,"producao",req.usuario.id,req.body.observacao||"Atualização da produção"]);
  const p=get("SELECT * FROM pedidos WHERE id=?",[o.pedido_id]);
  run("INSERT INTO notificacoes(cliente_id,titulo,mensagem) VALUES(?,?,?)",[p.cliente_id,"Produção atualizada",`O pedido #${p.numero_pedido} está: ${labelStatus(status)}.`]);
  res.json(pedidoCompleto(o.pedido_id));
});
router.get("/notificacoes",auth,async(req,res)=>{
  await ready;
  const where=req.usuario.tipo==="cliente"?"cliente_id=?":"usuario_id=?";
  res.json(query(`SELECT * FROM notificacoes WHERE ${where} ORDER BY created_at DESC LIMIT 30`,[req.usuario.id]));
});
router.patch("/notificacoes/:id/lida",auth,async(req,res)=>{await ready;const where=req.usuario.tipo==="cliente"?"cliente_id=?":"usuario_id=?";run(`UPDATE notificacoes SET lida=1 WHERE id=? AND ${where}`,[req.params.id,req.usuario.id]);res.json({ok:true});});

function labelStatus(s){
 const m={aguardando_confirmacao:"Aguardando confirmação",aprovado:"Pedido aprovado",aguardando_producao:"Aguardando produção",em_producao:"Em produção",producao_finalizada:"Produção finalizada",pronto:"Pronto para entrega/retirada",em_entrega:"Em entrega",concluido:"Concluído",cancelado:"Cancelado"};
 return m[s]||s;
}
module.exports=router;
