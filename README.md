# ⚛️ Atom

Notas no estilo Discord, guardadas no seu computador. Programa leve para Windows, feito com [Neutralino](https://neutralino.js.org).

## Baixar

**[Baixar o instalador do Atom](https://github.com/NID-ops/atom/raw/main/download/Atom-Instalador.exe)**

Na primeira vez, o Windows pode mostrar "O Windows protegeu o computador": clique em **Mais informações** e depois em **Executar assim mesmo**. Depois de instalado, o Atom se atualiza sozinho: quando sai uma versão nova, aparece um aviso no topo com o botão **Atualizar agora**.

## O que ele faz

- Temas em categorias, como canais do Discord, com notas em formato de mensagem
- Formatação do Discord (negrito, itálico, spoiler, código, listas, tarefas) e barra de formatação ao selecionar texto, com cores
- Imagens: colar, arrastar, ampliar, copiar e salvar
- Prévia de links como no Discord
- Aba de **Tarefas** com datas, etapas dentro das tarefas e barra de progresso
- Busca em tudo, notas fixadas, exportar e importar
- Fica aberto perto do relógio, como o WhatsApp
- Sincroniza entre computadores escolhendo uma pasta do Google Drive

## Onde ficam as notas

As notas **não** ficam neste repositório. Elas ficam só no seu computador, em `%APPDATA%\Atom\notas`, ou na pasta que você escolher nas Configurações.

## Estrutura do código

| Pasta / arquivo | O que é |
|---|---|
| `resources/index.html` | Estrutura da tela |
| `resources/app.css` | Visual |
| `resources/app.js` | Toda a lógica, dividida em seções |
| `resources/icons/` | O átomo (ícone, bandeja e versão animada) |
| `neutralino.config.json` | Configuração do programa (nome, versão, janela) |
| `instalador/atom.nsi` | Script do instalador (NSIS) |
| `versao.json` | Versão mais nova, lida pelo Atom para se atualizar |
| `download/Atom-Instalador.exe` | O instalador mais recente |

## Gerar o programa

```
npm install -g @neutralinojs/neu
neu update
neu build --release --embed-resources
makensis instalador/atom.nsi   (com o Atom.exe copiado para instalador/)
```
