require("dotenv").config();
const {ready,run,get}=require("./src/database/sqlite");
const bcrypt=require("bcryptjs");

(async()=>{
 await ready;
 try{
  for(const t of ["historico_status","ordens_producao","itens_pedido","pedidos","notificacoes","produtos","categorias","clientes","usuarios"]) run(`DELETE FROM ${t}`);
  const hash=await bcrypt.hash("123456",10);
  run("INSERT INTO usuarios(nome,email,senha,perfil) VALUES(?,?,?,?)",["Administrador MetalTech","admin@metaltech.com",hash,"Administrador"]);
  run("INSERT INTO usuarios(nome,email,senha,perfil) VALUES(?,?,?,?)",["Equipe Produção","producao@metaltech.com",hash,"Producao"]);
  run("INSERT INTO categorias(nome) VALUES (?)",["Aços"]);
  run("INSERT INTO categorias(nome) VALUES (?)",["Alumínio"]);
  run("INSERT INTO categorias(nome) VALUES (?)",["Peças e componentes"]);
  const produtos=[
   ["Chapa de Aço Carbono 2mm","Chapa para estruturas e fabricação sob medida","Aço carbono","2000 x 1000 x 2 mm",189.90,30,5,""],
   ["Chapa de Alumínio 3mm","Leve, resistente à corrosão e indicada para diversas aplicações","Alumínio","2000 x 1000 x 3 mm",249.90,20,7,""],
   ["Barra Redonda de Aço","Barra para fabricação de eixos e estruturas","Aço carbono","Ø 20mm x 6m",129.90,50,4,""],
   ["Porca Sextavada M12","Porca industrial de alta resistência","Aço zincado","M12",2.90,500,2,""],
   ["Parafuso Sextavado M12","Parafuso para aplicações estruturais","Aço zincado","M12 x 60mm",4.50,400,2,""],
   ["Peça Metálica Sob Medida","Produção personalizada conforme especificação do cliente","A definir","Sob medida",399.90,10,10,""]
  ];
  for(const p of produtos){
    const cat=p[0].includes("Alumínio")?2:p[0].includes("Porca")||p[0].includes("Parafuso")?3:1;
    run("INSERT INTO produtos(categoria_id,nome,descricao,material,dimensoes,preco,estoque,prazo_dias,imagem) VALUES(?,?,?,?,?,?,?,?,?)",[cat,...p]);
  }
  const cHash=await bcrypt.hash("123456",10);
  run("INSERT INTO clientes(nome,email,senha,telefone,cpf_cnpj,endereco) VALUES(?,?,?,?,?,?)",
    ["Cliente Demonstração","cliente@metaltech.com",cHash,"11999999999","000.000.000-00",JSON.stringify({rua:"Rua MetalTech",numero:"100",bairro:"Centro",cidade:"São Paulo",estado:"SP",cep:"01000-000"})]);
  console.log("\nSEED concluído.");
  console.log("ADMIN: admin@metaltech.com / 123456");
  console.log("PRODUÇÃO: producao@metaltech.com / 123456");
  console.log("CLIENTE: cliente@metaltech.com / 123456\n");
  process.exit(0);
 }catch(e){console.error(e);process.exit(1)}
})();
