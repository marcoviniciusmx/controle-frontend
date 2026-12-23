# Controle Frontend

Front-end do Controle: React 19 + Vite + Tailwind CSS v4. O celular vira o
controle do PC: inclinar a tela faz a apresentação avançar ou a nave virar,
em tempo real via WebSocket e giroscópio.

## Como rodar

```bash
npm install
cp .env.example .env   # preencha as chaves
npm run dev
```

## Estrutura

- `src/pages/public/` — landing.
- `src/pages/auth/` — login e cadastro.
- `src/pages/app/` — sala de controle.
- `src/layouts/` — layout público (navbar e rodapé).
- `src/components/` — componentes compartilhados (auth, etc.).
- `src/context/` — estado global (auth).
- `src/hooks/` — giroscópio, WebSocket, reveal, tilt.
- `src/lib/` — chamadas à API e cliente Supabase.

## Build

```bash
npm run build
```
