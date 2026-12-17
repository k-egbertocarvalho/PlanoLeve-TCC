import "../css/Notificacoes.css";

import { Bell } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  contarNotificacoesNaoLidas,
  listarNotificacoes,
  marcarNotificacaoComoLida,
  marcarTodasNotificacoesComoLidas,
} from "../services/api.ts";
import type { Notificacao } from "../services/api.ts";

const LIMITE = 20;
const INTERVALO_MS = 30000;

const formatadorData = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

export function Notificacoes() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);

  const [aberto, setAberto] = useState(false);
  const [naoLidas, setNaoLidas] = useState(0);
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [temMais, setTemMais] = useState(false);
  const [erro, setErro] = useState("");

  const atualizarContagem = useCallback(async () => {
    try {
      const { nao_lidas } = await contarNotificacoesNaoLidas();
      setNaoLidas(nao_lidas);
    } catch (e) {
      console.error("Erro ao contar notificações:", e);
    }
  }, []);

  const carregarLista = useCallback(async () => {
    setCarregando(true);
    setErro("");

    try {
      const dados = await listarNotificacoes(LIMITE);
      setNotificacoes(dados);
      setTemMais(dados.length === LIMITE);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar notificações");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    atualizarContagem();

    const atualizar = () => {
      if (document.visibilityState === "visible") {
        atualizarContagem();
      }
    };

    const intervalo = setInterval(atualizar, INTERVALO_MS);

    document.addEventListener("visibilitychange", atualizar);

    return () => {
      clearInterval(intervalo);
      document.removeEventListener("visibilitychange", atualizar);
    };
  }, [atualizarContagem]);

  useEffect(() => {
    if (!aberto) return;

    const aoClicarFora = (evento: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(evento.target as Node)
      ) {
        setAberto(false);
      }
    };

    const aoApertarTecla = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        setAberto(false);
      }
    };

    document.addEventListener("mousedown", aoClicarFora);
    document.addEventListener("keydown", aoApertarTecla);

    return () => {
      document.removeEventListener("mousedown", aoClicarFora);
      document.removeEventListener("keydown", aoApertarTecla);
    };
  }, [aberto]);

  const alternarPainel = () => {
    const vaiAbrir = !aberto;

    setAberto(vaiAbrir);

    if (vaiAbrir) {
      carregarLista();
      atualizarContagem();
    }
  };

  const carregarMais = async () => {
    const ultima = notificacoes[notificacoes.length - 1];

    if (!ultima) return;

    setCarregandoMais(true);

    try {
      const dados = await listarNotificacoes(LIMITE, ultima.id);
      setNotificacoes((atuais) => [...atuais, ...dados]);
      setTemMais(dados.length === LIMITE);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar notificações");
    } finally {
      setCarregandoMais(false);
    }
  };

  const abrirNotificacao = async (notificacao: Notificacao) => {
    if (!notificacao.lida) {
      try {
        await marcarNotificacaoComoLida(notificacao.id);

        setNotificacoes((atuais) =>
          atuais.map((item) =>
            item.id === notificacao.id ? { ...item, lida: true } : item,
          ),
        );

        setNaoLidas((atual) => Math.max(0, atual - 1));
      } catch (e) {
        console.error("Erro ao marcar notificação como lida:", e);
      }
    }

    setAberto(false);

    if (notificacao.link) {
      navigate(notificacao.link);
    }
  };

  const marcarTodas = async () => {
    try {
      await marcarTodasNotificacoesComoLidas();

      setNotificacoes((atuais) =>
        atuais.map((item) => ({ ...item, lida: true })),
      );

      setNaoLidas(0);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao marcar como lidas");
    }
  };

  return (
    <div className="notif-container" ref={containerRef}>
      <button
        type="button"
        className="notif-sino"
        onClick={alternarPainel}
        aria-label={
          naoLidas > 0 ? `Notificações, ${naoLidas} não lidas` : "Notificações"
        }
        aria-expanded={aberto}
      >
        <Bell />

        {naoLidas > 0 && (
          <span className="notif-contador">
            {naoLidas > 99 ? "99+" : naoLidas}
          </span>
        )}
      </button>

      {aberto && (
        <div className="notif-painel" role="dialog" aria-label="Notificações">
          <div className="notif-topo">
            <h4>Notificações</h4>

            {naoLidas > 0 && (
              <button
                type="button"
                className="notif-marcar-todas"
                onClick={marcarTodas}
              >
                Marcar todas como lidas
              </button>
            )}
          </div>

          {erro && (
            <p className="notif-erro" role="alert">
              {erro}
            </p>
          )}

          {carregando ? (
            <p className="notif-vazio">Carregando...</p>
          ) : notificacoes.length === 0 ? (
            <p className="notif-vazio">Você ainda não tem notificações.</p>
          ) : (
            <>
              <ul className="notif-lista">
                {notificacoes.map((notificacao) => (
                  <li key={notificacao.id}>
                    <button
                      type="button"
                      className={`notif-item ${
                        notificacao.lida ? "" : "nao-lida"
                      }`}
                      onClick={() => abrirNotificacao(notificacao)}
                    >
                      <span className="notif-mensagem">
                        {notificacao.mensagem}
                      </span>

                      <small>
                        {formatadorData.format(new Date(notificacao.created_at))}
                      </small>
                    </button>
                  </li>
                ))}
              </ul>

              {temMais && (
                <button
                  type="button"
                  className="notif-mais"
                  onClick={carregarMais}
                  disabled={carregandoMais}
                >
                  {carregandoMais ? "Carregando..." : "Carregar anteriores"}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}