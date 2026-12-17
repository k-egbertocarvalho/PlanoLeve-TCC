import db from "../database.js";


export async function responsavelMiddleware(req, res, next) {
    try {
        const usuario = await db("usuarios")
            .where({
                id: req.userId
            })
            .select(
                "id",
                "tipo"
            )
            .first();


        if (!usuario) {
            return res.status(404).json({
                erro: "Usuário não encontrado"
            });
        }


        if (usuario.tipo !== "responsavel") {
            return res.status(403).json({
                erro: "Acesso permitido apenas para responsáveis"
            });
        }


        next();

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao validar responsável"
        });
    }
}
