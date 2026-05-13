# MesaFlow

Demo frontend de um SaaS para restaurantes gerirem mesas, pedidos, cozinha e contas.

## Estado do projeto

Esta versão é uma demonstração frontend. Ainda não tem backend, base de dados, autenticação real ou persistência entre sessões. É ideal para validar o fluxo com clientes, equipa ou num telemóvel/tablet antes de avançar para a parte de backend.

## Funcionalidades da demo

- Login demo por PIN com perfis de Gerente, Empregado e Cozinha.
- Mapa de mesas com estados: Livre, Ocupada, A pedir e A pagar.
- Controlo de pessoas por mesa até 6 lugares.
- Mesa em uso bloqueada contra novo cliente, mas editável para acrescentar pedidos.
- Modal de pedido por mesa com categorias: Entrada, Prato principal e Bebida.
- Envio de pedidos para cozinha.
- Fluxo de cozinha: Aceitar pedido, Marcar pronto e Servido.
- Lista de mesas a pagar, seleção de conta, divisão e fecho da conta.
- Auditoria visível de ações importantes.

## Acesso demo

| Perfil | PIN | Permissões demo |
| --- | --- | --- |
| Gerente | `1945` | Pedidos, cozinha, conta e segurança |
| Empregado | `0420` | Pedidos e conta |
| Cozinha | `7711` | Gestão de pedidos da cozinha |

## Desenvolvimento local

```bash
npm install
npm run dev -- --host 127.0.0.1 --port 5174
```

Abrir:

```text
http://127.0.0.1:5174
```

## Scripts

```bash
npm run lint
npm run build
npm run check
npm run preview
```

## Deploy na Vercel

Configuração esperada:

- Framework: `Vite`
- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`

O ficheiro `vercel.json` já está incluído para configurar build, output e fallback SPA.

## GitHub

O projeto inclui um workflow em `.github/workflows/ci.yml` que executa:

- `npm ci`
- `npm run lint`
- `npm run build`

## Segurança

Ler [SECURITY.md](./SECURITY.md). A versão atual tem regras de UX/RBAC para demo, mas a segurança real deve ser aplicada no backend quando avançarmos para autenticação, base de dados, multi-restaurante e pagamentos.

## Próxima fase

Backend recomendado:

- Autenticação real por utilizador/restaurante.
- Base de dados multi-tenant.
- Persistência de mesas, pedidos e contas.
- API segura com validação server-side.
- Histórico/auditoria real.
- Gestão de menu e funcionários.
