import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { ApiError, obterMeusDados } from "../services/api.ts";
import type { TipoConta } from "../services/api.ts";
import { Carregamento, TelaErro } from "../components/Carregamento.tsx";
import { Conexoes } from "./Conexoes.tsx";
import { ConexoesTdah } from "./ConexoesTdah.tsx";

export function ConexoesPagina() {
  const navigate = useNavigate();

  const [tipo, setTipo] = useState<TipoConta | null>(null);
  const [erro, setErro] = useState("");

  const carregarTipo = useCallback(async () => {
    try {
      const usuario = await obterMeusDados();

      setTipo(usuario.tipo);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        navigate("/Login");
        return;
      }

      setErro(
        e instanceof ApiError
          ? e.message
          : "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.",
      );
    }
  }, [navigate]);

  useEffect(() => {
    carregarTipo();
  }, [carregarTipo]);

  const tentarNovamente = () => {
    setErro("");
    carregarTipo();
  };

  if (erro) {
    return <TelaErro mensagem={erro} aoTentarNovamente={tentarNovamente} />;
  }

  if (!tipo) return <Carregamento />;

  if (tipo === "tdah") return <ConexoesTdah />;

  if (tipo === "responsavel") return <Conexoes />;

  return (
    <TelaErro
      mensagem="Esta página não está disponível para o seu tipo de conta."
      aoTentarNovamente={() => navigate("/Login")}
    />
  );
}