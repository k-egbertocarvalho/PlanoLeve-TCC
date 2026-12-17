import bcrypt from "bcrypt";
import db from "../database.js";

//

export async function createManagedUser(req, res) {
    try {
        const {
            nome,
            email,
            senha
        } = req.body;


        if (!nome || !email || !senha) {
            return res.status(400).json({
                erro: "Nome, email e senha são obrigatórios"
            });
        }


        if (senha.length < 8) {
            return res.status(400).json({
                erro: "A senha deve ter pelo menos 8 caracteres"
            });
        }


        const emailNormalizado = email
            .trim()
            .toLowerCase();


        const usuarioExistente = await db("usuarios")
            .where({
                email: emailNormalizado
            })
            .first();


        if (usuarioExistente) {
            return res.status(409).json({
                erro: "Este email já está cadastrado"
            });
        }


        const senhaHash = await bcrypt.hash(
            senha,
            10
        );


        const [usuario] = await db("usuarios")
            .insert({
                nome: nome.trim(),
                email: emailNormalizado,
                senha_hash: senhaHash,
                tipo: "usuario",
                profissional_id: req.userId
            })
            .returning([
                "id",
                "nome",
                "email",
                "tipo",
                "profissional_id",
                "created_at"
            ]);


        return res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso",
            usuario
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao cadastrar usuário"
        });
    }
}


//

export async function listManagedUsers(req, res) {
    try {
        const usuarios = await db("usuarios")
            .where({
                profissional_id: req.userId,
                tipo: "usuario"
            })
            .select(
                "id",
                "nome",
                "email",
                "tipo",
                "profissional_id",
                "created_at"
            )
            .orderBy("nome", "asc");


        return res.json(usuarios);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao listar usuários"
        });
    }
}

//

export async function getManagedUser(req, res) {
    try {
        const { id } = req.params;


        const usuario = await db("usuarios")
            .where({
                id,
                profissional_id: req.userId,
                tipo: "usuario"
            })
            .select(
                "id",
                "nome",
                "email",
                "tipo",
                "profissional_id",
                "created_at"
            )
            .first();


        if (!usuario) {
            return res.status(404).json({
                erro: "Usuário não encontrado"
            });
        }


        return res.json(usuario);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao buscar usuário"
        });
    }
}

//

export async function updateManagedUser(req, res) {
    try {
        const { id } = req.params;

        const {
            nome,
            email,
            senha
        } = req.body;


        const usuario = await db("usuarios")
            .where({
                id,
                profissional_id: req.userId,
                tipo: "usuario"
            })
            .first();


        if (!usuario) {
            return res.status(404).json({
                erro: "Usuário não encontrado"
            });
        }


        const dadosAtualizacao = {};


        if (nome !== undefined) {
            if (!nome.trim()) {
                return res.status(400).json({
                    erro: "Nome inválido"
                });
            }

            dadosAtualizacao.nome = nome.trim();
        }


        if (email !== undefined) {
            const emailNormalizado = email
                .trim()
                .toLowerCase();


            if (!emailNormalizado) {
                return res.status(400).json({
                    erro: "Email inválido"
                });
            }


            const emailEmUso = await db("usuarios")
                .where({
                    email: emailNormalizado
                })
                .whereNot({
                    id: usuario.id
                })
                .first();


            if (emailEmUso) {
                return res.status(409).json({
                    erro: "Este email já está sendo utilizado"
                });
            }


            dadosAtualizacao.email = emailNormalizado;
        }


        if (senha !== undefined) {
            if (senha.length < 8) {
                return res.status(400).json({
                    erro: "A senha deve ter pelo menos 8 caracteres"
                });
            }


            dadosAtualizacao.senha_hash = await bcrypt.hash(
                senha,
                10
            );
        }


        if (Object.keys(dadosAtualizacao).length === 0) {
            return res.status(400).json({
                erro: "Nenhum dado foi informado para atualização"
            });
        }


        const [usuarioAtualizado] = await db("usuarios")
            .where({
                id: usuario.id
            })
            .update(dadosAtualizacao)
            .returning([
                "id",
                "nome",
                "email",
                "tipo",
                "profissional_id",
                "created_at"
            ]);


        return res.json({
            mensagem: "Usuário atualizado com sucesso",
            usuario: usuarioAtualizado
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao atualizar usuário"
        });
    }
}

//

export async function deleteManagedUser(req, res) {
    try {
        const { id } = req.params;


        const usuario = await db("usuarios")
            .where({
                id,
                profissional_id: req.userId,
                tipo: "usuario"
            })
            .first();


        if (!usuario) {
            return res.status(404).json({
                erro: "Usuário não encontrado"
            });
        }


        await db("usuarios")
            .where({
                id: usuario.id
            })
            .del();


        return res.json({
            mensagem: "Usuário excluído com sucesso"
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao excluir usuário"
        });
    }
}