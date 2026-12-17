import db from "../database.js";

import { criarNotificacaoSegura } from "./notificacaoController.js";

export async function listTasks(req, res) {
    try {
        const { date, usuario_id } = req.query;
        let usuarioAlvoId = req.userId;

        if (usuario_id !== undefined && Number(usuario_id) !== Number(req.userId)) {
            const alvoId = Number(usuario_id);

            if (!Number.isInteger(alvoId) || alvoId <= 0) {
                return res.status(400).json({
                    erro: "Usuário inválido"
                });
            }

            const responsavel = await db("usuarios")
                .where({
                    id: req.userId,
                    tipo: "responsavel"
                })
                .first("id");

            if (!responsavel) {
                return res.status(403).json({
                    erro: "Apenas responsáveis podem ver tarefas de outros usuários"
                });
            }

            const conectado = await db("usuarios")
                .where({
                    id: alvoId,
                    tipo: "tdah",
                    profissional_id: req.userId
                })
                .first("id");

            if (!conectado) {
                return res.status(404).json({
                    erro: "Usuário não encontrado ou não conectado a você"
                });
            }

            usuarioAlvoId = conectado.id;
        }

        let query = db("tarefas")
            .where({ usuario_id: usuarioAlvoId })
            .select(
                "id",
                "data as date",
                "label",
                "horario as time",
                "concluida as checked",
                "color",
                "criado_por"
            )
            .orderBy("data")
            .orderBy("horario");

        if (date) {
            query = query.andWhere("data", date);
        }

        const tarefas = await query;

        return res.json(tarefas);
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ erro: "Erro ao buscar tarefas" });
    }
}

export async function createTask(req, res) {
    try {
        const { date, label, time, color = "purple", usuario_id } = req.body;

        if (!date || !label) {
            return res.status(400).json({
                erro: "Data e nome da tarefa são obrigatórios"
            });
        }

        let destinatarioId = req.userId;
        let nomeResponsavel = null;

        if (usuario_id !== undefined && Number(usuario_id) !== Number(req.userId)) {
            const destinoId = Number(usuario_id);

            if (!Number.isInteger(destinoId) || destinoId <= 0) {
                return res.status(400).json({
                    erro: "Usuário de destino inválido"
                });
            }

            const responsavel = await db("usuarios")
                .where({
                    id: req.userId,
                    tipo: "responsavel"
                })
                .first("id", "nome");

            if (!responsavel) {
                return res.status(403).json({
                    erro: "Apenas responsáveis podem criar tarefas para outros usuários"
                });
            }

            nomeResponsavel = responsavel.nome;

            const destinatario = await db("usuarios")
                .where({
                    id: destinoId,
                    tipo: "tdah",
                    profissional_id: req.userId
                })
                .first("id");

            if (!destinatario) {
                return res.status(404).json({
                    erro: "Usuário não encontrado ou não conectado a você"
                });
            }

            destinatarioId = destinatario.id;
        }

        const [tarefa] = await db("tarefas")
            .insert({
                usuario_id: destinatarioId,
                criado_por: req.userId,
                data: date,
                label: label.trim(),
                horario: time || "00:00",
                concluida: false,
                color
            })
            .returning([
                "id",
                "usuario_id",
                "criado_por",
                "data",
                "label",
                "horario",
                "concluida",
                "color"
            ]);

        if (Number(tarefa.usuario_id) !== Number(req.userId)) {
            await criarNotificacaoSegura({
                usuarioId: tarefa.usuario_id,
                remetenteId: req.userId,
                tipo: "nova_tarefa",
                mensagem: `${nomeResponsavel} criou uma nova tarefa para você: ${tarefa.label}`,
                link: "/RestritaTDAH"
            });
        }

        return res.status(201).json({
            id: tarefa.id,
            usuario_id: tarefa.usuario_id,
            criado_por: tarefa.criado_por,
            date: tarefa.data,
            label: tarefa.label,
            time: tarefa.horario,
            checked: tarefa.concluida,
            color: tarefa.color
        });
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ erro: "Erro ao criar tarefa" });
    }
}

function condicaoCriadorDaTarefa(userId) {
    return function () {
        this.where("criado_por", userId).andWhere(function () {
            this.whereRaw("usuario_id = criado_por").orWhereIn(
                "usuario_id",
                db("usuarios")
                    .select("id")
                    .where({ profissional_id: userId })
            );
        });
    };
}

export async function updateTask(req, res) {
    try {
        const tarefaId = Number(req.params.id);

        if (!Number.isInteger(tarefaId) || tarefaId <= 0) {
            return res.status(400).json({ erro: "ID da tarefa inválido" });
        }

        const { label, time, date, color } = req.body;

        const dados = {};

        if (label !== undefined) dados.label = label.trim();
        if (time !== undefined) dados.horario = time;
        if (date !== undefined) dados.data = date;
        if (color !== undefined) dados.color = color;

        dados.updated_at = db.fn.now();

        const [tarefa] = await db("tarefas")
            .where({ id: tarefaId })
            .andWhere(condicaoCriadorDaTarefa(req.userId))
            .update(dados)
            .returning([
                "id",
                "data",
                "label",
                "horario",
                "concluida",
                "color"
            ]);

        if (!tarefa) {
            return res.status(404).json({ erro: "Tarefa não encontrada" });
        }

        return res.json(tarefa);
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ erro: "Erro ao editar tarefa" });
    }
}

export async function updateTaskStatus(req, res) {
    try {
        const tarefaId = Number(req.params.id);

        if (!Number.isInteger(tarefaId) || tarefaId <= 0) {
            return res.status(400).json({ erro: "ID da tarefa inválido" });
        }

        const { checked } = req.body;

        const [tarefa] = await db("tarefas")
            .where({
                id: tarefaId,
                usuario_id: req.userId
            })
            .update({
                concluida: Boolean(checked),
                updated_at: db.fn.now()
            })
            .returning([
                "id",
                "data",
                "label",
                "horario",
                "concluida",
                "color"
            ]);

        if (!tarefa) {
            return res.status(404).json({ erro: "Tarefa não encontrada" });
        }

        return res.json(tarefa);
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ erro: "Erro ao atualizar tarefa" });
    }
}

export async function deleteTask(req, res) {
    try {
        const tarefaId = Number(req.params.id);

        if (!Number.isInteger(tarefaId) || tarefaId <= 0) {
            return res.status(400).json({ erro: "ID da tarefa inválido" });
        }

        const apagadas = await db("tarefas")
            .where({ id: tarefaId })
            .andWhere(condicaoCriadorDaTarefa(req.userId))
            .del();

        if (!apagadas) {
            return res.status(404).json({ erro: "Tarefa não encontrada" });
        }

        return res.status(204).send();
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ erro: "Erro ao excluir tarefa" });
    }
}