# 🎉 Projeto Aniversário — Celebrando em Dose Dupla

Single Page Application (SPA) mobile-first feita em **React + TypeScript + Vite + Tailwind CSS** para comemorar o aniversário de duas pessoas no mesmo site, com identidade visual neutra e troca dinâmica de cor de destaque ao alternar entre as abas.

## ✨ O que já está incluído

- **Cabeçalho Global**: Título comemorativo, data/horário, endereço com botões diretos para **Google Maps** e **Waze**, e **contagem regressiva** ao vivo.
- **Seletor de Abas Fixo (Sticky)**: `[ Ana Cláudia ] | [ Miguel ]` com transição suave (`fade/slide`) e cor de destaque dinâmica:
  - **Tia**: Terracota / Rose Gold (`#C86D51`) e fundo suave pêssego (`#FDF2F0`).
  - **Miguel**: Azul Petróleo / Slate (`#1E3A5F`) e fundo suave azul gelo (`#EFF6FF`).
- **Mensagem Pessoal**: Foto de destaque (com upload no painel) e texto de boas-vindas com atalhos.
- **Lista de Presentes**:
  - Card de **Presente via Pix** com botão **Copiar Chave** e confirmação visual.
  - Cards de sugestões livres (com descrição, faixa de preço opcional e link externo de loja opcional) para o convidado escolher à vontade.
- **Confirmação de Presença (RSVP)**: Formulário simples (nome, WhatsApp opcional, acompanhantes extras, recadinho) + **Lista de Confirmados** separada por aniversariante com busca.
- **Área dos Anfitriões (Painel Admin)**:
  - Acesso protegido por PIN individual para cada aniversariante.
  - Visualização de convidados, contagem total de pessoas, atalho de **WhatsApp**, adição/remoção manual e **exportação CSV**.
  - Edição de **Mensagem, foto (com upload e compressão automática), chave Pix e PIN**.
  - Gerenciamento completo da **Lista de Presentes** (criar, editar e excluir sugestões).
  - Edição dos **Dados Gerais do Evento** (título, data/hora da contagem regressiva, endereço, links de mapa).

## 🔐 PINs iniciais (demonstração)

- **Ana Cláudia**: `1234`
- **Miguel**: `5678`

> Você pode alterar os nomes, fotos, textos, presentes, datas e PINs diretamente pela **Área dos Anfitriões** no site (ou em `src/data/defaultData.ts`).

## 🚀 Como rodar localmente

```bash
npm install
npm run dev
```

## ☁️ Ativando sincronização em tempo real (Firebase Firestore — opcional)

Por padrão, o site funciona imediatamente usando `localStorage` (ótimo para testar ou editar localmente).

Para que todos os convidados vejam confirmações e alterações em tempo real no celular:

1. Crie um projeto gratuito no [Firebase Console](https://console.firebase.google.com/).
2. Ative o **Firestore Database**.
3. Copie `.env.example` para `.env` e preencha as variáveis `VITE_FIREBASE_*`.
4. Reinicie o servidor (`npm run dev`) ou cadastre as mesmas variáveis na **Vercel** ao publicar.

O site detecta automaticamente o Firebase e passa a sincronizar tudo em tempo real!

> **Dica de segurança:** Em produção, configure regras do Firestore adequadas ao seu uso antes de divulgar amplamente.

## 📦 Publicando na Vercel

1. Suba este projeto para um repositório no GitHub.
2. Importe o repositório na [Vercel](https://vercel.com/).
3. (Opcional) Adicione as variáveis `VITE_FIREBASE_*` em *Environment Variables*.
4. Clique em **Deploy** — o Vite é detectado automaticamente.
