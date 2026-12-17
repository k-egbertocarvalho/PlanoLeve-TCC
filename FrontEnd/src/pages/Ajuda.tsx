import '../css/Ajuda.css'
import { Link, NavLink } from 'react-router-dom'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'

import logo from '../assets/logo - site.png'
import GitHub from '../assets/Octicons-mark-github.svg'

export function Ajuda() {
  const [menuAberto, setMenuAberto] = useState(false)

  return (
    <>
      <header id='OnFocus'>
        <nav className="navbar">

          <div className='logodiv'>
            <img src={logo} alt="Logo do site" className="logoimg" />
            <h1 className='logo'>
              <span className="plano1">Plano</span>
              <span className="leve2">Leve</span>
            </h1>
          </div>

          <button
            className="menu-hamburguer"
            onClick={() => setMenuAberto(!menuAberto)}
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
          >
            {menuAberto ? <X size={28} /> : <Menu size={28} />}
          </button>

          <div className={`nav-links ${menuAberto ? 'menu-aberto' : ''}`}>
            <NavLink
              to="/"
              className="nav-item"
              onClick={() => setMenuAberto(false)}
            >
              Início
            </NavLink>

            <NavLink
              to="/Ajuda"
              end
              className="nav-item"
              onClick={() => setMenuAberto(false)}
            >
              Ajuda
            </NavLink>

            <NavLink
              to="/Sobre"
              className="nav-item"
              onClick={() => setMenuAberto(false)}
            >
              Sobre
            </NavLink>
          </div>

          <div className={`nav-actions ${menuAberto ? 'menu-aberto' : ''}`}>
            <Link
              to="/CadResp"
              onClick={() => setMenuAberto(false)}
            >
              <button className='bh'>Começar agora</button>
            </Link>

            <Link
              to="/Login"
              onClick={() => setMenuAberto(false)}
            >
              <button className="nav-item">Entrar</button>
            </Link>
          </div>

        </nav>
      </header>

      <section className="ajuda-section">
        <div className="container">
          <h2>Precisa de Ajuda?</h2>

          <p>
            Estamos aqui para ajudar! Se você tiver alguma dúvida ou precisar
            de suporte, não hesite em nos contatar.
          </p>

          <svg xmlns="http://www.w3.org/2000/svg" width="150" height="120" viewBox="0 0 24 24" color="#6d51cf"
            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            className="lucide lucide-circle-question-mark-icon lucide-circle-question-mark">
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <path d="M12 17h.01" />
          </svg>
        </div>
      </section>

      <section className="ajuda-section1">
        <div className="container">
          <h2>Perguntas Frequentes</h2>
        </div>

        <details className="details1">
          <summary className="summary1">
            Como posso me cadastrar e fazer login no PlanoLeve?
          </summary>

          <ul className="ul1">
            <li>Para se cadastrar no PlanoLeve, basta clicar no botão "Começar agora" no cabeçalho da página e preencher o formulário de cadastro com suas informações.</li>
            <li>Após o cadastro, você deve fazer login na sua conta clicando no botão "Entrar" e confirmar suas credenciais.</li>
            <li>Se você já possui uma conta, basta clicar no botão "Entrar" e inserir suas credenciais.</li>
          </ul>
        </details>

        <details className="details1">
          <summary className="summary1">
            Como fazer login com o Google no PlanoLeve?
          </summary>

          <ul className="ul1">
            <li>Para fazer login com o Google, acessar a página "Entrar", clicar no botão "Entrar com Google" e autorizar o acesso à sua conta do Google.</li>
          </ul>
        </details>

        <details className="details1">
          <summary className="summary1">
            Como alterar meus dados e minha foto no PlanoLeve?
          </summary>

          <ul className="ul1">
            <li>Para alterar seus dados, acesse a página "Configurações" e edite as informações conforme necessário.</li>
            <li>Para alterar sua foto, acesse a página "Configurações" e clique na imagem para fazer o upload de uma nova foto.</li>
            <li>Obs: As alterações só podem ser feitas após o login.</li>
          </ul>
        </details>

        <details className="details1">
          <summary className="summary1">
            Como posso conectar o usuário com TDAH ao responsável?
          </summary>

          <ul className="ul1">
            <li>Para conectar o usuário com TDAH ao responsável, basta clicar em "Conexões", copiar e enviar o código de conexão ao usuário com TDAH.</li>
            <li>O usuário com TDAH deve inserir o código de conexão em sua conta na aba "Conexões" para enviar a solicitação de conexão ao responsável.</li>
            <li>Uma vez conectados, o responsável pode criar tarefas e acompanhar o progresso do usuário com TDAH.</li>
            <li>Obs: O código de conexão é único e pode ser utilizado para vários usuários.</li>
          </ul>
        </details>

        <details className="details1">
          <summary className="summary1">
            Como criar tarefas para o usuário com TDAH?
          </summary>

          <ul className="ul1">
            <li>Para criar tarefas para o usuário com TDAH, basta clicar em "Nova tarefa" ou "Adicionar tarefa" na página de calendário e preencher o formulário com as informações da tarefa.</li>
            <li>O responsável pode editar ou excluir tarefas conforme necessário.</li>
            <li>Uma vez criadas, as tarefas podem ser acompanhadas pelo responsável e atualizadas pelo usuário com TDAH.</li>
            <li>Obs: As tarefas criadas pelo responsável também são visíveis para o usuário com TDAH, e só podem ser criadas após o login e a conexão entre os usuários.</li>
          </ul>
        </details>

      </section>

      <footer className="footer">
        <div className="footer-container">

          <div className="footer-section-brand">
            <h2 className="logo">PlanoLeve</h2>

            <p className="tagline">
              Sincronize sua mente.<br />
              Transforme sua rotina.<br />
              Seu dia o que importa, alcance mais com menos esforço!
            </p>

            <p className="social-title">Nos acompanhe!</p>

            <div className="social-icons">
              <div>
                <a href="https://github.com/NeuroSyncTCC" target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
                <img className="social-icon1" src={GitHub} alt="GitHub" />
              </div>
            </div>
          </div>

          <div className="footer-section">
            <h3>Navegação</h3>
            <ul>
              <li><Link to="/">Início</Link></li>
              <li><Link to="/Ajuda">Ajuda</Link></li>
              <li><Link to="/Sobre">Sobre</Link></li>
              <li><Link to="/Login">Login</Link></li>
            </ul>
          </div>

          <div className="footer-section contact">
            <h3>Contato</h3>

            {/* Email */}
            <p className="alinhamentoIcon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-mail-icon lucide-mail">
                <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
                <rect x="2" y="4" width="20" height="16" rx="2" />
              </svg>
              tccneurosync@gmail.com
            </p>
            <br />

            {/* Endereço */}
            <p className="alinhamentoIcon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-map-pin-icon lucide-map-pin">
                <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              Volta Redonda, RJ
            </p>
            <br />

            {/* Site */}
            <p className="alinhamentoIcon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-link-icon lucide-link">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
              PlanoLeve
            </p>
          </div>

        </div>

        <div className="footer-bottom">
          <p>© 2026 PlanoLeve</p>
        </div>
      </footer>
    </>
  )
}