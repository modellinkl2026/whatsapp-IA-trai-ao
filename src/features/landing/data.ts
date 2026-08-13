import type { FakeChat, FaqItem, Feature, Testimonial } from "./types";

export const FULL_TITLE = "O que seu Cônjuge faz quando está no WhatsApp?";
export const FULL_SUB = "Descubra a verdade sobre qualquer pessoa, acessando o WhatsApp dela.";

// Código Pix "Copia e Cola" (BR Code / EMV) — chave aleatória do recebedor.
export const PIX_COPIA_COLA =
  "00020126580014BR.GOV.BCB.PIX01363988f6f3-91c2-4b2c-bc44-56036c4b42d852040000530398654049.905802BR5913CONECTSPY APP6009SAO PAULO62070503***630492EB";

export const PIX_VALOR = "9,90";

export const CLONE_STEPS: { at: number; label: string }[] = [
  { at: 0, label: "Estabelecendo conexão criptografada com o chip alvo..." },
  { at: 15, label: "Analisando estrutura de dados e chaves de segurança..." },
  { at: 32, label: "Bypass do protocolo IMEI/ICCID em andamento..." },
  { at: 48, label: "Extraindo informações de identificação primária..." },
  { at: 64, label: "Gerando nova assinatura digital e replicando dados..." },
  { at: 80, label: "Gravando informações no chip destino..." },
  { at: 93, label: "Sincronizando sessão WhatsApp interceptada..." },
];

export const DDD_MAP: Record<string, string[]> = {
  "11": ["São Paulo — SP", "Guarulhos — SP", "Osasco — SP"],
  "12": ["São José dos Campos — SP", "Taubaté — SP"],
  "13": ["Santos — SP", "São Vicente — SP"],
  "14": ["Bauru — SP", "Marília — SP"],
  "15": ["Sorocaba — SP", "Itapetininga — SP"],
  "16": ["Ribeirão Preto — SP", "São Carlos — SP"],
  "17": ["São José do Rio Preto — SP"],
  "18": ["Presidente Prudente — SP", "Araçatuba — SP"],
  "19": ["Campinas — SP", "Piracicaba — SP"],
  "21": ["Rio de Janeiro — RJ", "Niterói — RJ"],
  "22": ["Campos dos Goytacazes — RJ", "Cabo Frio — RJ"],
  "24": ["Volta Redonda — RJ", "Petrópolis — RJ"],
  "27": ["Vitória — ES", "Vila Velha — ES"],
  "28": ["Cachoeiro de Itapemirim — ES"],
  "31": ["Belo Horizonte — MG", "Contagem — MG"],
  "32": ["Juiz de Fora — MG"],
  "33": ["Governador Valadares — MG"],
  "34": ["Uberlândia — MG", "Uberaba — MG"],
  "35": ["Poços de Caldas — MG", "Varginha — MG"],
  "37": ["Divinópolis — MG"],
  "38": ["Montes Claros — MG"],
  "41": ["Curitiba — PR", "São José dos Pinhais — PR"],
  "42": ["Ponta Grossa — PR"],
  "43": ["Londrina — PR"],
  "44": ["Maringá — PR"],
  "45": ["Foz do Iguaçu — PR", "Cascavel — PR"],
  "46": ["Francisco Beltrão — PR"],
  "47": ["Joinville — SC", "Blumenau — SC"],
  "48": ["Florianópolis — SC"],
  "49": ["Chapecó — SC"],
  "51": ["Porto Alegre — RS", "Canoas — RS"],
  "53": ["Pelotas — RS", "Rio Grande — RS"],
  "54": ["Caxias do Sul — RS"],
  "55": ["Santa Maria — RS"],
  "61": ["Brasília — DF", "Taguatinga — DF"],
  "62": ["Goiânia — GO", "Aparecida de Goiânia — GO"],
  "63": ["Palmas — TO"],
  "64": ["Rio Verde — GO"],
  "65": ["Cuiabá — MT"],
  "66": ["Rondonópolis — MT"],
  "67": ["Campo Grande — MS"],
  "68": ["Rio Branco — AC"],
  "69": ["Porto Velho — RO"],
  "71": ["Salvador — BA", "Lauro de Freitas — BA"],
  "73": ["Ilhéus — BA", "Itabuna — BA"],
  "74": ["Juazeiro — BA"],
  "75": ["Feira de Santana — BA"],
  "77": ["Vitória da Conquista — BA"],
  "79": ["Aracaju — SE"],
  "81": ["Recife — PE", "Olinda — PE"],
  "82": ["Maceió — AL"],
  "83": ["João Pessoa — PB"],
  "84": ["Natal — RN"],
  "85": ["Fortaleza — CE"],
  "86": ["Teresina — PI"],
  "87": ["Petrolina — PE"],
  "88": ["Juazeiro do Norte — CE"],
  "89": ["Picos — PI"],
  "91": ["Belém — PA"],
  "92": ["Manaus — AM"],
  "93": ["Santarém — PA"],
  "94": ["Marabá — PA"],
  "95": ["Boa Vista — RR"],
  "96": ["Macapá — AP"],
  "97": ["Coari — AM"],
  "98": ["São Luís — MA"],
  "99": ["Imperatriz — MA"],
};

export const FEMALE_CHATS: FakeChat[] = [
  {
    name: "Amanda ❤️",
    initials: "A",
    preview: "amanhã não vou poder, ele desconfia…",
    time: "agora",
    unread: 12,
    accent: "oklch(0.65 0.22 20)",
    hot: true,
    messages: [
      { from: "them", text: "oi amor, tudo bem?", time: "20:12" },
      { from: "you", text: "tudo e você?", time: "20:13" },
      { from: "them", text: "quer sair amanhã?", time: "20:14" },
      { from: "them", text: "amanhã não vou poder, ele desconfia…", time: "20:15" },
      { from: "you", text: "então quinta?", time: "20:16" },
      { from: "them", text: "sim, quinta tá ótimo", time: "20:17" },
      { from: "them", text: "vai no mesmo lugar de sempre?", time: "20:18" },
      { from: "you", text: "com certeza,.reservei o quarto já", time: "20:19" },
    ],
  },
  {
    name: "Desconhecida",
    initials: "?",
    preview: "manda foto sem roupa vai 🔥",
    time: "há 2 min",
    unread: 8,
    accent: "oklch(0.6 0.2 340)",
    hot: true,
    messages: [
      { from: "them", text: "quem é você?", time: "19:45" },
      { from: "you", text: "alguém que quer te conhecer", time: "19:46" },
      { from: "them", text: "ah é?", time: "19:47" },
      { from: "you", text: "manda foto sua", time: "19:48" },
      { from: "them", text: "manda foto sem roupa vai 🔥", time: "19:49" },
      { from: "you", text: "manda a sua primeiro", time: "19:50" },
      { from: "them", text: "tô sozinha em casa agora", time: "19:51" },
      { from: "them", text: "vem aqui rapidinho", time: "19:52" },
    ],
  },
  {
    name: "Ju do trabalho",
    initials: "J",
    preview: "🎙️ áudio (0:48)",
    time: "há 6 min",
    unread: 4,
    accent: "oklch(0.68 0.16 200)",
    messages: [
      { from: "them", text: "o reunião foi adiada", time: "18:30" },
      { from: "you", text: "sério? pra quando?", time: "18:31" },
      { from: "them", text: "amanhã de manhã", time: "18:32" },
      { from: "you", text: "beleza, valeu", time: "18:33" },
      { from: "them", text: "🎙️ áudio (0:48)", time: "18:34" },
      { from: "them", text: "e aí, bora tomar uma?", time: "18:35" },
    ],
  },
  {
    name: "Grupo — Gatinhas 👯‍♀️",
    initials: "G",
    preview: "Carol: contei tudo pra ela kkkk",
    time: "há 14 min",
    unread: 3,
    accent: "oklch(0.7 0.15 80)",
    messages: [
      { from: "them", text: "Carol: gente, ele não sabe de nada", time: "17:20" },
      { from: "them", text: "Ana: kkkkkk que burro", time: "17:21" },
      { from: "them", text: "Carol: contei tudo pra ela kkkk", time: "17:22" },
      { from: "them", text: "Bia: manda print", time: "17:23" },
    ],
  },
  {
    name: "Motel Status",
    initials: "M",
    preview: "reserva confirmada — suíte 07",
    time: "há 27 min",
    unread: 1,
    accent: "oklch(0.6 0.22 25)",
    hot: true,
    messages: [
      { from: "them", text: "reserva recebida", time: "16:50" },
      { from: "them", text: "reserva confirmada — suíte 07", time: "16:51" },
      { from: "them", text: "check-in: 14h · check-out: 12h", time: "16:52" },
    ],
  },
  {
    name: "Bruna 🤫",
    initials: "B",
    preview: "apaguei tudo, pode ficar tranquilo",
    time: "há 42 min",
    unread: 2,
    accent: "oklch(0.6 0.2 280)",
    hot: true,
    messages: [
      { from: "you", text: "apagou as mensagens?", time: "15:30" },
      { from: "them", text: "sim, todas", time: "15:31" },
      { from: "them", text: "apaguei tudo, pode ficar tranquilo", time: "15:32" },
      { from: "you", text: "beleza, não sobrou nada?", time: "15:33" },
      { from: "them", text: "nada, relaxa", time: "15:34" },
    ],
  },
  {
    name: "Larissa",
    initials: "L",
    preview: "📷 foto",
    time: "há 1h",
    unread: 5,
    accent: "oklch(0.68 0.18 340)",
    hot: true,
    messages: [
      { from: "them", text: "oi, sumiu?", time: "14:00" },
      { from: "you", text: "não, tô aqui", time: "14:01" },
      { from: "them", text: "📷 foto", time: "14:02" },
      { from: "them", text: "gostou?", time: "14:03" },
      { from: "you", text: "muito", time: "14:04" },
      { from: "them", text: "quero ver você", time: "14:05" },
    ],
  },
  {
    name: "Camila 💋",
    initials: "C",
    preview: "vem me buscar 20h, ele viaja hoje",
    time: "há 2h",
    unread: 6,
    accent: "oklch(0.62 0.2 15)",
    hot: true,
    messages: [
      { from: "them", text: "ele viaja amanhã cedo", time: "13:00" },
      { from: "you", text: "e daí?", time: "13:01" },
      { from: "them", text: "vem me buscar 20h, ele viaja hoje", time: "13:02" },
      { from: "you", text: "perfeito", time: "13:03" },
      { from: "them", text: "traz aquela coisa que eu pedi", time: "13:04" },
      { from: "them", text: "e não conta pra ninguém", time: "13:05" },
    ],
  },
  {
    name: "Nubank",
    initials: "N",
    preview: "pagamento aprovado — R$ 380,00",
    time: "há 3h",
    unread: 0,
    accent: "oklch(0.55 0.18 300)",
    messages: [
      { from: "them", text: "pagamento aprovado — R$ 380,00", time: "12:00" },
      { from: "them", text: "destino: Motel Status", time: "12:01" },
    ],
  },
  {
    name: "Grupo — Trabalho",
    initials: "T",
    preview: "Rafa: reunião remarcada",
    time: "há 5h",
    unread: 0,
    accent: "oklch(0.55 0.1 180)",
    messages: [
      { from: "them", text: "Rafa: reunião remarcada", time: "10:00" },
      { from: "them", text: "Ana: tá, obrigada", time: "10:01" },
    ],
  },
  {
    name: "Isabela ✨",
    initials: "I",
    preview: "🎥 vídeo (0:22)",
    time: "ontem",
    unread: 3,
    accent: "oklch(0.65 0.2 350)",
    hot: true,
    messages: [
      { from: "them", text: "e aí, quando a gente se vê?", time: "ontem 22:10" },
      { from: "you", text: "quando você quiser", time: "ontem 22:11" },
      { from: "them", text: "🎥 vídeo (0:22)", time: "ontem 22:12" },
      { from: "them", text: "gostou?", time: "ontem 22:13" },
      { from: "you", text: "demais", time: "ontem 22:14" },
      { from: "them", text: "então vem cá", time: "ontem 22:15" },
    ],
  },
];

export const MALE_CHATS: FakeChat[] = [
  {
    name: "Amor ❤️",
    initials: "A",
    preview: "amanhã não vou poder, ela desconfia…",
    time: "agora",
    unread: 12,
    accent: "oklch(0.6 0.2 240)",
    hot: true,
  },
  {
    name: "Desconhecido",
    initials: "?",
    preview: "manda foto sem roupa vai 🔥",
    time: "há 2 min",
    unread: 8,
    accent: "oklch(0.55 0.18 260)",
    hot: true,
  },
  {
    name: "Rafael do trabalho",
    initials: "R",
    preview: "🎙️ áudio (0:48)",
    time: "há 6 min",
    unread: 4,
    accent: "oklch(0.6 0.16 210)",
  },
  {
    name: "Grupo — Os cria 🍺",
    initials: "G",
    preview: "Léo: contei tudo pra ele kkkk",
    time: "há 14 min",
    unread: 3,
    accent: "oklch(0.6 0.14 80)",
  },
  {
    name: "Motel Status",
    initials: "M",
    preview: "reserva confirmada — suíte 07",
    time: "há 27 min",
    unread: 1,
    accent: "oklch(0.6 0.22 25)",
    hot: true,
  },
  {
    name: "Ricardo 🤫",
    initials: "R",
    preview: "apaguei tudo, pode ficar tranquila",
    time: "há 42 min",
    unread: 2,
    accent: "oklch(0.55 0.2 290)",
    hot: true,
  },
  {
    name: "Diego",
    initials: "D",
    preview: "📷 foto",
    time: "há 1h",
    unread: 5,
    accent: "oklch(0.6 0.16 220)",
    hot: true,
  },
  {
    name: "Bruno 💪",
    initials: "B",
    preview: "vem me buscar 20h, ela viaja hoje",
    time: "há 2h",
    unread: 6,
    accent: "oklch(0.55 0.18 250)",
    hot: true,
  },
  {
    name: "Nubank",
    initials: "N",
    preview: "pagamento aprovado — R$ 380,00",
    time: "há 3h",
    unread: 0,
    accent: "oklch(0.55 0.18 300)",
  },
  {
    name: "Grupo — Trabalho",
    initials: "T",
    preview: "Rafa: reunião remarcada",
    time: "há 5h",
    unread: 0,
    accent: "oklch(0.55 0.1 180)",
  },
  {
    name: "Fernando ✨",
    initials: "F",
    preview: "🎥 vídeo (0:22)",
    time: "ontem",
    unread: 3,
    accent: "oklch(0.6 0.14 260)",
    hot: true,
  },
];

// Colored gradient thumbnails — abstract portraits, purposefully blurred.
export const MEDIA_TILES = [
  {
    g: "linear-gradient(135deg,oklch(0.65 0.22 20),oklch(0.4 0.15 340))",
    type: "photo" as const,
    badge: "18+",
  },
  {
    g: "linear-gradient(135deg,oklch(0.7 0.15 60),oklch(0.5 0.18 25))",
    type: "video" as const,
    duration: "0:22",
  },
  {
    g: "linear-gradient(135deg,oklch(0.6 0.2 340),oklch(0.35 0.15 280))",
    type: "photo" as const,
    badge: "18+",
  },
  { g: "linear-gradient(135deg,oklch(0.65 0.18 200),oklch(0.4 0.15 260))", type: "photo" as const },
  {
    g: "linear-gradient(135deg,oklch(0.7 0.2 30),oklch(0.4 0.15 350))",
    type: "video" as const,
    duration: "1:14",
  },
  {
    g: "linear-gradient(135deg,oklch(0.6 0.15 40),oklch(0.35 0.12 20))",
    type: "photo" as const,
    badge: "18+",
  },
];

export const MATRIX_CHARS = "01ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%&*+-<>/\\|";

export const HOW_IT_WORKS: { title: string; desc: string }[] = [
  {
    title: "Informe o número",
    desc: "Digite o WhatsApp que você quer monitorar. Sem senha, sem acesso físico ao celular.",
  },
  {
    title: "Nós clonamos a sessão",
    desc: "Nossa tecnologia replica a identidade digital do chip e intercepta a sessão ativa.",
  },
  {
    title: "Receba tudo em minutos",
    desc: "Conversas, áudios, fotos e localização chegando em tempo real no seu painel.",
  },
];

export const FEATURES: Feature[] = [
  {
    icon: "location",
    title: "Localização em tempo real",
    desc: "Saiba exatamente onde a pessoa está a cada minuto, com histórico de deslocamentos.",
  },
  {
    icon: "mic",
    title: "Áudios e chamadas",
    desc: "Ouça mensagens de voz e veja o registro completo de chamadas, até as apagadas.",
  },
  {
    icon: "gallery",
    title: "Fotos e vídeos",
    desc: "Acesse toda a galeria de mídias trocadas, mesmo as que foram excluídas.",
  },
  {
    icon: "trash",
    title: "Conversas apagadas",
    desc: "Recupere mensagens deletadas dos dois lados antes que sejam perdidas para sempre.",
  },
  {
    icon: "call",
    title: "Registro de chamadas",
    desc: "Duração, horário e contato de todas as ligações, com alertas de chamadas suspeitas.",
  },
  {
    icon: "ghost",
    title: "100% anônimo e invisível",
    desc: "O monitoramento é totalmente discreto. O alvo nunca percebe, nunca suspeita.",
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Marcos V.",
    initials: "MV",
    role: "Descobriu traição em 2 dias",
    stars: 5,
    text: "Desconfiava há meses e vivia com ansiedade. Em 2 dias tive todas as provas: conversas, áudios e até a localização. Foi doloroso, mas me libertou.",
    accent: "oklch(0.65 0.19 150)",
  },
  {
    name: "Juliana R.",
    initials: "JR",
    role: "Protegeu o próprio negócio",
    stars: 5,
    text: "Usei para monitorar um sócio que estava vazando informações. Em uma semana descobri tudo. Simples, rápido e ninguém nunca desconfiou.",
    accent: "oklch(0.62 0.16 200)",
  },
  {
    name: "Carlos E.",
    initials: "CE",
    role: "Confirmou as suspeitas",
    stars: 4,
    text: "Funcionou exatamente como prometido. A parte do suporte demorou um pouco no começo, mas depois que ativou, foi certeiro. Recomendo.",
    accent: "oklch(0.66 0.18 270)",
  },
];

export const FAQS: FaqItem[] = [
  {
    q: "A pessoa vai descobrir que estou monitorando?",
    a: "Não. O acesso é feito por replicação da sessão, sem instalar nada no celular do alvo. Não aparece notificação, não há conexão visível e nada fica registrado no aparelho dela.",
  },
  {
    q: "Preciso da senha ou do celular da pessoa?",
    a: "Não. Basta o número do WhatsApp com DDD. A sessão é replicada diretamente pelos servidores, sem necessidade de senha, código ou acesso físico ao aparelho.",
  },
  {
    q: "Em quanto tempo recebo os dados?",
    a: "O processo de clonagem leva cerca de 2 minutos. Após a ativação, conversas, mídias e localização aparecem em tempo real no painel.",
  },
  {
    q: "Funciona para qualquer operadora e número?",
    a: "Sim. Todos os DDDs e as principais operadoras do Brasil são suportados: Vivo, Claro, TIM e Oi, em números fixos e móveis.",
  },
  {
    q: "Como funciona o pagamento?",
    a: "O pagamento é feito via Pix, com liberação automática e imediata após a confirmação. Você também pode baixar o aplicativo antes e testar gratuitamente.",
  },
  {
    q: "Posso cancelar quando quiser?",
    a: "Sim. A assinatura é mensal e sem fidelidade. Você pode cancelar a qualquer momento diretamente no painel, sem multa ou burocracia.",
  },
];

export const FOOTER_LINKS: { label: string; href: string }[] = [
  { label: "Como funciona", href: "#como-funciona" },
  { label: "Recursos", href: "#recursos" },
  { label: "Depoimentos", href: "#depoimentos" },
  { label: "Dúvidas frequentes", href: "#faq" },
];

export const TRUST_POINTS: { label: string; value: string }[] = [
  { value: "+83.690", label: "perfis analisados hoje" },
  { value: "+2,4 mi", label: "usuários ativos" },
  { value: "4.9/5", label: "avaliação média" },
  { value: "99,9%", label: "taxa de sucesso" },
];
