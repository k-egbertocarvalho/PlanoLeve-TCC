import db from "../database.js";
import crypto from "crypto";

import { criarNotificacaoSegura } from "./notificacaoController.js";

export async function obterCodigoConexao(req, res) {
    try {
        const usuario = await db("usuarios")
            .where({
                id: req.userId,
                tipo: "responsavel"
            })
            .select("id", "codigo_conexao")
            .first();

        if (!usuario) {
            return res.status(403).json({
                erro: "Acesso permitido apenas para responsáveis"
            });
        }

        const formatoValido = /^PLC\d{2}[A-Z]\d{2}[A-Z]{2}$/;

        if (usuario.codigo_conexao && formatoValido.test(usuario.codigo_conexao)) {
            return res.json({
                codigo: usuario.codigo_conexao
            });
        }

        const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        let codigo;
        let codigoExistente;

        do {
            const numero = () => crypto.randomInt(0, 10);
            const letra = () => letras[crypto.randomInt(0, letras.length)];

            codigo = `PLC${numero()}${numero()}${letra()}${numero()}${numero()}${letra()}${letra()}`;

            codigoExistente = await db("usuarios")
                .where({ codigo_conexao: codigo })
                .first("id");

        } while (codigoExistente);

        await db("usuarios")
            .where({ id: req.userId })
            .update({
                codigo_conexao: codigo
            });

        return res.json({
            codigo: codigo
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao gerar código de conexão"
        });
    }
}
export async function solicitarConexao(req, res) {
    try {
        const { codigo } = req.body;

        const usuario = await db("usuarios")
            .where({
                id: req.userId
            })
            .select(
                "id",
                "nome",
                "tipo",
                "profissional_id"
            )
            .first();

        if (!usuario) {
            return res.status(404).json({
                erro: "Usuário não encontrado"
            });
        }

        if (usuario.tipo !== "tdah") {
            return res.status(403).json({
                erro: "Acesso permitido apenas para usuários com TDAH"
            });
        }

        if (!codigo || typeof codigo !== "string") {
            return res.status(400).json({
                erro: "Informe um código de conexão válido"
            });
        }

        const codigoNormalizado = codigo.trim().toUpperCase();

        const responsavel = await db("usuarios")
            .where({
                codigo_conexao: codigoNormalizado,
                tipo: "responsavel"
            })
            .select("id")
            .first();

        if (!responsavel) {
            return res.status(404).json({
                erro: "Código de conexão inválido"
            });
        }

        if (responsavel.id === usuario.id) {
            return res.status(400).json({
                erro: "Não é possível solicitar conexão consigo mesmo"
            });
        }

        if (usuario.profissional_id) {
            return res.status(409).json({
                erro: "Você já possui um responsável conectado"
            });
        }

        const solicitacaoExistente = await db("solicitacoes_conexao")
            .where({
                responsavel_id: responsavel.id,
                usuario_id: usuario.id
            })
            .first();

        if (solicitacaoExistente) {

            if (solicitacaoExistente.status === "pendente") {
                return res.status(409).json({
                    erro: "Você já possui uma solicitação pendente para este responsável"
                });
            }

            if (solicitacaoExistente.status === "aprovada") {
                return res.status(409).json({
                    erro: "Você já está conectado a este responsável"
                });
            }

            await db("solicitacoes_conexao")
                .where({
                    id: solicitacaoExistente.id
                })
                .update({
                    status: "pendente",
                    created_at: db.fn.now()
                });

            await criarNotificacaoSegura({
                usuarioId: responsavel.id,
                remetenteId: usuario.id,
                tipo: "solicitacao_conexao",
                mensagem: `${usuario.nome} enviou uma solicitação de conexão.`,
                link: "/Conexoes"
            });

            return res.json({
                mensagem: "Solicitação enviada novamente com sucesso"
            });
        }

        await db("solicitacoes_conexao")
            .insert({
                responsavel_id: responsavel.id,
                usuario_id: usuario.id,
                status: "pendente"
            });

        await criarNotificacaoSegura({
            usuarioId: responsavel.id,
            remetenteId: usuario.id,
            tipo: "solicitacao_conexao",
            mensagem: `${usuario.nome} enviou uma solicitação de conexão.`,
            link: "/Conexoes"
        });

        return res.status(201).json({
            mensagem: "Solicitação de conexão enviada com sucesso"
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao solicitar conexão"
        });
    }
}

export async function listarSolicitacoesConexao(req, res) {
    try {
        const responsavel = await db("usuarios")
            .where({
                id: req.userId,
                tipo: "responsavel"
            })
            .select("id")
            .first();

        if (!responsavel) {
            return res.status(403).json({
                erro: "Acesso permitido apenas para responsáveis"
            });
        }

        const solicitacoes = await db("solicitacoes_conexao")
            .join(
                "usuarios",
                "solicitacoes_conexao.usuario_id",
                "usuarios.id"
            )
            .where({
                "solicitacoes_conexao.responsavel_id": req.userId,
                "solicitacoes_conexao.status": "pendente"
            })
            .select(
                "solicitacoes_conexao.id",
                "solicitacoes_conexao.status",
                "solicitacoes_conexao.created_at",
                "usuarios.id as usuario_id",
                "usuarios.nome",
                "usuarios.email"
            )
            .orderBy("solicitacoes_conexao.created_at", "desc");

        return res.json(solicitacoes);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao listar solicitações de conexão"
        });
    }
}

export async function aprovarSolicitacaoConexao(req, res) {
    try {
        const solicitacaoId = Number(req.params.id);

        if (!Number.isInteger(solicitacaoId) || solicitacaoId <= 0) {
            return res.status(400).json({
                erro: "ID da solicitação inválido"
            });
        }

        const responsavel = await db("usuarios")
            .where({ id: req.userId })
            .select("nome")
            .first();

        const resultado = await db.transaction(async (trx) => {
            const solicitacao = await trx("solicitacoes_conexao")
                .where({
                    id: solicitacaoId,
                    responsavel_id: req.userId
                })
                .forUpdate()
                .first();

            if (!solicitacao) {
                return { status: 404, erro: "Solicitação não encontrada" };
            }

            if (solicitacao.status !== "pendente") {
                return {
                    status: 409,
                    erro: "Esta solicitação não está mais pendente"
                };
            }

            const usuario = await trx("usuarios")
                .where({ id: solicitacao.usuario_id })
                .select("id", "tipo", "profissional_id")
                .forUpdate()
                .first();

            if (!usuario || usuario.tipo !== "tdah") {
                return {
                    status: 404,
                    erro: "Usuário da solicitação não encontrado"
                };
            }

            if (usuario.profissional_id) {
                return {
                    status: 409,
                    erro: "Este usuário já possui um responsável conectado"
                };
            }

            const linhasAtualizadas = await trx("usuarios")
                .where({ id: usuario.id })
                .whereNull("profissional_id")
                .update({ profissional_id: req.userId });

            if (linhasAtualizadas === 0) {
                return {
                    status: 409,
                    erro: "Este usuário já possui um responsável conectado"
                };
            }

            await trx("solicitacoes_conexao")
                .where({ id: solicitacao.id })
                .update({ status: "aprovada" });

            return {
                status: 200,
                mensagem: "Solicitação aprovada com sucesso",
                usuarioId: usuario.id
            };
        });

        if (resultado.erro) {
            return res.status(resultado.status).json({
                erro: resultado.erro
            });
        }

        await criarNotificacaoSegura({
            usuarioId: resultado.usuarioId,
            remetenteId: req.userId,
            tipo: "conexao_aprovada",
            mensagem: `${responsavel.nome} aceitou sua solicitação. A conexão foi estabelecida.`,
            link: "/Conexoes"
        });

        return res.json({
            mensagem: resultado.mensagem
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao aprovar solicitação de conexão"
        });
    }
}

export async function recusarSolicitacaoConexao(req, res) {
    try {
        const solicitacaoId = Number(req.params.id);

        if (!Number.isInteger(solicitacaoId) || solicitacaoId <= 0) {
            return res.status(400).json({
                erro: "ID da solicitação inválido"
            });
        }

        const responsavel = await db("usuarios")
            .where({ id: req.userId })
            .select("nome")
            .first();

        const solicitacaoPendente = await db("solicitacoes_conexao")
            .where({
                id: solicitacaoId,
                responsavel_id: req.userId,
                status: "pendente"
            })
            .select("usuario_id")
            .first();

        const linhasAtualizadas = await db("solicitacoes_conexao")
            .where({
                id: solicitacaoId,
                responsavel_id: req.userId,
                status: "pendente"
            })
            .update({ status: "recusada" });

        if (linhasAtualizadas === 1) {
            if (solicitacaoPendente) {
                await criarNotificacaoSegura({
                    usuarioId: solicitacaoPendente.usuario_id,
                    remetenteId: req.userId,
                    tipo: "conexao_recusada",
                    mensagem: `${responsavel.nome} recusou sua solicitação de conexão.`,
                    link: "/Conexoes"
                });
            }

            return res.json({
                mensagem: "Solicitação recusada com sucesso"
            });
        }

        const solicitacao = await db("solicitacoes_conexao")
            .where({
                id: solicitacaoId,
                responsavel_id: req.userId
            })
            .select("id")
            .first();

        if (!solicitacao) {
            return res.status(404).json({
                erro: "Solicitação não encontrada"
            });
        }

        return res.status(409).json({
            erro: "Esta solicitação não está mais pendente"
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao recusar solicitação de conexão"
        });
    }
}

export async function listarUsuariosConectados(req, res) {
    try {
        const usuarios = await db("usuarios")
            .where({
                profissional_id: req.userId,
                tipo: "tdah"
            })
            .select(
                "id",
                "nome",
                "email",
                "created_at"
            )
            .orderBy("nome", "asc");

        return res.json(usuarios);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao listar usuários conectados"
        });
    }
}

async function desfazerVinculo(trx, responsavelId, usuarioId) {
    const linhasAtualizadas = await trx("usuarios")
        .where({
            id: usuarioId,
            tipo: "tdah",
            profissional_id: responsavelId
        })
        .update({ profissional_id: null });

    if (linhasAtualizadas === 0) {
        return false;
    }

    await trx("solicitacoes_conexao")
        .where({
            responsavel_id: responsavelId,
            usuario_id: usuarioId
        })
        .del();

    await trx("tarefas")
        .where({
            usuario_id: usuarioId,
            criado_por: responsavelId
        })
        .del();

    return true;
}

export async function desconectarUsuario(req, res) {
    try {
        const usuarioId = Number(req.params.id);

        if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
            return res.status(400).json({
                erro: "ID do usuário inválido"
            });
        }

        const responsavel = await db("usuarios")
            .where({ id: req.userId })
            .select("nome")
            .first();

        const desfeito = await db.transaction((trx) =>
            desfazerVinculo(trx, req.userId, usuarioId)
        );

        if (!desfeito) {
            return res.status(404).json({
                erro: "Usuário não encontrado ou não conectado a você"
            });
        }

        await criarNotificacaoSegura({
            usuarioId: usuarioId,
            remetenteId: req.userId,
            tipo: "conexao_encerrada",
            mensagem: `${responsavel.nome} encerrou a conexão com você. As tarefas compartilhadas por esse vínculo não estão mais disponíveis.`,
            link: "/Conexoes"
        });

        return res.json({
            mensagem: "Conexão desfeita com sucesso"
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao desfazer conexão"
        });
    }
}

export async function desconectarDoResponsavel(req, res) {
    try {
        const usuario = await db("usuarios")
            .where({
                id: req.userId,
                tipo: "tdah"
            })
            .select("id", "nome", "profissional_id")
            .first();

        if (!usuario) {
            return res.status(403).json({
                erro: "Acesso permitido apenas para usuários com TDAH"
            });
        }

        if (!usuario.profissional_id) {
            return res.status(409).json({
                erro: "Você não possui um responsável conectado"
            });
        }

        const desfeito = await db.transaction((trx) =>
            desfazerVinculo(trx, usuario.profissional_id, usuario.id)
        );

        if (!desfeito) {
            return res.status(409).json({
                erro: "Você não possui um responsável conectado"
            });
        }

        await criarNotificacaoSegura({
            usuarioId: usuario.profissional_id,
            remetenteId: usuario.id,
            tipo: "conexao_encerrada",
            mensagem: `${usuario.nome} encerrou a conexão com você. As tarefas compartilhadas por esse vínculo não estão mais disponíveis.`,
            link: "/Conexoes"
        });

        return res.json({
            mensagem: "Conexão desfeita com sucesso"
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao desfazer conexão"
        });
    }
}

export async function obterResponsavelConectado(req, res) {
    try {
        const usuario = await db("usuarios")
            .where({
                id: req.userId,
                tipo: "tdah"
            })
            .select("id", "profissional_id")
            .first();

        if (!usuario) {
            return res.status(403).json({
                erro: "Acesso permitido apenas para usuários com TDAH"
            });
        }

                if (!usuario.profissional_id) {
            const solicitacao = await db("solicitacoes_conexao")
                .join(
                    "usuarios",
                    "solicitacoes_conexao.responsavel_id",
                    "usuarios.id"
                )
                .where({
                    "solicitacoes_conexao.usuario_id": usuario.id
                })
                .whereIn("solicitacoes_conexao.status", [
                    "pendente",
                    "recusada"
                ])
                .select(
                    "solicitacoes_conexao.id",
                    "solicitacoes_conexao.status",
                    "solicitacoes_conexao.created_at",
                    "usuarios.nome as responsavel_nome"
                )
                .orderBy("solicitacoes_conexao.created_at", "desc")
                .first();

            return res.json({
                responsavel: null,
                solicitacao: solicitacao ?? null
            });
        }

        const responsavel = await db("usuarios")
            .where({
                id: usuario.profissional_id,
                tipo: "responsavel"
            })
            .select("id", "nome", "email")
            .first();

        return res.json({
            responsavel: responsavel ?? null,
            solicitacao: null
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: "Erro ao buscar responsável conectado"
        });
    }
}