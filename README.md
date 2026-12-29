# APKit site

Site oficial do APKit: https://apkit.danielpro.dev

Repositório estático (HTML/CSS/JS). Cada merge em `main` é publicado automaticamente para `/var/www/apkit` no VPS (não alterar outros sites).

## Downloads para Windows x64

Os [pacotes da versão 0.2.8](https://github.com/danielcodemoz/apkit-site/releases/tag/setup-v0.2.8) ficam nos anexos da versão pública. Não incluir binários no histórico Git. O EXE funciona offline. O ZIP deve ser extraído integralmente.

- [Instalador](https://github.com/danielcodemoz/apkit-site/releases/download/setup-v0.2.8/APKit-0.2.8-Setup-x64.exe) · SHA-256 `eb95ff45b2149cc8a80d4c080cad64374551b131dc4680b9bcbab0b78a9e5f0b`
- [ZIP portátil](https://github.com/danielcodemoz/apkit-site/releases/download/setup-v0.2.8/APKit-0.2.8-Windows-x64.zip) · SHA-256 `2a7e9cc74ee83b006192714182738107842ef9e47fbd83f048f03922647f6fe8`

O ZIP anterior continua em `/var/www/apkit-downloads/` no VPS. Manter https://apkit.danielpro.dev/downloads/APKit-windows-x64.zip compatível com o instalador 0.2.6, que verifica o seu hash.

### Actualização

1. Publicar os dois ficheiros verificados numa nova versão do GitHub Releases.
2. Comparar os dois tamanhos e SHA-256 com os ficheiros locais.
3. Actualizar os links e metadados em `index.html` e `downloads.json` por PR. Manter `status` como `available`, URL HTTPS e SHA-256 do ZIP.
4. Confirmar os links do site, em português e inglês, após a publicação.

## Publicação do site

Abrir um PR para `main`. Os ramos `codex/...` são fundidos automaticamente pelo workflow `auto-merge-codex`. Depois do merge, o site actualiza em cerca de 1–3 minutos.
