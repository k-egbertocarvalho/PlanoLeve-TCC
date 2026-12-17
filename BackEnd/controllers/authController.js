import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "../database.js";


function gerarToken(usuario) {
    return jwt.sign(
        {
            email: usuario.email,
            tipo: usuario.tipo
        },
        process.env.JWT_SECRET,
        {
            subject: String(usuario.id),
            expiresIn: "1d"
        }
    );
}


// CADASTRO
export async function register(req, res) {
    try {
        const {
            nome,
            email,
            senha,
            tipo
        } = req.body;

        console.log("Dados recebidos:", req.body);
        console.log("Tipo recebido:", tipo);
        console.log("Tipo normalizado:", tipo?.trim().toLowerCase());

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


        const tipoConta = tipo
            ? tipo.trim().toLowerCase()
            : "responsavel";


        if (!["responsavel", "tdah"].includes(tipoConta)) {
            return res.status(400).json({
                erro: "Tipo de conta inválido"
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
                tipo: tipoConta,
                profissional_id: null
            })
            .returning([
                "id",
                "nome",
                "email",
                "tipo",
                "profissional_id",
                "created_at"
            ]);


        const token = gerarToken(usuario);


        return res.status(201).json({
            usuario,
            token
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro interno do servidor"
        });
    }
}


// LOGIN
export async function login(req, res) {
    try {
        const {
            email,
            senha
        } = req.body;


        if (!email || !senha) {
            return res.status(400).json({
                erro: "Email e senha são obrigatórios"
            });
        }


        const usuario = await db("usuarios")
            .where({
                email: email
                    .trim()
                    .toLowerCase()
            })
            .first();


        if (!usuario) {
            return res.status(401).json({
                erro: "Email ou senha inválidos"
            });
        }


        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha_hash
        );


        if (!senhaCorreta) {
            return res.status(401).json({
                erro: "Email ou senha inválidos"
            });
        }


        const token = gerarToken(usuario);


        return res.json({
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                tipo: usuario.tipo,
                profissional_id: usuario.profissional_id
            },
            token
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro interno do servidor"
        });
    }
}


// PERFIL
export async function me(req, res) {
    try {
        const usuario = await db("usuarios")
            .where({
                id: req.userId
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
            erro: "Erro interno do servidor"
        });
    }
}


// EDITAR NOME E EMAIL
export async function updateProfile(req, res) {
    try {
        const {
            nome,
            email
        } = req.body;


        if (!nome || !email) {
            return res.status(400).json({
                erro: "Nome e email são obrigatórios"
            });
        }


        const emailNormalizado = email
            .trim()
            .toLowerCase();


        const emailEmUso = await db("usuarios")
            .where({
                email: emailNormalizado
            })
            .whereNot({
                id: req.userId
            })
            .first();


        if (emailEmUso) {
            return res.status(409).json({
                erro: "Este email já está sendo utilizado"
            });
        }


        const [usuario] = await db("usuarios")
            .where({
                id: req.userId
            })
            .update({
                nome: nome.trim(),
                email: emailNormalizado
            })
            .returning([
                "id",
                "nome",
                "email",
                "tipo",
                "profissional_id",
                "created_at"
            ]);


        if (!usuario) {
            return res.status(404).json({
                erro: "Usuário não encontrado"
            });
        }


        return res.json({
            mensagem: "Perfil atualizado com sucesso",
            usuario
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao atualizar perfil"
        });
    }
}


// ALTERAR SENHA
export async function updatePassword(req, res) {
    try {
        const {
            senhaAtual,
            novaSenha
        } = req.body;


        if (!senhaAtual || !novaSenha) {
            return res.status(400).json({
                erro: "Senha atual e nova senha são obrigatórias"
            });
        }


        if (novaSenha.length < 8) {
            return res.status(400).json({
                erro: "A nova senha deve ter pelo menos 8 caracteres"
            });
        }


        const usuario = await db("usuarios")
            .where({
                id: req.userId
            })
            .first();


        if (!usuario) {
            return res.status(404).json({
                erro: "Usuário não encontrado"
            });
        }


        const senhaCorreta = await bcrypt.compare(
            senhaAtual,
            usuario.senha_hash
        );


        if (!senhaCorreta) {
            return res.status(401).json({
                erro: "Senha atual incorreta"
            });
        }


        const mesmaSenha = await bcrypt.compare(
            novaSenha,
            usuario.senha_hash
        );


        if (mesmaSenha) {
            return res.status(400).json({
                erro: "A nova senha deve ser diferente da senha atual"
            });
        }


        const novaSenhaHash = await bcrypt.hash(
            novaSenha,
            10
        );


        await db("usuarios")
            .where({
                id: req.userId
            })
            .update({
                senha_hash: novaSenhaHash
            });


        return res.json({
            mensagem: "Senha alterada com sucesso"
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao alterar senha"
        });
    }
}


// EXCLUIR CONTA
export async function deleteAccount(req, res) {
    try {
        const {
            senha
        } = req.body;


        if (!senha) {
            return res.status(400).json({
                erro: "Informe sua senha para excluir a conta"
            });
        }


        const usuario = await db("usuarios")
            .where({
                id: req.userId
            })
            .first();


        if (!usuario) {
            return res.status(404).json({
                erro: "Usuário não encontrado"
            });
        }


        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha_hash
        );


        if (!senhaCorreta) {
            return res.status(401).json({
                erro: "Senha incorreta"
            });
        }


        await db("usuarios")
            .where({
                id: req.userId
            })
            .del();


        return res.json({
            mensagem: "Conta excluída com sucesso"
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao excluir conta"
        });
    }
}
