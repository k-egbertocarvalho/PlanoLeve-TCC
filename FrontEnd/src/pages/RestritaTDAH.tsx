import "../css/Restrita.css";
import "../css/Conexoes.css";
import "../css/RestritaTDAH.css";

import {
  ChevronLeft,
  ChevronRight,
  House,
  LayoutDashboard,
  Settings,
  Users,
  Menu,
  X,
} from "lucide-react";

import { useCallback, useEffect, useMemo, useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";

import {
  ApiError,
  atualizarStatusTarefa,
  listarMinhasTarefas,
  obterResponsavelConectado,
} from "../services/api.ts";
import type { Tarefa } from "../services/api.ts";
import { Notificacoes } from "../components/Notificacoes.tsx";

const weekdays = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

const monthFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
});

const dateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const startOfMonth = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), 1);

const rotuloDoDia = (chave: string) => {
  const data = new Date(`${chave}T00:00:00`);

  return `${weekdays[data.getDay()]}, ${data.getDate()} de ${
    monthFormatter.format(data).split(" de ")[0]
  }`;
};

function normalizarTarefa(tarefa: Tarefa): Tarefa {
  return {
    ...tarefa,
    date: String(tarefa.date).slice(0, 10),
    time: String(tarefa.time).slice(0, 5),
  };
}

export function RestritaTDAH() {
  const navigate = useNavigate();

  const [menuAberto, setMenuAberto] = useState(false);

  const hoje = dateKey(new Date());

  const [conectado, setConectado] = useState(false);
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [atualizandoId, setAtualizandoId] = useState<number | null>(null);
  const [diaSelecionado, setDiaSelecionado] = useState<string | null>(null);
  const [mesAtual, setMesAtual] = useState(startOfMonth(new Date()));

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
        const { responsavel } = await obterResponsavelConectado();

        if (!responsavel) {
          setConectado(false);
          setTarefas([]);
        } else {
          const dados = await listarMinhasTarefas();

          setConectado(true);
          setTarefas(dados.map(normalizarTarefa));
        }

        setErro("");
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
    const atualizar = () => {
      if (document.visibilityState === "visible") {
        carregar(true);
      }
    };

    const intervalo = setInterval(atualizar, 30000);

    document.addEventListener("visibilitychange", atualizar);

    return () => {
      clearInterval(intervalo);
      document.removeEventListener("visibilitychange", atualizar);
    };
  }, [carregar]);

  const tarefasPorDia = useMemo(() => {
    return tarefas.reduce<Record<string, Tarefa[]>>((acc, tarefa) => {
      if (!acc[tarefa.date]) {
        acc[tarefa.date] = [];
      }

      acc[tarefa.date].push(tarefa);

      return acc;
    }, {});
  }, [tarefas]);

  const diaAutomatico = useMemo(() => {
    if (tarefasPorDia[hoje]) return hoje;

    const futuros = Object.keys(tarefasPorDia)
      .filter((dia) => dia > hoje)
      .sort();

    return futuros[0] ?? null;
  }, [tarefasPorDia, hoje]);

  const diaExibido = diaSelecionado ?? diaAutomatico ?? hoje;
  const tarefasDoDia = tarefasPorDia[diaExibido] ?? [];

  let titulo: string;

  if (diaExibido === hoje) {
    titulo = `Hoje • ${rotuloDoDia(hoje)}`;
  } else if (diaSelecionado) {
    titulo = rotuloDoDia(diaExibido);
  } else {
    titulo = `Próximo dia com tarefas • ${rotuloDoDia(diaExibido)}`;
  }

  const diasDoCalendario = useMemo(() => {
    const primeiroDia = startOfMonth(mesAtual);
    const primeiraCelula = new Date(primeiroDia);

    primeiraCelula.setDate(primeiraCelula.getDate() - primeiroDia.getDay());

    return Array.from({ length: 42 }, (_, indice) => {
      const data = new Date(primeiraCelula);

      data.setDate(primeiraCelula.getDate() + indice);

      return {
        data,
        chave: dateKey(data),
        doMesAtual: data.getMonth() === mesAtual.getMonth(),
      };
    });
  }, [mesAtual]);

  const mudarMes = (deslocamento: number) => {
    setMesAtual(
      (mes) => new Date(mes.getFullYear(), mes.getMonth() + deslocamento, 1),
    );
  };

  const voltarParaHoje = () => {
    setDiaSelecionado(null);
    setMesAtual(startOfMonth(new Date()));
  };

  const alternarTarefa = async (tarefa: Tarefa) => {
    setErro("");
    setAtualizandoId(tarefa.id);

    try {
      await atualizarStatusTarefa(tarefa.id, !tarefa.checked);

      setTarefas((atuais) =>
        atuais.map((item) =>
          item.id === tarefa.id ? { ...item, checked: !item.checked } : item,
        ),
      );
    } catch (e) {
      tratarErro(e);
    } finally {
      setAtualizandoId(null);
    }
  };

  return (
    <div className="restrita-page">
      <aside className={`Navbar-Lateral ${menuAberto ? "menu-aberto" : ""}`}>
  <div className="topo-navbar">
    <Link
      className="linklogo"
      to="/"
      onClick={() => setMenuAberto(false)}
    >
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
      Conexão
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
      Configuração
    </NavLink>
  </div>
</aside>

      <div id="Div2">
        <header className="calendar-header">
          <div className="header-title">
            <h2>Minhas tarefas</h2>

            <p>Veja as tarefas que seu responsável criou para você.</p>
          </div>

          <div className="header-actions">
            <Notificacoes />

            {localStorage.getItem("planoLeveAvatar") ? (
              <img
                src={localStorage.getItem("planoLeveAvatar") || ""}
                alt="Foto de perfil"
                className="user-badge"
                style={{ objectFit: "cover" }}
              />
            ) : (
              <div className="user-badge"></div>
            )}

          </div>
        </header>

        <div className="conexoes-conteudo">
          {erro && (
            <p className="conexoes-erro" role="alert">
              {erro}
            </p>
          )}

          {carregando ? (
            <section className="conexoes-card">
              <p>Carregando...</p>
            </section>
          ) : !conectado ? (
            <section className="conexoes-card">
              <h3>Sem conexão</h3>

              <p>Você não possui conexão com o responsável.</p>

              <Link className="tdah-link-botao" to="/Conexoes">
                Conectar ao responsável
              </Link>
            </section>
          ) : tarefas.length === 0 ? (
            <section className="conexoes-card">
              <p>Você não possui tarefas agora.</p>
            </section>
          ) : (
            <>
              <section className="tdah-secao">
                <div className="tasks-panel">
                  <div className="tdah-cabecalho">
                    <h3>
                      {titulo}
                      <span>{tarefasDoDia.length}</span>
                    </h3>

                    {diaSelecionado && (
                      <button type="button" onClick={voltarParaHoje}>
                        Voltar para hoje
                      </button>
                    )}
                  </div>

                  {tarefasDoDia.length > 0 ? (
                    <ul className="task-list">
                      {tarefasDoDia.map((tarefa) => (
                        <li key={tarefa.id} className="task-item">
                          <div className="task-left">
                            <input
                              type="checkbox"
                              checked={tarefa.checked}
                              disabled={atualizandoId === tarefa.id}
                              onChange={() => alternarTarefa(tarefa)}
                              aria-label={`Marcar "${tarefa.label}" como concluída`}
                            />

                            <span className={tarefa.checked ? "done" : ""}>
                              {tarefa.label}
                            </span>
                          </div>

                          <div className="task-right">
                            <span>{tarefa.time}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="tdah-vazio">Nenhuma tarefa para este dia.</p>
                  )}
                </div>
              </section>

              <section className="calendar-card">
                <div className="calendar-toolbar">
                  <div className="month-nav">
                    <button
                      className="nav-button"
                      type="button"
                      aria-label="Mês anterior"
                      onClick={() => mudarMes(-1)}
                    >
                      <ChevronLeft />
                    </button>

                    <button
                      className="nav-button"
                      type="button"
                      aria-label="Próximo mês"
                      onClick={() => mudarMes(1)}
                    >
                      <ChevronRight />
                    </button>
                  </div>

                  <h3>{monthFormatter.format(mesAtual)}</h3>
                </div>

                <div className="calendar-weekdays">
                  <span>Dom</span>
                  <span>Seg</span>
                  <span>Ter</span>
                  <span>Qua</span>
                  <span>Qui</span>
                  <span>Sex</span>
                  <span>Sáb</span>
                </div>

                <div className="calendar-grid">
                  {diasDoCalendario.map(({ data, chave, doMesAtual }) => {
                    const tarefasDoDiaCelula = tarefasPorDia[chave] ?? [];
                    const visiveis = tarefasDoDiaCelula.slice(0, 2);

                    return (
                      <button
                        key={chave}
                        type="button"
                        className={`date-cell ${!doMesAtual ? "muted" : ""} ${
                          diaExibido === chave ? "selected" : ""
                        }`}
                        onClick={() => {
                          setDiaSelecionado(chave);

                          if (!doMesAtual) {
                            setMesAtual(startOfMonth(data));
                          }
                        }}
                      >
                        <span className="date-number">{data.getDate()}</span>

                        {visiveis.map((tarefa) => (
                          <span
                            key={tarefa.id}
                            className={`event-pill ${tarefa.color}`}
                          >
                            <span>{tarefa.label}</span>

                            <small>{tarefa.time}</small>
                          </span>
                        ))}

                        {tarefasDoDiaCelula.length > 2 && (
                          <span className="more-events">
                            +{tarefasDoDiaCelula.length - 2}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}