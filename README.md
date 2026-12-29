# APKit site

Site oficial do APKit: https://apkit.danielpro.dev

Repositório estático (HTML/CSS/JS). Cada merge em `main` é publicado automaticamente para `/var/www/apkit` no VPS (não alterar outros sites).

## Downloads para Windows x64

Os [pacotes da versão 0.2.7](https://github.com/danielcodemoz/apkit-site/releases/tag/setup-v0.2.7) ficam nos anexos da versão pública. Não incluir binários no histórico Git. O EXE funciona offline. O ZIP deve ser extraído integralmente.

- [Instalador](https://github.com/danielcodemoz/apkit-site/releases/download/setup-v0.2.7/APKit-0.2.7-Setup-x64.exe) · SHA-256 `505295151f5eeb15085ac8728fec3d4b8fdc3b3154726c747677123068ab1ff3`
- [ZIP portátil](https://github.com/danielcodemoz/apkit-site/releases/download/setup-v0.2.7/APKit-0.2.7-Windows-x64.zip) · SHA-256 `e726f7e0dc0d2c9e6b0c5113cd3ed1be3dc01819a3fd1520b76751003412f401`

O ZIP anterior continua em `/var/www/apkit-downloads/` no VPS. Manter https://apkit.danielpro.dev/downloads/APKit-windows-x64.zip compatível com o instalador 0.2.6, que verifica o seu hash.

### Actualização

1. Publicar os dois ficheiros verificados numa nova versão do GitHub Releases.
2. Comparar os dois tamanhos e SHA-256 com os ficheiros locais.
3. Actualizar os links e metadados em `index.html` e `downloads.json` por PR. Manter `status` como `available`, URL HTTPS e SHA-256 do ZIP.
4. Confirmar os links do site, em português e inglês, após a publicação.

## Publicação do site

Abrir um PR para `main`. Os ramos `codex/...` são fundidos automaticamente pelo workflow `auto-merge-codex`. Depois do merge, o site actualiza em cerca de 1–3 minutos.
