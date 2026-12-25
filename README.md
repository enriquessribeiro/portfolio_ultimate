# Portfólio de Enrique Ribeiro

Site pessoal em português e inglês, com um assistente de IA que responde sobre meu trabalho.

## Destaques

- **Nome interativo:** cada caractere é uma partícula em canvas que foge do mouse e volta com uma mola. Um clique ou toque espalha o nome.
- **Assistente de IA:** integrado à API do Gemini, com resposta em tempo real. A chave fica só no servidor.
- **Sem dependências:** HTML, CSS e JavaScript, com um gerador próprio em Node.js.
- **Acessível:** navegação por teclado, animação com pausa e respeito à preferência por menos movimento.

## Como rodar

Requer Node.js 22 ou mais recente.

1. Copie `.env.example` para `.env` e cole sua [chave do Gemini](https://aistudio.google.com/apikey). Para o formulário de contato, cole também uma chave do [Resend](https://resend.com/api-keys). Sem as chaves, o site funciona e só o chat e o envio ficam desligados.
2. Rode `node dev.mjs` e abra http://localhost:4173.

| Comando | O que faz |
|---|---|
| `node build.mjs` | Gera as páginas em `site/` a partir de `content.mjs` |
| `node cv.mjs` | Gera os currículos em PDF (precisa do Chrome ou do Edge) |
| `node --test` | Roda os testes das funções de servidor |

## Estrutura

| Arquivo | Conteúdo |
|---|---|
| `content.mjs` | Todo o texto do site, nas duas línguas |
| `site/main.js` | Chuva de código e partículas do nome |
| `site/chat.js` | Janela da conversa |
| `api/chat.js` | Função de servidor: validação, limite de uso e chamada ao Gemini |
| `api/contact.js` | Formulário de contato: checagem do domínio do e-mail e envio pelo Resend |
| `log.mjs`, `api/visit.js` | Registro de perguntas e contagem de acessos, sem cookies nem IP |
| `site/painel/`, `api/logs.js` | Painel de registros, com senha |
| `assistant.mjs` | Regras e fatos que o assistente recebe |

## Publicação

Importe o repositório na Vercel e cadastre `GEMINI_API_KEY` e `RESEND_API_KEY` nas variáveis de ambiente. Para os registros, conecte um Redis da Upstash pela aba Storage e cadastre `ADMIN_PASSWORD`; o painel fica em `/painel/`. O `vercel.json` já traz o resto.

Desenvolvido com o Claude Code. Fontes M PLUS 1 e M PLUS 1 Code sob a licença OFL.
