# Dyssolution

**Ler não deveria ser uma luta solitária.**

Em muitas salas de aula tem uma criança que lê devagar, perde a linha e volta ao começo da frase. Ela se esforça mais que os colegas e mesmo assim ouve que precisa "prestar mais atenção". Muitas vezes a família leva anos para entender o que está acontecendo. No Brasil, a dislexia costuma ser identificada só por volta dos 8 anos e meio, e a fila para fonoaudiologia no SUS pode passar de um ano. Enquanto isso, a criança aprende a acreditar que o problema é ela.

O Dyssolution quer encurtar esse caminho. Com a webcam de um notebook comum, ele acompanha o olhar e a voz de quem lê um texto curto em português e mostra **como essa leitura aconteceu**: onde ela fluiu, onde travou e quantas vezes os olhos precisaram voltar. Escolas e clínicas ganham um retrato claro e objetivo da leitura, e a família fica sabendo com quem conversar.

Tudo roda **dentro do aparelho**. O vídeo nunca sai do navegador e nunca é gravado. A tecnologia está aqui para ajudar a pessoa e a família, não para expor ninguém.

> O Dyssolution descreve a leitura; ele não faz diagnóstico. Quem avalia e decide é sempre um profissional. O que a ferramenta pode afirmar está em [docs/claims.md](docs/claims.md).

## Passo a passo

1. **Configuração.** O adulto responsável (professor, familiar ou profissional de saúde) escolhe o contexto (escola, clínica ou autoavaliação), a faixa de idade e os sensores: câmera e voz, só voz ou só toque.
2. **Verificação do aparelho.** A ferramenta confere a câmera, a luz e o microfone e dá dicas simples, como "chegue um pouco mais perto da luz".
3. **Calibração do olhar.** A pessoa segue pontos na tela, como num joguinho, e a câmera aprende para onde ela está olhando.
4. **Tarefas curtas.** Consciência fonológica, nomeação rápida e "essa palavra existe?", com instruções faladas e uma ação por tela.
5. **Leitura.** Três textos curtos em voz alta e um texto em silêncio, num formato fixo e confortável. Durante a tarefa, quem lê não vê tempo, erros nem notas.
6. **Fim.** A pessoa recebe um "Parabéns, você terminou!".
7. **Resultado.** O adulto vê o tempo por linha, os retornos do olhar e a qualidade da medida. Também pode rever a leitura linha por linha e baixar um relatório para levar ao profissional.

## Como instalar

Você precisa do [Node.js](https://nodejs.org) 22.18 ou mais recente (recomendamos o 24) e do git.

```bash
git clone git@github.com:lucasrabay/dyssolution.git
cd dyssolution
npm install
npm run dev
```

Abra http://localhost:5273 no navegador.

Para experimentar sem câmera, abra http://localhost:5273/?sim=1, que usa um olhar simulado. Para uma sessão curta, use `?short=1`.

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe o servidor (porta 8787) e o app (porta 5273) juntos. |
| `npm test` | Roda os testes. |
| `npm run check` | Checa os tipos, roda os testes, gera o build e sobe o servidor. |
| `npm run e2e` | Testa a câmera e o rastreamento num navegador com uma câmera falsa. Na primeira vez, rode antes `npx playwright install chromium`. |

## Para quem quer ir mais fundo

- Como a equipe trabalha: [CONTRIBUTING.md](CONTRIBUTING.md)
- Privacidade: [docs/privacy.md](docs/privacy.md)
- Decisões técnicas: [docs/decisions/](docs/decisions/)
- A pesquisa por trás das medidas: [research/evidence.md](research/evidence.md)
- O protótipo de medição que deu origem ao projeto: [dysdetect](https://github.com/lucasrabay/dysdetect)
