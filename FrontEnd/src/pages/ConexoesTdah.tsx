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
import type { FormEvent } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";

import {
  ApiError,
  desconectarDoResponsavel,
  obterResponsavelConectado,
  solicitarConexao,
} from "../services/api.ts";
import type {
  ResponsavelConectado,
  SolicitacaoEnviada,
} from "../services/api.ts";

export function ConexoesTdah() {

  const [menuAberto, setMenuAberto] = useState(false);

  const navigate = useNavigate();

  const [responsavel, setResponsavel] = useState<ResponsavelConectado | null>(
    null,
  );
  const [solicitacao, setSolicitacao] = useState<SolicitacaoEnviada | null>(
    null,
  );
  const [carregando, setCarregando] = useState(true);
  const [codigo, setCodigo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [desfazendo, setDesfazendo] = useState(false);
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

  const carregar = useCallback(
    async (silencioso = false) => {
      try {
        const dados = await obterResponsavelConectado();

        setResponsavel(dados.responsavel);
        setSolicitacao(dados.solicitacao);

        if (silencioso) {
          setMensagem("");
        }
      } catch (e) {
        if (!silencioso || (e instanceof ApiError && e.status === 401)) {
          tratarErro(e);
        }
      } finally {
        setCarregando(false);
      }
    },
    [tratarErro],
  );

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => {
    if (solicitacao?.status !== "pendente") return;

    const intervalo = setInterval(() => {
      if (document.visibilityState === "visible") {
        carregar(true);
      }
    }, 15000);

    return () => clearInterval(intervalo);
  }, [solicitacao?.status, carregar]);

  useEffect(() => {
    const aoVoltarParaAba = () => {
      if (document.visibilityState === "visible") {
        carregar(true);
      }
    };

    document.addEventListener("visibilitychange", aoVoltarParaAba);

    return () =>
      document.removeEventListener("visibilitychange", aoVoltarParaAba);
  }, [carregar]);

  const enviarSolicitacao = async (evento: FormEvent) => {
    evento.preventDefault();

    const codigoLimpo = codigo.trim().toUpperCase();

    if (!codigoLimpo) {
      setErro("Informe o código de conexão.");
      return;
    }

    setErro("");
    setMensagem("");
    setEnviando(true);

    try {
      const resposta = await solicitarConexao(codigoLimpo);

      setMensagem(resposta.mensagem);
      setCodigo("");
      await carregar();
    } catch (e) {
      tratarErro(e);
    } finally {
      setEnviando(false);
    }
  };

  const verificarConexao = async () => {
    setErro("");
    setMensagem("");
    await carregar();
  };

  const desfazerConexao = async () => {
    const confirmado = window.confirm(
      "Ao desfazer a conexão, as tarefas que seu responsável criou para você serão apagadas. Deseja continuar?",
    );

    if (!confirmado) return;

    setErro("");
    setMensagem("");
    setDesfazendo(true);

    try {
      const resposta = await desconectarDoResponsavel();

      setMensagem(resposta.mensagem);
    } catch (e) {
      tratarErro(e);
    } finally {
      await carregar();
      setDesfazendo(false);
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
      to="/RestritaTDAH"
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
            <h2>Conexão</h2>

            <p>Conecte-se ao seu responsável para receber suas tarefas.</p>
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

          {carregando ? (
            <section className="conexoes-card">
              <p>Carregando...</p>
            </section>
          ) : responsavel ? (
            <section className="conexoes-card">
              <h3>Seu responsável</h3>

              <ul className="conexoes-lista">
                <li>
                  <div className="conexoes-info">
                    <strong>{responsavel.nome}</strong>

                    <small>{responsavel.email}</small>
                  </div>

                  <div className="conexoes-acoes">
                    <button
                      type="button"
                      className="conexoes-secundario"
                      disabled={desfazendo}
                      onClick={desfazerConexao}
                    >
                      Desfazer conexão
                    </button>
                  </div>
                </li>
              </ul>
            </section>
          ) : (
            <section className="conexoes-card">
              <h3>Conectar ao responsável</h3>

              <p>Você não possui conexão com o responsável.</p>

              <p>
                Peça o código de conexão ao seu responsável e informe-o abaixo.
              </p>

              <form
                className="conexoes-formulario"
                onSubmit={enviarSolicitacao}
              >
                <input
                  type="text"
                  value={codigo}
                  onChange={(evento) => setCodigo(evento.target.value)}
                  placeholder="Código de conexão"
                  aria-label="Código de conexão"
                  maxLength={12}
                  autoCapitalize="characters"
                />

                <button type="submit" disabled={enviando}>
                  {enviando ? "Enviando..." : "Enviar solicitação"}
                </button>
              </form>

              {solicitacao && (
                <div
                  className={
                    solicitacao.status === "pendente"
                      ? "conexoes-aguardando"
                      : "conexoes-recusada"
                  }
                >
                  <p>
                    {solicitacao.status === "pendente"
                      ? `Solicitação enviada para ${solicitacao.responsavel_nome}. Aguardando aprovação.`
                      : `${solicitacao.responsavel_nome} recusou sua solicitação. Você pode enviar o código novamente.`}
                  </p>

                  {solicitacao.status === "pendente" && (
                    <button
                      type="button"
                      className="conexoes-secundario"
                      onClick={verificarConexao}
                    >
                      Verificar agora
                    </button>
                  )}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}