import db from "../database.js";

export async function bloquearTdahMiddleware(req, res, next) {
    try {
        const usuario = await db("usuarios")
            .where({ id: req.userId })
            .select("tipo")
            .first();

        if (!usuario) {
            return res.status(404).json({
                erro: "Usuário não encontrado"
            });
        }

        if (usuario.tipo === "tdah") {
            return res.status(403).json({
                erro: "Usuários com TDAH não podem criar, editar ou excluir tarefas"
            });
        }

        next();

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao verificar permissão"
        });
    }
}