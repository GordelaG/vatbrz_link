# VATBRZ | Links

Página estática (SSG) de links oficiais da divisão brasileira da VATSIM, construída no mesmo padrão do `vatbrz_web` para publicação automática no GitHub Pages.

## Como configurar os links

Todos os botões principais e ícones sociais são gerenciados no arquivo [`links.config.json`](links.config.json) na raiz do repositório — basta editar esse arquivo (inclusive direto pelo editor do GitHub) e fazer commit na branch principal para publicar automaticamente.

### Estrutura de um link principal (`links`)

```json
{
  "id": "youtube",
  "url": "https://youtube.com/@VATSIMBrasil?sub_confirmation=1",
  "icon": "youtube",
  "featured": true,
  "enabled": true,
  "title": {
    "pt-br": "YouTube VATSIM Brasil",
    "en": "VATSIM Brazil YouTube"
  },
  "subtitle": {
    "pt-br": "Vídeos e transmissões",
    "en": "Videos and livestreams"
  }
}
```

- **`id`**: identificador único do link.
- **`url`**: aceita uma URL única (`"https://..."` ou `"mailto:..."`) ou URLs separadas por idioma:
  ```json
  "url": {
    "pt-br": "https://vatsim.com.br/pt-br/",
    "en": "https://vatsim.com.br/en/"
  }
  ```
- **`icon`**: escolha entre `youtube`, `chat`, `discord`, `globe`, `facebook`, `mail`, `x`, `instagram`, `github`, `twitch`, `tiktok`, `whatsapp`, `telegram`, `radar`, `plane`, `calendar`, `book`, `headset`, `star` ou `link`.
- **`featured`**: quando `true`, exibe o cartão em destaque verde VATBRZ (`#0ddb6e`).
- **`enabled`**: defina como `false` para ocultar um link temporariamente sem removê-lo.
- **`subtitle`**: opcional.

### Ícones sociais (`socials`)

Mesmo formato enxuto (`id`, `url`, `icon`, `enabled`, `label` em `pt-br` e `en`), exibidos como botões circulares abaixo dos links principais.

## Idiomas e detecção automática (Brasil vs. exterior)

- Ao abrir a raiz (`/`), a página identifica automaticamente se o visitante está no Brasil (`country === "BR"` via GeoIP, com fallback offline pelos fusos horários brasileiros e idioma `pt-BR`):
  - **No Brasil**: redireciona para `/pt-br/`
  - **Fora do Brasil**: redireciona para `/en/`
- Também é possível alternar manualmente pelo botão **EN / PT** no canto superior direito ou acessar `/pt-br/` e `/en/` diretamente (ou usar `/?lang=en` / `/?lang=pt-br`).

## Começar localmente

Requisitos: Node.js **22+** e npm.

```sh
npm ci
npm run dev
```

Abra [http://localhost:3000/vatbrz_link/](http://localhost:3000/vatbrz_link/) (ou diretamente `/vatbrz_link/pt-br/` e `/vatbrz_link/en/`).

## Comandos

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Servidor local de desenvolvimento com Webpack |
| `npm run build` | Exportação estática (SSG) para `out/` |
| `npm run typecheck` | Verificação de tipos (`tsc --noEmit`) |
| `npm run lint` | ESLint |
| `npm test` | Testes unitários (dicionários, `links.config.json` e detecção de país/idioma) |

## Deploy no GitHub Pages

O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) executa `typecheck`, `lint`, `test` e `build` a cada push em `main` ou `master` (ou disparo manual) e publica `out/` no GitHub Pages.

- No repositório no GitHub, em **Settings > Pages**, selecione **Source: GitHub Actions**.
- O workflow detecta automaticamente o `base_path` e a `origin` configurados no GitHub Pages, funcionando tanto em `https://<usuario>.github.io/vatbrz_link/` quanto em domínio próprio (ex.: `https://links.vatsim.com.br/`).

## Stack

Next.js 16.2.10 (`output: "export"`) · React 19.2.4 · TypeScript 5 · Ubuntu Sans / Ubuntu Sans Mono · GitHub Pages.
