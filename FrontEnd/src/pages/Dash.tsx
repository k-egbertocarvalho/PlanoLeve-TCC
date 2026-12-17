import { useEffect, useState } from "react";
import "../css/Dash.css";

import {
    House,
    LayoutDashboard,
    Settings,
    Users,
    Clipboard,
    Play,
    Pause,
    RotateCcw,
    CheckCircle2,
    Menu,
    X
} from "lucide-react";

import { Link, NavLink } from "react-router-dom";

import { Carregamento } from "../components/Carregamento.tsx";

// URL do backend
const API_URL = "https://plano-leve-backend.onrender.com";

interface Usuario {
    id: number;
    nome: string;
    email?: string;
    tipo: string;
}

interface Tarefa {
    id: number;
    date: string;
    label: string;
    time: string;
    checked: boolean;
    color?: string;
}

function obterDataAtual() {
    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

function alterarData(data: string, dias: number) {
    const [ano, mes, dia] = data.split("-").map(Number);

    const novaData = new Date(Date.UTC(ano, mes - 1, dia));

    novaData.setUTCDate(novaData.getUTCDate() + dias);

    return novaData.toISOString().slice(0, 10);
}

function formatarTempo(segundos: number) {
    const minutos = Math.floor(segundos / 60);
    const restante = segundos % 60;

    return `${String(minutos).padStart(2, "0")}:${String(restante).padStart(2, "0")}`;
}

function normalizarTarefas(dados: any): Tarefa[] {
    const lista = Array.isArray(dados)
        ? dados
        : dados.tarefas || dados.tasks || [];

    return lista.map((tarefa: any) => ({
        id: tarefa.id,
        date: String(tarefa.date || tarefa.data || "").slice(0, 10),
        label: tarefa.label || tarefa.nome || "",
        time: tarefa.time || tarefa.horario || "",
        checked: Boolean(
            tarefa.checked ?? tarefa.concluida ?? false
        ),
        color: tarefa.color
    }));
}

function calcularOfensiva(tarefas: Tarefa[]) {

    const tarefasPorDia: Record<string, Tarefa[]> = {};

    tarefas.forEach((tarefa) => {

        if (!tarefa.date) return;

        if (!tarefasPorDia[tarefa.date]) {
            tarefasPorDia[tarefa.date] = [];
        }

        tarefasPorDia[tarefa.date].push(tarefa);

    });

    function cumpriuMeta(data: string) {

        const tarefasDoDia = tarefasPorDia[data];

        if (!tarefasDoDia || tarefasDoDia.length === 0) {
            return false;
        }

        return tarefasDoDia.every((tarefa) => tarefa.checked);

    }

    const hoje = obterDataAtual();

    let dataVerificada = hoje;

    if (!cumpriuMeta(hoje)) {
        dataVerificada = alterarData(hoje, -1);
    }

    let sequencia = 0;

    while (cumpriuMeta(dataVerificada)) {

        sequencia++;

        dataVerificada = alterarData(dataVerificada, -1);

    }

    return sequencia;
}

export function Dashboard() {
    
    const [menuAberto, setMenuAberto] = useState(false);
    
    const [usuario, setUsuario] = useState<Usuario | null>(null);

    const [usuariosConectados, setUsuariosConectados] =
        useState<Usuario[]>([]);

    const [usuarioSelecionado, setUsuarioSelecionado] =
        useState<number | null>(null);

    const [tarefas, setTarefas] = useState<Tarefa[]>([]);

    const [carregando, setCarregando] = useState(true);

    const [erro, setErro] = useState("");

    const [modo, setModo] = useState<"foco" | "pausa">("foco");

    const [segundos, setSegundos] = useState(25 * 60);

    const [executando, setExecutando] = useState(false);

    const [mensagemTimer, setMensagemTimer] = useState("");

    const token = localStorage.getItem("token");

    useEffect(() => {

        async function carregarUsuario() {

            try {

                const resposta = await fetch(
                    `${API_URL}/api/auth/me`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!resposta.ok) {
                    throw new Error("Não foi possível carregar o usuário.");
                }

                const dados = await resposta.json();

                const perfil = dados.usuario || dados;

                setUsuario({
                    id: perfil.id,
                    nome: perfil.nome,
                    email: perfil.email,
                    tipo: perfil.tipo
                });

            } catch (erro) {

                console.error("Erro ao carregar usuário:", erro);

                setErro("Não foi possível carregar seu perfil.");

            } finally {

                setCarregando(false);

            }
        }

        if (token) {
            carregarUsuario();
        } else {
            setErro("Você precisa fazer login novamente.");
            setCarregando(false);
        }

    }, []);

    useEffect(() => {

        async function carregarConexoes() {

            try {

                const resposta = await fetch(
                    `${API_URL}/api/conexao/usuarios`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!resposta.ok) {
                    throw new Error("Erro ao buscar usuários conectados.");
                }

                const dados = await resposta.json();

                const lista = Array.isArray(dados)
                    ? dados
                    : dados.usuarios ||
                      dados.usuariosConectados ||
                      dados.dados ||
                      [];

                setUsuariosConectados(lista);

                if (lista.length > 0) {
                    setUsuarioSelecionado(lista[0].id);
                }

            } catch (erro) {

                console.error("Erro nas conexões:", erro);

                setErro("Não foi possível carregar os usuários conectados.");

            }
        }

        if (usuario?.tipo === "responsavel") {
            carregarConexoes();
        }

    }, [usuario]);

    useEffect(() => {

        async function carregarTarefas() {

            try {

                let url = `${API_URL}/api/tasks`;

                if (
                    usuario?.tipo === "responsavel" &&
                    usuarioSelecionado !== null
                ) {
                    url += `?usuario_id=${usuarioSelecionado}`;
                }

                const resposta = await fetch(url, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (!resposta.ok) {
                    throw new Error("Erro ao carregar tarefas.");
                }

                const dados = await resposta.json();

                setTarefas(normalizarTarefas(dados));

            } catch (erro) {

                console.error("Erro ao carregar tarefas:", erro);

                setTarefas([]);

            }
        }

        if (
            usuario?.tipo === "tdah" ||
            (
                usuario?.tipo === "responsavel" &&
                usuarioSelecionado !== null
            )
        ) {
            carregarTarefas();
        }

    }, [usuario, usuarioSelecionado]);

    useEffect(() => {

        if (!executando) return;

        const intervalo = setInterval(() => {

            setSegundos((tempoAtual) => {

                if (tempoAtual <= 1) {

                    setExecutando(false);

                    if (modo === "foco") {

                        setModo("pausa");
                        setMensagemTimer("Tempo de foco encerrado! Hora de descansar.");

                        return 5 * 60;

                    } else {

                        setModo("foco");
                        setMensagemTimer("Pausa encerrada! Vamos voltar ao foco.");

                        return 25 * 60;

                    }
                }

                return tempoAtual - 1;

            });

        }, 1000);

        return () => clearInterval(intervalo);

    }, [executando, modo]);

    function iniciarTimer() {

        setMensagemTimer("");
        setExecutando(true);

    }

    function pausarTimer() {

        setExecutando(false);

    }

    function reiniciarTimer() {

        setExecutando(false);

        setModo("foco");

        setSegundos(25 * 60);

        setMensagemTimer("");

    }

    function selecionarUsuario(id: number) {

        setUsuarioSelecionado(id);

    }

    const hoje = obterDataAtual();

    const tarefasHoje = tarefas.filter(
        (tarefa) => tarefa.date === hoje
    );

    const tarefasConcluidas = tarefasHoje.filter(
        (tarefa) => tarefa.checked
    );

    const ofensiva = calcularOfensiva(tarefas);

    const progressoOfensiva = tarefasHoje.length > 0
    ? tarefasConcluidas.length / tarefasHoje.length * 100
    : 0;

    const nomeUsuarioSelecionado = usuariosConectados.find(
        (u) => u.id === usuarioSelecionado
    )?.nome;

        if (carregando) {
        return <Carregamento />;
    }

    if (erro && !usuario) {
        return <p>{erro}</p>;
    }

    return (
        <>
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
            to={
                usuario?.tipo === "tdah"
                    ? "/RestritaTDAH"
                    : "/Restrita"
            }
            className={({ isActive }) =>
                isActive ? "AlinhaIcon active" : "AlinhaIcon"
            }
            onClick={() => setMenuAberto(false)}
        >
            <House />
            Início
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

            <header className="Header">

                <nav>

                    <div className="headerTitle">

                        <h1>
                            Olá, {usuario?.nome || "Usuário"}!
                        </h1>

                    </div>

                    <h4>
                        {usuario?.tipo === "tdah"
                            ? "Acompanhe seu progresso e mantenha o foco nas suas atividades."
                            : "Acompanhe as atividades dos usuários conectados."
                        }
                    </h4>

                    {/* DASHBOARD TDAH */}

                    {usuario?.tipo === "tdah" && (

                        <>

                            <div id="Div-1">

                                                               {/* TAREFAS DO DIA */}

                                <div className="panel">

                                    <h4>
                                        Tarefas de hoje
                                    </h4>

                                    <div className="card-panel card-tarefas card-tarefas-tdah">

                                        {tarefasHoje.length === 0 ? (

                                            <p className="dashboard-empty">
                                                Nenhuma tarefa cadastrada para hoje.
                                            </p>

                                        ) : (

                                            <ul className="task-list">

                                                {tarefasHoje.map((tarefa) => (

                                                    <li key={tarefa.id}>

                                                        <span
                                                            className={
                                                                tarefa.checked
                                                                    ? "task-checkbox checked"
                                                                    : "task-checkbox"
                                                            }
                                                        />

                                                        <span className="task-text">
                                                            {tarefa.label}
                                                        </span>

                                                        <span className="task-time">
                                                            {tarefa.time}
                                                        </span>

                                                    </li>

                                                ))}

                                            </ul>

                                        )}

                                        <div className="task-summary">

                                            <CheckCircle2 />

                                            <span>
                                                {tarefasConcluidas.length} de {tarefasHoje.length} concluídas
                                            </span>

                                        </div>

                                    </div>

                                </div>

                                {/* OFENSIVA */}

                                <div className="panel">

                                    <h4>
                                        Sua ofensiva
                                    </h4>

                                    <fieldset className="card-panel sequence-panel">

                                        <div className="sequence-top">

                                            <div className="sequence-value">
                                                {ofensiva}
                                            </div>

                                            <div className="sequence-emoji">
                                                🔥
                                            </div>

                                        </div>

                                        <p className="sequence-label">
                                            {ofensiva === 1
                                                ? "dia seguido"
                                                : "dias seguidos"
                                            }
                                        </p>

                                        <p className="sequence-note">
                                            {tarefasHoje.length > 0 &&
tarefasConcluidas.length === tarefasHoje.length
    ? "Todas as tarefas concluídas! Meta alcançada!"
    : "Conclua todas as tarefas para manter sua ofensiva."
}
                                        </p>

                                        <div className="streak-progress">

                                            <div className="streak-progress-bar">

                                                <div
                                                    className="streak-progress-fill"
                                                    style={{
                                                        width: `${progressoOfensiva}%`
                                                    }}
                                                />

                                            </div>

                                            <span>
                                                {tarefasConcluidas.length}/{tarefasHoje.length} tarefas
                                            </span>

                                        </div>

                                    </fieldset>

                                </div>

                            </div>

                            <div id="Div-2">

                                {/* POMODORO */}

                                <div className="panel-2">

                                    <h4>
                                        Cronômetro Pomodoro
                                    </h4>

                                    <fieldset className="card-panel timer-panel">

                                        <div className="timer-mode">

                                            {modo === "foco"
                                                ? "Hora de focar"
                                                : "Hora de descansar"
                                            }

                                        </div>

                                        <div className="timer-value">
                                            {formatarTempo(segundos)}
                                        </div>

                                        <p className="timer-description">
                                            {modo === "foco"
                                                ? "Concentre-se em uma atividade por 25 minutos."
                                                : "Faça uma pausa de 5 minutos."
                                            }
                                        </p>

                                        <div className="timer-actions">

                                            {!executando ? (

                                                <button
                                                    className="timer-button"
                                                    onClick={iniciarTimer}
                                                >
                                                    <Play size={18} />
                                                    Iniciar
                                                </button>

                                            ) : (

                                                <button
                                                    className="timer-button"
                                                    onClick={pausarTimer}
                                                >
                                                    <Pause size={18} />
                                                    Pausar
                                                </button>

                                            )}

                                            <button
                                                className="timer-reset"
                                                onClick={reiniciarTimer}
                                                title="Reiniciar cronômetro"
                                            >
                                                <RotateCcw size={19} />
                                            </button>

                                        </div>

                                        {mensagemTimer && (

                                            <p className="timer-message">
                                                {mensagemTimer}
                                            </p>

                                        )}

                                    </fieldset>

                                </div>

                            </div>

                        </>

                    )}

                                        {/* DASHBOARD RESPONSÁVEL */}

                    {usuario?.tipo === "responsavel" && (

                        <div id="Div-1">

                            <div className="panel">

                                <h4>
                                    Usuários conectados
                                </h4>

                                <fieldset className="card-panel">

                                    {usuariosConectados.length === 0 ? (

                                        <p className="dashboard-empty">
                                            Você ainda não possui usuários conectados.
                                        </p>

                                    ) : (

                                        <div className="connected-users">

                                            {usuariosConectados.map((u) => (

                                                <button
                                                    key={u.id}
                                                    className={
                                                        usuarioSelecionado === u.id
                                                            ? "connected-user selected"
                                                            : "connected-user"
                                                    }
                                                    onClick={() => selecionarUsuario(u.id)}
                                                >

                                                    <Users size={18} />

                                                    <span>
                                                        {u.nome}
                                                    </span>

                                                </button>

                                            ))}

                                        </div>

                                    )}

                                </fieldset>

                            </div>

                            <div className="panel">

                                <h4>
                                    Acompanhamento
                                </h4>

                                <fieldset className="card-panel acompanhamento-panel card-tarefas">

                                    {usuarioSelecionado !== null ? (

                                        <>

                                            <div className="mini-card">

                                                <div className="mini-card-icon blue">
                                                    <Clipboard />
                                                </div>

                                                <div>

                                                    <p className="mini-card-label">
                                                        Usuário selecionado
                                                    </p>

                                                    <p className="mini-card-title">
                                                        {nomeUsuarioSelecionado || "Usuário"}
                                                    </p>

                                                </div>

                                            </div>

                                            <p className="acompanhamento-subtitulo">
                                                Tarefas de hoje
                                            </p>

                                            <div className="acompanhamento-lista">

                                                {tarefasHoje.length === 0 ? (

                                                    <p className="dashboard-empty">
                                                        Nenhuma tarefa cadastrada para hoje.
                                                    </p>

                                                ) : (

                                                    <ul className="task-list">

                                                        {tarefasHoje.map((tarefa) => (

                                                            <li key={tarefa.id}>

                                                                <span
                                                                    className={
                                                                        tarefa.checked
                                                                            ? "task-checkbox checked"
                                                                            : "task-checkbox"
                                                                    }
                                                                />

                                                                <span className="task-text">
                                                                    {tarefa.label}
                                                                </span>

                                                                <span className="task-time">
                                                                    {tarefa.time}
                                                                </span>

                                                            </li>

                                                        ))}

                                                    </ul>

                                                )}

                                            </div>

                                            <p className="task-summary acompanhamento-resumo">

                                                <CheckCircle2 />

                                                <span>
                                                    {tarefasConcluidas.length} de {tarefasHoje.length} tarefas concluídas
                                                </span>

                                            </p>

                                        </>

                                    ) : (

                                        <p className="dashboard-empty">
                                            Selecione um usuário conectado.
                                        </p>

                                    )}

                                </fieldset>

                            </div>

                        </div>

                    )}

                </nav>

            </header>
        </>
    );
}