document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "harpia_turismo_contato_salvo";
  const PERM_KEY = "harpia_turismo_permitir_salvos";
  const LINHAS_RESPIRO_ABAIXO_BARRA = 0.35;
  const LINHAS_RESPIRO_PROTOCOLO = 0.65;

  const topo = document.getElementById("topo");
  const botoesFiltro = document.querySelectorAll(".filtro-btn");
  const cardsPacote = document.querySelectorAll(".card-pacote");
  const botoesSelecionar = document.querySelectorAll(".btn-selecionar");
  const inputNome = document.getElementById("nome");
  const inputTelefone = document.getElementById("whatsapp");
  const selectDestino = document.getElementById("destino");
  const formCotacao = document.getElementById("form-cotacao");
  const resultadoBox = document.getElementById("resultado-cotacao");
  const checkboxPermissao = document.getElementById("permitir-dados-salvos");
  const statusSalvos = document.getElementById("status-dados-salvos");
  const btnPreencherSalvos = document.getElementById("btn-preencher-salvos");
  const btnLimparSalvos = document.getElementById("btn-limpar-salvos");

  function obterAlturaLinhaPx(elemento) {
    const alvo = elemento || document.body;
    const estilo = window.getComputedStyle(alvo);
    const lineHeight = parseFloat(estilo.lineHeight);
    if (!Number.isNaN(lineHeight) && lineHeight > 0) {
      return lineHeight;
    }
    const fontSize = parseFloat(estilo.fontSize) || 16;
    return fontSize * 1.6;
  }

  function lerDadosSalvos() {
    const salvoRaw = localStorage.getItem(STORAGE_KEY);
    if (!salvoRaw) return null;
    try {
      const parsed = JSON.parse(salvoRaw);
      if (parsed && (parsed.nome || parsed.telefone)) {
        return parsed;
      }
      return null;
    } catch (e) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }

  function formatarTelefoneCelular(valor) {
    let digitos = valor.replace(/\D/g, "");
    if (!digitos) return "";

    if (digitos.length >= 3 && digitos[2] !== "9") {
      digitos = digitos.slice(0, 2) + "9" + digitos.slice(2);
    }

    digitos = digitos.slice(0, 11);

    if (digitos.length <= 2) {
      return "(" + digitos;
    }
    if (digitos.length <= 7) {
      return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
    }
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  }

  function atualizarInterfaceDadosSalvos() {
    if (!statusSalvos || !btnPreencherSalvos || !btnLimparSalvos) return;
    const dados = lerDadosSalvos();
    if (dados) {
      btnPreencherSalvos.classList.remove("oculto");
      btnLimparSalvos.classList.remove("oculto");
      statusSalvos.classList.remove("oculto");
      const resumoNome = dados.nome ? dados.nome : "sem nome";
      const resumoTel = dados.telefone ? dados.telefone : "sem telefone";
      statusSalvos.textContent = `Dados salvos neste navegador: ${resumoNome} • ${resumoTel}`;
    } else {
      btnPreencherSalvos.classList.add("oculto");
      btnLimparSalvos.classList.add("oculto");
      statusSalvos.classList.add("oculto");
      statusSalvos.textContent = "";
    }
  }

  function preencherCamposComSalvos(forcarSobrescrita = false) {
    if (!checkboxPermissao || !checkboxPermissao.checked) return false;
    const dados = lerDadosSalvos();
    if (!dados) return false;

    let preencheu = false;
    if (dados.nome && (forcarSobrescrita || !inputNome.value.trim())) {
      inputNome.value = dados.nome;
      preencheu = true;
    }
    if (dados.telefone && (forcarSobrescrita || !inputTelefone.value.trim())) {
      inputTelefone.value = formatarTelefoneCelular(dados.telefone);
      inputTelefone.setCustomValidity("");
      preencheu = true;
    }
    return preencheu;
  }

  const permSalva = localStorage.getItem(PERM_KEY);
  if (checkboxPermissao) {
    if (permSalva === "false") {
      checkboxPermissao.checked = false;
    } else if (permSalva === "true") {
      checkboxPermissao.checked = true;
    }
  }

  function salvarRascunhoContato() {
    if (!checkboxPermissao || !checkboxPermissao.checked) return;
    const nomeAtual = inputNome.value.trim();
    const telAtual = formatarTelefoneCelular(inputTelefone.value);
    const digitosTel = telAtual.replace(/\D/g, "");
    const anterior = lerDadosSalvos() || {};

    const novoNome = nomeAtual || anterior.nome || "";
    const novoTel = digitosTel.length === 11 ? telAtual : (anterior.telefone || "");

    if (novoNome || novoTel) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ nome: novoNome, telefone: novoTel })
      );
      atualizarInterfaceDadosSalvos();
    }
  }

  inputNome.addEventListener("input", salvarRascunhoContato);
  inputNome.addEventListener("change", salvarRascunhoContato);

  function aplicarMascaraTelefone() {
    const formatado = formatarTelefoneCelular(inputTelefone.value);
    if (inputTelefone.value !== formatado) {
      inputTelefone.value = formatado;
    }
    inputTelefone.setCustomValidity("");
    salvarRascunhoContato();
  }

  inputTelefone.addEventListener("input", aplicarMascaraTelefone);
  inputTelefone.addEventListener("change", aplicarMascaraTelefone);

  inputTelefone.addEventListener("blur", () => {
    const digitos = inputTelefone.value.replace(/\D/g, "");
    if (digitos.length > 0 && digitos.length !== 11) {
      inputTelefone.setCustomValidity("Informe o DDD (2 dígitos) + número de celular com 9 dígitos, ex.: (61) 99999-9999.");
    } else {
      inputTelefone.setCustomValidity("");
    }
  });

  if (checkboxPermissao) {
    checkboxPermissao.addEventListener("change", () => {
      localStorage.setItem(PERM_KEY, String(checkboxPermissao.checked));
      if (checkboxPermissao && checkboxPermissao.checked) {
        preencherCamposComSalvos(false);
      }
      atualizarInterfaceDadosSalvos();
    });
  }

  if (btnPreencherSalvos) {
    btnPreencherSalvos.addEventListener("click", () => {
      if (checkboxPermissao) checkboxPermissao.checked = true;
      localStorage.setItem(PERM_KEY, "true");
      preencherCamposComSalvos(true);
    });
  }

  if (btnLimparSalvos) {
    btnLimparSalvos.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      atualizarInterfaceDadosSalvos();
    });
  }

  atualizarInterfaceDadosSalvos();
  preencherCamposComSalvos(false);

  function rolarParaElemento(elemento, linhasRespiro = LINHAS_RESPIRO_ABAIXO_BARRA, alinharPeloContainer = false) {
    if (!elemento) return;
    const referencia = alinharPeloContainer ? elemento : (elemento.querySelector("h2, h3") || elemento);
    const alturaTopo = topo ? topo.offsetHeight : 76;
    const respiroPx = obterAlturaLinhaPx(referencia) * linhasRespiro;
    const posicaoDestino = referencia.getBoundingClientRect().top + window.scrollY - alturaTopo - respiroPx;
    window.scrollTo({
      top: Math.max(0, posicaoDestino),
      behavior: "smooth"
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (href && href.length > 1) {
        if (href === "#topo") {
          event.preventDefault();
          history.pushState(null, "", "#topo");
          window.scrollTo({
            top: 0,
            behavior: "smooth"
          });
          return;
        }
        const alvo = document.querySelector(href);
        if (alvo) {
          event.preventDefault();
          history.pushState(null, "", href);
          rolarParaElemento(alvo, LINHAS_RESPIRO_ABAIXO_BARRA, false);
        }
      }
    });
  });

  botoesFiltro.forEach((botao) => {
    botao.addEventListener("click", () => {
      botoesFiltro.forEach((b) => b.classList.remove("ativo"));
      botao.classList.add("ativo");

      const categoria = botao.getAttribute("data-categoria");
      cardsPacote.forEach((card) => {
        const catCard = card.getAttribute("data-categoria");
        if (categoria === "todos" || catCard === categoria) {
          card.classList.remove("oculto");
        } else {
          card.classList.add("oculto");
        }
      });
    });
  });

  botoesSelecionar.forEach((btn) => {
    btn.addEventListener("click", () => {
      const destinoEscolhido = btn.getAttribute("data-destino");
      selectDestino.value = destinoEscolhido;
      if (checkboxPermissao && checkboxPermissao.checked) {
        preencherCamposComSalvos(false);
      }
      const simulador = document.getElementById("simulador");
      rolarParaElemento(simulador, LINHAS_RESPIRO_ABAIXO_BARRA, false);
      setTimeout(() => {
        inputNome.focus({ preventScroll: true });
      }, 450);
    });
  });

  formCotacao.addEventListener("submit", (event) => {
    event.preventDefault();

    const nome = inputNome.value.trim();
    const telefoneFormatado = formatarTelefoneCelular(inputTelefone.value);
    const digitosTelefone = telefoneFormatado.replace(/\D/g, "");

    if (digitosTelefone.length !== 11) {
      inputTelefone.value = telefoneFormatado;
      inputTelefone.setCustomValidity("Informe o DDD (2 dígitos) + número de celular com 9 dígitos, ex.: (61) 99999-9999.");
      inputTelefone.reportValidity();
      return;
    }

    if (checkboxPermissao && checkboxPermissao.checked) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ nome, telefone: telefoneFormatado })
      );
      atualizarInterfaceDadosSalvos();
    }

    const destino = selectDestino.value;
    const viajantes = document.getElementById("viajantes").value;
    const orcamento = document.getElementById("orcamento").value;
    const pagamento = document.getElementById("pagamento").value;
    const observacoes = document.getElementById("observacoes").value.trim();

    const protocolo = "HRP-" + Math.floor(100000 + Math.random() * 900000);

    resultadoBox.innerHTML = `
      <h3>Solicitação Registrada — Protocolo ${protocolo}</h3>
      <p>Olá, <strong>${nome}</strong>! Sua pré-cotação foi gerada com os seguintes parâmetros:</p>
      <ul style="margin: 10px 0 12px 20px;">
        <li><strong>Destino / Serviço:</strong> ${destino}</li>
        <li><strong>Perfil dos Viajantes:</strong> ${viajantes}</li>
        <li><strong>Faixa de Orçamento:</strong> ${orcamento}</li>
        <li><strong>Forma de Pagamento:</strong> ${pagamento}</li>
        <li><strong>Contato Informado:</strong> ${telefoneFormatado}</li>
        ${observacoes ? `<li><strong>Observações:</strong> ${observacoes}</li>` : ""}
      </ul>
      <p><em>Nossa equipe consultiva da Harpia Turismo entrará em contato para apresentar as tarifas atualizadas na plataforma de reservas.</em></p>
    `;
    resultadoBox.classList.remove("oculto");

    requestAnimationFrame(() => {
      rolarParaElemento(resultadoBox, LINHAS_RESPIRO_PROTOCOLO, true);
      setTimeout(() => {
        rolarParaElemento(resultadoBox, LINHAS_RESPIRO_PROTOCOLO, true);
      }, 150);
    });
  });
});
