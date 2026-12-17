import "../css/Restrita.css";
import "../css/Conexoes.css";

import {
  House,
  LayoutDashboard,
  Settings,
  Users,
  Menu,
  X,
} from "lucide-react";

import { useCallback, useEffect, useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";

import {
  ApiError,
  aprovarSolicitacao,
  desconectarUsuario,
  listarSolicitacoesConexao,
  listarUsuariosConectados,
  obterCodigoConexao,
  recusarSolicitacao,
} from "../services/api.ts";
import type {
  SolicitacaoConexao,
  UsuarioConectado,
} from "../services/api.ts";

const formatarData = (data: string) =>
  new Date(data).toLocaleDateString("pt-BR");

export function Conexoes() {

  const [menuAberto, setMenuAberto] = useState(false);

  const navigate = useNavigate();

  const [codigo, setCodigo] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [solicitacoes, setSolicitacoes] = useState<SolicitacaoConexao[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioConectado[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [acaoEmAndamento, setAcaoEmAndamento] = useState<number | null>(null);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const tratarErro = useCallback(
    (e: unknown) => {
      if (e instanceof ApiError && e.status === 401) {
        navigate("/Login");
        return;
      }

      setErro(e instanceof Error ? e.message : "Erro inesperado");
    },
    [navigate],
  );

  const carregarDados = useCallback(async () => {
    try {
      const [dadosCodigo, dadosSolicitacoes, dadosUsuarios] =
        await Promise.all([
          obterCodigoConexao(),
          listarSolicitacoesConexao(),
          listarUsuariosConectados(),
        ]);

      setCodigo(dadosCodigo.codigo);
      setSolicitacoes(dadosSolicitacoes);
      setUsuarios(dadosUsuarios);
    } catch (e) {
      tratarErro(e);
    } finally {
      setCarregando(false);
    }
  }, [tratarErro]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const copiarCodigo = async () => {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setErro("Não foi possível copiar. Selecione o código e copie manualmente.");
    }
  };

  const responderSolicitacao = async (
    id: number,
    acao: "aprovar" | "recusar",
  ) => {
    setErro("");
    setMensagem("");
    setAcaoEmAndamento(id);

    try {
      const resposta =
        acao === "aprovar"
          ? await aprovarSolicitacao(id)
          : await recusarSolicitacao(id);

      setMensagem(resposta.mensagem);
    } catch (e) {
      tratarErro(e);
    } finally {
      await carregarDados();
      setAcaoEmAndamento(null);
    }
  };

  const desconectar = async (usuario: UsuarioConectado) => {
    const confirmado = window.confirm(
      `Desconectar ${usuario.nome}? As tarefas que você criou para este usuário serão apagadas.`,
    );

    if (!confirmado) return;

    setErro("");
    setMensagem("");
    setAcaoEmAndamento(usuario.id);

    try {
      const resposta = await desconectarUsuario(usuario.id);

      setMensagem(resposta.mensagem);
    } catch (e) {
      tratarErro(e);
    } finally {
      await carregarDados();
      setAcaoEmAndamento(null);
    }
  };

  return (
    <div className="restrita-page">
      <aside className={`Navbar-Lateral ${menuAberto ? "menu-aberto" : ""}`}>
  <div className="topo-navbar">
    <Link className="linklogo" to="/" onClick={() => setMenuAberto(false)}>
      <button id="logores">
        <span className="planol">Plano</span>
        <span className="levep">Leve</span>
      </button>
    </Link>

    <button
      type="button"
      className="menu-hamburguer"
      onClick={() => setMenuAberto(!menuAberto)}
      aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
      aria-expanded={menuAberto}
    >
      {menuAberto ? <X size={28} /> : <Menu size={28} />}
    </button>
  </div>

  <div id="Nav-Bar">
    <NavLink
      end
      to="/Restrita"
      className={({ isActive }) =>
        isActive ? "AlinhaIcon active" : "AlinhaIcon"
      }
      onClick={() => setMenuAberto(false)}
    >
      <House />
      Inicio
    </NavLink>

    <NavLink
      to="/Conexoes"
      className={({ isActive }) =>
        isActive ? "AlinhaIcon active" : "AlinhaIcon"
      }
      onClick={() => setMenuAberto(false)}
    >
      <Users />
      Conexões
    </NavLink>

    <NavLink
      to="/Dashboard"
      className={({ isActive }) =>
        isActive ? "AlinhaIcon active" : "AlinhaIcon"
      }
      onClick={() => setMenuAberto(false)}
    >
      <LayoutDashboard />
      Dashboard
    </NavLink>

    <NavLink
      to="/Config"
      className={({ isActive }) =>
        isActive ? "AlinhaIcon active" : "AlinhaIcon"
      }
      onClick={() => setMenuAberto(false)}
    >
      <Settings />
      Configurações
    </NavLink>
  </div>
</aside>

      <div id="Div2">
        <header className="calendar-header">
          <div className="header-title">
            <h2>Conexões</h2>

            <p>Conecte-se a usuários com TDAH e acompanhe as solicitações.</p>
          </div>
        </header>

        <div className="conexoes-conteudo">
          {erro && (
            <p className="conexoes-erro" role="alert">
              {erro}
            </p>
          )}

          {mensagem && (
            <p className="conexoes-sucesso" role="status">
              {mensagem}
            </p>
          )}

          <section className="conexoes-card">
            <h3>Seu código de conexão</h3>

            <p>
              Envie ou mostre este código ao usuário com TDAH. Ele vai colá-lo para pedir a conexão com você.
            </p>

            <div className="conexoes-codigo">
              <strong>{carregando ? "Carregando..." : codigo || "—"}</strong>

              <button type="button" onClick={copiarCodigo} disabled={!codigo}>
                {copiado ? "Copiado!" : "Copiar"}
              </button>
            </div>
          </section>

          <section className="conexoes-card">
            <h3>
              Solicitações pendentes <span>{solicitacoes.length}</span>
            </h3>

            {solicitacoes.length === 0 ? (
              <p className="conexoes-vazio">Nenhuma solicitação pendente.</p>
            ) : (
              <ul className="conexoes-lista">
                {solicitacoes.map((solicitacao) => (
                  <li key={solicitacao.id}>
                    <div className="conexoes-info">
                      <strong>{solicitacao.nome}</strong>

                      <small>
                        {solicitacao.email} •{" "}
                        {formatarData(solicitacao.created_at)}
                      </small>
                    </div>

                    <div className="conexoes-acoes">
                      <button
                        type="button"
                        disabled={acaoEmAndamento !== null}
                        onClick={() =>
                          responderSolicitacao(solicitacao.id, "aprovar")
                        }
                      >
                        Aprovar
                      </button>

                      <button
                        type="button"
                        className="conexoes-secundario"
                        disabled={acaoEmAndamento !== null}
                        onClick={() =>
                          responderSolicitacao(solicitacao.id, "recusar")
                        }
                      >
                        Recusar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="conexoes-card">
            <h3>
              Usuários conectados <span>{usuarios.length}</span>
            </h3>

            {usuarios.length === 0 ? (
              <p className="conexoes-vazio">
                Você ainda não possui usuários conectados.
              </p>
            ) : (
              <ul className="conexoes-lista">
                {usuarios.map((usuario) => (
                  <li key={usuario.id}>
                    <div className="conexoes-info">
                      <strong>{usuario.nome}</strong>

                      <small>{usuario.email}</small>
                    </div>

                    <div className="conexoes-acoes">
                      <button
                        type="button"
                        className="conexoes-secundario"
                        disabled={acaoEmAndamento !== null}
                        onClick={() => desconectar(usuario)}
                      >
                        Desconectar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}