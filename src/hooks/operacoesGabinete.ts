import { gql } from '@apollo/client'

export const DEFINIR_PAINEL_FILA = gql`
  mutation DefinirPainelFila($bip: Boolean!, $voz: Boolean!, $frase: String, $ativo: Boolean!, $video: String) {
    item: definirPainelFila(bipFila: $bip, vozFila: $voz, fraseFila: $frase, videoFilaAtivo: $ativo, videoFilaId: $video) {
      id bipFila vozFila fraseFila videoFilaAtivo videoFilaId
    }
  }
`

export const CANAIS_ATENDIMENTO = gql`
  query CanaisAtendimento { canaisAtendimento { id nome } }
`
export const CRIAR_CANAL_ATENDIMENTO = gql`
  mutation CriarCanalAtendimento($nome: String!) { item: criarCanalAtendimento(nome: $nome) { id nome } }
`

export const PLANO = gql`
  fragment CamposPlano on Plano {
    id nome codigo ativo limiteUsuarios limitePessoas limiteAtendimentosMensais limiteArmazenamentoMB
    permiteAgenda permiteMarcacoes permiteEventos permiteLiderancas exigeLideranca permiteUploads permiteRelatorios
  }
`
export const IDENTIDADE_GABINETE = gql`
  query IdentidadeGabinete {
    meuGabinete {
      id nome slug status camposObrigatoriosPessoa exigeValidacaoAtendimento logoUrl mensagemAniversario bipFila vozFila fraseFila videoFilaAtivo videoFilaId
      licenca { id status expiraEm }
      plano { ...CamposPlano }
    }
    minhaContaEquipe { id nome email papel ativo fotoUrl }
  }
  ${PLANO}
`
export const TOTAL_ETIQUETAS_EMITIDAS = gql`query TotalEtiquetasEmitidas { totalEtiquetasEmitidas }`
export const DEFINIR_MENSAGEM_ANIVERSARIO = gql`
  mutation DefinirMensagemAniversario($mensagem: String!) {
    item: definirMensagemAniversario(mensagem: $mensagem) { id mensagemAniversario }
  }
`
const CAMPOS_CONTATO = gql`
  fragment ContatoPessoa on Pessoa { id nome telefone telefoneSecundario email bairro ativo cpfPendente liderancaId flags { id nome cor } }
`
export const PESSOAS = gql`
  query PessoasDoGabinete($pessoaId: ID, $flagId: ID, $semFlag: Boolean, $limit: Int!, $offset: Int!) {
    itens: pessoas(pessoaId: $pessoaId, flagId: $flagId, semFlag: $semFlag, limit: $limit, offset: $offset) { ...ContatoPessoa totalEtiquetas }
  }
  ${CAMPOS_CONTATO}
`
export const PESSOA = gql`
  query PessoaDoGabinete($id: ID!) {
    pessoa(id: $id) { ...ContatoPessoa nomeCadastro sexo fotoUrl dataNascimento cpf rg numeroSus tituloEleitor logradouro numeroEndereco cep municipio lideranca { id nome } }
  }
  ${CAMPOS_CONTATO}
`
export const OPCOES_PESSOAS = gql`
  query EscolherPessoa($busca: String, $ativo: Boolean, $limit: Int!, $offset: Int!) {
    itens: pessoas(busca: $busca, ativo: $ativo, limit: $limit, offset: $offset) { id nome }
  }
`
export const LIDERANCAS = gql`
  query LiderancasDoGabinete($busca: String, $limit: Int!, $offset: Int!) {
    itens: liderancas(busca: $busca, limit: $limit, offset: $offset) { id nome telefone telefoneSecundario email bairro totalPessoas }
  }
`
export const OPCOES_LIDERANCAS = gql`
  query EscolherLideranca($busca: String, $limit: Int!, $offset: Int!) {
    itens: opcoesLideranca(busca: $busca, limit: $limit, offset: $offset) { id nome }
  }
`
export const OPCOES_RESPONSAVEIS_ETIQUETAS = gql`
  query EscolherResponsavelDeEtiqueta($busca: String, $limit: Int!, $offset: Int!) {
    itens: opcoesResponsavelEtiqueta(busca: $busca, limit: $limit, offset: $offset) { id nome }
  }
`
export const FLAGS = gql`query FlagsDoGabinete { flagsPessoa { id nome cor } }`
export const ACESSO_PESSOA = gql`query AcessoDaPessoa($id: ID!) { acessoPessoa(pessoaId: $id) { id login ativo } }`
const CAMPOS_EVENTO = gql`
  fragment CamposEvento on Evento {
    id titulo descricao local inicioEm fimEm status permiteMultiplasAtividades atividades { id nome }
  }
`
export const EVENTOS = gql`
  query EventosDoGabinete($busca: String, $limit: Int!, $offset: Int!) {
    itens: eventos(busca: $busca, limit: $limit, offset: $offset) { ...CamposEvento }
  }
  ${CAMPOS_EVENTO}
`
export const OPCOES_EVENTOS = gql`
  query EscolherEvento($busca: String, $limit: Int!, $offset: Int!) {
    itens: eventos(busca: $busca, limit: $limit, offset: $offset) { id nome: titulo status }
  }
`
export const EVENTO = gql`
  query EventoDoGabinete($id: ID!) {
    evento(id: $id) {
      ...CamposEvento
      indicadores { inscritos confirmados presentes ranking { atividade { id nome } inscricoes feitos } }
    }
  }
  ${CAMPOS_EVENTO}
`
export const EQUIPE = gql`
  query EquipeDoGabinete($limit: Int!, $offset: Int!) {
    itens: usuariosTenant(limit: $limit, offset: $offset) { id nome email papel ativo }
  }
`
const CAMPOS_ETIQUETA = gql`
  fragment CamposEtiqueta on Etiqueta {
    id protocolo titulo descricao tipo criadoEm responsavelId criadoPorId etiquetaOrigemId
    pessoa { id nome }
    atendimento { id status entradaEm expirado canal resultado validadoEm }
    solicitacao { id status prazoEm encaminhamento resposta resultadoFinal }
    agendamento { id status inicioEm fimEm local }
    participacao { id status evento { id titulo inicioEm fimEm local status permiteMultiplasAtividades } }
  }
`
export const ETIQUETAS = gql`
  query EtiquetasDoGabinete($busca: String, $filtro: FiltroEtiqueta, $filtros: FiltrosDetalhadosEtiquetaInput, $pessoaId: ID, $eventoId: ID, $limit: Int!, $offset: Int!) {
    itens: etiquetas(busca: $busca, filtro: $filtro, filtros: $filtros, pessoaId: $pessoaId, eventoId: $eventoId, limit: $limit, offset: $offset) { ...CamposEtiqueta }
  }
  ${CAMPOS_ETIQUETA}
`
export const ETIQUETA = gql`
  query EtiquetaDoGabinete($id: ID!) {
    etiqueta(id: $id) {
      ...CamposEtiqueta
      atendimento { validadoPorNome }
      participacao { id evento { atividades { id nome } } atividades { atividade { id nome } situacao } }
      responsavel { id nome }
      historicos { id criadoEm movimentacao observacao statusNovo autor origem }
      minhaAnotacaoPrivada { texto }
    }
  }
  ${CAMPOS_ETIQUETA}
`
export const FILA = gql`
  query FilaDoGabinete($limit: Int!, $offset: Int!, $filtros: FiltrosDetalhadosEtiquetaInput) {
    filaAtendimentoHoje(limit: $limit, offset: $offset, filtros: $filtros) {
      dia total posicoes vezAtual { id pessoa { id nome } }
      atendimentos { ...CamposEtiqueta }
    }
  }
  ${CAMPOS_ETIQUETA}
`
export const CHAMADA = gql`
  query PainelPublicoFila($slug: String!) { painelPublicoFila(slug: $slug) { gabinete dia protocoloAtual nomeAtual bipFila vozFila fraseFila videoFilaAtivo videoFilaId } }
`
export const INDICADORES = gql`
  query IndicadoresDoGabinete($periodo: PeriodoPainel!) {
    indicadoresGabinete(periodo: $periodo) {
      pessoas etiquetasAbertas etiquetasVencidas etiquetasConcluidas pessoasComConclusoes
      pendentes vencidas paraHoje porNatureza { tipo total }
    }
  }
`
export const ANIVERSARIOS = gql`
  query AniversariosDoGabinete($limit: Int!, $offset: Int!) {
    itens: aniversariantesHoje(limit: $limit, offset: $offset) { id nome telefone telefoneSecundario }
  }
`
export const TOTAIS_ATALHOS = gql`
  query TotaisAtalhosDoGabinete($atendimento: Boolean!) {
    totalAniversariantesHoje
    totalPessoasNaFilaHoje @include(if: $atendimento)
  }
`
export const PAINEL = gql`
  query PainelDoGabinete($filtro: FiltroEtiqueta!, $dia: String!) {
    prioridades: etiquetas(filtro: $filtro, limit: 3) { ...CamposEtiqueta }
    agenda: etiquetas(filtro: ABERTAS, diaAgenda: $dia, limit: 20) { ...CamposEtiqueta }
    movimentacoesRecentes { id etiquetaId protocolo tipo autor statusNovo movimentacao criadoEm }
    aniversariantesHoje(limit: 100) { id nome telefone telefoneSecundario }
  }
  ${CAMPOS_ETIQUETA}
`

export const SALVAR_PESSOA = {
  criar: gql`mutation CadastrarPessoa($input: CriarPessoaInput!) { item: criarPessoa(input: $input) { id nome } }`,
  editar: gql`mutation AtualizarPessoa($id: ID!, $input: EditarPessoaInput!) { item: editarPessoa(id: $id, input: $input) { id nome } }`,
}
export const SALVAR_ETIQUETA = {
  ATENDIMENTO: gql`mutation CadastrarAtendimento($input: CriarAtendimentoInput!) { item: criarEtiquetaAtendimento(input: $input) { id protocolo } }`,
  SOLICITACAO: gql`mutation CadastrarSolicitacao($input: CriarSolicitacaoInput!) { item: criarEtiquetaSolicitacao(input: $input) { id protocolo } }`,
  AGENDAMENTO: gql`mutation CadastrarAgendamento($input: CriarAgendamentoInput!) { item: criarEtiquetaAgendamento(input: $input) { id protocolo } }`,
  PARTICIPACAO: gql`mutation CadastrarParticipacao($input: CriarParticipacaoInput!) { item: criarEtiquetaParticipacao(input: $input) { id protocolo } }`,
}
export const SALVAR_LIDERANCA = {
  criar: gql`mutation CadastrarLideranca($input: CriarLiderancaInput!) { item: criarLideranca(input: $input) { id nome } }`,
  editar: gql`mutation AtualizarLideranca($id: ID!, $input: EditarLiderancaInput!) { item: editarLideranca(id: $id, input: $input) { id nome } }`,
}
export const SALVAR_EVENTO = {
  criar: gql`mutation CadastrarEvento($input: CriarEventoInput!) { item: criarEvento(input: $input) { id titulo } }`,
  editar: gql`mutation AtualizarEvento($id: ID!, $input: EditarEventoInput!) { item: editarEvento(id: $id, input: $input) { id titulo } }`,
}
export const SALVAR_FLAG = {
  criar: gql`mutation CadastrarFlag($nome: String!, $cor: String!) { item: criarFlagPessoa(nome: $nome, cor: $cor) { id nome cor } }`,
  editar: gql`mutation AtualizarFlag($id: ID!, $nome: String!, $cor: String!) { item: editarFlagPessoa(id: $id, nome: $nome, cor: $cor) { id nome cor } }`,
}
export const DEFINIR_FLAGS = gql`mutation VincularFlags($id: ID!, $flags: [ID!]!) { item: definirFlagsPessoa(pessoaId: $id, flagIds: $flags) { id flags { id nome cor } } }`
export const CONFIGURAR_ACESSO = gql`mutation ConfigurarAcessoDaPessoa($id: ID!, $login: String!, $senha: String!) {
  item: configurarAcessoPessoa(pessoaId: $id, login: $login, senha: $senha) { id login ativo }
}`
export const ALTERAR_ACESSO = gql`mutation AlterarAcessoDaPessoa($id: ID!, $ativo: Boolean!) {
  item: definirAtivoAcessoPessoa(pessoaId: $id, ativo: $ativo) { id login ativo }
}`
export const SALVAR_MEMBRO = gql`mutation CadastrarMembro($input: CriarUsuarioTenantInput!) { item: criarUsuarioTenant(input: $input) { id nome } }`
export const ALTERAR_MEMBRO = gql`mutation AlterarMembro($id: ID!, $input: EditarUsuarioTenantInput!) { item: editarUsuarioTenant(id: $id, input: $input) { id ativo } }`
export const ALTERAR_STATUS = gql`mutation AtualizarStatusEtiqueta($id: ID!, $status: String!) { item: alterarStatusEtiqueta(etiquetaId: $id, status: $status) { id } }`
export const REAGENDAR = gql`mutation Reagendar($id: ID!, $inicio: DateTime!, $fim: DateTime, $local: String) {
  item: definirDataAgendamento(etiquetaId: $id, inicioEm: $inicio, fimEm: $fim, local: $local) { id }
}`
export const ATRIBUIR = gql`mutation AtribuirAcompanhamento($id: ID!, $responsavel: ID!) {
  item: atribuirEtiqueta(etiquetaId: $id, responsavelId: $responsavel) { id responsavelId responsavel { id nome } }
}`
export const ATUALIZAR_SOLICITACAO = gql`mutation EditarSolicitacao($id: ID!, $input: AtualizarSolicitacaoInput!) {
  item: atualizarDadosSolicitacao(etiquetaId: $id, input: $input) { id }
}`
export const DEFINIR_VALIDACAO_ATENDIMENTO = gql`
  mutation DefinirValidacaoAtendimento($exigir: Boolean!) {
    item: definirExigenciaValidacaoAtendimento(exigir: $exigir) { id exigeValidacaoAtendimento }
  }
`
export const VALIDAR_ATENDIMENTO = gql`
  mutation ValidarAtendimento($id: ID!) {
    item: validarAtendimento(etiquetaId: $id) { id atendimento { id validadoEm validadoPorNome } }
  }
`
export const RESULTADO_ATENDIMENTO = gql`mutation ResultadoAtendimento($id: ID!, $resultado: String!) {
  item: registrarResultadoAtendimento(etiquetaId: $id, resultado: $resultado) { id }
}`
export const OBSERVACAO = gql`mutation AdicionarObservacao($id: ID!, $texto: String!) { item: registrarObservacaoEtiqueta(etiquetaId: $id, observacao: $texto) { id } }`
export const ANOTACAO = gql`mutation AtualizarAnotacao($id: ID!, $texto: String!) { item: salvarMinhaAnotacaoPrivada(etiquetaId: $id, texto: $texto) { texto } }`
export const PRESENCA_ATIVIDADE = gql`mutation MarcarAtividade($id: ID!, $atividade: ID!, $situacao: SituacaoAtividadeEvento) {
  item: registrarSituacaoAtividade(etiquetaId: $id, atividadeId: $atividade, situacao: $situacao) { id }
}`
export const ATUALIZAR_ATIVIDADES_PARTICIPACAO = gql`mutation AtualizarAtividadesDaParticipacao($id: ID!, $atividades: [ID!]!) {
  item: atualizarAtividadesParticipacao(etiquetaId: $id, atividadeIds: $atividades) { id }
}`
export const ALTERAR_SENHA = gql`mutation AtualizarSenha($atual: String!, $nova: String!) { item: alterarMinhaSenha(senhaAtual: $atual, novaSenha: $nova) }`
