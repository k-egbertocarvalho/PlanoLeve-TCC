import "../css/Conexoes.css";

export function Carregamento() {
  return (
    <div className="pagina-carregando" role="status" aria-live="polite">
      <div className="pagina-carregando-spinner" aria-hidden="true" />

      <p>Carregando...</p>
    </div>
  );
}

export function TelaErro({
  mensagem,
  aoTentarNovamente,
}: {
  mensagem: string;
  aoTentarNovamente: () => void;
}) {
  return (
    <div className="pagina-carregando" role="alert">
      <p>{mensagem}</p>

      <button type="button" onClick={aoTentarNovamente}>
        Tentar novamente
      </button>
    </div>
  );
}