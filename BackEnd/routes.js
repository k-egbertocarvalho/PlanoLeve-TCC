import { Router } from "express";

import {
    register,
    login,
    me,
    updateProfile,
    updatePassword,
    deleteAccount
} from "./controllers/authController.js";

import {
    listTasks,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask
} from "./controllers/taskController.js";

import {
    listarNotificacoes,
    contarNotificacoesNaoLidas,
    marcarNotificacaoComoLida,
    marcarTodasNotificacoesComoLidas
} from "./controllers/notificacaoController.js";

import {
    createManagedUser,
    listManagedUsers,
    getManagedUser,
    updateManagedUser,
    deleteManagedUser
} from "./controllers/profissionalController.js";

import { authMiddleware } from "./middlewares/authMiddleware.js";
import { responsavelMiddleware } from "./middlewares/responsavelMiddleware.js";
import {
    obterCodigoConexao,
    solicitarConexao,
    listarSolicitacoesConexao,
    aprovarSolicitacaoConexao,
    recusarSolicitacaoConexao,
    listarUsuariosConectados,
    desconectarUsuario,
    desconectarDoResponsavel,
    obterResponsavelConectado
} from "./controllers/conexaoController.js";

import { bloquearTdahMiddleware } from "./middlewares/bloquearTdahMiddleware.js";

const routes = Router();

// AUTENTICAÇÃO

routes.post("/api/auth/register", register);

routes.post("/api/auth/login", login);

routes.get(
    "/api/auth/me",
    authMiddleware,
    me
);

// USUÁRIO LOGADO

routes.patch(
    "/api/users/me",
    authMiddleware,
    updateProfile
);

routes.patch(
    "/api/users/me/password",
    authMiddleware,
    updatePassword
);

routes.delete(
    "/api/users/me",
    authMiddleware,
    deleteAccount
);


// PROFISSIONAL

routes.post(
    "/api/profissional/usuarios",
    authMiddleware,
    responsavelMiddleware,
    createManagedUser
);

routes.get(
    "/api/profissional/usuarios",
    authMiddleware,
    responsavelMiddleware,
    listManagedUsers
);

routes.get(
    "/api/profissional/usuarios/:id",
    authMiddleware,
    responsavelMiddleware,
    getManagedUser
);

routes.patch(
    "/api/profissional/usuarios/:id",
    authMiddleware,
    responsavelMiddleware,
    updateManagedUser
);

routes.delete(
    "/api/profissional/usuarios/:id",
    authMiddleware,
    responsavelMiddleware,
    deleteManagedUser
);

// TAREFAS

routes.get(
    "/api/tasks",
    authMiddleware,
    listTasks
);

routes.post(
    "/api/tasks",
    authMiddleware,
    bloquearTdahMiddleware,
    createTask
);

routes.patch(
    "/api/tasks/:id",
    authMiddleware,
    bloquearTdahMiddleware,
    updateTask
);

routes.patch(
    "/api/tasks/:id/status",
    authMiddleware,
    updateTaskStatus
);

routes.delete(
    "/api/tasks/:id",
    authMiddleware,
    bloquearTdahMiddleware,
    deleteTask
);

routes.get(
    "/api/conexao/codigo",
    authMiddleware,
    responsavelMiddleware,
    obterCodigoConexao
);

routes.post(
    "/api/conexao/solicitar",
    authMiddleware,
    solicitarConexao
);

routes.get(
    "/api/conexao/solicitacoes",
    authMiddleware,
    responsavelMiddleware,
    listarSolicitacoesConexao
);

routes.patch(
    "/api/conexao/solicitacoes/:id/aprovar",
    authMiddleware,
    responsavelMiddleware,
    aprovarSolicitacaoConexao
);

routes.patch(
    "/api/conexao/solicitacoes/:id/recusar",
    authMiddleware,
    responsavelMiddleware,
    recusarSolicitacaoConexao
);

routes.get(
    "/api/conexao/usuarios",
    authMiddleware,
    responsavelMiddleware,
    listarUsuariosConectados
);

routes.delete(
    "/api/conexao/usuarios/:id",
    authMiddleware,
    responsavelMiddleware,
    desconectarUsuario
);

routes.delete(
    "/api/conexao/responsavel",
    authMiddleware,
    desconectarDoResponsavel
);

routes.get(
    "/api/conexao/responsavel",
    authMiddleware,
    obterResponsavelConectado
);

// NOTIFICAÇÕES

routes.get(
    "/api/notificacoes",
    authMiddleware,
    listarNotificacoes
);

routes.get(
    "/api/notificacoes/contagem",
    authMiddleware,
    contarNotificacoesNaoLidas
);

routes.patch(
    "/api/notificacoes/lidas",
    authMiddleware,
    marcarTodasNotificacoesComoLidas
);

routes.patch(
    "/api/notificacoes/:id/lida",
    authMiddleware,
    marcarNotificacaoComoLida
);

export default routes;
