export const API_URL = "https://plano-leve-backend.onrender.com";

export type TipoConta = "responsavel" | "tdah" | "usuario";

export type Usuario = {
  id: number;
  nome: string;
  email: string;
  tipo: TipoConta;
  profissional_id: number | null;
  created_at?: string;
};

export type SolicitacaoConexao = {
  id: number;
  status: "pendente" | "aprovada" | "recusada";
  created_at: string;
  usuario_id: number;
  nome: string;
  email: string;
};

export type UsuarioConectado = {
  id: number;
  nome: string;
  email: string;
  created_at: string;
};

export class ApiError extends Error {
  status: number;

  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

async function requisicao<T>(
  metodo: string,
  caminho: string,
  corpo?: unknown,
): Promise<T> {
  const token = localStorage.getItem("token");

  const resposta = await fetch(`${API_URL}${caminho}`, {
    method: metodo,
    headers: {
      ...(corpo !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
  });

  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    throw new ApiError(
      resposta.status,
      dados?.erro ?? "Erro ao comunicar com o servidor",
    );
  }

  return dados as T;
}

export const obterMeusDados = () => requisicao<Usuario>("GET", "/api/auth/me");

export const obterCodigoConexao = () =>
  requisicao<{ codigo: string }>("GET", "/api/conexao/codigo");

export const listarSolicitacoesConexao = () =>
  requisicao<SolicitacaoConexao[]>("GET", "/api/conexao/solicitacoes");

export const aprovarSolicitacao = (id: number) =>
  requisicao<{ mensagem: string }>(
    "PATCH",
    `/api/conexao/solicitacoes/${id}/aprovar`,
  );

export const recusarSolicitacao = (id: number) =>
  requisicao<{ mensagem: string }>(
    "PATCH",
    `/api/conexao/solicitacoes/${id}/recusar`,
  );

export const listarUsuariosConectados = () =>
  requisicao<UsuarioConectado[]>("GET", "/api/conexao/usuarios");

export const desconectarUsuario = (id: number) =>
  requisicao<{ mensagem: string }>("DELETE", `/api/conexao/usuarios/${id}`);

export const solicitarConexao = (codigo: string) =>
  requisicao<{ mensagem: string }>("POST", "/api/conexao/solicitar", {
    codigo,
  });

export const desconectarDoResponsavel = () =>
  requisicao<{ mensagem: string }>("DELETE", "/api/conexao/responsavel");

export type ResponsavelConectado = {
  id: number;
  nome: string;
  email: string;
};

export type SolicitacaoEnviada = {
  id: number;
  status: "pendente" | "recusada";
  created_at: string;
  responsavel_nome: string;
};

export const obterResponsavelConectado = () =>
  requisicao<{
    responsavel: ResponsavelConectado | null;
    solicitacao: SolicitacaoEnviada | null;
  }>("GET", "/api/conexao/responsavel");

  export type Tarefa = {
  id: number;
  date: string;
  label: string;
  time: string;
  checked: boolean;
  color: "orange" | "green" | "blue" | "purple";
  criado_por: number;
};

export const listarMinhasTarefas = () =>
  requisicao<Tarefa[]>("GET", "/api/tasks");

export const atualizarStatusTarefa = (id: number, checked: boolean) =>
  requisicao<{ id: number; concluida: boolean }>(
    "PATCH",
    `/api/tasks/${id}/status`,
    { checked },
  );

export type TipoNotificacao =
  | "solicitacao_conexao"
  | "conexao_aprovada"
  | "conexao_recusada"
  | "nova_tarefa"
  | "conexao_encerrada";

export type Notificacao = {
  id: number;
  tipo: TipoNotificacao;
  mensagem: string;
  link: string | null;
  lida: boolean;
  created_at: string;
};

export const listarNotificacoes = (limite = 20, antesDoId?: number) => {
  const parametros = new URLSearchParams({ limite: String(limite) });

  if (antesDoId !== undefined) {
    parametros.set("antes_do_id", String(antesDoId));
  }

  return requisicao<Notificacao[]>(
    "GET",
    `/api/notificacoes?${parametros.toString()}`,
  );
};

export const contarNotificacoesNaoLidas = () =>
  requisicao<{ nao_lidas: number }>("GET", "/api/notificacoes/contagem");

export const marcarNotificacaoComoLida = (id: number) =>
  requisicao<{ mensagem: string }>("PATCH", `/api/notificacoes/${id}/lida`);

export const marcarTodasNotificacoesComoLidas = () =>
  requisicao<{ mensagem: string }>("PATCH", "/api/notificacoes/lidas");