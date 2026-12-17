import '../css/Config.css'

import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'

import {
  House,
  LayoutDashboard,
  Settings,
  Pencil,
  Users,
  Menu,
  X
} from 'lucide-react'


const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://plano-leve-backend.onrender.com";


export function Configuracoes() {

  const [menuAberto, setMenuAberto] = useState(false);

  const navigate = useNavigate()

  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [tipoUsuario, setTipoUsuario] = useState('')

  const [senhaAtual, setSenhaAtual] = useState('')
  const [novaSenha, setNovaSenha] = useState('')

  const [avatar, setAvatar] = useState(
    localStorage.getItem('planoLeveAvatar') || ''
  )

  const [mensagem, setMensagem] = useState({
    text: '',
    type: '',
  })

  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)

  const [editNome, setEditNome] = useState(false)
  const [editEmail, setEditEmail] = useState(false)
  const [editSenha, setEditSenha] = useState(false)
  const [editAvatar, setEditAvatar] = useState(false)


  function mostrarMensagem(text: string, type: 'success' | 'error') {
    setMensagem({
      text,
      type,
    })

    setTimeout(() => {
      setMensagem({
        text: '',
        type: '',
      })
    }, 3000)
  }


  useEffect(() => {
    async function carregarPerfil() {
      try {
        const token = localStorage.getItem('token')

        if (!token) {
          navigate('/Login')
          return
        }

        const resposta = await fetch(`${API_URL}/api/auth/me`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const dados = await resposta.json()

        if (resposta.status === 401 || resposta.status === 403) {
          localStorage.removeItem('token')
          navigate('/Login')
          return
        }

        if (!resposta.ok) {
          throw new Error(
            dados.erro || 'Não foi possível carregar o perfil'
          )
        }

        setNome(dados.nome || '')
        setEmail(dados.email || '')
        setTipoUsuario(dados.tipo || '')

      } catch (erro) {
        console.error(erro)

        mostrarMensagem(
          erro instanceof Error
            ? erro.message
            : 'Erro ao carregar perfil',
          'error'
        )

      } finally {
        setCarregando(false)
      }
    }

    carregarPerfil()
  }, [navigate])


  const handleAvatarChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files

    if (!files || !files[0]) {
      return
    }

    const arquivo = files[0]

    if (!arquivo.type.startsWith('image/')) {
      mostrarMensagem(
        'Escolha um arquivo de imagem.',
        'error'
      )

      return
    }

    if (arquivo.size > 2 * 1024 * 1024) {
      mostrarMensagem(
        'A imagem deve ter no máximo 2 MB.',
        'error'
      )

      return
    }

    const reader = new FileReader()

    reader.onload = (event) => {
      if (event.target?.result) {
        setAvatar(event.target.result as string)
        setEditAvatar(true)
      }
    }

    reader.readAsDataURL(arquivo)
  }


  const handleRemoveAvatar = () => {
    setAvatar('')
    setEditAvatar(true)
  }


  const handleToggleSenha = () => {
    if (editSenha) {
      setSenhaAtual('')
      setNovaSenha('')
    }

    setEditSenha(!editSenha)
  }


  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/Login')
      return
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!nome.trim()) {
      mostrarMensagem(
        'Digite seu nome.',
        'error'
      )

      return
    }

    if (!emailRegex.test(email)) {
      mostrarMensagem(
        'Digite um e-mail válido.',
        'error'
      )

      return
    }

    if (editSenha) {
      if (!senhaAtual || !novaSenha) {
        mostrarMensagem(
          'Digite a senha atual e a nova senha.',
          'error'
        )

        return
      }

      if (novaSenha.length < 8) {
        mostrarMensagem(
          'A nova senha deve ter pelo menos 8 caracteres.',
          'error'
        )

        return
      }
    }

    try {
      setSalvando(true)

      /*
       * EDITAR NOME / EMAIL
       */
      if (editNome || editEmail) {
        const respostaPerfil = await fetch(
          `${API_URL}/api/users/me`,
          {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              nome: nome.trim(),
              email: email.trim(),
            }),
          }
        )

        const dadosPerfil =
          await respostaPerfil.json()

        if (!respostaPerfil.ok) {
          throw new Error(
            dadosPerfil.erro ||
            'Erro ao atualizar perfil'
          )
        }

        setNome(dadosPerfil.usuario.nome)
        setEmail(dadosPerfil.usuario.email)
      }


      /*
       * ALTERAR SENHA
       */
      if (editSenha) {
        const respostaSenha = await fetch(
          `${API_URL}/api/users/me/password`,
          {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              senhaAtual,
              novaSenha,
            }),
          }
        )

        const dadosSenha =
          await respostaSenha.json()

        if (!respostaSenha.ok) {
          throw new Error(
            dadosSenha.erro ||
            'Erro ao alterar senha'
          )
        }

        setSenhaAtual('')
        setNovaSenha('')
      }


      /*
       * AVATAR
       *
       * O banco ainda não possui armazenamento
       * de imagem. Por enquanto ele fica salvo
       * localmente no navegador.
       */
      if (editAvatar) {
        if (avatar) {
          localStorage.setItem(
            'planoLeveAvatar',
            avatar
          )
        } else {
          localStorage.removeItem(
            'planoLeveAvatar'
          )
        }
      }


      setEditNome(false)
      setEditEmail(false)
      setEditSenha(false)
      setEditAvatar(false)

      mostrarMensagem(
        'Configurações atualizadas com sucesso!',
        'success'
      )

    } catch (erro) {
      console.error(erro)

      mostrarMensagem(
        erro instanceof Error
          ? erro.message
          : 'Erro ao salvar alterações',
        'error'
      )

    } finally {
      setSalvando(false)
    }
  }


  const handleExcluirConta = async () => {
    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/Login')
      return
    }

    const confirmou = window.confirm(
      'Tem certeza que deseja excluir sua conta? Essa ação não poderá ser desfeita.'
    )

    if (!confirmou) {
      return
    }

    const senha = window.prompt(
      'Digite sua senha para confirmar a exclusão da conta:'
    )

    if (!senha) {
      return
    }

    try {
      const resposta = await fetch(
        `${API_URL}/api/users/me`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            senha,
          }),
        }
      )

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(
          dados.erro ||
          'Erro ao excluir conta'
        )
      }

      localStorage.removeItem('token')
      localStorage.removeItem('planoLeveAvatar')

      alert('Conta excluída com sucesso.')

      navigate('/Login')

    } catch (erro) {
      console.error(erro)

      mostrarMensagem(
        erro instanceof Error
          ? erro.message
          : 'Erro ao excluir conta',
        'error'
      )
    }
  }


  return (
    <>
      <div className="restrita-page">

        <aside className={`Navbar-Lateral ${menuAberto ? "menu-aberto" : ""}`}>
    <div className="topo-navbar">
        <Link className="linklogo" to="/" onClick={() => setMenuAberto(false)}>
            <button id="logores">
                <span className="planol">Plano</span>
                <span className="levep">Leve</span>
            </button>
        </Link>

        <button
            type="button"
            className="menu-hamburguer"
            onClick={() => setMenuAberto(!menuAberto)}
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
        >
            {menuAberto ? <X size={28} /> : <Menu size={28} />}
        </button>
    </div>

    <div id="Nav-Bar">
    <NavLink
    end
    to={tipoUsuario === 'tdah' ? '/RestritaTDAH' : '/Restrita'}
    className={({ isActive }) =>
        isActive ? "AlinhaIcon active" : "AlinhaIcon"
    }
    onClick={() => setMenuAberto(false)}
>
    <House /> Início
</NavLink>

    <NavLink
        to="/Conexoes"
        className="AlinhaIcon"
        onClick={() => setMenuAberto(false)}
    >
        <Users /> Conexões
    </NavLink>

    <NavLink
        to="/Dashboard"
        className="AlinhaIcon"
        onClick={() => setMenuAberto(false)}
    >
        <LayoutDashboard /> Dashboard
    </NavLink>

    <NavLink
        end
        to="/Config"
        className="AlinhaIcon"
        onClick={() => setMenuAberto(false)}
    >
        <Settings /> Configurações
    </NavLink>
</div>
</aside>


        <main className="config-content">

          <div className="config-container">

            <h2>
              Configurações da Conta
            </h2>


            {carregando ? (

              <p>Carregando perfil...</p>

            ) : (

              <form
                onSubmit={handleSubmit}
                id="profile-form"
              >

                <div className="avatar-container">

                  <div className="avatar-actions">

                    {avatar ? (
                      <img
                        id="avatar-img"
                        className="avatar-preview"
                        src={avatar}
                        alt="Foto de perfil"
                      />
                    ) : (
                      <div
                        id="avatar-img"
                        className="avatar-preview"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '32px',
                          fontWeight: 600,
                          background: '#e8edf8',
                          color: '#3159a7',
                        }}
                      >
                        {nome
                          ? nome
                              .trim()
                              .charAt(0)
                              .toUpperCase()
                          : 'U'}
                      </div>
                    )}


                    <input
                      type="file"
                      id="avatar-input"
                      name="avatar"
                      accept="image/*"
                      onChange={
                        handleAvatarChange
                      }
                    />

                  </div>


                  <div className="profile-nome">

                    <h3>
                      {nome || 'Usuário'}
                    </h3>


                    <div className="avatar-buttons">

                      <button
                        type="button"
                        className="avatar-button"
                        onClick={() =>
                          document
                            .getElementById(
                              'avatar-input'
                            )
                            ?.click()
                        }
                      >
                        Escolher foto
                      </button>


                      {avatar && (
                        <button
                          type="button"
                          className="avatar-button"
                          onClick={
                            handleRemoveAvatar
                          }
                        >
                          Remover foto
                        </button>
                      )}

                    </div>

                  </div>
                </div>


                <div className="form-group">

                  <label htmlFor="name-input">
                    Alterar nome
                  </label>

                  <div className="input-with-btn">

                    <input
                      type="text"
                      id="name-input"
                      name="name"
                      required
                      disabled={!editNome}
                      placeholder="Seu nome"
                      value={nome}
                      onChange={(e) =>
                        setNome(e.target.value)
                      }
                    />

                    <button
                      type="button"
                      className={`btn-edit-field ${
                        editNome ? 'active' : ''
                      }`}
                      onClick={() =>
                        setEditNome(!editNome)
                      }
                      aria-label="Editar nome"
                    >
                      <Pencil size={16} />
                    </button>

                  </div>
                </div>


                <div className="form-group">

                  <label htmlFor="email-input">
                    Alterar e-mail
                  </label>

                  <div className="input-with-btn">

                    <input
                      type="email"
                      id="email-input"
                      name="email"
                      required
                      disabled={!editEmail}
                      placeholder="seuemail@gmail.com"
                      value={email}
                      onChange={(e) =>
                        setEmail(e.target.value)
                      }
                    />

                    <button
                      type="button"
                      className={`btn-edit-field ${
                        editEmail ? 'active' : ''
                      }`}
                      onClick={() =>
                        setEditEmail(!editEmail)
                      }
                      aria-label="Editar email"
                    >
                      <Pencil size={16} />
                    </button>

                  </div>
                </div>


                <div className="form-group">

                  <label>
                    Alterar senha
                  </label>


                  {!editSenha ? (

                    <div className="input-with-btn">

                      <input
                        type="password"
                        disabled
                        value="********"
                        readOnly
                      />

                      <button
                        type="button"
                        className="btn-edit-field"
                        onClick={
                          handleToggleSenha
                        }
                        aria-label="Editar senha"
                      >
                        <Pencil size={16} />
                      </button>

                    </div>

                  ) : (

                    <>
                      <div className="input-with-btn">

                        <input
                          type="password"
                          placeholder="Senha atual"
                          value={senhaAtual}
                          onChange={(e) =>
                            setSenhaAtual(
                              e.target.value
                            )
                          }
                        />

                        <button
                          type="button"
                          className="btn-edit-field active"
                          onClick={
                            handleToggleSenha
                          }
                          aria-label="Cancelar alteração de senha"
                        >
                          <Pencil size={16} />
                        </button>

                      </div>


                      <div
                        className="input-with-btn"
                        style={{
                          marginTop: '10px',
                        }}
                      >

                        <input
                          type="password"
                          placeholder="Nova senha"
                          value={novaSenha}
                          onChange={(e) =>
                            setNovaSenha(
                              e.target.value
                            )
                          }
                        />

                      </div>
                    </>

                  )}

                </div>


                {(editNome ||
                  editEmail ||
                  editSenha ||
                  editAvatar) && (

                  <button
                    type="submit"
                    className="btn-save"
                    disabled={salvando}
                  >
                    {salvando
                      ? 'Salvando...'
                      : 'Salvar Alterações'}
                  </button>

                )}


                {mensagem.text && (

                  <div
                    className={`form-mensagem ${mensagem.type}`}
                  >
                    {mensagem.text}
                  </div>

                )}


                <div
                  style={{
                    marginTop: '35px',
                    paddingTop: '25px',
                    borderTop:
                      '1px solid #e3e3e3',
                  }}
                >

                  <h3
                    style={{
                      marginBottom: '8px',
                    }}
                  >
                    Excluir conta
                  </h3>

                  <p
                    style={{
                      marginBottom: '15px',
                      opacity: 0.7,
                    }}
                  >
                    Ao excluir sua conta,
                    seus dados e tarefas serão
                    removidos permanentemente.
                  </p>

                  <button
                    type="button"
                    onClick={
                      handleExcluirConta
                    }
                    style={{
                      border: 'none',
                      borderRadius: '8px',
                      padding:
                        '10px 18px',
                      cursor: 'pointer',
                      background:
                        '#dc3545',
                      color: '#ffffff',
                      fontWeight: 600,
                    }}
                  >
                    Excluir minha conta
                  </button>

                </div>

              </form>

            )}

          </div>

        </main>

      </div>
    </>
  )
}