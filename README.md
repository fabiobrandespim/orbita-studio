# Órbita — Laboratório Celeste

Uma releitura moderna do projeto **flat-earth**, originalmente criado em Python/Pygame em 2016. A ideia central foi preservada como experiência visual: observar dois marcadores (Sol e Lua) percorrendo trajetórias circulares concêntricas e experimentar com ciclos, raios e alinhamentos.

> **Importante:** o projeto é uma simulação geométrica esquemática e experimental. Não é um modelo científico do sistema Terra–Sol–Lua e não demonstra que a Terra seja plana. A interface deixa essa distinção explícita.

## O que mudou

- Interface web responsiva, sem necessidade de instalar Python ou bibliotecas.
- Renderização em Canvas 2D com trilhas, brilho, anéis e eixos.
- Controles de velocidade, pausa, retomada e reinício.
- Ajuste independente dos raios do Sol e da Lua.
- Camadas visuais ativáveis individualmente.
- Métricas em tempo real e registro local de eventos.
- Atalho de teclado: **Espaço** para pausar/retomar.
- Sem credenciais, envio de e-mail, telemetria ou dependências externas de execução.

## Executar

### Opção simples
Abra `index.html` em um navegador moderno.

### Servidor local (recomendado)
Na pasta do projeto:

```bash
python3 -m http.server 8080
```

Acesse `http://localhost:8080`.

## Estrutura

```text
orbita-studio/
├── index.html
├── README.md
└── src/
    ├── app.js
    └── styles.css
```

## Personalização

Os parâmetros iniciais e as velocidades angulares ficam no objeto `state` e na função `frame()` em `src/app.js`. A aparência está centralizada em `src/styles.css`.

## Sobre o projeto original

O código antigo usava Python 2, Pygame, arquivos de imagem bitmap e uma rotina de e-mail com credenciais SMTP embutidas. A nova versão não reutiliza essas rotinas inseguras nem depende dos binários antigos. O comportamento visual foi reconstruído em uma implementação independente para navegadores.

## Licença

O projeto original foi publicado sob GNU GPL v3. Esta reimplementação é disponibilizada sob GNU GPL v3; consulte `LICENSE`.
