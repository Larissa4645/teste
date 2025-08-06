// Usuários e variáveis
let usuarioAtual = null;
let extrato = [];
let ordens = [];
let ativosB3 = {
  PETR4: 28.50, VALE3: 72.30, ITUB4: 31.10,
  BBDC4: 27.80, MGLU3: 3.45, BBAS3: 49.10
};

// Cadastro
const form = document.getElementById("formCadastro");
const senha = document.getElementById("senha");
const confirmar = document.getElementById("confirmarSenha");
const btn = document.getElementById("btnCadastrar");
const msg = document.getElementById("mensagemCadastro");
const barra = document.getElementById("barraForca");

function validarFormulario() {
  const nome = document.getElementById("nome").value.trim();
  const cpf = document.getElementById("cpf").value.trim();
  const email = document.getElementById("email").value.trim();
  const celular = document.getElementById("celular").value.trim();
  const senhaVal = senha.value;
  const confirmarVal = confirmar.value;

  const emailValido = email.includes("@");
  const senhaForte = /[A-Z]/.test(senhaVal) && /[0-9]/.test(senhaVal) && senhaVal.length >= 8;
  const iguais = senhaVal === confirmarVal;

  atualizarForca(senhaVal);

  if (nome && cpf && emailValido && celular && senhaForte && iguais) {
    btn.disabled = false;
    msg.textContent = "";
  } else {
    btn.disabled = true;
    if (!iguais) msg.textContent = "As senhas não coincidem.";
    else if (!senhaForte) msg.textContent = "A senha deve conter 8+ caracteres, número e letra maiúscula.";
    else if (!emailValido) msg.textContent = "Email inválido.";
    else msg.textContent = "";
  }
}

function atualizarForca(s) {
  barra.className = "barra-forca";
  if (s.length >= 8 && /[A-Z]/.test(s) && /[0-9]/.test(s)) barra.classList.add("forca-4");
  else if (s.length >= 6) barra.classList.add("forca-3");
  else if (s.length >= 4) barra.classList.add("forca-2");
  else if (s.length > 0) barra.classList.add("forca-1");
}

form.addEventListener("submit", function(e) {
  e.preventDefault();
  btn.innerText = "Processando...";
  btn.disabled = true;

  const nome = document.getElementById("nome").value.trim();
  const cpf = document.getElementById("cpf").value.trim();
  const email = document.getElementById("email").value.trim();
  const celular = document.getElementById("celular").value.trim();
  const senhaVal = senha.value;

  const novoUsuario = {
    nome, cpf, email, celular,
    senha: senhaVal,
    saldo: 10000,
    carteira: {}
  };

  let usuarios = JSON.parse(localStorage.getItem("usuarios")) || {};
  if (usuarios[cpf]) {
    alert("Já existe um usuário com este CPF.");
    btn.innerText = "Criar Conta";
    return;
  }

  usuarios[cpf] = novoUsuario;
  localStorage.setItem("usuarios", JSON.stringify(usuarios));

  setTimeout(() => {
    alert("Cadastro realizado com sucesso!");
    btn.innerText = "Criar Conta";
    form.reset();
    barra.className = "barra-forca";
    msg.textContent = "";

    document.getElementById("cadastro").classList.add("hidden");
    document.getElementById("loginContainer").classList.remove("hidden");
  }, 1000);
});

senha.addEventListener("input", validarFormulario);
confirmar.addEventListener("input", validarFormulario);
document.querySelectorAll("#formCadastro input").forEach(input => {
  input.addEventListener("input", validarFormulario);
});

// Login
function login() {
  const cpf = document.getElementById("loginCpf").value.trim();
  const senhaVal = document.getElementById("loginSenha").value;

  const usuarios = JSON.parse(localStorage.getItem("usuarios")) || {};
  const usuario = usuarios[cpf];

  if (usuario && usuario.senha === senhaVal) {
    usuarioAtual = { ...usuario };
    extrato = [];
    ordens = [];

    document.getElementById("loginContainer").classList.add("hidden");
    document.getElementById("portal").classList.remove("hidden");

    document.getElementById("usuarioNome").textContent = usuarioAtual.nome;
    document.getElementById("saldo").textContent = usuarioAtual.saldo.toFixed(2);
    atualizarCarteira();
    atualizarBook();
    preencherSelectAtivos();
    atualizarExtrato();
    atualizarOrdens();
    document.getElementById("mensagem").textContent = "";
  } else {
    document.getElementById("loginMsg").textContent = "CPF ou senha inválidos.";
  }
}

function logout() {
  usuarioAtual = null;
  document.getElementById("portal").classList.add("hidden");
  document.getElementById("inicio").classList.remove("hidden");
  document.getElementById("loginCpf").value = "";
  document.getElementById("loginSenha").value = "";
  document.getElementById("loginMsg").textContent = "";
}

// Ativos e book
function atualizarBook() {
  const tbody = document.getElementById("bookBody");
  tbody.innerHTML = "";
  for (let ativo in ativosB3) {
    tbody.innerHTML += `<tr><td>${ativo}</td><td>${ativosB3[ativo].toFixed(2)}</td></tr>`;
  }
}

function preencherSelectAtivos() {
  const select = document.getElementById("ativo");
  select.innerHTML = "";
  for (let ativo in ativosB3) {
    select.innerHTML += `<option value="${ativo}">${ativo}</option>`;
  }
}

function atualizarCarteira() {
  const tbody = document.getElementById("carteiraBody");
  tbody.innerHTML = "";
  const carteira = usuarioAtual.carteira || {};
  for (let ativo in carteira) {
    tbody.innerHTML += `<tr><td>${ativo}</td><td>${carteira[ativo]}</td></tr>`;
  }
  document.getElementById("saldo").textContent = usuarioAtual.saldo.toFixed(2);
}

// Compra e Venda
function executarOperacao() {
  const tipo = document.getElementById("tipo").value;
  const ativo = document.getElementById("ativo").value;
  const qtd = parseInt(document.getElementById("quantidade").value);
  const valor = parseFloat(document.getElementById("valor").value);
  const cotacao = ativosB3[ativo];
  const total = qtd * valor;

  if (isNaN(qtd) || qtd % 100 !== 0 || isNaN(valor)) {
    document.getElementById("mensagem").textContent = "Preencha quantidade (múltiplos de 100) e valor válidos.";
    return;
  }

  if (tipo === "Compra" && total > usuarioAtual.saldo) {
    document.getElementById("mensagem").textContent = "Saldo insuficiente.";
    return;
  }

  if (tipo === "Venda" && (!usuarioAtual.carteira[ativo] || usuarioAtual.carteira[ativo] < qtd)) {
    document.getElementById("mensagem").textContent = "Você não possui ativos suficientes para vender.";
    return;
  }

  let status = Math.abs(valor - cotacao) > 5 ? "Rejeitada" : (valor === cotacao ? "Executada" : "Aceita");

  const ordem = { tipo, ativo, qtd, valor, total, cotacao, status, id: Date.now() };
  ordens.unshift(ordem);

  if (status === "Executada") {
    aplicarOrdem(ordem);
    extrato.unshift(ordem);
  }

  atualizarCarteira();
  atualizarOrdens();
  atualizarExtrato();
  document.getElementById("mensagem").textContent = `Ordem ${status.toLowerCase()}.`;
}

function aplicarOrdem(o) {
  if (o.tipo === "Compra") {
    usuarioAtual.saldo -= o.total;
    usuarioAtual.carteira[o.ativo] = (usuarioAtual.carteira[o.ativo] || 0) + o.qtd;
  } else {
    usuarioAtual.saldo += o.total;
    usuarioAtual.carteira[o.ativo] -= o.qtd;
  }
}

function cancelarOrdem(id) {
  const index = ordens.findIndex(o => o.id === id && o.status === "Aceita");
  if (index !== -1) {
    ordens.splice(index, 1);
    atualizarOrdens();
    document.getElementById("mensagem").textContent = "Ordem cancelada.";
  }
}

function atualizarOrdens() {
  const tbody = document.getElementById("ordensBody");
  tbody.innerHTML = "";
  ordens.forEach(o => {
    tbody.innerHTML += `
      <tr>
        <td>${o.tipo}</td>
        <td>${o.ativo}</td>
        <td>${o.qtd}</td>
        <td>${o.valor.toFixed(2)}</td>
        <td>${o.cotacao.toFixed(2)}</td>
        <td>${o.status}</td>
        <td>${o.status === "Aceita" ? `<button onclick="cancelarOrdem(${o.id})">Cancelar</button>` : ""}</td>
      </tr>`;
  });
}

function atualizarExtrato() {
  const tbody = document.getElementById("extratoBody");
  tbody.innerHTML = "";
  extrato.forEach(e => {
    tbody.innerHTML += `<tr><td>${e.tipo}</td><td>${e.ativo}</td><td>${e.qtd}</td><td>${e.total.toFixed(2)}</td></tr>`;
  });
}

function alterarSenha() {
  const novaSenha = document.getElementById("novaSenha").value;
  if (!novaSenha || novaSenha.length < 3) {
    document.getElementById("senhaMsg").textContent = "Senha inválida.";
    return;
  }
  const usuarios = JSON.parse(localStorage.getItem("usuarios"));
  usuarios[usuarioAtual.cpf].senha = novaSenha;
  localStorage.setItem("usuarios", JSON.stringify(usuarios));
  document.getElementById("senhaMsg").textContent = "Senha alterada com sucesso.";
  document.getElementById("novaSenha").value = "";
}

// Atualiza cotações e verifica ordens pendentes
setInterval(() => {
  for (let ativo in ativosB3) {
    ativosB3[ativo] = parseFloat((ativosB3[ativo] + 0.01).toFixed(2));
  }

  ordens.forEach(o => {
    if (o.status === "Aceita" && o.valor === ativosB3[o.ativo]) {
      aplicarOrdem(o);
      o.status = "Executada";
      extrato.unshift(o);
    }
  });

  if (usuarioAtual) {
    atualizarBook();
    atualizarCarteira();
    atualizarOrdens();
    atualizarExtrato();
  }
}, 10000);

// Alternar visualização da senha
function toggleSenha(idCampo, elemento) {
  const campo = document.getElementById(idCampo);
  campo.type = campo.type === "password" ? "text" : "password";
  elemento.innerText = campo.type === "password" ? "👁️" : "🙈";
}




