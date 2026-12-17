import { HashRouter, Routes, Route } from "react-router-dom";

import { Home } from "./src/pages/Home.tsx";
import { Login } from "./src/pages/Login.tsx";
import { CadResp } from "./src/pages/CadResp.tsx";
import { Dashboard } from "./src/pages/Dash.tsx";
import { HomeRestrita } from "./src/pages/Restrita.tsx";
import { RestritaTDAH } from "./src/pages/RestritaTDAH.tsx";
import { Configuracoes } from "./src/pages/Config.tsx";
import { Ajuda } from "./src/pages/Ajuda.tsx";
import { Sobre } from "./src/pages/Sobre.tsx";
import { ConexoesPagina } from "./src/pages/ConexoesPagina.tsx";

export function AppRoutes() {
  return (
    <HashRouter>
      <Routes>
        <Route index element={<Home />} />

        <Route path="/Login" element={<Login />} />
        <Route path="/CadResp" element={<CadResp />} />

        <Route path="/Restrita" element={<HomeRestrita />} />
        <Route path="/Dashboard" element={<Dashboard />} />
        <Route path="/Conexoes" element={<ConexoesPagina />} />

        <Route path="/Config" element={<Configuracoes />} />
        <Route path="/Configuracao" element={<Configuracoes />} />

        <Route path="/Ajuda" element={<Ajuda />} />
        <Route path="/Sobre" element={<Sobre />} />

        <Route path="/RestritaTDAH" element={<RestritaTDAH/>} />
      </Routes>
    </HashRouter>
  );
}
