import '../css/Sobre.css'
import { Link, NavLink} from 'react-router-dom'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import logo from '../assets/logo - site.png'

import GitHub from '../assets/Octicons-mark-github.svg'
import imgsobre from '../assets/imgsobre.png'

import { User, Calendar, CheckCheck, NotebookPen, Infinity, Sparkles } from 'lucide-react'

export function Sobre() {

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
      <NavLink to="/" className="nav-item" onClick={() => setMenuAberto(false)}>
        Início
      </NavLink>

      <NavLink to="/Ajuda" className="nav-item" onClick={() => setMenuAberto(false)}>
        Ajuda
      </NavLink>

      <NavLink to="/Sobre" end className="nav-item" onClick={() => setMenuAberto(false)}>
        Sobre
      </NavLink>
    </div>

    <div className={`nav-actions ${menuAberto ? 'menu-aberto' : ''}`}>
      <Link to="/CadResp" onClick={() => setMenuAberto(false)}>
        <button className='bh'>Começar agora</button>
      </Link>

      <Link to="/Login" onClick={() => setMenuAberto(false)}>
        <button className="nav-item">Entrar</button>
      </Link>
    </div>

  </nav>
</header>

    <section className='sect-um'>
      <div className='sect-div-um'>
      <h4 className='secth4'>Conheça o PlanoLeve</h4>
      <h3 className='secth3'>Seu dia mais leve.<br />Sua rotina mais organizada.</h3>
      <p className='sectp'>
        O PlanoLeve é uma plataforma desenvolvida para ajudar pessoas com Transtorno de Déficit de Atenção e Hiperatividade (TDAH) e seus responsáveis a organizarem melhor as rotinas e atividades do dia a dia. <br />Aqui, você encontra ferramentas simples e intuitivas para planejar, acompanhar e gerenciar tarefas de forma prática e acessível.
      </p>
      </div>
      <div id="sect-um-img">
          <img src={imgsobre} className="imgsobre" />
      </div>
    </section>

    <section className='sect-dois'>
      <h4 className='secth4'>Por que criamos o PlanoLeve?</h4>
      <h3 className='secth3'>Nossa inspiração</h3>
      <p className='sectp'>
        A partir de pesquisas e entrevistas, identificamos algumas das principais
        dificuldades enfrentadas pelo nosso público-alvo, especialmente na
        organização de uma rotina estruturada e acessível para pessoas com TDAH.
        <br /><br />
        Pensando nisso, nossa equipe de desenvolvimento planejou uma plataforma
        que integra usuários e seus responsáveis, proporcionando maior flexibilidade
        e permitindo seu uso em diferentes contextos, como o ambiente escolar e/ou
        familiar.
      </p>
      <div className='grid-container'>
      <article className='artics2'>
          <NotebookPen className='articicon' />
          <h4 className='secth4'>Organização</h4>
          <p className='sectp'>Melhore o planejamento das rotinas e dos compromissos do dia a dia</p>
      </article>
      <article className='artics2'>
          <Sparkles className='articicon'/>
          <h4 className='secth4'>Simplicidade</h4>
          <p className='sectp'>A plataforma oferece uma interface de aparência intuitiva e fácil de utilizar</p>
      </article>
      <article className='artics2'>
          <Infinity className='articicon' />
          <h4 className='secth4'>Flexibilidade</h4>
          <p className='sectp'>A plataforma pode ser utilizada em diversos contextos e ambientes</p>
      </article>
      </div>
      <div id='r'></div>
    </section>

    <section className='sect-tres'>
      <h4 className='secth4'>Como funciona?</h4>
      <h3 className='secth3'>Principais funcionalidades</h3>
      <p className='sectp'>O PlanoLeve reúne funcionalidades essenciais para te ajudar manter o foco organizar sua rotina de forma prática e eficiente</p>
      <div className='grid-container'>
      <article className='artics2'>
          <CheckCheck className='articicon'/>
          <h4 className='secth4'>Cadastro e Login</h4>
          <p className='sectp'>Permite o acesso à plataforma de forma simples e segura</p>
      </article>
      <article className='artics2'>
          <Calendar className='articicon'/>
          <h4 className='secth4'>Calenário e rotinas</h4>
          <p className='sectp'>Permite a criação e o acompanhamento das rotinas através de um calenário organizado</p>
      </article>
      <article className='artics2'>
          <User className='articicon' />
          <h4 className='secth4'>Área do usuário</h4>
          <p className='sectp'>Utilize todos os recursos da plataforma e personalize do seu jeito</p>
      </article>
      </div>
    </section>

     <footer className="footer">
                    <div className="footer-container">
                        <div className="footer-section-brand">
                            <h2 className="logo">PlanoLeve</h2>
                            <p className="tagline"> 
                            Sincronize sua mente.<br/>
                            Transforme sua rotina.<br/>
                            Seu dia o que importa, alcance mais com menos esforço!
                            </p>
                            <p className="social-title">Nos acompanhe!</p>
                        <div className="social-icons">
                            <div>
                                <a href="https://github.com/NeuroSyncTCC" target="_blank" rel="noopener noreferrer">GitHub</a>
                                <img className="social-icon1" src={GitHub} alt="GitHub"/>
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
                                            {/*Email*/}
                                            <p className="alinhamentoIcon"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-mail-icon lucide-mail"> <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>
                                            </svg> tccneurosync@gmail.com</p><br/>
                                            {/*Endereço*/}
                                            <p className="alinhamentoIcon"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-map-pin-icon lucide-map-pin"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>
                                            Volta Redonda, RJ</p><br/>
                                            {/*Site*/}
                                            <p className="alinhamentoIcon"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-link-icon lucide-link"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                                            PlanoLeve</p>
                                          </div>
                  </div>
                  <div className="footer-bottom">
                    <p>© 2026 PlanoLeve</p>
                  </div>
      </footer>
    </>
)}