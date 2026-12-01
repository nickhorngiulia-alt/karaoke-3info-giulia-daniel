"use strict";
let idEmEdicao = null;
let envioEmAndamento = false;
// Roteiro: implemente uma tarefa por vez e confira o resultado na interface.
// catalogo.js já oferece consultarApi(caminho, opcoes), carregarMusicas(),
// limparSelecao(), mostrarMensagem(id, texto, erro) e definirCatalogoOcupado(bool).
// consultarApi retorna o JSON em sucesso e lança Error em HTTP/rede inválidos.
// estadoCatalogo.musicaSelecionada contém o detalhe da música selecionada.
// O evento musica-selecionada entrega esse detalhe em evento.detail, ou null.
// IDs: formulario-musica, nome, artista, salvar-musica, excluir-musica,
// nova-musica, titulo-formulario e estado-formulario.
// Os controles de escrita ficam desabilitados no HTML enquanto são tarefas.
// Não basta habilitar um botão: integre a operação e trate sua resposta.

function impedirEnvioPendente(evento) {
  evento.preventDefault();
  mostrarMensagem("estado-formulario");
}

function apresentarSelecao(evento) {
  let musica = evento.detail;
  if (musica !== null){
    btnExcluir.disabled = false;
    idEmEdicao = musica.id;
    document.querySelector("#titulo-formulario").innerHTML = `Editando música ${musica.nome}`;
    document.querySelector("#salvar-musica").textContent = `Salvar Alteração`;
  } else {
    idEmEdicao = null;
    btnExcluir.disabled = true;
    document.querySelector("#titulo-formulario").innerHTML = "Cadastrar música";
    document.querySelector("#salvar-musica").textContent = "Cadastrar";
  }
  document.getElementById("nome").value = musica ? musica.nome : "";
  document.getElementById("artista").value = musica ? musica.artista.nome : "";
  mostrarMensagem("estado-formulario", musica ? "Dados consultados." : "");
}

// TODO 1 — CADASTRO: criar salvarMusica(evento), bloquear envio padrão e duplo
// envio, ler nome/artista com trim e validar vazios. Usar consultarApi com POST
// /api/musicas, Content-Type application/json e JSON.stringify({nome, artista}).
// Sucesso: HTTP 201 retorna {id,nome,artista:{id,nome},partes:[]}; partes vazias
// são válidas. Limpar seleção/formulário, await carregarMusicas() e informar
// o resultado. Falhas devem mostrar erro, preservar campos e nunca sucesso.
// Substituir o listener impedirEnvioPendente e habilitar salvar-musica quando
// a integração estiver pronta. A API e o DAO de apoio já estão disponíveis.
async function salvarMusica(evento) {
    evento.preventDefault();
    const nome = document.querySelector("#nome").value.trim();
    const artista = document.querySelector("#artista").value.trim();
    if (!nome || !artista) {
        mostrarMensagem('estado-formulario', 'Preencha todos os campos.', true);
        return;
    } if (envioEmAndamento) {
    return;
    }
    envioEmAndamento = true;
    document.querySelector("#salvar-musica").disabled = true;

    const editando = idEmEdicao !== null;
    const caminho = editando ? '/api/musicas/' + idEmEdicao : '/api/musicas';
    definirCatalogoOcupado(true);
    try {
      if (!editando) {
        const musicas = await consultarApi("/api/musicas");
        const repetida = musicas.some((m) =>
        m.nome.trim().toLowerCase() === nome.toLowerCase() &&
        m.artista.nome.trim().toLowerCase() === artista.toLowerCase()
    );
  if (repetida) {
    mostrarMensagem(
      "estado-formulario",
      "Já existe uma música cadastrada com este nome e artista.",
      true
    );
    return;
  }
}
        const musica = await consultarApi(caminho, {
            method: editando ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, artista })
        });
        limparSelecao();
        await carregarMusicas();
        mostrarMensagem('estado-formulario', (editando ? 'Música alterada' : 'Música cadastrada') + ' (id ' + musica.id + ').', false);
    } catch (erro) {
        mostrarMensagem('estado-formulario', erro.message, true); 
    } finally {
      envioEmAndamento = false;
      document.querySelector("#salvar-musica").disabled = false;
      definirCatalogoOcupado(false);
    }
}

// TODO 2 — EDIÇÃO: aproveitar apresentarSeelcao para guardar o ID em edição,
// preencher os campos e mudar título/botão. Em salvarMusica, selecionar PUT
// /api/musicas/:id para uma música em edição, com o mesmo JSON. HTTP 200
// retorna o detalhe atualizado. Criar prepararCadastro para limparSelecao(),
// limpar campos e voltar ao modo POST; ligar e habilitar nova-musica.
// Durante o envio, desabilitar controles e usar definirCatalogoOcupado(true).
// Restaurar controles no finally; não perder os campos quando ocorrer falha.


// TODO 3 — EXCLUSÃO: criar excluirMusica(), exigir seleção e window.confirm,
// e enviar DELETE /api/musicas/:id somente após confirmar. HTTP 200 retorna
// {mensagem,musica}. Limpar seleção/formulário, await carregarMusicas() e
// mostrar resultado. Ligar excluir-musica e habilitá-lo apenas com seleção.
// Cancelar a confirmação não altera dados. Tratar falhas e envio duplicado.

//mostrarMensagem("estado-formulario", /* 5 */, //false);
//} catch (erro) { mostrarMensagem("estado-formulario", /* 6 */, true); }
//finally { definirCatalogoOcupado(false); }
//} 
async function excluirMusica() {
  if (idEmEdicao === null) {
    return;
  }
  const confirmou = window.confirm('Excluir a música ' + idEmEdicao + '?');
  if (!confirmou) {
    mostrarMensagem('estado-formulario', 'Exclusão cancelada.', false);
    return;
  }
  btnExcluir.disabled = true;
  definirCatalogoOcupado(true);
  try {
    const resultado = await consultarApi('/api/musicas/' + idEmEdicao, {
      method: 'DELETE',
    });
    limparSelecao();
    await carregarMusicas();
    mostrarMensagem(
      'estado-formulario',
      resultado.mensagem || `Música ${resultado.musica} excluída.`,
      false
    );
  } catch (erro) {
    mostrarMensagem('estado-formulario', erro.message, true);
  } finally {
    btnExcluir.disabled = idEmEdicao === null;
    definirCatalogoOcupado(false);
  }
}

document.getElementById("formulario-musica").addEventListener("submit", salvarMusica);
document.addEventListener("musica-selecionada", apresentarSelecao);
let btnExcluir = document.querySelector("#excluir-musica");
btnExcluir.addEventListener("click", excluirMusica);
document.querySelector("#nova-musica").addEventListener("click", limparSelecao);
