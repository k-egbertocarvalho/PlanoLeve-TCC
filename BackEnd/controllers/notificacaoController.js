import db from "../database.js";

export async function criarNotificacao(
    { usuarioId, remetenteId = null, tipo, mensagem, link = null },
    conexao = db
) {
    await conexao("notificacoes").insert({
        usuario_id: usuarioId,
        remetente_id: remetenteId,
        tipo,
        mensagem,
        link
    });
}

export async function listarNotificacoes(req, res) {
    try {
        const limite = Math.min(Math.max(Number(req.query.limite) || 20, 1), 50);
        const antesDoId = Number(req.query.antes_do_id);

        const consulta = db("notificacoes")
            .where({ usuario_id: req.userId })
            .select("id", "tipo", "mensagem", "link", "lida", "created_at")
            .orderBy("id", "desc")
            .limit(limite);

        if (Number.isInteger(antesDoId) && antesDoId > 0) {
            consulta.where("id", "<", antesDoId);
        }

        const notificacoes = await consulta;

        return res.json(notificacoes);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao listar notificações"
        });
    }
}

export async function contarNotificacoesNaoLidas(req, res) {
    try {
        const resultado = await db("notificacoes")
            .where({
                usuario_id: req.userId,
                lida: false
            })
            .count("id as total")
            .first();

        return res.json({
            nao_lidas: Number(resultado.total)
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao contar notificações não lidas"
        });
    }
}

export async function marcarNotificacaoComoLida(req, res) {
    try {
        const notificacaoId = Number(req.params.id);

        if (!Number.isInteger(notificacaoId) || notificacaoId <= 0) {
            return res.status(400).json({
                erro: "ID da notificação inválido"
            });
        }

        const linhasAtualizadas = await db("notificacoes")
            .where({
                id: notificacaoId,
                usuario_id: req.userId
            })
            .update({ lida: true });

        if (linhasAtualizadas === 0) {
            return res.status(404).json({
                erro: "Notificação não encontrada"
            });
        }

        return res.json({
            mensagem: "Notificação marcada como lida"
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao marcar notificação como lida"
        });
    }
}

export async function marcarTodasNotificacoesComoLidas(req, res) {
    try {
        await db("notificacoes")
            .where({
                usuario_id: req.userId,
                lida: false
            })
            .update({ lida: true });

        return res.json({
            mensagem: "Notificações marcadas como lidas"
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao marcar notificações como lidas"
        });
    }
}

export async function criarNotificacaoSegura(dados) {
    try {
        await criarNotificacao(dados);
    } catch (erro) {
        console.error("Erro ao criar notificação:", erro);
    }
}