import "../css/Restrita.css";
import "../css/Conexoes.css";

import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  House,
  LayoutDashboard,
  Plus,
  Settings,
  Users,
  Menu,
  X
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import { NavLink, Link } from "react-router-dom";

import { listarUsuariosConectados } from "../services/api.ts";
import type { UsuarioConectado } from "../services/api.ts";
import { Notificacoes } from "../components/Notificacoes.tsx";

type Task = {
  id: number;
  date: string;
  label: string;
  time: string;
  checked: boolean;
  color: "orange" | "green" | "blue" | "purple";
};

const initialTasks: Task[] = [];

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

function normalizeTask(task: Task): Task {
  return {
    ...task,
    date: String(task.date).slice(0, 10),
    time: String(task.time).slice(0, 5),
  };
}

export function HomeRestrita() {

  const [menuAberto, setMenuAberto] = useState(false);

  const today = new Date();

  const [selectedDate, setSelectedDate] = useState(dateKey(today));
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(today));

  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const [newTaskLabel, setNewTaskLabel] = useState("");
  const [newTaskTime, setNewTaskTime] = useState("00:00");

  const [showTaskForm, setShowTaskForm] = useState(false);

  const [openTaskMenuId, setOpenTaskMenuId] = useState<number | null>(null);

  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);

  const [editTaskLabel, setEditTaskLabel] = useState("");
  const [editTaskTime, setEditTaskTime] = useState("00:00");

  const token = localStorage.getItem("token");

  const [usuarios, setUsuarios] = useState<UsuarioConectado[]>([]);

  const [usuarioSelecionadoId, setUsuarioSelecionadoId] = useState<
    number | null
  >(null);

  // CARREGAR USUÁRIOS CONECTADOS
  useEffect(() => {
    async function carregarUsuarios() {
      try {
        setUsuarios(await listarUsuariosConectados());
      } catch (erro) {
        console.error("Erro ao carregar usuários conectados:", erro);
      }
    }

    carregarUsuarios();
  }, []);

  // CARREGAR TAREFAS DO BACKEND
  useEffect(() => {
    let cancelado = false;

    async function carregarTarefas() {

      if (!token) {
        console.error("Token não encontrado");
        return;
      }

      // Não busca tarefas enquanto nenhum usuário estiver selecionado
      if (!usuarioSelecionadoId) {
        setTasks([]);
        return;
      }

      try {
        const filtro = `?usuario_id=${usuarioSelecionadoId}`;

        const response = await fetch(
          `https://plano-leve-backend.onrender.com/api/tasks${filtro}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          console.error("Erro ao carregar tarefas");
          return;
        }

        const data = await response.json();

        if (cancelado) return;

        const tarefasNormalizadas = data.map((task: Task) =>
          normalizeTask(task),
        );

        setTasks(tarefasNormalizadas);

      } catch (erro) {
        console.error("Erro ao conectar com o backend:", erro);
      }
    }

    carregarTarefas();

    return () => {
      cancelado = true;
    };

  }, [token, usuarioSelecionadoId]);

  // TROCAR USUÁRIO SELECIONADO
  const trocarUsuario = (valor: string) => {
    setTasks([]);
    setShowTaskForm(false);
    setEditingTaskId(null);
    setOpenTaskMenuId(null);

    setUsuarioSelecionadoId(valor ? Number(valor) : null);
  };

  // ORGANIZAR TAREFAS POR DATA
  const dayTasksMap = useMemo(() => {
    return tasks.reduce<Record<string, Task[]>>((acc, task) => {

      if (!acc[task.date]) {
        acc[task.date] = [];
      }

      acc[task.date].push(task);

      return acc;

    }, {});
  }, [tasks]);

  // DIAS DO CALENDÁRIO
  const calendarDays = useMemo(() => {

    const firstDay = startOfMonth(currentMonth);

    const firstCell = new Date(firstDay);

    firstCell.setDate(firstCell.getDate() - firstDay.getDay());

    return Array.from({ length: 42 }, (_, index) => {

      const date = new Date(firstCell);

      date.setDate(firstCell.getDate() + index);

      return {
        date,
        key: dateKey(date),
        isCurrentMonth: date.getMonth() === currentMonth.getMonth(),
      };

    });

  }, [currentMonth]);

  const selectedTasks = dayTasksMap[selectedDate] ?? [];

  // CONCLUIR / DESMARCAR TAREFA
  const toggleTask = async (id: number) => {

    const tarefa = tasks.find((task) => task.id === id);

    if (!tarefa || !token) return;

    try {

      const response = await fetch(
        `https://plano-leve-backend.onrender.com/api/tasks/${id}/status`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            checked: !tarefa.checked,
          }),
        },
      );

      if (!response.ok) {
        console.error("Erro ao atualizar tarefa");
        return;
      }

      setTasks((current) =>
        current.map((task) =>
          task.id === id
            ? {
                ...task,
                checked: !task.checked,
              }
            : task,
        ),
      );

    } catch (erro) {
      console.error(erro);
    }
  };

  // VERIFICAR SE PODE ABRIR O FORMULÁRIO
  const abrirFormularioTarefa = () => {

    if (!usuarioSelecionadoId) {
      alert("Selecione ou conecte um usuário antes de adicionar tarefas.");
      return;
    }

    const hoje = dateKey(new Date());

    if (selectedDate < hoje) {
      alert("Não é possível criar tarefas em dias anteriores.");
      return;
    }

    setShowTaskForm(true);
  };

  // CRIAR TAREFA
  const addTask = async () => {

    const label = newTaskLabel.trim();

    if (!usuarioSelecionadoId) {
      alert("Selecione ou conecte um usuário antes de criar uma tarefa.");
      return;
    }

    const hoje = dateKey(new Date());

    if (selectedDate < hoje) {
      alert("Não é possível criar tarefas em dias anteriores.");
      setShowTaskForm(false);
      return;
    }

    if (!label || !token) return;

    try {

      const response = await fetch(
        "https://plano-leve-backend.onrender.com/api/tasks",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            date: selectedDate,
            label,
            time: newTaskTime || "00:00",
            color: "purple",
            usuario_id: usuarioSelecionadoId,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.erro || "Erro ao criar tarefa");
        return;
      }

      const tarefa = normalizeTask(data);

      setTasks((current) => [...current, tarefa]);

      setNewTaskLabel("");
      setNewTaskTime("00:00");
      setShowTaskForm(false);

    } catch (erro) {
      console.error(erro);
      alert("Erro ao criar tarefa");
    }
  };

  // INICIAR EDIÇÃO DE TAREFA
  const startEditingTask = (task: Task) => {

    setEditingTaskId(task.id);

    setEditTaskLabel(task.label);

    setEditTaskTime(task.time.slice(0, 5));

    setOpenTaskMenuId(null);
  };

  // EDITAR TAREFA
  const saveTaskEdit = async () => {

    const label = editTaskLabel.trim();

    if (!label || editingTaskId === null || !token) {
      return;
    }

    try {

      const response = await fetch(
        `https://plano-leve-backend.onrender.com/api/tasks/${editingTaskId}`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            label,
            time: editTaskTime || "00:00",
          }),
        },
      );

      if (!response.ok) {
        console.error("Erro ao editar tarefa");
        return;
      }

      setTasks((current) =>
        current.map((task) =>
          task.id === editingTaskId
            ? {
                ...task,
                label,
                time: editTaskTime || "00:00",
              }
            : task,
        ),
      );

      setEditingTaskId(null);

    } catch (erro) {
      console.error(erro);
    }
  };

  // EXCLUIR TAREFA
  const deleteTask = async (id: number) => {

    if (!token) return;

    try {

      const response = await fetch(
        `https://plano-leve-backend.onrender.com/api/tasks/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        console.error("Erro ao excluir tarefa");
        return;
      }

      setTasks((current) => current.filter((task) => task.id !== id));

      setOpenTaskMenuId(null);

    } catch (erro) {
      console.error(erro);
    }
  };

  // TÍTULO DA AGENDA
  const agendaHeading = useMemo(() => {

    const date = new Date(`${selectedDate}T00:00:00`);

    return `${weekdays[date.getDay()]}, ${date.getDate()} de ${
      monthFormatter.format(date).split(" de ")[0]
    }`;

  }, [selectedDate]);

  // ALTERAR MÊS
  const changeMonth = (offset: number) => {

    setCurrentMonth(
      (month) => new Date(month.getFullYear(), month.getMonth() + offset, 1),
    );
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
            <h2>Calendário</h2>
            <p>Visualize e organize suas tarefas e rotinas.</p>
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

        <section className="usuario-seletor">

          <label>
            <span>Tarefas de</span>

            <select
              value={usuarioSelecionadoId ?? ""}
              onChange={(event) => trocarUsuario(event.target.value)}
            >
              <option value="">Selecionar usuário</option>

              {usuarios.map((usuario) => (
                <option key={usuario.id} value={usuario.id}>
                  {usuario.nome}
                </option>
              ))}

            </select>
          </label>

          {usuarios.length === 0 && (
            <small>
              Você ainda não possui usuários conectados.{" "}
              <Link to="/Conexoes">Conectar</Link>
            </small>
          )}

        </section>

        {/* CALENDÁRIO E TAREFAS */}
        {!usuarioSelecionadoId ? (

          <div className="calendario-bloqueado">
            <Users size={40} />

            <h3>Selecione ou conecte um usuário</h3>

            <p>
              Para visualizar o calendário e gerenciar tarefas,
              primeiro selecione ou conecte um usuário.
            </p>
          </div>

        ) : (

          <>

            <section className="calendar-card">

              <div className="calendar-toolbar">

                <div className="month-nav">

                  <button
                    className="nav-button"
                    type="button"
                    aria-label="Mês anterior"
                    onClick={() => changeMonth(-1)}
                  >
                    <ChevronLeft />
                  </button>

                  <button
                    className="nav-button"
                    type="button"
                    aria-label="Próximo mês"
                    onClick={() => changeMonth(1)}
                  >
                    <ChevronRight />
                  </button>

                </div>

                <h3>{monthFormatter.format(currentMonth)}</h3>

                <label className="date-selector" aria-label="Selecionar data">

                  <span>Ir para</span>

                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(event) => {

                      const nextDate = event.target.value;

                      if (!nextDate) return;

                      setSelectedDate(nextDate);

                      setCurrentMonth(
                        startOfMonth(new Date(`${nextDate}T00:00:00`)),
                      );

                    }}
                  />

                </label>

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

                {calendarDays.map(({ date, key, isCurrentMonth }) => {

                  const tasksForDay = dayTasksMap[key] ?? [];

                  const visibleTasks = tasksForDay.slice(0, 2);

                  return (
                    <button
                      key={key}
                      type="button"
                      className={`date-cell ${!isCurrentMonth ? "muted" : ""} ${
                        selectedDate === key ? "selected" : ""
                      }`}
                      onClick={() => {

                        // Continua permitindo selecionar datas anteriores
                        setSelectedDate(key);

                        if (!isCurrentMonth) {
                          setCurrentMonth(startOfMonth(date));
                        }

                      }}
                    >

                      <span className="date-number">
                        {date.getDate()}
                      </span>

                      {visibleTasks.map((task) => (
                        <span
                          key={task.id}
                          className={`event-pill ${task.color}`}
                        >
                          <span>{task.label}</span>
                          <small>{task.time}</small>
                        </span>
                      ))}

                      {tasksForDay.length > 2 && (
                        <span className="more-events">
                          +{tasksForDay.length - 2}
                        </span>
                      )}

                    </button>
                  );

                })}

              </div>

            </section>

            <section className="bottom-panels">

              <div className="tasks-panel">

                <h3>
                  Adicionar Tarefas
                  <span>{selectedTasks.length}</span>
                </h3>

                {selectedTasks.length > 0 ? (

                  <ul className="task-list">

                    {selectedTasks.map((task) => (

                      <li key={task.id} className="task-item">

                        {editingTaskId === task.id ? (

                          <div className="edit-task-form">

                            <input
                              type="text"
                              value={editTaskLabel}
                              onChange={(event) =>
                                setEditTaskLabel(event.target.value)
                              }
                              aria-label="Nome da tarefa"
                            />

                            <input
                              type="time"
                              value={editTaskTime}
                              onChange={(event) =>
                                setEditTaskTime(event.target.value)
                              }
                              aria-label="Horário da tarefa"
                            />

                            <button
                              type="button"
                              className="save-edit-button"
                              onClick={saveTaskEdit}
                            >
                              Salvar
                            </button>

                            <button
                              type="button"
                              className="cancel-edit-button"
                              onClick={() => setEditingTaskId(null)}
                            >
                              Cancelar
                            </button>

                          </div>

                        ) : (

                          <>

                            <div className="task-left">

                              <input
                                type="checkbox"
                                checked={task.checked}
                                disabled={usuarioSelecionadoId !== null}
                                title={
                                  usuarioSelecionadoId !== null
                                    ? "Somente o usuário pode marcar como concluída"
                                    : undefined
                                }
                                onChange={() => toggleTask(task.id)}
                              />

                              <span className={task.checked ? "done" : ""}>
                                {task.label}
                              </span>

                            </div>

                            <div className="task-right">

                              <span>{task.time}</span>

                              <div className="task-actions">

                                <button
                                  className="task-menu"
                                  type="button"
                                  aria-label="Mais opções da tarefa"
                                  aria-expanded={openTaskMenuId === task.id}
                                  onClick={() =>
                                    setOpenTaskMenuId((id) =>
                                      id === task.id ? null : task.id,
                                    )
                                  }
                                >
                                  <Ellipsis />
                                </button>

                                {openTaskMenuId === task.id && (

                                  <div className="task-dropdown">

                                    <button
                                      type="button"
                                      onClick={() => startEditingTask(task)}
                                    >
                                      Editar
                                    </button>

                                    <button
                                      type="button"
                                      className="delete-task"
                                      onClick={() => deleteTask(task.id)}
                                    >
                                      Excluir
                                    </button>

                                  </div>

                                )}

                              </div>

                            </div>

                          </>

                        )}

                      </li>

                    ))}

                  </ul>

                ) : (

                  <div className="empty-list">
                    Nenhuma tarefa para este dia.
                  </div>

                )}

                {showTaskForm && (

                  <div className="task-form">

                    <input
                      type="text"
                      value={newTaskLabel}
                      onChange={(event) =>
                        setNewTaskLabel(event.target.value)
                      }
                      placeholder="Nome da tarefa"
                    />

                    <label className="time-field">

                      <span>Hora</span>

                      <input
                        type="time"
                        value={newTaskTime}
                        onChange={(event) =>
                          setNewTaskTime(event.target.value)
                        }
                      />

                    </label>

                    <button type="button" onClick={addTask}>
                      Salvar
                    </button>

                  </div>

                )}

                <button
                  className="add-task"
                  type="button"
                  onClick={() => {

                    if (showTaskForm) {
                      setShowTaskForm(false);
                    } else {
                      abrirFormularioTarefa();
                    }

                  }}
                >
                  <Plus />
                  Adicionar tarefa
                </button>

              </div>

              <div className="agenda-panel">

                <div className="agenda-header">

                  <h3>{agendaHeading}</h3>

                  <button
                    className="new-task-button"
                    type="button"
                    onClick={abrirFormularioTarefa}
                  >
                    <Plus />
                    Nova tarefa
                  </button>

                </div>

                {selectedTasks.length > 0 ? (

                  <div className="agenda-list">

                    {selectedTasks.map((task) => (

                      <div key={task.id} className="agenda-item">

                        <span className={`agenda-dot ${task.color}`} />

                        <span>{task.label}</span>

                        <strong>{task.time}</strong>

                      </div>

                    ))}

                  </div>

                ) : (

                  <div className="empty-state">

                    <div className="empty-icon">
                      <Bell />
                    </div>

                    <h4>Nenhuma tarefa agendada</h4>

                    <p>
                      Que tal adicionar uma tarefa para manter seu dia produtivo?
                    </p>

                  </div>

                )}

              </div>

            </section>

          </>

        )}

      </div>

    </div>
  );
}