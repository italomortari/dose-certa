# Dose Certa · versão 15

## Novidades da jornada

Toque na Capi no Início para percorrer dicas. No Diário PRO, abra Calendário para navegar pelos registros e lembretes, ou Estoque para atualizar as quantidades e consultar o aviso de estoque baixo. A baixa é manual. Em Dose, escolha Injetável para marcar o local usado. O mapa considera registros rápidos anteriores e registros completos com dose dos dias anteriores.

Em Fotos, use JPEG, PNG ou WebP de até 10 MB. Escolha dois registros nas listas para comparar. As imagens originais ficam no IndexedDB do navegador, inclusive no modo online. Elas podem conter metadados. Não há backup, envio ao servidor ou proteção contra acesso por outra pessoa usando o mesmo perfil no aparelho. Use dados e imagens fictícios nos testes.

Em Comunidade, siga grupos neste dispositivo. Conquistas contam dias distintos com registros de acompanhamento e ficam privadas. No modo local, as mensagens ficam no navegador. Para ativar a troca real entre assinantes, siga a configuração remota abaixo, execute também supabase/comunidade.sql e publique a função atualizada. No painel administrativo do Supabase, revise as linhas em dc_posts e marque approved como true apenas após moderação. Remova mensagens inadequadas. A lista traz as 50 mensagens mais recentes visíveis no grupo, incluindo as próprias pendentes. O servidor associa mensagens à conta. Antes do lançamento, defina responsáveis, política de privacidade, denúncias e limites de envio.

## Diário PRO e bioimpedância

No Diário, toque em **+ Exame**. Informe data, hora e as medidas disponíveis no laudo. A identificação do aparelho ou clínica é opcional. Use vírgula ou ponto nos decimais. Campos vazios ficam sem valor. A comparação usa o exame selecionado e um anterior à escolha. Diferenças de percentuais são expressas em pontos percentuais. Não há classificação clínica dos resultados.

Em Evolução, escolha o indicador e o período. Toque na curva ou use as setas para consultar uma medida. O gráfico inclui também campos compatíveis dos registros completos. Os atalhos Dose, Peso e Sintoma funcionam de forma independente. O contador usa o próximo lembrete agendado, sem deduzir horários a partir de doses. Os dados rápidos podem ser editados ou removidos no Histórico rápido e constam no relatório. O histórico completo anterior foi preservado.

As informações são armazenadas neste navegador por conta, inclusive no modo remoto. No perfil compartilhado, use dados fictícios. Para levar as informações a uma consulta, confira o relatório antes de copiá-lo.

## Para abrir no Android

Extraia o ZIP. No repositório dose-certa, substitua os arquivos da raiz e mantenha as pastas na mesma estrutura. O index.html precisa estar na raiz. Publique os arquivos da interface, inclusive journey.js, journey.css, icons/capi.png, tracking.js, tracking.css, config.js, account.js, account.css, ui.css, TAILWIND-LICENSE.txt, manifest.webmanifest, service-worker.js, profissionais.json e icons/. A pasta supabase/ e este guia podem ficar fora da publicação estática.

O cache mudou para v15. Carregue a página atualizada no navegador e reabra o aplicativo instalado. Evite limpar os dados do site, pois isso apaga os registros locais. O botão Instalar pode aparecer na página inicial. A opção também está em Mais.

### Conta pessoal de avaliação

- **Ítalo Mortari** usa o login já existente, com acesso contínuo ao PRO no modo local.
- **E-mail** — demo@dosecerta.app
- **Senha** — DoseCerta2026!
- Use Início → Já tenho uma conta. Para editar informações, toque em Perfil no cabeçalho ou use Mais → Editar meu perfil. O nome desta conta é fixo.
- A sessão de teste anterior é reconhecida. Os registros anteriores do Diário, metas e lembretes continuam disponíveis nessa conta. Perfis gratuitos antigos deixam de ser exibidos. Os rascunhos profissionais antigos não são atribuídos automaticamente a uma nova identidade.

### Planos e acesso

| Acesso | Preço | Regra |
| --- | --- | --- |
| Visitante | Grátis | Sem cadastro, com Medidor, guias, IMC, Papo Reto e consulta da Rede |
| Pessoal mensal | R$ 10/mês | 7 dias grátis por conta pessoal |
| Pessoal anual | R$ 96/ano | Equivale a R$ 8/mês, com 7 dias grátis e economia de R$ 24 por ano |
| Profissional | R$ 10/mês | Divulga médicos e nutricionistas após autorização, conferência do registro e pagamento. Sem período grátis |

A criação de um perfil pessoal inicia um único período de 168 horas, sem cartão e sem cobrança automática. Quando acaba, o acesso ao acompanhamento fica bloqueado. A assinatura é contratada separadamente, depois do período gratuito. O plano anual aparece selecionado inicialmente. A conta profissional usa e-mail próprio, separado do pessoal. Não concede acesso a registros de pacientes.

Em Rede → Área profissional é possível preparar dados, conferir o cartão e salvar um rascunho. No modo remoto cada edição exige nova análise e suspende temporariamente a divulgação. Retirar a ficha não cancela a mensalidade. Para cancelá-la, use Gerenciar mensalidade.

## O que funciona sem servidor

O pacote vem com online desativado em config.js. Conta local e ensaio de expiração funcionam no mesmo navegador. Os cadastros locais não geram pagamentos, anúncios públicos, segurança de conta ou sincronização. Não use dados pessoais reais nesse modo. A credencial de avaliação está no código público. Os registros e campos opcionais do perfil são separados por conta no navegador, mas não são criptografados. A sessão usa sessionStorage e o cadastro local usa localStorage. Os lembretes funcionam com o app aberto.

## Como configurar as assinaturas em homologação

A integração incluída usa Supabase Auth, uma Edge Function e Stripe Checkout. Configure primeiro um ambiente de testes. O modo remoto desliga o login local de Ítalo e não migra cadastros locais. Os campos de saúde e o Diário continuam somente no aparelho. O servidor trata autenticação, nome, papel, plano, acesso e dados autorizados da divulgação. O controle dos recursos executados exclusivamente no navegador não é uma barreira de segurança contra alterações do cliente.

1. Crie ou use um projeto Supabase. Configure login por e-mail e senha com confirmação de e-mail e Site URL apontando para a página do app. Execute supabase/assinaturas.sql no editor SQL. É independente dos esquemas antigos. A tabela dc_members é acessada somente pela função de servidor. O prazo gratuito remoto começa no primeiro acesso confirmado.
2. Crie três preços recorrentes distintos em BRL no Stripe. Pessoal mensal de 1000 centavos, pessoal anual de 9600 centavos e divulgação mensal de 1000 centavos. Use quantidade um, valor fixo, sem descontos, sem teste no provedor e sem troca de produto pelo portal. Ative o portal do cliente para gerenciar cartão e cancelamento ao fim do ciclo.
3. Vincule o projeto na CLI do Supabase. Na pasta que contém supabase/, implante a função dose-certa. O arquivo config.toml permite chamadas públicas para a lista e os eventos assinados. A função valida o token do usuário para as demais operações. O runtime fornece SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.
4. Configure os segredos da função no painel do Supabase. Use APP_URL com o endereço HTTPS completo, por exemplo https://italomortari.github.io/dose-certa/ sem parâmetros. Configure STRIPE_SECRET_KEY, PRICE_MONTHLY, PRICE_ANNUAL e PRICE_NETWORK. Não salve segredos no Git, no config.js ou nos arquivos públicos.
5. Configure o webhook do Stripe para https://SEU-PROJETO.supabase.co/functions/v1/dose-certa. Cadastre checkout.session.completed, customer.subscription.created, customer.subscription.updated, customer.subscription.deleted, invoice.paid e invoice.payment_failed. Salve o segredo do endpoint em STRIPE_WEBHOOK_SECRET na função. Eventos inválidos são recusados. A função consulta a assinatura atual e a fatura paga para determinar a validade.
6. Na raiz web, edite config.js. Use online igual a true, url igual à URL do projeto Supabase sem barra final e publishableKey igual à chave pública. Não configure chaves privadas no navegador. Deixe profissionais.json vazio. O diretório remoto busca os dados da função. Ao mudar de ambiente, atualize a versão do cache do service worker e publique novamente.
7. Para moderar, confira nome, categoria, especialidade, número, conselho e autorização do profissional. No editor de tabelas do Supabase, abra dc_members, confira a versão atual de listing e marque verified como verdadeiro somente quando o registro tiver sido validado. Com isso o profissional poderá pagar. A listagem pública só retorna perfis verificados, autorizados e pagos dentro da validade. Para suspender uma ficha, desmarque verified.
8. Antes de usar dinheiro real, valide no ambiente de testes o cadastro por e-mail, a expiração do período gratuito, o checkout de cada preço, renovação, falha, cancelamento, edição e retirada do perfil. Confira a entrega dos eventos e o portal. Configure limites de requisições e revise proteção de dados, termos, acesso e conteúdo clínico antes do lançamento. A moderação é manual. A cobrança e os webhooks não foram exercitados com contas reais.

### Comandos da CLI do Supabase

Após autenticar a CLI, execute estes comandos na pasta extraída. Troque SEU_PROJETO pelo identificador do projeto.

```sh
supabase link --project-ref SEU_PROJETO
supabase functions deploy dose-certa
```

O arquivo de configuração usado pelo navegador é o config.js na raiz do site. O diretório supabase/ contém a função e o SQL. Guarde as chaves privadas apenas no painel de segredos do projeto.

### Verificação da entrega

Os novos fluxos locais foram testados no Chromium em larguras de 390 e 320 px. A comunidade remota não foi implantada nem testada com contas reais. Não houve publicação ou cobrança.

### Referências de integração

- https://supabase.com/docs/guides/functions/examples/stripe-webhooks
- https://supabase.com/docs/guides/functions/auth
- https://docs.stripe.com/billing/subscriptions/webhooks
- https://docs.stripe.com/customer-management
