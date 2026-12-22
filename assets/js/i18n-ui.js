/* CM Collaborator – static interface catalogue. See Translate-CM-Collaborator/README.md.
 * Only call literal() with trusted source literals, NEVER user content or completed HTML. */
(function () {
  "use strict";
  const C = {
  "Algo deu errado": [
    "Something went wrong",
    "Algo salió mal",
    null
  ],
  "agora": [
    "now",
    "ahora",
    "agora"
  ],
  "há": [
    "ago",
    "hace",
    "há"
  ],
  "dia": [
    "day",
    "día",
    "dia"
  ],
  "dias": [
    "days",
    "días",
    "dias"
  ],
  "Cancelar": [
    "Cancel",
    "Cancelar",
    "Cancelar"
  ],
  "Confirmar": [
    "Confirm",
    "Confirmar",
    "Confirmar"
  ],
  "Sem responsável": [
    "Unassigned",
    "Sin responsable",
    "Sem responsável"
  ],
  "Todas as áreas": [
    "All areas",
    "Todas las áreas",
    "Todas as áreas"
  ],
  "Geral": [
    "General",
    "General",
    "Geral"
  ],
  "Cadeia de valor de serviço (ITIL 4)": [
    "Service value chain (ITIL 4)",
    "Cadena de valor del servicio (ITIL 4)",
    "Cadeia de valor do serviço (ITIL 4)"
  ],
  "Ciclo de vida de produtos e serviços (ITIL 5)": [
    "Product and service lifecycle (ITIL 5)",
    "Ciclo de vida de productos y servicios (ITIL 5)",
    "Ciclo de vida de produtos e serviços (ITIL 5)"
  ],
  "Triagem": [
    "Triage",
    "Triaje",
    "Triagem"
  ],
  "1ª resposta": [
    "First response",
    "Primera respuesta",
    "Primeira resposta"
  ],
  "Contenção": [
    "Containment",
    "Contención",
    "Contenção"
  ],
  "Resolução": [
    "Resolution",
    "Resolución",
    "Resolução"
  ],
  "violado": [
    "breached",
    "incumplido",
    "violado"
  ],
  "cumprido": [
    "met",
    "cumplido",
    "cumprido"
  ],
  "pausado": [
    "paused",
    "pausado",
    "em pausa"
  ],
  "Ir para Meus quadros": [
    "Go to My boards",
    "Ir a Mis tableros",
    null
  ],
  "É preciso fazer login": [
    "Sign in required",
    "Es necesario iniciar sesión",
    null
  ],
  "O ITSM precisa do ambiente online.": [
    "ITSM requires an online connection.",
    "ITSM necesita conexión a internet.",
    "O ITSM requer ligação à Internet."
  ],
  "Faça login para continuar": [
    "Sign in to continue",
    "Inicia sesión para continuar",
    null
  ],
  "Abra “Meus quadros”, entre com o e-mail convidado e volte a este link.": [
    "Open “My boards”, sign in with the invited e-mail and come back to this link.",
    "Abre “Mis tableros”, entra con el correo invitado y vuelve a este enlace.",
    null
  ],
  "workspaces": [
    "workspaces",
    "espacios de trabajo",
    null
  ],
  "Gestão de serviços (ITSM) ·": [
    "Service management (ITSM) ·",
    "Gestión de servicios (ITSM) ·",
    "Gestão de serviços (ITSM) ·"
  ],
  "Conectada": [
    "Connected",
    "Conectada",
    "Ligada"
  ],
  "Voltar": [
    "Back",
    "Volver",
    "Voltar"
  ],
  "Gestão de serviços": [
    "Service management",
    "Service management",
    null
  ],
  "ITSM · ITIL 4 e ITIL 5 · módulo adicional": [
    "ITSM · ITIL 4 and ITIL 5 · add-on module",
    "ITSM · ITIL 4 e ITIL 5 · módulo adicional",
    "ITSM · ITIL 4 e ITIL 5 · módulo adicional"
  ],
  "Nova central de serviços": [
    "New service centre",
    "Nueva central de servicios",
    "Nova central de serviços"
  ],
  "Módulo adicional": [
    "Add-on module",
    "Módulo adicional",
    null
  ],
  "Central de serviços com ITIL 4 e ITIL 5": [
    "Service centre with ITIL 4 and ITIL 5",
    "Central de servicios con ITIL 4 e ITIL 5",
    "Central de serviços com ITIL 4 e ITIL 5"
  ],
  "Portal do solicitante, incidentes, requisições, problemas, mudanças, SLAs, catálogo, base de conhecimento e CMDB, conectados aos seus workspaces e planejamentos.": [
    "Requester portal, incidents, requests, problems, changes, SLAs, catalogue, knowledge base and CMDB, connected to your workspaces and plans.",
    "Portal del solicitante, incidentes, solicitudes, problemas, cambios, SLA, catálogo, base de conocimiento y CMDB, conectados con tus espacios y planificaciones.",
    "Portal do requerente, incidentes, pedidos, problemas, alterações, SLAs, catálogo, base de conhecimento e CMDB, ligados aos seus espaços de trabalho e planeamentos."
  ],
  "Como funciona": [
    "How it works",
    "Cómo funciona",
    null
  ],
  "Criar a partir de um modelo": [
    "Create from a template",
    "Crear desde una plantilla",
    "Criar a partir de um modelo"
  ],
  "Minhas centrais": [
    "My service centres",
    "Mis centrales",
    "As minhas centrais"
  ],
  "· conectada": [
    "· connected",
    "· conectada",
    "· ligada"
  ],
  "Nenhuma central ainda. Crie a primeira e comece pelo catálogo de serviços de exemplo.": [
    "No service centres yet. Create one and start with the example service catalogue.",
    "Aún no hay centrales. Crea una y empieza con el catálogo de ejemplo.",
    "Ainda não há centrais. Crie a primeira e comece pelo catálogo de exemplo."
  ],
  "Você ainda não participa de nenhuma central de serviços.": [
    "You do not belong to a service centre yet.",
    "Aún no perteneces a ninguna central de servicios.",
    "Ainda não pertence a nenhuma central de serviços."
  ],
  "O ITSM é um módulo adicional.": [
    "ITSM is an add-on module.",
    "ITSM es un módulo adicional.",
    "O ITSM é um módulo adicional."
  ],
  "Ele não está incluído na licença dos seus workspaces. Solicite o acesso e a equipe da Digital Agile Technology entra em contato (há acesso de teste).": [
    "It is not included in your workspace licences. Request access and the Digital Agile Technology team will contact you (trial access is available).",
    "No está incluido en las licencias de tus espacios. Solicita acceso y el equipo de Digital Agile Technology contactará contigo (hay acceso de prueba).",
    "Não está incluído na licença dos seus espaços de trabalho. Peça acesso e a equipa da Digital Agile Technology entrará em contacto (há acesso de avaliação)."
  ],
  "Solicitar acesso": [
    "Request access",
    "Solicitar acceso",
    "Pedir acesso"
  ],
  "Alguns dos seus workspaces não têm o módulo ITSM na licença:": [
    "Some of your workspaces do not have an ITSM licence:",
    "Algunos espacios no tienen licencia ITSM:",
    "Alguns dos seus espaços de trabalho não têm licença ITSM:"
  ],
  "Pedido enviado ✓": [
    "Request sent ✓",
    "Solicitud enviada ✓",
    null
  ],
  "Modelo:": [
    "Template:",
    "Plantilla:",
    "Modelo:"
  ],
  "A central pertence a um workspace (licença do módulo) e pode ser conectada depois a outros workspaces e planejamentos.": [
    "The centre belongs to a workspace (module licence) and can later connect to other workspaces and plans.",
    "La central pertenece a un espacio (licencia del módulo) y puede conectarse a otros espacios y planificaciones.",
    "A central pertence a um espaço de trabalho (licença do módulo) e pode ser ligada a outros espaços e planeamentos."
  ],
  "Workspace (dono da licença)": [
    "Workspace (licence holder)",
    "Espacio de trabajo (titular de la licencia)",
    "Espaço de trabalho (titular da licença)"
  ],
  "Referência ITIL exibida": [
    "Displayed ITIL reference",
    "Referencia ITIL mostrada",
    "Referência ITIL apresentada"
  ],
  "ITIL 4 e ITIL 5 (recomendado)": [
    "ITIL 4 and ITIL 5 (recommended)",
    "ITIL 4 e ITIL 5 (recomendado)",
    "ITIL 4 e ITIL 5 (recomendado)"
  ],
  "Só ITIL 4": [
    "ITIL 4 only",
    "Solo ITIL 4",
    "Apenas ITIL 4"
  ],
  "Só ITIL 5": [
    "ITIL 5 only",
    "Solo ITIL 5",
    "Apenas ITIL 5"
  ],
  "Áreas de atendimento (modelos – dá para mudar depois em Administração)": [
    "Service areas (templates – editable later in Administration)",
    "Áreas de atención (plantillas editables en Administración)",
    "Áreas de atendimento (modelos editáveis na Administração)"
  ],
  "ofertas ·": [
    "offerings ·",
    "ofertas ·",
    "ofertas ·"
  ],
  "grupos": [
    "groups",
    "grupos",
    "grupos"
  ],
  "· SLA 24×7": [
    "· 24×7 SLA",
    "· SLA 24×7",
    "· SLA 24×7"
  ],
  "Criar central": [
    "Create service centre",
    "Crear central",
    "Criar central"
  ],
  "Central de serviços –": [
    "Service centre –",
    "Central de servicios –",
    "Central de serviços –"
  ],
  "Incidentes": [
    "Incidents",
    "Incidentes",
    "Incidentes"
  ],
  "Requisições": [
    "Requests",
    "Solicitudes",
    "Pedidos"
  ],
  "Mudanças": [
    "Changes",
    "Cambios",
    "Alterações"
  ],
  "Problemas": [
    "Problems",
    "Problemas",
    "Problemas"
  ],
  "Central de serviço": [
    "Service desk",
    "Centro de atención",
    "Central de serviço"
  ],
  "Como redefinir sua senha": [
    "How to reset your password",
    "Cómo restablecer tu contraseña",
    "Como redefinir a sua palavra-passe"
  ],
  "Servidor de e-mail": [
    "Email server",
    "Servidor de correo",
    "Servidor de e-mail"
  ],
  "Diretório de usuários (SSO)": [
    "User directory (SSO)",
    "Directorio de usuarios (SSO)",
    "Diretório de utilizadores (SSO)"
  ],
  "Rede Wi-Fi do escritório": [
    "Office Wi-Fi network",
    "Red wifi de la oficina",
    "Rede Wi-Fi do escritório"
  ],
  "Firewall de borda": [
    "Edge firewall",
    "Cortafuegos perimetral",
    "Firewall de perímetro"
  ],
  "Sem acesso": [
    "No access",
    "Sin acceso",
    null
  ],
  "Seu acesso a esta central de serviços pode ter terminado, ou a licença do módulo ITSM expirou.": [
    "Your access to this service centre or its ITSM licence may have expired.",
    "Puede que haya caducado tu acceso a esta central o su licencia ITSM.",
    "O seu acesso a esta central ou a licença ITSM podem ter expirado."
  ],
  "Ver minhas centrais": [
    "View my service centres",
    "Ver mis centrales",
    "Ver as minhas centrais"
  ],
  "Seu e-mail não participa desta central de serviços, ou o acesso terminou.": [
    "Your email is not registered with this centre, or access has expired.",
    "Tu correo no pertenece a esta central o el acceso ha caducado.",
    "O seu e-mail não está registado nesta central ou o acesso expirou."
  ],
  "Central de serviços da sua empresa": [
    "Your company's service centre",
    "Central de servicios de tu empresa",
    "Central de serviços da sua empresa"
  ],
  "O seu domínio @": [
    "Your domain @",
    "Tu dominio @",
    "O seu domínio @"
  ],
  "está liberado nesta central. Entre como solicitante para abrir e acompanhar chamados.": [
    "is allowed in this centre. Join as a requester to open and track tickets.",
    "está autorizado en esta central. Entra como solicitante para abrir y seguir solicitudes.",
    "está autorizado nesta central. Entre como requerente para abrir e acompanhar pedidos."
  ],
  "Entrar na central": [
    "Join service centre",
    "Entrar en la central",
    "Entrar na central"
  ],
  "Central de serviços": [
    "Service centre",
    "Central de servicios",
    null
  ],
  "Não foi possível ler a central. A licença do módulo ITSM pode ter expirado ou seu acesso terminou.": [
    "Unable to load the centre. Its ITSM licence or your access may have expired.",
    "No se pudo cargar la central. Puede que haya caducado su licencia ITSM o tu acceso.",
    "Não foi possível carregar a central. A licença ITSM ou o seu acesso podem ter expirado."
  ],
  "sistema": [
    "system",
    "sistema",
    "sistema"
  ],
  "Fechamento automático após": [
    "Automatic closure after",
    "Cierre automático después de",
    "Fecho automático após"
  ],
  "Portal": [
    "Portal",
    "Portal",
    "Portal"
  ],
  "Fila": [
    "Queue",
    "Cola",
    "Fila"
  ],
  "Quadros": [
    "Boards",
    "Tableros",
    "Quadros"
  ],
  "Melhorias": [
    "Improvements",
    "Mejoras",
    "Melhorias"
  ],
  "Catálogo": [
    "Catalogue",
    "Catálogo",
    "Catálogo"
  ],
  "Conhecimento": [
    "Knowledge",
    "Conocimiento",
    "Conhecimento"
  ],
  "Monitoramento": [
    "Monitoring",
    "Monitorización",
    "Monitorização"
  ],
  "Painel": [
    "Dashboard",
    "Panel",
    "Painel"
  ],
  "Administração": [
    "Administration",
    "Administración",
    "Administração"
  ],
  "Gestor": [
    "Manager",
    "Gestor",
    "Gestor"
  ],
  "Agente": [
    "Agent",
    "Agente",
    "Agente"
  ],
  "Solicitante": [
    "Requester",
    "Solicitante",
    "Requerente"
  ],
  "Filtrar por área": [
    "Filter by area",
    "Filtrar por área",
    "Filtrar por área"
  ],
  "Novo": [
    "New",
    "Nuevo",
    "Novo"
  ],
  "Ajuda": [
    "Help",
    "Ayuda",
    "Ajuda"
  ],
  "Seções": [
    "Sections",
    "Secciones",
    "Secções"
  ],
  "Criar": [
    "Create",
    "Crear",
    "Criar"
  ],
  "Artigo de conhecimento": [
    "Knowledge article",
    "Artículo de conocimiento",
    "Artigo de conhecimento"
  ],
  "Gerenciamento do conhecimento": [
    "Knowledge management",
    "Gestión del conocimiento",
    "Gestão do conhecimento"
  ],
  "Como podemos ajudar?": [
    "How can we help?",
    "¿Cómo podemos ayudarte?",
    "Como podemos ajudar?"
  ],
  "Descreva o que você precisa ou o que aconteceu": [
    "Describe what you need or what happened",
    "Describe qué necesitas o qué ha ocurrido",
    "Descreva o que precisa ou o que aconteceu"
  ],
  "Catálogo de serviços": [
    "Service catalogue",
    "Catálogo de servicios",
    "Catálogo de serviços"
  ],
  "Atendimento": [
    "Service desk",
    "Atención",
    null
  ],
  "Serviço": [
    "Service",
    "Servicios",
    null
  ],
  "produto digital": [
    "digital product",
    "producto digital",
    "produto digital"
  ],
  "· exige aprovação": [
    "· approval required",
    "· requiere aprobación",
    "· requer aprovação"
  ],
  "O catálogo ainda está vazio.": [
    "The catalogue is empty.",
    "El catálogo está vacío.",
    "O catálogo ainda está vazio."
  ],
  "Cadastre serviços e ofertas na aba Catálogo.": [
    "Add services and offerings in the Catalogue tab.",
    "Añade servicios y ofertas en la pestaña Catálogo.",
    "Registe serviços e ofertas no separador Catálogo."
  ],
  "Meus chamados": [
    "My tickets",
    "Mis solicitudes",
    "Os meus pedidos"
  ],
  "Confirme a solução": [
    "Confirm the resolution",
    "Confirma la solución",
    "Confirme a solução"
  ],
  "Aguardando você": [
    "Waiting for you",
    "Pendiente de tu respuesta",
    "A aguardar a sua resposta"
  ],
  "Você ainda não abriu chamados. Escolha um item do catálogo ao lado.": [
    "You have not opened any tickets. Choose an item from the catalogue.",
    "Aún no has abierto solicitudes. Elige un elemento del catálogo.",
    "Ainda não abriu pedidos. Escolha um item do catálogo."
  ],
  "Talvez isto resolva:": [
    "This might help:",
    "Esto podría ayudarte:",
    "Talvez isto ajude:"
  ],
  "Nenhum artigo encontrado. Escolha “Relatar um problema” ou um item do catálogo.": [
    "No articles found. Choose “Report a problem” or an item from the catalogue.",
    "No se encontraron artículos. Elige «Informar de un problema» o un elemento del catálogo.",
    "Não foram encontrados artigos. Escolha «Comunicar um problema» ou um item do catálogo."
  ],
  "O que aconteceu?": [
    "What happened?",
    "¿Qué ha ocurrido?",
    "O que aconteceu?"
  ],
  "Resumo do pedido": [
    "Request summary",
    "Resumen de la solicitud",
    "Resumo do pedido"
  ],
  "Desde quando, o que você tentou, mensagem de erro…": [
    "When it started, what you tried, error message…",
    "Desde cuándo, qué has intentado, mensaje de error…",
    "Desde quando, o que tentou, mensagem de erro…"
  ],
  "Informações que ajudam a atender": [
    "Information that helps us assist you",
    "Información que nos ayuda a atenderte",
    "Informações que ajudam a prestar assistência"
  ],
  "Não apague o e-mail ou arquivo suspeito e não clique em mais nada. A equipe de segurança vai analisar.": [
    "Do not delete the suspicious email or file or click anything else. The security team will investigate.",
    "No borres el correo o archivo sospechoso ni hagas más clics. El equipo de seguridad lo analizará.",
    "Não elimine o e-mail ou ficheiro suspeito nem clique em mais nada. A equipa de segurança irá analisar."
  ],
  "Quanto isso afeta o trabalho?": [
    "How does this affect your work?",
    "¿Cómo afecta al trabajo?",
    "Como afeta o trabalho?"
  ],
  "Só a mim": [
    "Just me",
    "Solo a mí",
    "Apenas a mim"
  ],
  "Minha equipe ou área": [
    "My team or area",
    "Mi equipo o área",
    "A minha equipa ou área"
  ],
  "Muitas pessoas ou clientes": [
    "Many people or customers",
    "Muchas personas o clientes",
    "Muitas pessoas ou clientes"
  ],
  "Qual a urgência?": [
    "How urgent is it?",
    "¿Qué urgencia tiene?",
    "Qual é a urgência?"
  ],
  "Posso esperar": [
    "I can wait",
    "Puedo esperar",
    "Posso esperar"
  ],
  "Atrapalha, mas consigo trabalhar": [
    "Disruptive, but I can work",
    "Dificulta el trabajo, pero puedo continuar",
    "Dificulta o trabalho, mas consigo continuar"
  ],
  "Estou parado(a)": [
    "I cannot work",
    "No puedo trabajar",
    "Não consigo trabalhar"
  ],
  "Serviço ou produto afetado": [
    "Affected service or product",
    "Servicio o producto afectado",
    "Serviço ou produto afetado"
  ],
  "Não sei": [
    "I don't know",
    "No lo sé",
    "Não sei"
  ],
  "Categoria": [
    "Category",
    "Categoría",
    null
  ],
  "Abrir chamado": [
    "Open ticket",
    "Abrir solicitud",
    "Abrir pedido"
  ],
  "Enviar pedido": [
    "Submit request",
    "Enviar pedido",
    null
  ],
  "Artigos que podem resolver:": [
    "Articles that may help:",
    "Artículos que pueden ayudar:",
    "Artigos que podem ajudar:"
  ],
  "Chamado registrado:": [
    "Ticket registered:",
    "Solicitud registrada:",
    "Pedido registado:"
  ],
  "Incidente grave": [
    "Major incident",
    "Incidente grave",
    "Incidente grave"
  ],
  "Chave": [
    "Key",
    "Clave",
    "Chave"
  ],
  "Título": [
    "Title",
    "Título",
    "Título"
  ],
  "Tipo": [
    "Type",
    "Tipo",
    "Tipo"
  ],
  "Prior.": [
    "Priority",
    "Prior.",
    "Prior."
  ],
  "Status": [
    "Status",
    "Estado",
    "Estado"
  ],
  "Grupo": [
    "Group",
    "Grupo",
    "Grupo"
  ],
  "Responsável": [
    "Assignee",
    "Responsable",
    "Responsável"
  ],
  "Atualizado": [
    "Updated",
    "Actualizado",
    "Atualizado"
  ],
  "Atribuídos a mim": [
    "Assigned to me",
    "Asignados a mí",
    "Atribuídos a mim"
  ],
  "Meus grupos": [
    "My groups",
    "Mis grupos",
    "Os meus grupos"
  ],
  "SLA em risco ou violado": [
    "SLA at risk or breached",
    "SLA en riesgo o incumplido",
    "SLA em risco ou violado"
  ],
  "Aguardando minha aprovação": [
    "Waiting for my approval",
    "Pendientes de mi aprobación",
    "A aguardar a minha aprovação"
  ],
  "Incidentes graves": [
    "Major incidents",
    "Incidentes graves",
    "Incidentes graves"
  ],
  "Todos abertos": [
    "All open",
    "Todos los abiertos",
    "Todos abertos"
  ],
  "incidente grave em andamento": [
    "major incident in progress",
    "incidente grave en curso",
    "incidente grave em curso"
  ],
  "incidentes graves em andamento": [
    "major incidents in progress",
    "incidentes graves en curso",
    "incidentes graves em curso"
  ],
  "Nada nesta fila.": [
    "Nothing in this queue.",
    "No hay nada en esta cola.",
    "Nada nesta fila."
  ],
  "Abertos": [
    "Open",
    "Abrir",
    null
  ],
  "Encerrados": [
    "Closed",
    "Cerrados",
    "Fechados"
  ],
  "Todos": [
    "All",
    "Todos",
    "Todos"
  ],
  "Buscar": [
    "Search",
    "Buscar",
    "Pesquisar"
  ],
  "Nenhum registro aqui.": [
    "No records here.",
    "No hay registros aquí.",
    "Não há registos aqui."
  ],
  "Serviço:": [
    "Service:",
    "Servicio:",
    "Serviço:"
  ],
  "Categoria:": [
    "Category:",
    "Categoría:",
    "Categoria:"
  ],
  "IC:": [
    "CI:",
    "EC:",
    "IC:"
  ],
  "Identificação por tendência: nenhum grupo com": [
    "Trend detection: no group with",
    "Detección de tendencias: ningún grupo con",
    "Deteção de tendências: nenhum grupo com"
  ],
  "ou mais incidentes sem problema ligado nos últimos": [
    "or more incidents without a linked problem in the last",
    "o más incidentes sin problema vinculado en los últimos",
    "ou mais incidentes sem problema associado nos últimos"
  ],
  "dias.": [
    "days.",
    "días.",
    "dias."
  ],
  "Tendência de incidentes recorrentes": [
    "Recurring incident trends",
    "Tendencias de incidentes recurrentes",
    "Tendência de incidentes recorrentes"
  ],
  "em": [
    "in",
    "en",
    "em"
  ],
  "dias, sem problema ligado):": [
    "days, without a linked problem):",
    "días, sin problema vinculado):",
    "dias, sem problema associado):"
  ],
  "Incidentes recorrentes –": [
    "Recurring incidents –",
    "Incidentes recurrentes –",
    "Incidentes recorrentes —"
  ],
  "Identificado por tendência:": [
    "Identified by trend:",
    "Identificado por tendencia:",
    "Identificado por tendência:"
  ],
  "incidentes.": [
    "incidents.",
    "incidentes.",
    "incidentes."
  ],
  "Conflito de IC": [
    "CI conflict",
    "Conflicto de EC",
    "Conflito de IC"
  ],
  "Mês anterior": [
    "Previous month",
    "Mes anterior",
    "Mês anterior"
  ],
  "Próximo mês": [
    "Next month",
    "Mes siguiente",
    "Mês seguinte"
  ],
  "seg": [
    "Mon",
    "lun",
    "seg"
  ],
  "ter": [
    "Tue",
    "mar",
    "ter"
  ],
  "qua": [
    "Wed",
    "mié",
    "qua"
  ],
  "qui": [
    "Thu",
    "jue",
    "qui"
  ],
  "sex": [
    "Fri",
    "vie",
    "sex"
  ],
  "sáb": [
    "Sat",
    "sáb",
    "sáb"
  ],
  "dom": [
    "Sun",
    "dom",
    "dom"
  ],
  "Sem grupo": [
    "No group",
    "Sin grupo",
    "Sem grupo"
  ],
  "Adicionar quadro": [
    "Add board",
    "Añadir tablero",
    null
  ],
  "Raias": [
    "Swimlanes",
    "Carriles",
    "Faixas"
  ],
  "Nenhuma": [
    "None",
    "Ninguna",
    "Nenhuma"
  ],
  "Prioridade": [
    "Priority",
    "Prioridad",
    "Prioridade"
  ],
  "Opções do quadro": [
    "Board options",
    "Opciones del tablero",
    "Opções do quadro"
  ],
  "grave": [
    "major",
    "grave",
    "grave"
  ],
  "Quadro": [
    "Board",
    "Tablero",
    null
  ],
  "Novo quadro": [
    "New board",
    "Nuevo tablero",
    null
  ],
  "Remover quadro": [
    "Remove board",
    "Quitar tablero",
    null
  ],
  "Salvar": [
    "Save",
    "Guardar",
    "Guardar"
  ],
  "Transição não permitida:": [
    "Transition not allowed:",
    "Transición no permitida:",
    "Transição não permitida:"
  ],
  "serviço": [
    "service",
    "servicio",
    "serviço"
  ],
  "em desenho": [
    "in design",
    "en diseño",
    "em desenho"
  ],
  "desativado": [
    "disabled",
    "desactivado",
    "desativado"
  ],
  "Suporte:": [
    "Support:",
    "Soporte:",
    "Suporte:"
  ],
  "Dono:": [
    "Owner:",
    "Propietario:",
    "Proprietário:"
  ],
  "ICs:": [
    "CIs:",
    "EC:",
    "ICs:"
  ],
  "Consumidores:": [
    "Consumers:",
    "Consumidores:",
    "Consumidores:"
  ],
  "workspace(s) conectado(s)": [
    "connected workspaces",
    "espacios conectados",
    "espaços de trabalho ligados"
  ],
  "+": [
    "+",
    "+",
    null
  ],
  "aprovação": [
    "approval",
    "aprobación",
    "aprovação"
  ],
  "Gerenciamento de catálogo de serviço": [
    "Service catalogue management",
    "Gestión del catálogo de servicios",
    "Gestão do catálogo de serviços"
  ],
  "Produto digital": [
    "Digital product",
    "Producto digital",
    "Produto digital"
  ],
  "Oferta": [
    "Offering",
    "Oferta",
    "Oferta"
  ],
  "Serviços e produtos digitais (ITIL 5) com suas ofertas: o que o solicitante pode pedir ou relatar no portal, com formulário, aprovação, tarefas de cumprimento e grupo de suporte.": [
    "Services and digital products (ITIL 5) and their offerings: what requesters can ask for or report in the portal, with forms, approvals, fulfilment tasks and support groups.",
    "Servicios y productos digitales (ITIL 5) con sus ofertas: qué puede pedir o comunicar el solicitante, con formularios, aprobaciones, tareas de cumplimiento y grupos de soporte.",
    "Serviços e produtos digitais (ITIL 5) com as suas ofertas: o que o requerente pode pedir ou comunicar no portal, com formulário, aprovação, tarefas de execução e grupo de suporte."
  ],
  "Ofertas gerais": [
    "General offerings",
    "Ofertas generales",
    "Ofertas gerais"
  ],
  "Categorias": [
    "Categories",
    "Categorías",
    "Categorias"
  ],
  "Nova categoria": [
    "New category",
    "Nueva categoría",
    "Nova categoria"
  ],
  "Adicionar": [
    "Add",
    "Añadir",
    "Adicionar"
  ],
  "Descrição": [
    "Description",
    "Descripción",
    "Descrição"
  ],
  "Grupo de suporte": [
    "Support group",
    "Grupo técnico",
    "Grupo de suporte"
  ],
  "Dono": [
    "Owner",
    "Propietario",
    null
  ],
  "Situação": [
    "Situation",
    "Situación",
    "Situação"
  ],
  "Em desenho (pipeline)": [
    "In design (pipeline)",
    "En diseño (pipeline)",
    "Em desenho (pipeline)"
  ],
  "Em operação": [
    "Operational",
    "En funcionamiento",
    "Em operação"
  ],
  "Desativado": [
    "Disabled",
    "Desactivado",
    "Desativado"
  ],
  "Excluir": [
    "Delete",
    "Eliminar",
    "Eliminar"
  ],
  "produto": [
    "product",
    "producto",
    null
  ],
  "As ofertas ligadas continuam e passam para “Ofertas gerais”.": [
    "Linked offerings are kept and moved to “General offerings”.",
    "Las ofertas vinculadas se conservan y pasan a «Ofertas generales».",
    "As ofertas associadas são mantidas e passam para «Ofertas gerais»."
  ],
  "Oferta do catálogo": [
    "Catalogue offering",
    "Oferta del catálogo",
    "Oferta do catálogo"
  ],
  "Requisição de serviço": [
    "Service request",
    "Solicitud de servicio",
    "Pedido de serviço"
  ],
  "Incidente (relatar problema)": [
    "Incident (report a problem)",
    "Incidente (informar de un problema)",
    "Incidente (comunicar problema)"
  ],
  "Serviço ou produto": [
    "Service or product",
    "Servicio o producto",
    "Serviço ou produto"
  ],
  "Aprovadores": [
    "Approvers",
    "Aprobadores",
    "Aprovadores"
  ],
  "Sem aprovadores, aprova quem for gestor da central.": [
    "If no approvers are set, a centre manager can approve.",
    "Si no hay aprobadores, puede aprobar un gestor de la central.",
    "Sem aprovadores definidos, um gestor da central pode aprovar."
  ],
  "Campos do formulário": [
    "Form fields",
    "Campos del formulario",
    "Campos do formulário"
  ],
  "Tarefas de cumprimento": [
    "Fulfilment tasks",
    "Tareas de cumplimiento",
    "Tarefas de execução"
  ],
  "(uma por linha: id-do-grupo: título · grupos:": [
    "(one per line: group-id: title · groups:",
    "(una por línea: id-del-grupo: título · grupos:",
    "(uma por linha: id-do-grupo: título · grupos:"
  ],
  "sd: Configurar e entregar": [
    "sd: Configure and deliver",
    "sd: Configurar y entregar",
    "sd: Configurar e entregar"
  ],
  "Rascunho": [
    "Draft",
    "Borrador",
    "Rascunho"
  ],
  "Publicado": [
    "Published",
    "Publicado",
    "Publicado"
  ],
  "Arquivado": [
    "Archived",
    "Archivado",
    "Arquivado"
  ],
  "Base de conhecimento": [
    "Knowledge base",
    "Base de conocimiento",
    "Base de conhecimento"
  ],
  "Buscar artigos": [
    "Search articles",
    "Buscar artículos",
    "Pesquisar artigos"
  ],
  "Artigo": [
    "Article",
    "Artículo",
    "Artigo"
  ],
  "sem categoria": [
    "uncategorised",
    "sin categoría",
    "sem categoria"
  ],
  "· erro conhecido": [
    "· known error",
    "· error conocido",
    "· erro conhecido"
  ],
  "visualizações ·": [
    "views ·",
    "visualizaciones ·",
    "visualizações ·"
  ],
  "resolveram": [
    "resolved it",
    "lo resolvieron",
    "resolveram"
  ],
  "Nenhum artigo. Publique soluções de contorno e respostas frequentes para o portal sugerir ao abrir chamado.": [
    "No articles yet. Publish workarounds and FAQs for suggestions when opening tickets.",
    "Aún no hay artículos. Publica soluciones alternativas y preguntas frecuentes para sugerirlas al abrir solicitudes.",
    "Ainda não há artigos. Publique soluções temporárias e respostas frequentes para sugerir ao abrir pedidos."
  ],
  "Não resolveu": [
    "Not resolved",
    "No resuelto",
    "Não resolveu"
  ],
  "Resolveu meu problema": [
    "Solved my problem",
    "Resolvió mi problema",
    "Resolveu o meu problema"
  ],
  "Fechar": [
    "Close",
    "Cerrar",
    "Fechar"
  ],
  "Editar": [
    "Edit",
    "Editar",
    "Editar"
  ],
  "Que bom! Nenhum chamado foi aberto.": [
    "Great! No ticket was opened.",
    "¡Estupendo! No se ha abierto ninguna solicitud.",
    "Ótimo! Não foi aberto nenhum pedido."
  ],
  "Editar artigo": [
    "Edit article",
    "Editar artículo",
    "Editar artigo"
  ],
  "Novo artigo": [
    "New article",
    "Nuevo artículo",
    "Novo artigo"
  ],
  "Conteúdo": [
    "Content",
    "Contenido",
    "Conteúdo"
  ],
  "Serviço/produto": [
    "Service/product",
    "Servicio/producto",
    "Serviço/produto"
  ],
  "Erro conhecido (problema)": [
    "Known error (problem)",
    "Error conocido (problema)",
    "Erro conhecido (problema)"
  ],
  "Publicado (aparece no portal)": [
    "Published (visible in portal)",
    "Publicado (visible en el portal)",
    "Publicado (visível no portal)"
  ],
  "Artigo salvo": [
    "Article saved",
    "Artículo guardado",
    "Artigo guardado"
  ],
  "Aplicação": [
    "Application",
    "Aplicación",
    "Aplicação"
  ],
  "Servidor": [
    "Server",
    "Servidor",
    "Servidor"
  ],
  "Banco de dados": [
    "Database",
    "Base de datos",
    "Base de dados"
  ],
  "Rede": [
    "Network",
    "Red",
    "Rede"
  ],
  "Equipamento": [
    "Equipment",
    "Equipo",
    null
  ],
  "Nuvem": [
    "Cloud",
    "Nube",
    "Nuvem"
  ],
  "Outro": [
    "Other",
    "Otro",
    "Outro"
  ],
  "depende de": [
    "depends on",
    "depende de",
    "depende de"
  ],
  "roda em": [
    "runs on",
    "se ejecuta en",
    "é executado em"
  ],
  "conecta com": [
    "connects to",
    "se conecta con",
    "liga a"
  ],
  "Agente (servidor ou VM)": [
    "Agent (server or VM)",
    "Agente (servidor o VM)",
    "Agente (servidor ou VM)"
  ],
  "Site / API (HTTP)": [
    "Website / API (HTTP)",
    "Sitio / API (HTTP)",
    "Site / API (HTTP)"
  ],
  "No ar": [
    "Up",
    "Operativo",
    "Operacional"
  ],
  "Degradado": [
    "Degraded",
    "Degradado",
    "Degradado"
  ],
  "Fora do ar": [
    "Down",
    "Fuera de servicio",
    "Indisponível"
  ],
  "Sem sinal": [
    "No signal",
    "Sin señal",
    "Sem sinal"
  ],
  "Aguardando 1º sinal": [
    "Awaiting first signal",
    "Esperando la primera señal",
    "A aguardar o primeiro sinal"
  ],
  "CMDB ligado a servidores, bancos e serviços (AWS, Azure e on-premise)": [
    "CMDB connected to servers, databases and services (AWS, Azure and on-premises)",
    "CMDB conectada a servidores, bases de datos y servicios (AWS, Azure y locales)",
    "CMDB ligada a servidores, bases de dados e serviços (AWS, Azure e locais)"
  ],
  "Novo monitor": [
    "New monitor",
    "Nuevo monitor",
    "Novo monitor"
  ],
  "Piloto gratuito:": [
    "Free pilot:",
    "Piloto gratuito:",
    "Piloto gratuito:"
  ],
  "de": [
    "of",
    "de",
    null
  ],
  "monitores nesta central (": [
    "monitors in this centre (",
    "monitores en esta central (",
    "monitores nesta central ("
  ],
  "HTTP) · agente a cada": [
    "HTTP) · agent every",
    "HTTP) · agente cada",
    "HTTP) · agente a cada"
  ],
  "min ou mais · HTTP a cada": [
    "min or more · HTTP every",
    "min o más · HTTP cada",
    "min ou mais · HTTP a cada"
  ],
  "min ou mais · e-mails dentro do limite diário da central.": [
    "min or more · emails within the centre's daily limit.",
    "min o más · correos dentro del límite diario de la central.",
    "min ou mais · e-mails dentro do limite diário da central."
  ],
  "· IC": [
    "· CI",
    "· EC",
    "· IC"
  ],
  "Último sinal": [
    "Last signal",
    "Última señal",
    "Último sinal"
  ],
  "Ainda sem sinal": [
    "No signal yet",
    "Aún sin señal",
    "Ainda sem sinal"
  ],
  "aberto": [
    "open",
    "abierto",
    "aberto"
  ],
  "Ligue um item do CMDB a um monitor. Quando ele cair ou passar do limite, a central abre o incidente sozinha, liga o SLA e avisa o grupo responsável.": [
    "Connect a configuration item to a monitor. If it goes down or exceeds a threshold, the centre opens an incident, starts the SLA and alerts the assigned group.",
    "Conecta un elemento de configuración a un monitor. Si falla o supera un umbral, la central abre un incidente, inicia el SLA y avisa al grupo responsable.",
    "Ligue um item de configuração a um monitor. Se falhar ou ultrapassar um limite, a central abre um incidente, inicia o SLA e avisa o grupo responsável."
  ],
  "Eventos recentes": [
    "Recent events",
    "Eventos recientes",
    "Eventos recentes"
  ],
  "Monitor removido": [
    "Monitor removed",
    "Monitor eliminado",
    "Monitor removido"
  ],
  "Nenhum evento ainda.": [
    "No events yet.",
    "Aún no hay eventos.",
    "Ainda não há eventos."
  ],
  "Guia de instalação do agente e das integrações com AWS e Azure": [
    "Agent installation and AWS/Azure integration guide",
    "Guía de instalación del agente e integración con AWS y Azure",
    "Guia de instalação do agente e das integrações com AWS e Azure"
  ],
  "Cadastre primeiro o item de configuração no CMDB.": [
    "Register the configuration item in the CMDB first.",
    "Registra primero el elemento de configuración en la CMDB.",
    "Registe primeiro o item de configuração na CMDB."
  ],
  "· agente": [
    "· agent",
    "· agente",
    "· agente"
  ],
  "· último sinal": [
    "· last signal",
    "· última señal",
    "· último sinal"
  ],
  "Item do CMDB": [
    "CMDB item",
    "Elemento de la CMDB",
    "Item da CMDB"
  ],
  "Grupo que recebe o incidente": [
    "Group receiving the incident",
    "Grupo que recibe el incidente",
    "Grupo que recebe o incidente"
  ],
  "Central de serviço (padrão)": [
    "Service desk (default)",
    "Centro de atención (predeterminado)",
    "Central de serviço (predefinida)"
  ],
  "Limites que geram alerta (%)": [
    "Alert thresholds (%)",
    "Umbrales de alerta (%)",
    "Limites que geram alertas (%)"
  ],
  "Instalar / novo token": [
    "Install / new token",
    "Instalar / nuevo token",
    "Instalar / novo token"
  ],
  "Criar e instalar": [
    "Create and install",
    "Crear e instalar",
    "Criar e instalar"
  ],
  "Limite do piloto:": [
    "Pilot limit:",
    "Límite del piloto:",
    "Limite do piloto:"
  ],
  "monitores por central.": [
    "monitors per centre.",
    "monitores por central.",
    "monitores por central."
  ],
  "monitores HTTP por central.": [
    "HTTP monitors per centre.",
    "monitores HTTP por central.",
    "monitores HTTP por central."
  ],
  "Informe uma URL que comece com http:// ou https://": [
    "Enter a URL starting with http:// or https://",
    "Introduce una URL que empiece por http:// o https://",
    "Introduza um URL que comece por http:// ou https://"
  ],
  "Monitor salvo": [
    "Monitor saved",
    "Monitor guardado",
    "Monitor guardado"
  ],
  "Excluir monitor": [
    "Delete monitor",
    "Eliminar monitor",
    "Eliminar monitor"
  ],
  "O monitor para de receber sinais (o agente instalado passa a ser recusado). Os incidentes já abertos continuam na fila.": [
    "The monitor stops receiving signals (the installed agent is rejected). Existing incidents stay in the queue.",
    "El monitor deja de recibir señales (se rechaza el agente instalado). Los incidentes existentes permanecen en la cola.",
    "O monitor deixa de receber sinais (o agente instalado é recusado). Os incidentes já abertos mantêm-se na fila."
  ],
  "Gerar novo token": [
    "Generate new token",
    "Generar nuevo token",
    "Gerar novo token"
  ],
  "O token atual deixa de valer: o agente ou o webhook já instalado precisa ser atualizado com o novo comando.": [
    "The current token becomes invalid: update the installed agent or webhook with the new command.",
    "El token actual deja de ser válido: actualiza el agente o webhook instalado con el nuevo comando.",
    "O token atual deixa de ser válido: atualize o agente ou webhook instalado com o novo comando."
  ],
  "Gerar": [
    "Generate",
    "Generar",
    null
  ],
  "Linux (Ubuntu, Debian, RHEL, Amazon Linux) – como root": [
    "Linux (Ubuntu, Debian, RHEL, Amazon Linux) – as root",
    "Linux (Ubuntu, Debian, RHEL, Amazon Linux): como root",
    "Linux (Ubuntu, Debian, RHEL, Amazon Linux) — como root"
  ],
  "Windows Server – PowerShell como Administrador": [
    "Windows Server – PowerShell as Administrator",
    "Windows Server: PowerShell como administrador",
    "Windows Server — PowerShell como Administrador"
  ],
  "Endpoint HTTPS para a assinatura do SNS (o tópico do alarme do CloudWatch)": [
    "HTTPS endpoint for the SNS subscription (CloudWatch alarm topic)",
    "Endpoint HTTPS para la suscripción SNS (tema de alarma de CloudWatch)",
    "Endpoint HTTPS para a subscrição SNS (tópico de alarme do CloudWatch)"
  ],
  "URI do webhook no Action Group (marque “Habilitar o esquema de alerta comum”)": [
    "Webhook URI in the Action Group (enable “Common alert schema”)",
    "URI del webhook en Action Group (activa «Esquema de alerta común»)",
    "URI do webhook no Action Group (ative «Esquema de alertas comum»)"
  ],
  "Monitor criado": [
    "Monitor created",
    "Monitor creado",
    "Monitor criado"
  ],
  "Instalar –": [
    "Install –",
    "Instalar –",
    "Instalar —"
  ],
  "O notificador da plataforma vai testar": [
    "The platform notifier will test",
    "El notificador de la plataforma comprobará",
    "O notificador da plataforma irá testar"
  ],
  "a cada": [
    "every",
    "cada",
    "a cada"
  ],
  "min (status, tempo de resposta e certificado SSL). Não precisa instalar nada.": [
    "min (status, response time and SSL certificate). No installation required.",
    "min (estado, tiempo de respuesta y certificado SSL). No requiere instalación.",
    "min (estado, tempo de resposta e certificado SSL). Não requer instalação."
  ],
  "Copie agora:": [
    "Copy now:",
    "Copia ahora:",
    "Copie agora:"
  ],
  "por segurança, o token aparece só desta vez (guardamos apenas o código de verificação). Se perder, gere um novo.": [
    "for security, the token is shown only once (we keep only its verification code). If lost, generate a new one.",
    "por seguridad, el token solo se muestra una vez (solo conservamos su código de verificación). Si lo pierdes, genera otro.",
    "por segurança, o token só é apresentado uma vez (guardamos apenas o código de verificação). Se o perder, gere outro."
  ],
  "Passo a passo completo, requisitos e como remover:": [
    "Full steps, requirements and removal instructions:",
    "Pasos completos, requisitos e instrucciones de eliminación:",
    "Passos completos, requisitos e instruções de remoção:"
  ],
  "guia de instalação": [
    "installation guide",
    "guía de instalación",
    "guia de instalação"
  ],
  "Concluir": [
    "Done",
    "Completado",
    null
  ],
  "Copiado": [
    "Copied",
    "Copiado",
    null
  ],
  "Selecione o texto e copie com Ctrl+C": [
    "Select the text and copy with Ctrl+C",
    "Selecciona el texto y copia con Ctrl+C",
    "Selecione o texto e copie com Ctrl+C"
  ],
  "Gerenciamento de configuração de serviço": [
    "Service configuration management",
    "Gestión de la configuración del servicio",
    "Gestão da configuração do serviço"
  ],
  "Relacionamento": [
    "Relationship",
    "Relación",
    "Relação"
  ],
  "Item de configuração": [
    "Configuration item",
    "Elemento de configuración",
    "Item de configuração"
  ],
  "Nome": [
    "Name",
    "Nombre",
    "Nome"
  ],
  "Fornecedor": [
    "Supplier",
    "Proveedor",
    null
  ],
  "Relacionamentos": [
    "Relationships",
    "Relaciones",
    "Relações"
  ],
  "Registros abertos": [
    "Open records",
    "Registros abiertos",
    "Registos abertos"
  ],
  "Planejado": [
    "Planned",
    "Planificado",
    null
  ],
  "dependem dele)": [
    "depend on it)",
    "dependen de él)",
    "dependem dele)"
  ],
  "Cadastre os itens de configuração (sistemas, servidores, equipamentos) e ligue-os a incidentes, problemas e mudanças.": [
    "Register configuration items (systems, servers, equipment) and link them to incidents, problems and changes.",
    "Registra elementos de configuración (sistemas, servidores, equipos) y vincúlalos a incidentes, problemas y cambios.",
    "Registe os itens de configuração (sistemas, servidores, equipamentos) e associe-os a incidentes, problemas e alterações."
  ],
  "Novo item de configuração": [
    "New configuration item",
    "Nuevo elemento de configuración",
    "Novo item de configuração"
  ],
  "Criticidade": [
    "Criticality",
    "Criticidad",
    "Criticidade"
  ],
  "Crítica (P1)": [
    "Critical (P1)",
    "Crítica (P1)",
    "Crítica (P1)"
  ],
  "Alta (P2)": [
    "High (P2)",
    "Alta (P2)",
    "Alta (P2)"
  ],
  "Média (P3)": [
    "Medium (P3)",
    "Media (P3)",
    "Média (P3)"
  ],
  "Baixa (P4)": [
    "Low (P4)",
    "Baja (P4)",
    "Baixa (P4)"
  ],
  "Observações": [
    "Notes",
    "Observaciones",
    "Observações"
  ],
  "Nenhum": [
    "None",
    "Ninguno",
    "Nenhum"
  ],
  "Impacto": [
    "Impact",
    "Impacto",
    "Impacto"
  ],
  "Se este item parar, afeta:": [
    "If this item stops, it affects:",
    "Si este elemento falla, afecta a:",
    "Se este item parar, afeta:"
  ],
  "Nenhum item depende dele.": [
    "No items depend on it.",
    "Ningún elemento depende de él.",
    "Nenhum item depende dele."
  ],
  "Registros ligados": [
    "Linked records",
    "Registros vinculados",
    "Registos associados"
  ],
  "Cadastre pelo menos dois itens de configuração.": [
    "Register at least two configuration items.",
    "Registra al menos dos elementos de configuración.",
    "Registe pelo menos dois itens de configuração."
  ],
  "Novo relacionamento": [
    "New relationship",
    "Nueva relación",
    "Nova relação"
  ],
  "Item": [
    "Item",
    "Ítem",
    null
  ],
  "Relação": [
    "Relationship",
    "Relación",
    "Relação"
  ],
  "Escolha itens diferentes.": [
    "Choose different items.",
    "Elige elementos distintos.",
    "Escolha itens diferentes."
  ],
  "Sem serviço": [
    "No service",
    "Sin servicio",
    "Sem serviço"
  ],
  "Chamados no período": [
    "Tickets in period",
    "Solicitudes del período",
    "Pedidos no período"
  ],
  "abertos": [
    "open",
    "abiertos",
    "abertos"
  ],
  "SLA de resolução cumprido": [
    "Resolution SLA met",
    "SLA de resolución cumplido",
    "SLA de resolução cumprido"
  ],
  "SLA de 1ª resposta cumprido": [
    "First response SLA met",
    "SLA de primera respuesta cumplido",
    "SLA de primeira resposta cumprido"
  ],
  "MTTR (incidentes)": [
    "MTTR (incidents)",
    "MTTR (incidentes)",
    "MTTR (incidentes)"
  ],
  "tempo médio de resolução": [
    "mean resolution time",
    "tiempo medio de resolución",
    "tempo médio de resolução"
  ],
  "Satisfação (experiência)": [
    "Satisfaction (experience)",
    "Satisfacción (experiencia)",
    "Satisfação (experiência)"
  ],
  "respostas": [
    "responses",
    "respuestas",
    "respostas"
  ],
  "Resolvidos pela base": [
    "Resolved through knowledge base",
    "Resueltos mediante la base",
    "Resolvidos pela base"
  ],
  "desvios do portal": [
    "portal deflections",
    "desvíos del portal",
    "resoluções pelo portal"
  ],
  "Sugestões da IA aceitas": [
    "Accepted AI suggestions",
    "Sugerencias de IA aceptadas",
    "Sugestões da IA aceites"
  ],
  "sugestões": [
    "suggestions",
    "sugerencias",
    "sugestões"
  ],
  "Por status": [
    "By status",
    "Por estado",
    "Por estado"
  ],
  "Por prioridade": [
    "By priority",
    "Por prioridad",
    "Por prioridade"
  ],
  "Por serviço": [
    "By service",
    "Por servicio",
    "Por serviço"
  ],
  "Backlog envelhecido (abertos)": [
    "Ageing backlog (open)",
    "Backlog envejecido (abiertos)",
    "Backlog antigo (abertos)"
  ],
  "Top problemas": [
    "Top problems",
    "Principales problemas",
    "Principais problemas"
  ],
  "incidentes": [
    "incidents",
    "incidentes",
    "incidentes"
  ],
  "Nenhum problema com incidentes ligados.": [
    "No problems with linked incidents.",
    "No hay problemas con incidentes vinculados.",
    "Não há problemas com incidentes associados."
  ],
  "Aberto em": [
    "Opened on",
    "Abierto el",
    "Aberto em"
  ],
  "Resolvido em": [
    "Resolved on",
    "Resuelto el",
    "Resolvido em"
  ],
  "SLA resolução": [
    "Resolution SLA",
    "SLA de resolución",
    "SLA de resolução"
  ],
  "Satisfação": [
    "Satisfaction",
    "Satisfacción",
    null
  ],
  "Resolver": [
    "Resolve",
    "Resolver",
    null
  ],
  "Código de encerramento": [
    "Closure code",
    "Código de cierre",
    "Código de fecho"
  ],
  "Resolvido com solução definitiva": [
    "Resolved with a permanent fix",
    "Resuelto con solución definitiva",
    "Resolvido com solução definitiva"
  ],
  "Resolvido com solução de contorno": [
    "Resolved with a workaround",
    "Resuelto con solución alternativa",
    "Resolvido com solução temporária"
  ],
  "Atendido conforme solicitado": [
    "Fulfilled as requested",
    "Atendido según lo solicitado",
    "Executado conforme solicitado"
  ],
  "Resolvido pelo próprio solicitante": [
    "Resolved by the requester",
    "Resuelto por el solicitante",
    "Resolvido pelo próprio requerente"
  ],
  "Sem reprodução / não confirmado": [
    "Not reproduced / unconfirmed",
    "No reproducido / sin confirmar",
    "Não reproduzido / não confirmado"
  ],
  "Duplicado": [
    "Duplicate",
    "Duplicado",
    "Duplicado"
  ],
  "Solução (o solicitante recebe este texto)": [
    "Resolution (the requester receives this text)",
    "Solución (el solicitante recibe este texto)",
    "Solução (o requerente recebe este texto)"
  ],
  "Registrar erro conhecido": [
    "Register known error",
    "Registrar error conocido",
    "Registar erro conhecido"
  ],
  "ITIL: um erro conhecido é um problema com causa identificada e solução de contorno documentada.": [
    "ITIL: a known error is a problem with an identified cause and a documented workaround.",
    "ITIL: un error conocido es un problema con causa identificada y solución alternativa documentada.",
    "ITIL: um erro conhecido é um problema com causa identificada e solução temporária documentada."
  ],
  "Causa raiz": [
    "Root cause",
    "Causa raíz",
    null
  ],
  "Solução de contorno": [
    "Workaround",
    "Solución alternativa",
    "Solução temporária"
  ],
  "Transição não permitida": [
    "Transition not allowed",
    "Transición no permitida",
    "Transição não permitida"
  ],
  "Faltam aprovações da autoridade de mudança (": [
    "Missing change authority approvals (",
    "Faltan aprobaciones de la autoridad de cambios (",
    "Faltam aprovações da autoridade de alterações ("
  ],
  "Defina os aprovadores (CAB) ou peça a um gestor.": [
    "Set the approvers (CAB) or ask a manager.",
    "Define los aprobadores (CAB) o consulta a un gestor.",
    "Defina os aprovadores (CAB) ou peça a um gestor."
  ],
  "Defina a janela de implementação antes de agendar.": [
    "Set the implementation window before scheduling.",
    "Define la ventana de implementación antes de programar.",
    "Defina a janela de implementação antes de agendar."
  ],
  "Preencha a revisão pós-implementação (PIR) na ficha.": [
    "Complete the post-implementation review (PIR) in the record.",
    "Completa la revisión posterior a la implementación (PIR) en la ficha.",
    "Preencha a revisão pós-implementação (PIR) na ficha."
  ],
  "Mudança padrão é pré-aprovada: vá direto para Agendada.": [
    "A standard change is pre-approved: go straight to Scheduled.",
    "Un cambio estándar está preaprobado: pasa directamente a Programado.",
    "Uma alteração padrão está pré-aprovada: avance para Agendada."
  ],
  "Solução:": [
    "Resolution:",
    "Solución:",
    "Solução:"
  ],
  "Todas as tarefas de cumprimento foram concluídas.": [
    "All fulfilment tasks are complete.",
    "Se han completado todas las tareas de cumplimiento.",
    "Todas as tarefas de execução estão concluídas."
  ],
  "Resolver incidentes ligados?": [
    "Resolve linked incidents?",
    "¿Resolver incidentes vinculados?",
    "Resolver incidentes associados?"
  ],
  "incidente(s) ligado(s) a este problema ainda estão abertos. Resolver todos com a solução definitiva?": [
    "incident(s) linked to this problem are still open. Resolve them all with the permanent fix?",
    "incidentes vinculados a este problema siguen abiertos. ¿Resolverlos todos con la solución definitiva?",
    "incidentes associados a este problema ainda estão abertos. Resolver todos com a solução definitiva?"
  ],
  "Resolvido pela solução definitiva do problema": [
    "Resolved by the problem's permanent fix",
    "Resuelto mediante la solución definitiva del problema",
    "Resolvido pela solução definitiva do problema"
  ],
  "Resposta do solicitante": [
    "Requester reply",
    "Respuesta del solicitante",
    "Resposta do requerente"
  ],
  "Área": [
    "Area",
    "Área",
    null
  ],
  "Severidade": [
    "Severity",
    "Gravedad",
    "Gravidade"
  ],
  "Tipo de mudança": [
    "Change type",
    "Tipo de cambio",
    "Tipo de alteração"
  ],
  "Urgência": [
    "Urgency",
    "Urgencia",
    "Urgência"
  ],
  "Origem": [
    "Source",
    "Origen",
    "Origem"
  ],
  "Ideia ou sugestão": [
    "Idea or suggestion",
    "Idea o sugerencia",
    "Ideia ou sugestão"
  ],
  "Problema": [
    "Problem",
    "Problema",
    "Problema"
  ],
  "Resultado de SLA": [
    "SLA result",
    "Resultado del SLA",
    "Resultado de SLA"
  ],
  "Indicador do painel": [
    "Dashboard indicator",
    "Indicador del panel",
    "Indicador do painel"
  ],
  "Pesquisa de satisfação": [
    "Satisfaction survey",
    "Encuesta de satisfacción",
    "Inquérito de satisfação"
  ],
  "· nota interna": [
    "· internal note",
    "· nota interna",
    "· nota interna"
  ],
  "Sem mensagens ainda.": [
    "No messages yet.",
    "Aún no hay mensajes.",
    "Ainda não há mensagens."
  ],
  "A equipe precisa de uma informação sua. Responda abaixo para o atendimento continuar.": [
    "The team needs more information. Reply below to continue.",
    "El equipo necesita más información. Responde para continuar la atención.",
    "A equipa precisa de mais informação. Responda abaixo para continuar o atendimento."
  ],
  "Seu pedido está aguardando aprovação.": [
    "Your request is waiting for approval.",
    "Tu solicitud está pendiente de aprobación.",
    "O seu pedido aguarda aprovação."
  ],
  "Resolvido.": [
    "Resolved.",
    "Resuelto.",
    "Resolvido."
  ],
  "Confirmar solução": [
    "Confirm resolution",
    "Confirmar solución",
    "Confirmar solução"
  ],
  "Ainda não resolveu": [
    "Still not resolved",
    "Aún no se ha resuelto",
    "Ainda não está resolvido"
  ],
  "Como foi o atendimento?": [
    "How was the support?",
    "¿Cómo fue la atención?",
    "Como foi o atendimento?"
  ],
  "Sua avaliação:": [
    "Your rating:",
    "Tu valoración:",
    "A sua avaliação:"
  ],
  "Item do catálogo": [
    "Catalogue item",
    "Elemento del catálogo",
    "Item do catálogo"
  ],
  "Conversa": [
    "Conversation",
    "Conversación",
    "Conversa"
  ],
  "Escreva uma mensagem para a equipe": [
    "Write a message to the team",
    "Escribe un mensaje al equipo",
    "Escreva uma mensagem à equipa"
  ],
  "Enviar": [
    "Send",
    "Enviar",
    "Enviar"
  ],
  "Mensagem enviada": [
    "Message sent",
    "Mensaje enviado",
    "Mensagem enviada"
  ],
  "Solicitante confirmou a solução": [
    "Requester confirmed the resolution",
    "El solicitante confirmó la solución",
    "O requerente confirmou a solução"
  ],
  "Conte o que ainda não funciona e clique de novo.": [
    "Describe what still fails and click again.",
    "Describe qué sigue fallando y vuelve a pulsar.",
    "Descreva o que ainda não funciona e clique novamente."
  ],
  "Reaberto pelo solicitante": [
    "Reopened by requester",
    "Reabierto por el solicitante",
    "Reaberto pelo requerente"
  ],
  "Obrigado pela avaliação!": [
    "Thank you for your feedback!",
    "¡Gracias por tu valoración!",
    "Obrigado pela sua avaliação!"
  ],
  "Chamado encerrado. Obrigado!": [
    "Ticket closed. Thank you!",
    "Solicitud cerrada. ¡Gracias!",
    "Pedido fechado. Obrigado!"
  ],
  "Chamado reaberto": [
    "Ticket reopened",
    "Solicitud reabierta",
    "Pedido reaberto"
  ],
  "(atual)": [
    "(current)",
    "(actual)",
    "(atual)"
  ],
  "Copiar link": [
    "Copy link",
    "Copiar enlace",
    null
  ],
  "por e-mail": [
    "by email",
    "por correo",
    "por e-mail"
  ],
  "Impacto × urgência": [
    "Impact × urgency",
    "Impacto × urgencia",
    "Impacto × urgência"
  ],
  "Solicitante:": [
    "Requester:",
    "Solicitante:",
    "Requerente:"
  ],
  "· aberto": [
    "· open",
    "· abierto",
    "· aberto"
  ],
  "Solução": [
    "Resolution",
    "Solución",
    "Solução"
  ],
  "IA: sugerir categoria e prioridade": [
    "AI: suggest category and priority",
    "IA: sugerir categoría y prioridad",
    "IA: sugerir categoria e prioridade"
  ],
  "Atividade": [
    "Activity",
    "Actividad",
    "Atividade"
  ],
  "Responder ao solicitante ou registrar uma nota interna": [
    "Reply to requester or add an internal note",
    "Responder al solicitante o añadir una nota interna",
    "Responder ao requerente ou registar uma nota interna"
  ],
  "IA: sugerir resposta": [
    "AI: suggest reply",
    "IA: sugerir respuesta",
    "IA: sugerir resposta"
  ],
  "Histórico": [
    "History",
    "Historial",
    "Histórico"
  ],
  "Sistema": [
    "System",
    "Sistema",
    "Sistema"
  ],
  "Excluir registro": [
    "Delete record",
    "Eliminar registro",
    null
  ],
  "responsável": [
    "assignee",
    "responsable",
    "responsável"
  ],
  "grupo": [
    "group",
    "grupo",
    "grupo"
  ],
  "prioridade": [
    "priority",
    "prioridad",
    "prioridade"
  ],
  "registro criado": [
    "record created",
    "registro creado",
    "registo criado"
  ],
  "escalonamento": [
    "escalation",
    "escalado",
    "escalonamento"
  ],
  "vínculo": [
    "link",
    "vínculo",
    "ligação"
  ],
  "incidente grave": [
    "major incident",
    "incidente grave",
    "incidente grave"
  ],
  "Gerenciamento de incidente": [
    "Incident management",
    "Gestión de incidentes",
    "Gestão de incidentes"
  ],
  "Escalonar (funcional)": [
    "Escalate (functional)",
    "Escalar (funcional)",
    "Escalar (funcional)"
  ],
  "Escalonar (hierárquico)": [
    "Escalate to management",
    "Escalar a la dirección",
    "Escalar para a gestão"
  ],
  "Escalonado hierarquicamente": [
    "Escalated to management",
    "Escalado a la dirección",
    "Escalado para a gestão"
  ],
  "por": [
    "by",
    "por",
    "por"
  ],
  "Problema:": [
    "Problem:",
    "Problema:",
    "Problema:"
  ],
  "Solução de contorno:": [
    "Workaround:",
    "Solución alternativa:",
    "Solução temporária:"
  ],
  "Ligar a um problema": [
    "Link to a problem",
    "Vincular a un problema",
    "Associar a um problema"
  ],
  "Criar problema": [
    "Create problem",
    "Crear problema",
    "Criar problema"
  ],
  "Comunicação do incidente grave": [
    "Major incident communication",
    "Comunicación del incidente grave",
    "Comunicação do incidente grave"
  ],
  "Atualizações para partes interessadas (mostradas ao solicitante e enviadas por e-mail).": [
    "Stakeholder updates (shown to the requester and sent by email).",
    "Actualizaciones para las partes interesadas (visibles al solicitante y enviadas por correo).",
    "Atualizações para as partes interessadas (apresentadas ao requerente e enviadas por e-mail)."
  ],
  "Nova atualização": [
    "New update",
    "Nueva actualización",
    "Nova atualização"
  ],
  "IA: resumir para comunicação": [
    "AI: summarise for communication",
    "IA: resumir para comunicación",
    "IA: resumir para comunicação"
  ],
  "Cumprimento da requisição": [
    "Request fulfilment",
    "Cumplimiento de la solicitud",
    "Execução do pedido"
  ],
  "Tarefas": [
    "Tasks",
    "Tareas",
    "Tarefas"
  ],
  "Sem tarefas. Elas são criadas a partir da oferta quando o cumprimento começa.": [
    "No tasks. They are created from the offering when fulfilment starts.",
    "No hay tareas. Se crean desde la oferta al comenzar su cumplimiento.",
    "Sem tarefas. São criadas a partir da oferta quando começa a execução."
  ],
  "Nova tarefa": [
    "New task",
    "Nueva tarea",
    "Nova tarefa"
  ],
  "Controle de problema": [
    "Problem control",
    "Control de problemas",
    "Controlo de problemas"
  ],
  "Identificado por tendência de incidentes.": [
    "Identified from incident trends.",
    "Identificado por una tendencia de incidentes.",
    "Identificado por uma tendência de incidentes."
  ],
  "Artigo:": [
    "Article:",
    "Artículo:",
    "Artigo:"
  ],
  "Publicar erro conhecido na base": [
    "Publish known error in knowledge base",
    "Publicar error conocido en la base",
    "Publicar erro conhecido na base"
  ],
  "Incidentes ligados (": [
    "Linked incidents (",
    "Incidentes vinculados (",
    "Incidentes associados ("
  ],
  "Ligar incidentes": [
    "Link incidents",
    "Vincular incidentes",
    "Associar incidentes"
  ],
  "Mudanças para a solução definitiva": [
    "Changes for the permanent fix",
    "Cambios para la solución definitiva",
    "Alterações para a solução definitiva"
  ],
  "Criar mudança": [
    "Create change",
    "Crear cambio",
    "Criar alteração"
  ],
  "Registrar melhoria": [
    "Register improvement",
    "Registrar mejora",
    "Registar melhoria"
  ],
  "Habilitação de mudança": [
    "Change enablement",
    "Habilitación de cambios",
    "Capacitação de alterações"
  ],
  "Responda a avaliação": [
    "Complete the assessment",
    "Completa la evaluación",
    "Responda à avaliação"
  ],
  "Avaliação de risco": [
    "Risk assessment",
    "Evaluación de riesgos",
    "Avaliação de risco"
  ],
  "Plano de implementação": [
    "Implementation plan",
    "Plan de implementación",
    "Plano de implementação"
  ],
  "Plano de teste": [
    "Test plan",
    "Plan de pruebas",
    "Plano de teste"
  ],
  "Plano de retorno (backout)": [
    "Backout plan",
    "Plan de reversión",
    "Plano de retorno (backout)"
  ],
  "Revisão pós-implementação (PIR)": [
    "Post-implementation review (PIR)",
    "Revisión posterior a la implementación (PIR)",
    "Revisão pós-implementação (PIR)"
  ],
  "Resultado": [
    "Result",
    "Resultado",
    null
  ],
  "Bem-sucedida": [
    "Successful",
    "Correcta",
    "Bem-sucedida"
  ],
  "Parcial": [
    "Partial",
    "Parcial",
    "Parcial"
  ],
  "Falhou (retornada)": [
    "Failed (rolled back)",
    "Fallido (revertido)",
    "Falhou (revertida)"
  ],
  "Lições aprendidas": [
    "Lessons learned",
    "Lecciones aprendidas",
    "Lições aprendidas"
  ],
  "(vencido)": [
    "(overdue)",
    "(vencido)",
    "(vencido)"
  ],
  "dia)": [
    "day)",
    "día)",
    "dia)"
  ],
  "dias)": [
    "days)",
    "días)",
    "dias)"
  ],
  "Resposta a incidente de segurança (SOC)": [
    "Security incident response (SOC)",
    "Respuesta a incidentes de seguridad (SOC)",
    "Resposta a incidentes de segurança (SOC)"
  ],
  "Tática (MITRE ATT&CK)": [
    "Tactic (MITRE ATT&CK)",
    "Táctica (MITRE ATT&CK)",
    "Tática (MITRE ATT&CK)"
  ],
  "Origem da detecção": [
    "Detection source",
    "Origen de la detección",
    "Origem da deteção"
  ],
  "SIEM / alerta": [
    "SIEM / alert",
    "SIEM / alerta",
    "SIEM / alerta"
  ],
  "EDR / antivírus": [
    "EDR / antivirus",
    "EDR / antivirus",
    "EDR / antivírus"
  ],
  "Usuário": [
    "User",
    "Usuario",
    null
  ],
  "Gateway de e-mail": [
    "Email gateway",
    "Pasarela de correo",
    "Gateway de e-mail"
  ],
  "Terceiro / fornecedor": [
    "Third party / supplier",
    "Tercero / proveedor",
    "Terceiro / fornecedor"
  ],
  "Inteligência de ameaças": [
    "Threat intelligence",
    "Inteligencia de amenazas",
    "Informação sobre ameaças"
  ],
  "Indicadores de comprometimento (IoCs)": [
    "Indicators of compromise (IoCs)",
    "Indicadores de compromiso (IoC)",
    "Indicadores de comprometimento (IoCs)"
  ],
  "IPs, domínios, hashes, remetentes…": [
    "IPs, domains, hashes, senders…",
    "IP, dominios, hashes, remitentes…",
    "IPs, domínios, hashes, remetentes…"
  ],
  "Ações de contenção e erradicação": [
    "Containment and eradication actions",
    "Acciones de contención y erradicación",
    "Ações de contenção e erradicação"
  ],
  "Comunicar ANPD e titulares": [
    "Notify ANPD and data subjects",
    "Notificar a la ANPD y a los titulares",
    "Comunicar à ANPD e aos titulares"
  ],
  "Complemento": [
    "Supplement",
    "Información complementaria",
    "Complemento"
  ],
  "Comunicação à ANPD enviada": [
    "ANPD notification sent",
    "Notificación a la ANPD enviada",
    "Comunicação à ANPD enviada"
  ],
  "Titulares comunicados": [
    "Data subjects notified",
    "Titulares notificados",
    "Titulares informados"
  ],
  "Complemento enviado à ANPD": [
    "Supplement sent to ANPD",
    "Información complementaria enviada a la ANPD",
    "Complemento enviado à ANPD"
  ],
  "Resolução CD/ANPD nº 15/2024: 3 dias úteis a partir da ciência (6 para agente de pequeno porte); complemento em até 20 dias úteis. Feriados não são descontados.": [
    "CD/ANPD Resolution 15/2024: 3 working days from awareness (6 for small entities); supplement within 20 working days. Public holidays are not deducted.",
    "Resolución CD/ANPD 15/2024: 3 días laborables desde que se tiene conocimiento (6 para entidades pequeñas); información complementaria en 20 días laborables. No se descuentan festivos.",
    "Resolução CD/ANPD n.º 15/2024: 3 dias úteis a partir do conhecimento (6 para agentes de pequena dimensão); complemento em até 20 dias úteis. Os feriados não são descontados."
  ],
  "Criar problema (causa raiz)": [
    "Create problem (root cause)",
    "Crear problema (causa raíz)",
    "Criar problema (causa raiz)"
  ],
  "Registro de melhoria (melhoria contínua)": [
    "Improvement record (continual improvement)",
    "Registro de mejora (mejora continua)",
    "Registo de melhoria (melhoria contínua)"
  ],
  "Benefício esperado": [
    "Expected benefit",
    "Beneficio esperado",
    "Benefício esperado"
  ],
  "Mudança padrão: pré-aprovada pelo modelo, não passa pela autoridade de mudança.": [
    "Standard change: pre-approved by the template; no change authority approval required.",
    "Cambio estándar: preaprobado por la plantilla; no requiere aprobación de la autoridad de cambios.",
    "Alteração padrão: pré-aprovada pelo modelo; não requer aprovação da autoridade de alterações."
  ],
  "Autoridade de mudança emergencial": [
    "Emergency change authority",
    "Autoridad de cambios de emergencia",
    "Autoridade de alterações de emergência"
  ],
  "Autoridade de mudança (CAB)": [
    "Change authority (CAB)",
    "Autoridad de cambios (CAB)",
    "Autoridade de alterações (CAB)"
  ],
  "Aprovação": [
    "Approval",
    "Aprobación",
    "Aprovação"
  ],
  "aprovou": [
    "approved",
    "aprobó",
    "aprovou"
  ],
  "rejeitou": [
    "rejected",
    "rechazó",
    "rejeitou"
  ],
  "pendente": [
    "pending",
    "pendiente",
    "pendente"
  ],
  "Regra:": [
    "Rule:",
    "Regla:",
    "Regra:"
  ],
  "todos aprovam": [
    "all must approve",
    "todos deben aprobar",
    "todos têm de aprovar"
  ],
  "maioria aprova": [
    "majority must approve",
    "debe aprobar la mayoría",
    "a maioria tem de aprovar"
  ],
  "basta uma aprovação": [
    "one approval is enough",
    "basta una aprobación",
    "basta uma aprovação"
  ],
  "Nenhum aprovador definido.": [
    "No approver set.",
    "No hay aprobadores definidos.",
    "Nenhum aprovador definido."
  ],
  "Definir aprovadores": [
    "Set approvers",
    "Definir aprobadores",
    "Definir aprovadores"
  ],
  "Comentário (opcional)": [
    "Comment (optional)",
    "Comentario (opcional)",
    "Comentário (opcional)"
  ],
  "Aprovar": [
    "Approve",
    "Aprobar",
    "Aprovar"
  ],
  "Rejeitar": [
    "Reject",
    "Rechazar",
    "Rejeitar"
  ],
  "Rejeitado na aprovação": [
    "Rejected during approval",
    "Rechazado en la aprobación",
    "Rejeitado na aprovação"
  ],
  "Planejamento": [
    "Planning",
    "Planificación",
    null
  ],
  "Marco no roadmap ·": [
    "Roadmap milestone ·",
    "Hito del roadmap ·",
    "Marco no roadmap ·"
  ],
  "Ainda não está em nenhum planejamento.": [
    "Not in any planning yet.",
    "Aún no está en ninguna planificación.",
    "Ainda não está em nenhum planeamento."
  ],
  "Nenhum planejamento conectado. Um gestor conecta em Configurações.": [
    "No connected plans. A manager can connect one in Settings.",
    "No hay planificaciones conectadas. Un gestor puede conectarlas en Configuración.",
    "Não há planeamentos ligados. Um gestor pode ligá-los nas Definições."
  ],
  "Levar para o planejamento": [
    "Send to planning",
    "Enviar a planificación",
    "Levar para o planeamento"
  ],
  "Link copiado": [
    "Link copied",
    "Enlace copiado",
    null
  ],
  "Link": [
    "Link",
    "Enlace",
    null
  ],
  "sim": [
    "yes",
    "sí",
    null
  ],
  "não": [
    "no",
    "no",
    null
  ],
  "Aberto a partir de": [
    "Opened from",
    "Abierto desde",
    "Aberto a partir de"
  ],
  "Erro conhecido:": [
    "Known error:",
    "Error conocido:",
    "Erro conhecido:"
  ],
  "Sintoma": [
    "Symptom",
    "Síntoma",
    "Sintoma"
  ],
  "Causa": [
    "Cause",
    "Causa",
    "Causa"
  ],
  "Solução definitiva –": [
    "Permanent fix –",
    "Solución definitiva –",
    "Solução definitiva –"
  ],
  "Mudança para eliminar a causa do problema": [
    "Change to remove the problem's cause",
    "Cambio para eliminar la causa del problema",
    "Alteração para eliminar a causa do problema"
  ],
  "Melhoria –": [
    "Improvement –",
    "Mejora –",
    "Melhoria —"
  ],
  "O fim da janela não pode ser antes do início.": [
    "The window must not end before it starts.",
    "El final de la ventana no puede ser anterior al inicio.",
    "O fim da janela não pode ser anterior ao início."
  ],
  "O registro, a conversa e o histórico serão apagados. Prefira encerrar ou cancelar para manter o histórico.": [
    "The record, conversation and history will be deleted. Close or cancel instead to keep the history.",
    "Se eliminarán el registro, la conversación y el historial. Es preferible cerrar o cancelar para conservar el historial.",
    "O registo, a conversa e o histórico serão eliminados. Prefira fechar ou cancelar para manter o histórico."
  ],
  "aberto disponível.": [
    "open and available.",
    "abierto disponible.",
    "aberto disponível."
  ],
  "Escolher": [
    "Choose",
    "Elegir",
    null
  ],
  "Ligar": [
    "Link",
    "Vincular",
    "Associar"
  ],
  "Escalonamento funcional": [
    "Functional escalation",
    "Escalado funcional",
    "Escalonamento funcional"
  ],
  "Passa o registro para um grupo com mais conhecimento técnico.": [
    "Passes the record to a group with more technical expertise.",
    "Transfiere el registro a un grupo con más conocimientos técnicos.",
    "Transfere o registo para um grupo com mais conhecimento técnico."
  ],
  "Novo grupo": [
    "New group",
    "Nuevo grupo",
    "Novo grupo"
  ],
  "Motivo": [
    "Reason",
    "Motivo",
    null
  ],
  "Escalonar": [
    "Escalate",
    "Escalar",
    "Escalar"
  ],
  "Funcional:": [
    "Functional:",
    "Funcional:",
    "Funcional:"
  ],
  "Escalonamento funcional para": [
    "Functional escalation to",
    "Escalado funcional a",
    "Escalonamento funcional para"
  ],
  "Escalonado para": [
    "Escalated to",
    "Escalado a",
    "Escalado para"
  ],
  "Escalonamento hierárquico": [
    "Hierarchical escalation",
    "Escalado jerárquico",
    "Escalonamento hierárquico"
  ],
  "Avisa a gestão (líder do grupo": [
    "Notifies management (group leader",
    "Avisa a la dirección (responsable del grupo",
    "Avisa a gestão (líder do grupo"
  ],
  "e gestores da central) para decidir prioridade, recursos ou comunicação.": [
    "and centre managers) to decide priority, resources or communication.",
    "y gestores de la central) para decidir la prioridad, los recursos o la comunicación.",
    "e gestores da central) para decidir a prioridade, os recursos ou a comunicação."
  ],
  "gestão": [
    "management",
    "gestión",
    "gestão"
  ],
  "Hierárquico:": [
    "Hierarchical:",
    "Jerárquico:",
    "Hierárquico:"
  ],
  "Escalonamento hierárquico:": [
    "Hierarchical escalation:",
    "Escalado jerárquico:",
    "Escalonamento hierárquico:"
  ],
  "Gestão avisada": [
    "Management notified",
    "Dirección informada",
    "Gestão avisada"
  ],
  "Atualização do incidente grave": [
    "Major incident update",
    "Actualización del incidente grave",
    "Atualização do incidente grave"
  ],
  "Texto para as partes interessadas": [
    "Text for stakeholders",
    "Texto para las partes interesadas",
    "Texto para as partes interessadas"
  ],
  "Mostrar também na conversa com o solicitante": [
    "Also show in the requester conversation",
    "Mostrar también en la conversación con el solicitante",
    "Mostrar também na conversa com o requerente"
  ],
  "Publicar": [
    "Publish",
    "Publicar",
    "Publicar"
  ],
  "Atualização:": [
    "Update:",
    "Actualización:",
    "Atualização:"
  ],
  "item removido ou sem acesso": [
    "item removed or inaccessible",
    "elemento eliminado o sin acceso",
    "item removido ou sem acesso"
  ],
  "· concluído no planejamento": [
    "· completed in planning",
    "· completado en la planificación",
    "· concluído no planeamento"
  ],
  "Sem acesso aos planejamentos conectados.": [
    "No access to the connected plans.",
    "Sin acceso a las planificaciones conectadas.",
    "Sem acesso aos planeamentos ligados."
  ],
  "Levar": [
    "Send",
    "Llevar",
    "Levar"
  ],
  "para o planejamento": [
    "to planning",
    "a la planificación",
    "para o planeamento"
  ],
  "Tipo de item": [
    "Item type",
    "Tipo de elemento",
    "Tipo de item"
  ],
  "Iniciativa": [
    "Initiative",
    "Iniciativa",
    null
  ],
  "Épico": [
    "Epic",
    "Épica",
    null
  ],
  "Tarefa": [
    "Task",
    "Tarea",
    "Tarefa"
  ],
  "História": [
    "Story",
    "Historia",
    null
  ],
  "Marco": [
    "Milestone",
    "Hito",
    null
  ],
  "Dentro de (opcional)": [
    "Parent (optional)",
    "Dentro de (opcional)",
    "Dentro de (opcional)"
  ],
  "O item leva o selo": [
    "The item receives the label",
    "El elemento recibe la etiqueta",
    "O item recebe o selo"
  ],
  "com o status do ITSM e um link de volta para este registro.": [
    "with the ITSM status and a link back to this record.",
    "con el estado ITSM y un enlace de regreso a este registro.",
    "com o estado do ITSM e uma ligação para este registo."
  ],
  "Criar item": [
    "Create item",
    "Crear ítem",
    null
  ],
  "planejamento": [
    "planning",
    "planificación",
    null
  ],
  "Item criado no planejamento": [
    "Item created in planning",
    "Elemento creado en la planificación",
    "Item criado no planeamento"
  ],
  "A IA está desligada nesta central (Configurações).": [
    "AI is disabled in this centre (Settings).",
    "La IA está desactivada en esta central (Configuración).",
    "A IA está desativada nesta central (Definições)."
  ],
  "IA indisponível neste momento.": [
    "AI unavailable right now.",
    "IA no disponible en este momento.",
    null
  ],
  "Categorias:": [
    "Categories:",
    "Categorías:",
    "Categorias:"
  ],
  "Serviços:": [
    "Services:",
    "Servicios:",
    "Serviços:"
  ],
  "Artigos:": [
    "Articles:",
    "Artículos:",
    "Artigos:"
  ],
  "Chamado:": [
    "Ticket:",
    "Solicitud:",
    "Pedido:"
  ],
  "Sugestão da IA": [
    "AI suggestion",
    "Sugerencia de la IA",
    null
  ],
  "Sugerido por IA – a decisão é sua e fica registrada.": [
    "Suggested by AI – the decision is yours and is recorded.",
    "Sugerido por IA: tú decides y la decisión queda registrada.",
    "Sugerido por IA — a decisão é sua e fica registada."
  ],
  "Por quê": [
    "Why",
    "Por qué",
    "Porquê"
  ],
  "Artigos": [
    "Articles",
    "Artículos",
    "Artigos"
  ],
  "Descartar": [
    "Discard",
    "Descartar",
    null
  ],
  "Aplicar": [
    "Apply",
    "Aplicar",
    "Aplicar"
  ],
  "Conversa:": [
    "Conversation:",
    "Conversación:",
    "Conversa:"
  ],
  "Solução de contorno conhecida:": [
    "Known workaround:",
    "Solución alternativa conocida:",
    "Solução temporária conhecida:"
  ],
  "A IA não devolveu sugestão.": [
    "AI did not return a suggestion.",
    "La IA no devolvió ninguna sugerencia.",
    "A IA não devolveu uma sugestão."
  ],
  "Sugerido por IA – revise antes de enviar": [
    "Suggested by AI – review before sending",
    "Sugerido por IA: revisa antes de enviar",
    "Sugerido por IA — reveja antes de enviar"
  ],
  "Linha do tempo:": [
    "Timeline:",
    "Línea de tiempo:",
    "Linha do tempo:"
  ],
  "A IA não devolveu resumo.": [
    "AI did not return a summary.",
    "La IA no devolvió ningún resumen.",
    "A IA não devolveu um resumo."
  ],
  "d": [
    "d",
    "d",
    null
  ],
  "SLAs do SOC – incidentes de segurança": [
    "SOC SLAs – security incidents",
    "SLA del SOC: incidentes de seguridad",
    "SLAs do SOC — incidentes de segurança"
  ],
  "Por severidade, em minutos. A área SOC usa calendário 24×7 por padrão.": [
    "By severity, in minutes. The SOC area uses a 24×7 calendar by default.",
    "Por gravedad, en minutos. El área SOC utiliza un calendario 24×7 por defecto.",
    "Por gravidade, em minutos. A área SOC usa um calendário 24×7 por predefinição."
  ],
  "Triagem (min)": [
    "Triage (min)",
    "Triaje (min)",
    "Triagem (min)"
  ],
  "Contenção (min)": [
    "Containment (min)",
    "Contención (min)",
    "Contenção (min)"
  ],
  "Resolução (min)": [
    "Resolution (min)",
    "Resolución (min)",
    "Resolução (min)"
  ],
  "Salvar SLAs do SOC": [
    "Save SOC SLAs",
    "Guardar SLA del SOC",
    "Guardar SLAs do SOC"
  ],
  "Carregar parametrização pelo Excel": [
    "Load configuration from Excel",
    "Cargar configuración desde Excel",
    "Carregar parametrização a partir do Excel"
  ],
  "Baixe o nosso modelo, preencha as abas que quiser e importe. Abas lidas:": [
    "Download the template, fill in the sheets you need and import it. Supported sheets:",
    "Descarga la plantilla, completa las hojas necesarias e impórtala. Hojas admitidas:",
    "Transfira o modelo, preencha os separadores necessários e importe-o. Separadores lidos:"
  ],
  "Áreas": [
    "Areas",
    "Áreas",
    null
  ],
  "Calendários": [
    "Calendars",
    "Calendarios",
    "Calendários"
  ],
  "Usuários": [
    "Users",
    "Usuarios",
    null
  ],
  "Baixar modelo (Excel)": [
    "Download template (Excel)",
    "Descargar plantilla (Excel)",
    "Transferir modelo (Excel)"
  ],
  "Modelo CSV de SLAs": [
    "SLA CSV template",
    "Plantilla CSV de SLA",
    "Modelo CSV de SLAs"
  ],
  "Importar planilha": [
    "Import spreadsheet",
    "Importar hoja de cálculo",
    "Importar folha de cálculo"
  ],
  "Áreas de atendimento": [
    "Service areas",
    "Áreas de atención",
    "Áreas de atendimento"
  ],
  "Cada área vem de um modelo com grupos, categorias, serviços, ofertas do portal, calendário e SLAs. Depois de criada, tudo pode ser editado no Catálogo, em Grupos e em SLAs.": [
    "Each area starts from a template with groups, categories, services, portal offerings, a calendar and SLAs. After creation, edit them in Catalogue, Groups and SLAs.",
    "Cada área parte de una plantilla con grupos, categorías, servicios, ofertas, calendario y SLA. Después se pueden editar en Catálogo, Grupos y SLA.",
    "Cada área parte de um modelo com grupos, categorias, serviços, ofertas, calendário e SLAs. Após a criação, pode editá-los no Catálogo, em Grupos e em SLAs."
  ],
  "Modelo": [
    "Template",
    "Plantilla",
    "Modelo"
  ],
  "Calendário": [
    "Calendar",
    "Calendario",
    "Calendário"
  ],
  "E-mail para abrir chamados": [
    "Email for opening tickets",
    "Correo para abrir solicitudes",
    "E-mail para abrir pedidos"
  ],
  "Registros": [
    "Records",
    "Registros",
    "Registos"
  ],
  "Personalizada": [
    "Custom",
    "A medida",
    null
  ],
  "Horário comercial": [
    "Business hours",
    "Horario laboral",
    "Horário de expediente"
  ],
  "Nenhuma área ainda: os registros ficam em “Geral”.": [
    "No areas yet: records go into “General”.",
    "Aún no hay áreas: los registros quedan en «General».",
    "Ainda não há áreas: os registos ficam em «Geral»."
  ],
  "Nome (opcional, ex.: TI – Filial Sul)": [
    "Name (optional, e.g. IT – South branch)",
    "Nombre (opcional, p. ej., TI – Sucursal Sur)",
    "Nome (opcional, p. ex., TI — Delegação Sul)"
  ],
  "Adicionar área": [
    "Add area",
    "Añadir área",
    "Adicionar área"
  ],
  "Domínios da empresa e Office 365": [
    "Company domains and Office 365",
    "Dominios de la empresa y Office 365",
    "Domínios da empresa e Office 365"
  ],
  "Quem entrar com e-mail de um domínio cadastrado pode se juntar à central como solicitante, sem convite individual. Combine com o login da Microsoft para os usuários do Office 365.": [
    "Anyone signing in with a registered domain can join as a requester without an individual invitation. Combine with Microsoft sign-in for Office 365 users.",
    "Quien entre con un dominio registrado puede unirse como solicitante sin invitación individual. Combínalo con el acceso Microsoft para usuarios de Office 365.",
    "Quem entrar com um domínio registado pode aderir como requerente sem convite individual. Combine com o início de sessão Microsoft para utilizadores do Office 365."
  ],
  "Adicionar domínio": [
    "Add domain",
    "Añadir dominio",
    "Adicionar domínio"
  ],
  "Login com Microsoft ativo.": [
    "Microsoft sign-in enabled.",
    "Inicio de sesión con Microsoft activado.",
    "Início de sessão com Microsoft ativo."
  ],
  "Os usuários do Office 365 entram com “Entrar com Microsoft” e confirmam o e-mail uma única vez.": [
    "Office 365 users choose “Sign in with Microsoft” and verify their email once.",
    "Los usuarios de Office 365 eligen «Entrar con Microsoft» y verifican su correo una vez.",
    "Os utilizadores do Office 365 escolhem «Entrar com Microsoft» e confirmam o e-mail uma única vez."
  ],
  "Login com Microsoft (Office 365): aguardando configuração.": [
    "Microsoft sign-in (Office 365): awaiting setup.",
    "Inicio con Microsoft (Office 365): pendiente de configuración.",
    "Início de sessão Microsoft (Office 365): a aguardar configuração."
  ],
  "Passos: 1) registrar o aplicativo no Microsoft Entra (portal.azure.com) com a URL de retorno do Firebase; 2) ativar o provedor Microsoft no Firebase Authentication com o ID e o segredo do aplicativo; 3) ligar": [
    "Steps: 1) register the app in Microsoft Entra (portal.azure.com) with the Firebase callback URL; 2) enable the Microsoft provider in Firebase Authentication with the app ID and secret; 3) enable",
    "Pasos: 1) registra la aplicación en Microsoft Entra (portal.azure.com) con la URL de retorno Firebase; 2) activa el proveedor Microsoft en Firebase Authentication con el ID y secreto; 3) activa",
    "Passos: 1) registar a aplicação no Microsoft Entra (portal.azure.com) com o URL de retorno Firebase; 2) ativar o fornecedor Microsoft no Firebase Authentication com o ID e o segredo; 3) ativar"
  ],
  "em config.js (e, se quiser só uma empresa, o tenant em": [
    "in config.js (and, to restrict to one company, the tenant in",
    "en config.js (y, para limitar a una empresa, el tenant en",
    "em config.js (e, para limitar a uma empresa, o tenant em"
  ],
  "Receber chamados por e-mail": [
    "Receive tickets by email",
    "Recibir solicitudes por correo",
    "Receber pedidos por e-mail"
  ],
  "Cada e-mail novo vira um chamado (na área SOC, incidente de segurança) e recebe uma confirmação com o número. Respostas com [INC-0001] no assunto viram comentários. No Office 365, crie uma regra que redireciona a caixa de suporte (ex.: suporte@empresa.com.br) para o endereço da área.": [
    "Each new email becomes a ticket (a security incident in SOC) and receives a numbered confirmation. Replies with [INC-0001] in the subject become comments. In Office 365, redirect the support mailbox to the area's address.",
    "Cada correo nuevo crea una solicitud (incidente de seguridad en SOC) y recibe una confirmación con número. Las respuestas con [INC-0001] en el asunto crean comentarios. En Office 365, redirige el buzón de soporte a la dirección del área.",
    "Cada novo e-mail cria um pedido (incidente de segurança no SOC) e recebe uma confirmação numerada. Respostas com [INC-0001] no assunto criam comentários. No Office 365, redirecione a caixa de suporte para o endereço da área."
  ],
  "Geral:": [
    "General:",
    "General:",
    "Geral:"
  ],
  "Quem pode abrir chamado por e-mail": [
    "Who can open tickets by email",
    "Quién puede abrir solicitudes por correo",
    "Quem pode abrir pedidos por e-mail"
  ],
  "Só pessoas da central": [
    "Centre members only",
    "Solo miembros de la central",
    "Apenas membros da central"
  ],
  "Pessoas da central e dos domínios cadastrados": [
    "Centre members and registered domains",
    "Miembros de la central y dominios registrados",
    "Membros da central e domínios registados"
  ],
  "Qualquer remetente (fica marcado como externo)": [
    "Any sender (marked as external)",
    "Cualquier remitente (marcado como externo)",
    "Qualquer remetente (assinalado como externo)"
  ],
  "Última leitura da caixa:": [
    "Last mailbox check:",
    "Última lectura del buzón:",
    "Última leitura da caixa:"
  ],
  "e-mail(s) processado(s)": [
    "emails processed",
    "correos procesados",
    "e-mails processados"
  ],
  "ainda não houve (o leitor de e-mails precisa ser ativado no notificador da plataforma)": [
    "not checked yet (enable the email reader in the platform notifier)",
    "aún no se ha realizado (activa el lector en el notificador de la plataforma)",
    "ainda não ocorreu (ative o leitor de e-mails no notificador da plataforma)"
  ],
  "SLAs do SOC salvos": [
    "SOC SLAs saved",
    "SLA del SOC guardados",
    "SLAs do SOC guardados"
  ],
  "Área criada com grupos, catálogo e calendário do modelo": [
    "Area created with the template's groups, catalogue and calendar",
    "Área creada con los grupos, catálogo y calendario de la plantilla",
    "Área criada com os grupos, catálogo e calendário do modelo"
  ],
  "Calendário da área atualizado": [
    "Area calendar updated",
    "Calendario del área actualizado",
    "Calendário da área atualizado"
  ],
  "Remover área": [
    "Remove area",
    "Eliminar área",
    "Remover área"
  ],
  "A área sai da lista e das ofertas do portal.": [
    "The area is removed from the list and portal offerings.",
    "Se elimina el área de la lista y de las ofertas del portal.",
    "A área é removida da lista e das ofertas do portal."
  ],
  "registro(s) continuam guardados e passam a aparecer em “Geral”.": [
    "records are kept and will appear in “General”.",
    "registros se conservan y pasan a «General».",
    "registos são mantidos e passam a aparecer em «Geral»."
  ],
  "Grupos, serviços e categorias da área são mantidos.": [
    "The area's groups, services and categories are kept.",
    "Se conservan los grupos, servicios y categorías del área.",
    "Os grupos, serviços e categorias da área são mantidos."
  ],
  "Remover": [
    "Remove",
    "Quitar",
    "Remover"
  ],
  "Domínio inválido": [
    "Invalid domain",
    "Dominio no válido",
    "Domínio inválido"
  ],
  "Use o domínio da empresa, não um provedor de e-mail público.": [
    "Use the company domain, not a public email provider.",
    "Usa el dominio de la empresa, no un proveedor público de correo.",
    "Use o domínio da empresa, não um fornecedor público de e-mail."
  ],
  "Recebimento por e-mail salvo": [
    "Email intake saved",
    "Recepción por correo guardada",
    "Receção por e-mail guardada"
  ],
  "Não foi possível carregar o leitor de Excel": [
    "Could not load the Excel reader",
    "No se pudo cargar el lector de Excel",
    null
  ],
  "Só gestores da central alteram as configurações.": [
    "Only centre managers can change settings.",
    "Solo los gestores de la central pueden cambiar la configuración.",
    "Apenas os gestores da central podem alterar as definições."
  ],
  "dono do workspace": [
    "workspace owner",
    "propietario del espacio",
    "proprietário do espaço de trabalho"
  ],
  "editor do workspace": [
    "workspace editor",
    "editor del espacio",
    "editor do espaço de trabalho"
  ],
  "leitor do workspace": [
    "workspace viewer",
    "lector del espacio",
    "leitor do espaço de trabalho"
  ],
  "workspace conectado": [
    "connected workspace",
    "espacio conectado",
    "espaço de trabalho ligado"
  ],
  "convidado na central": [
    "centre guest",
    "invitado en la central",
    "convidado na central"
  ],
  "Usuários e acesso": [
    "Users and access",
    "Usuarios y acceso",
    "Utilizadores e acesso"
  ],
  "Grupos": [
    "Groups",
    "Grupos",
    "Grupos"
  ],
  "SLAs e calendários": [
    "SLAs and calendars",
    "SLA y calendarios",
    "SLAs e calendários"
  ],
  "Importar Excel": [
    "Import Excel",
    "Importar Excel",
    "Importar Excel"
  ],
  "Mudanças (CAB)": [
    "Changes (CAB)",
    "Cambios (CAB)",
    "Alterações (CAB)"
  ],
  "E-mail de entrada": [
    "Incoming email",
    "Correo de entrada",
    "E-mail de entrada"
  ],
  "Conexões": [
    "Connections",
    "Conexiones",
    "Ligações"
  ],
  "ITIL 4 e ITIL 5": [
    "ITIL 4 and ITIL 5",
    "ITIL 4 e ITIL 5",
    "ITIL 4 e ITIL 5"
  ],
  "Só ITIL 4 (cadeia de valor de serviço)": [
    "ITIL 4 only (service value chain)",
    "Solo ITIL 4 (cadena de valor del servicio)",
    "Apenas ITIL 4 (cadeia de valor do serviço)"
  ],
  "Só ITIL 5 (ciclo de vida de produtos e serviços)": [
    "ITIL 5 only (product and service lifecycle)",
    "Solo ITIL 5 (ciclo de vida de productos y servicios)",
    "Apenas ITIL 5 (ciclo de vida de produtos e serviços)"
  ],
  "Regra de aprovação": [
    "Approval rule",
    "Regla de aprobación",
    "Regra de aprovação"
  ],
  "Todos os aprovadores": [
    "All approvers",
    "Todos los aprobadores",
    "Todos os aprovadores"
  ],
  "Maioria": [
    "Majority",
    "Mayoría",
    "Maioria"
  ],
  "Basta um": [
    "One is enough",
    "Basta uno",
    "Basta um"
  ],
  "Pessoas e papéis": [
    "People and roles",
    "Personas y roles",
    "Pessoas e funções"
  ],
  "Agentes atendem e veem tudo; solicitantes só abrem e acompanham os próprios chamados. Membros dos workspaces conectados entram como solicitantes.": [
    "Agents handle and view everything; requesters open and track only their own tickets. Connected workspace members join as requesters.",
    "Los agentes atienden y ven todo; los solicitantes solo abren y siguen sus propias solicitudes. Los miembros de espacios conectados entran como solicitantes.",
    "Os agentes atendem e veem tudo; os requerentes só abrem e acompanham os seus próprios pedidos. Os membros dos espaços ligados entram como requerentes."
  ],
  "Pessoa": [
    "Person",
    "Persona",
    "Pessoa"
  ],
  "Papel": [
    "Role",
    "Rol",
    "Função"
  ],
  "nome": [
    "name",
    "nombre",
    null
  ],
  "Grupos de suporte": [
    "Support groups",
    "Grupos de soporte",
    "Grupos de suporte"
  ],
  "Usados na atribuição, nas raias do quadro, no escalonamento funcional e nos OLAs (prazos internos por grupo).": [
    "Used for assignment, board swimlanes, functional escalation and OLAs (internal deadlines per group).",
    "Se usan en la asignación, carriles del tablero, escalado funcional y OLA (plazos internos por grupo).",
    "Usados na atribuição, nas faixas do quadro, no escalonamento funcional e nos OLAs (prazos internos por grupo)."
  ],
  "Líder": [
    "Leader",
    "Responsable",
    "Líder"
  ],
  "Agentes do grupo": [
    "Group agents",
    "Agentes del grupo",
    "Agentes do grupo"
  ],
  "Novo grupo (ex.: Redes)": [
    "New group (e.g. Networks)",
    "Nuevo grupo (p. ej., Redes)",
    "Novo grupo (p. ex., Redes)"
  ],
  "Adicionar grupo": [
    "Add group",
    "Añadir grupo",
    "Adicionar grupo"
  ],
  "Prioridade: impacto × urgência": [
    "Priority: impact × urgency",
    "Prioridad: impacto × urgencia",
    "Prioridade: impacto × urgência"
  ],
  "Impacto ↓ / Urgência →": [
    "Impact ↓ / Urgency →",
    "Impacto ↓ / Urgencia →",
    "Impacto ↓ / Urgência →"
  ],
  "Salvar matriz": [
    "Save matrix",
    "Guardar matriz",
    "Guardar matriz"
  ],
  "Níveis de serviço (SLA) – incidentes e requisições": [
    "Service levels (SLA) – incidents and requests",
    "Niveles de servicio (SLA): incidentes y solicitudes",
    "Níveis de serviço (SLA) — incidentes e pedidos"
  ],
  "1ª resposta (min)": [
    "First response (min)",
    "Primera respuesta (min)",
    "Primeira resposta (min)"
  ],
  "Fuso: Brasília (UTC−3). O relógio pausa em “Aguardando cliente” e “Aguardando aprovação”.": [
    "Time zone: Brasília (UTC−3). The clock pauses in “Waiting for customer” and “Waiting for approval”.",
    "Zona horaria: Brasilia (UTC−3). El reloj se pausa en «Pendiente del cliente» y «Pendiente de aprobación».",
    "Fuso: Brasília (UTC−3). O relógio pausa em «A aguardar o cliente» e «A aguardar aprovação»."
  ],
  "Salvar SLAs": [
    "Save SLAs",
    "Guardar SLA",
    "Guardar SLAs"
  ],
  "Política": [
    "Policy",
    "Política",
    "Política"
  ],
  "todos os serviços": [
    "all services",
    "todos los servicios",
    "todos os serviços"
  ],
  "· área": [
    "· area",
    "· área",
    "· área"
  ],
  "· contenção": [
    "· containment",
    "· contención",
    "· contenção"
  ],
  "· resolução": [
    "· resolution",
    "· resolución",
    "· resolução"
  ],
  "Nome (ex.: Ouro)": [
    "Name (e.g. Gold)",
    "Nombre (p. ej., Oro)",
    "Nome (p. ex., Ouro)"
  ],
  "Incidente / requisição": [
    "Incident / request",
    "Incidente / solicitud",
    "Incidente / pedido"
  ],
  "SOC (segurança)": [
    "SOC (security)",
    "SOC (seguridad)",
    "SOC (segurança)"
  ],
  "1ª resposta / triagem": [
    "First response / triage",
    "Primera respuesta / triaje",
    "Primeira resposta / triagem"
  ],
  "contenção (SOC)": [
    "containment (SOC)",
    "contención (SOC)",
    "contenção (SOC)"
  ],
  "resolução": [
    "resolution",
    "resolución",
    "resolução"
  ],
  "horas": [
    "hours",
    "horas",
    null
  ],
  "Ou carregue uma planilha simples:": [
    "Or upload a simple spreadsheet:",
    "O carga una hoja de cálculo sencilla:",
    "Ou carregue uma folha de cálculo simples:"
  ],
  "Importar CSV": [
    "Import CSV",
    "Importar CSV",
    null
  ],
  "Exportar SLAs atuais (CSV)": [
    "Export current SLAs (CSV)",
    "Exportar SLA actuales (CSV)",
    "Exportar SLAs atuais (CSV)"
  ],
  "Autoridade de mudança": [
    "Change authority",
    "Autoridad de cambios",
    "Autoridade de alterações"
  ],
  "CAB (mudanças normais)": [
    "CAB (normal changes)",
    "CAB (cambios normales)",
    "CAB (alterações normais)"
  ],
  "Autoridade emergencial (ECAB)": [
    "Emergency authority (ECAB)",
    "Autoridad de emergencia (ECAB)",
    "Autoridade de emergência (ECAB)"
  ],
  "Workspaces conectados": [
    "Connected workspaces",
    "Espacios de trabajo conectados",
    "Espaços de trabalho ligados"
  ],
  "Membros dos workspaces conectados podem abrir chamados como solicitantes, e a central aparece como atalho no workspace. Conectar exige ser dono do workspace.": [
    "Members of connected workspaces can open tickets as requesters; the centre appears as a workspace shortcut. Connecting requires workspace ownership.",
    "Los miembros de espacios conectados pueden abrir solicitudes; la central aparece como acceso directo. Para conectar debes ser propietario del espacio.",
    "Os membros dos espaços ligados podem abrir pedidos; a central surge como atalho. A ligação requer ser proprietário do espaço."
  ],
  "Carregando…": [
    "Loading…",
    "Cargando…",
    null
  ],
  "Planejamentos conectados": [
    "Connected plans",
    "Planificaciones conectadas",
    "Planeamentos ligados"
  ],
  "Problemas, mudanças e melhorias podem virar itens destes planejamentos; mudanças aprovadas aparecem como marcos no roadmap.": [
    "Problems, changes and improvements can become planning items; approved changes appear as roadmap milestones.",
    "Los problemas, cambios y mejoras pueden convertirse en elementos de planificación; los cambios aprobados aparecen como hitos del roadmap.",
    "Problemas, alterações e melhorias podem tornar-se itens de planeamento; alterações aprovadas aparecem como marcos no roadmap."
  ],
  "Excluir central": [
    "Delete service centre",
    "Eliminar central",
    "Eliminar central"
  ],
  "Apaga todos os registros, catálogo, base de conhecimento e CMDB desta central.": [
    "Deletes all records, catalogue, knowledge base and CMDB in this centre.",
    "Elimina todos los registros, el catálogo, la base de conocimiento y la CMDB de esta central.",
    "Elimina todos os registos, catálogo, base de conhecimento e CMDB desta central."
  ],
  "Configurações salvas": [
    "Settings saved",
    "Configuración guardada",
    null
  ],
  "Papel atualizado": [
    "Role updated",
    "Rol actualizado",
    "Função atualizada"
  ],
  "Pessoa adicionada. Ela entra pelo link da central com este e-mail.": [
    "Person added. They sign in using the centre's link and this email.",
    "Persona añadida. Entra con el enlace de la central y este correo.",
    "Pessoa adicionada. Entra pela ligação da central com este e-mail."
  ],
  "Grupo salvo": [
    "Group saved",
    "Grupo guardado",
    "Grupo guardado"
  ],
  "Matriz salva": [
    "Matrix saved",
    "Matriz guardada",
    "Matriz guardada"
  ],
  "SLAs salvos (valem para os novos chamados e mudanças de prioridade)": [
    "SLAs saved (apply to new tickets and priority changes)",
    "SLA guardados (se aplican a nuevas solicitudes y cambios de prioridad)",
    "SLAs guardados (aplicam-se a novos pedidos e alterações de prioridade)"
  ],
  "A 1ª resposta precisa ser menor que a resolução.": [
    "First response must be shorter than resolution.",
    "La primera respuesta debe ser menor que la resolución.",
    "A primeira resposta deve ser inferior à resolução."
  ],
  "Informe o prazo de contenção da política do SOC.": [
    "Enter the SOC policy's containment deadline.",
    "Introduce el plazo de contención de la política SOC.",
    "Introduza o prazo de contenção da política SOC."
  ],
  "Política adicionada": [
    "Policy added",
    "Política añadida",
    "Política adicionada"
  ],
  "Autoridade de mudança salva": [
    "Change authority saved",
    "Autoridad de cambios guardada",
    "Autoridade de alterações guardada"
  ],
  "workspace da licença": [
    "licence workspace",
    "espacio de la licencia",
    "espaço de trabalho da licença"
  ],
  "pessoas": [
    "people",
    "personas",
    null
  ],
  "conectado por outro dono": [
    "connected by another owner",
    "conectado por otro propietario",
    "ligado por outro proprietário"
  ],
  "Sincronizar pessoas dos workspaces conectados": [
    "Synchronise people from connected workspaces",
    "Sincronizar personas de espacios conectados",
    "Sincronizar pessoas dos espaços ligados"
  ],
  "Nenhum planejamento nos workspaces da central. Crie um em Meus quadros → Novo planejamento (há modelos de Service management).": [
    "No plans in this centre's workspaces. Create one in My boards → New plan (Service management templates available).",
    "No hay planificaciones en los espacios de la central. Crea una en Mis tableros → Nueva planificación (hay plantillas de gestión de servicios).",
    "Não há planeamentos nos espaços da central. Crie um em Os meus quadros → Novo planeamento (há modelos de gestão de serviços)."
  ],
  "Planejamento conectado": [
    "Planning connected",
    "Planificación conectada",
    null
  ],
  "Planejamento desconectado": [
    "Planning disconnected",
    "Planificación desconectada",
    "Planeamento desligado"
  ],
  "Workspace conectado": [
    "Workspace connected",
    "Espacio de trabajo conectado",
    "Espaço de trabalho ligado"
  ],
  "Workspace desconectado": [
    "Workspace disconnected",
    "Espacio de trabajo desconectado",
    "Espaço de trabalho desligado"
  ],
  "Nada para sincronizar": [
    "Nothing to synchronise",
    "No hay nada que sincronizar",
    "Nada para sincronizar"
  ],
  "Pessoas sincronizadas": [
    "People synchronised",
    "Personas sincronizadas",
    "Pessoas sincronizadas"
  ],
  "Excluir central de serviços": [
    "Delete service centre",
    "Eliminar central de servicios",
    "Eliminar central de serviços"
  ],
  "Digite o nome da central para confirmar:": [
    "Type the centre name to confirm:",
    "Escribe el nombre de la central para confirmar:",
    "Introduza o nome da central para confirmar:"
  ],
  "Excluir definitivamente": [
    "Delete permanently",
    "Eliminar definitivamente",
    "Eliminar definitivamente"
  ],
  "O nome não confere": [
    "The name does not match",
    "El nombre no coincide",
    null
  ],
  "Como funciona a central de serviços": [
    "How the service centre works",
    "Cómo funciona la central de servicios",
    "Como funciona a central de serviços"
  ],
  "O módulo segue o": [
    "The module follows",
    "El módulo sigue",
    "O módulo segue o"
  ],
  "e o": [
    "and",
    "y",
    "e o"
  ],
  "ITIL (Versão 5)": [
    "ITIL (Version 5)",
    "ITIL (versión 5)",
    "ITIL (Versão 5)"
  ],
  ", lançado pela PeopleCert em 2026. As 34 práticas e os princípios orientadores continuam os mesmos; o ITIL 5 troca a cadeia de valor de serviço (6 atividades) pelo ciclo de vida de produtos e serviços (8 atividades), amplia o escopo para produtos digitais e dá peso à experiência e à governança de IA. Cada registro mostra em que etapa está nos dois modelos.": [
    ", released by PeopleCert in 2026. The 34 practices and guiding principles remain; ITIL 5 replaces the service value chain (6 activities) with the product and service lifecycle (8 activities), expands the scope to digital products and emphasises experience and AI governance. Each record shows its stage in both models.",
    ", publicado por PeopleCert en 2026. Se mantienen las 34 prácticas y los principios orientadores; ITIL 5 sustituye la cadena de valor del servicio (6 actividades) por el ciclo de vida de productos y servicios (8 actividades), amplía el alcance a productos digitales y destaca la experiencia y la gobernanza de IA. Cada registro muestra su etapa en ambos modelos.",
    ", lançado pela PeopleCert em 2026. Mantêm-se as 34 práticas e os princípios orientadores; o ITIL 5 substitui a cadeia de valor do serviço (6 atividades) pelo ciclo de vida de produtos e serviços (8 atividades), alarga o âmbito aos produtos digitais e dá relevo à experiência e à governação da IA. Cada registo mostra a sua etapa nos dois modelos."
  ],
  "ITIL 4 · cadeia de valor": [
    "ITIL 4 · value chain",
    "ITIL 4 · cadena de valor",
    "ITIL 4 · cadeia de valor"
  ],
  "ITIL 5 · ciclo de vida": [
    "ITIL 5 · lifecycle",
    "ITIL 5 · ciclo de vida",
    "ITIL 5 · ciclo de vida"
  ],
  "Princípios orientadores": [
    "Guiding principles",
    "Principios orientadores",
    "Princípios orientadores"
  ],
  "Práticas nesta versão": [
    "Practices in this version",
    "Prácticas en esta versión",
    "Práticas nesta versão"
  ],
  "Central de serviço:": [
    "Service desk:",
    "Centro de atención:",
    "Central de serviço:"
  ],
  "portal do solicitante (catálogo, “Meus chamados”) e console do agente (filas, quadros).": [
    "requester portal (catalogue, “My tickets”) and agent console (queues, boards).",
    "portal del solicitante (catálogo, «Mis solicitudes») y consola del agente (colas, tableros).",
    "portal do requerente (catálogo, «Os meus pedidos») e consola do agente (filas, quadros)."
  ],
  "Incidente:": [
    "Incident:",
    "Incidente:",
    "Incidente:"
  ],
  "prioridade por impacto × urgência (P1–P4), grupos, escalonamento funcional e hierárquico, incidente grave com comunicação.": [
    "priority by impact × urgency (P1–P4), groups, functional and hierarchical escalation, major incident communications.",
    "prioridad por impacto × urgencia (P1–P4), grupos, escalado funcional y jerárquico y comunicación de incidentes graves.",
    "prioridade por impacto × urgência (P1–P4), grupos, escalonamento funcional e hierárquico e comunicação de incidentes graves."
  ],
  "Requisição de serviço:": [
    "Service request:",
    "Solicitud de servicio:",
    "Pedido de serviço:"
  ],
  "ofertas do catálogo com formulário, aprovação e tarefas de cumprimento.": [
    "catalogue offerings with forms, approval and fulfilment tasks.",
    "ofertas del catálogo con formulario, aprobación y tareas de cumplimiento.",
    "ofertas do catálogo com formulário, aprovação e tarefas de execução."
  ],
  "abertura manual ou por tendência, controle de problema, erro conhecido e solução de contorno.": [
    "manual or trend-based creation, problem control, known errors and workarounds.",
    "creación manual o por tendencias, control de problemas, errores conocidos y soluciones alternativas.",
    "abertura manual ou por tendência, controlo de problemas, erros conhecidos e soluções temporárias."
  ],
  "Habilitação de mudança:": [
    "Change enablement:",
    "Habilitación de cambios:",
    "Capacitação de alterações:"
  ],
  "padrão, normal e emergencial; avaliação de risco, CAB, calendário e revisão pós-implementação.": [
    "standard, normal and emergency; risk assessment, CAB, calendar and post-implementation review.",
    "estándar, normal y de emergencia; evaluación de riesgos, CAB, calendario y revisión posterior.",
    "padrão, normal e de emergência; avaliação de risco, CAB, calendário e revisão pós-implementação."
  ],
  "Nível de serviço:": [
    "Service level:",
    "Nivel de servicio:",
    "Nível de serviço:"
  ],
  "SLAs de 1ª resposta e resolução, pausa em “Aguardando cliente”, verde/amarelo/vermelho e OLAs por grupo.": [
    "first response and resolution SLAs, pause in “Waiting for customer”, green/amber/red and OLAs per group.",
    "SLA de primera respuesta y resolución, pausa en «Pendiente del cliente», verde/amarillo/rojo y OLA por grupo.",
    "SLAs de primeira resposta e resolução, pausa em «A aguardar o cliente», verde/amarelo/vermelho e OLAs por grupo."
  ],
  "Catálogo, conhecimento e CMDB:": [
    "Catalogue, knowledge and CMDB:",
    "Catálogo, conocimiento y CMDB:",
    "Catálogo, conhecimento e CMDB:"
  ],
  "serviços e produtos digitais, artigos sugeridos ao abrir chamado, itens de configuração e impacto.": [
    "services and digital products, articles suggested when opening tickets, configuration items and impact.",
    "servicios y productos digitales, artículos sugeridos al abrir solicitudes, elementos de configuración e impacto.",
    "serviços e produtos digitais, artigos sugeridos ao abrir pedidos, itens de configuração e impacto."
  ],
  "Melhoria contínua:": [
    "Continual improvement:",
    "Mejora continua:",
    "Melhoria contínua:"
  ],
  "registro de melhorias ligado aos planejamentos conectados.": [
    "improvement records linked to connected plans.",
    "registros de mejora vinculados a las planificaciones conectadas.",
    "registos de melhoria associados aos planeamentos ligados."
  ],
  "Primeiros passos": [
    "Getting started",
    "Primeros pasos",
    "Primeiros passos"
  ],
  "Revise o catálogo e os grupos de suporte.": [
    "Review the catalogue and support groups.",
    "Revisa el catálogo y los grupos de soporte.",
    "Reveja o catálogo e os grupos de suporte."
  ],
  "Ajuste matriz de prioridade, SLAs e calendário em Configurações.": [
    "Adjust the priority matrix, SLAs and calendar in Settings.",
    "Ajusta la matriz de prioridad, los SLA y el calendario en Configuración.",
    "Ajuste a matriz de prioridade, os SLAs e o calendário nas Definições."
  ],
  "Conecte workspaces (solicitantes) e planejamentos (problemas, mudanças e melhorias viram itens).": [
    "Connect workspaces (requesters) and plans (problems, changes and improvements become items).",
    "Conecta espacios de trabajo (solicitantes) y planificaciones (problemas, cambios y mejoras se convierten en elementos).",
    "Ligue espaços de trabalho (requerentes) e planeamentos (problemas, alterações e melhorias tornam-se itens)."
  ],
  "Compartilhe o link da central: quem não é agente vê o portal.": [
    "Share the centre link: non-agents see the portal.",
    "Comparte el enlace de la central: quienes no son agentes ven el portal.",
    "Partilhe a ligação da central: quem não é agente vê o portal."
  ],
  "Entendi": [
    "Got it",
    "Entendido",
    "Compreendi"
  ],
  "Incidente": [
    "Incident",
    "Incidente",
    "Incidente"
  ],
  "Requisição": [
    "Request",
    "Solicitud",
    "Pedido"
  ],
  "Gerenciamento de requisição de serviço": [
    "Service request management",
    "Gestión de solicitudes de servicio",
    "Gestão de pedidos de serviço"
  ],
  "Cumprimento de requisição": [
    "Request fulfilment",
    "Cumplimiento de solicitudes",
    "Execução de pedidos"
  ],
  "Gerenciamento de problema": [
    "Problem management",
    "Gestión de problemas",
    "Gestão de problemas"
  ],
  "Mudança": [
    "Change",
    "Cambio",
    "Alteração"
  ],
  "Melhoria": [
    "Improvement",
    "Mejora",
    "Melhoria"
  ],
  "Melhoria contínua": [
    "Continual improvement",
    "Mejora continua",
    "Melhoria contínua"
  ],
  "Incidente de segurança": [
    "Security incident",
    "Incidente de seguridad",
    "Incidente de segurança"
  ],
  "Incidentes de segurança (SOC)": [
    "Security incidents (SOC)",
    "Incidentes de seguridad (SOC)",
    "Incidentes de segurança (SOC)"
  ],
  "Gerenciamento de segurança da informação": [
    "Information security management",
    "Gestión de la seguridad de la información",
    "Gestão da segurança da informação"
  ],
  "Em atendimento": [
    "In progress",
    "En atención",
    "Em atendimento"
  ],
  "Aguardando cliente": [
    "Waiting for customer",
    "Pendiente del cliente",
    "A aguardar o cliente"
  ],
  "Resolvido": [
    "Resolved",
    "Resueltos",
    "Resolvido"
  ],
  "Fechado": [
    "Closed",
    "Cerrado",
    "Fechado"
  ],
  "Cancelado": [
    "Cancelled",
    "Cancelado",
    "Cancelado"
  ],
  "Nova": [
    "New",
    "Nuevo",
    "Nova"
  ],
  "Aguardando aprovação": [
    "Waiting for approval",
    "Pendiente de aprobación",
    "A aguardar aprovação"
  ],
  "Em cumprimento": [
    "Being fulfilled",
    "En cumplimiento",
    "Em execução"
  ],
  "Concluída": [
    "Completed",
    "Completados",
    "Concluída"
  ],
  "Fechada": [
    "Closed",
    "Cerrada",
    "Fechada"
  ],
  "Rejeitada": [
    "Rejected",
    "Rechazada",
    "Rejeitada"
  ],
  "Cancelada": [
    "Cancelled",
    "Cancelada",
    "Cancelada"
  ],
  "A fazer": [
    "To do",
    "Por hacer",
    null
  ],
  "Em andamento": [
    "In progress",
    "En curso",
    null
  ],
  "Em análise": [
    "Under analysis",
    "En análisis",
    "Em análise"
  ],
  "Erro conhecido": [
    "Known error",
    "Error conocido",
    "Erro conhecido"
  ],
  "Em avaliação": [
    "Under assessment",
    "En evaluación",
    "Em avaliação"
  ],
  "Aprovada": [
    "Approved",
    "Aprobada",
    "Aprovada"
  ],
  "Agendada": [
    "Scheduled",
    "Programada",
    "Agendada"
  ],
  "Implementada": [
    "Implemented",
    "Implementada",
    "Implementada"
  ],
  "Falhou / retornada": [
    "Failed / rolled back",
    "Fallido / revertido",
    "Falhou / revertida"
  ],
  "Revisada": [
    "Reviewed",
    "Revisada",
    "Revista"
  ],
  "Erradicação": [
    "Eradication",
    "Erradicación",
    "Erradicação"
  ],
  "Recuperação": [
    "Recovery",
    "Recuperación",
    "Recuperação"
  ],
  "Falso positivo": [
    "False positive",
    "Falso positivo",
    "Falso positivo"
  ],
  "Identificada": [
    "Identified",
    "Identificada",
    "Identificada"
  ],
  "Avaliada": [
    "Assessed",
    "Evaluada",
    "Avaliada"
  ],
  "Em execução": [
    "In progress",
    "En ejecución",
    "Em execução"
  ],
  "Descartada": [
    "Discarded",
    "Descartada",
    "Descartada"
  ],
  "Planejar": [
    "Plan",
    "Planificar",
    "Planear"
  ],
  "Melhorar": [
    "Improve",
    "Mejorar",
    "Melhorar"
  ],
  "Engajar": [
    "Engage",
    "Involucrar",
    "Envolver"
  ],
  "Desenho e transição": [
    "Design and transition",
    "Diseño y transición",
    "Desenho e transição"
  ],
  "Obter/construir": [
    "Obtain/build",
    "Obtener/construir",
    "Obter/construir"
  ],
  "Entregar e suportar": [
    "Deliver and support",
    "Entregar y dar soporte",
    "Entregar e prestar suporte"
  ],
  "Descobrir": [
    "Discover",
    "Descubrir",
    "Descobrir"
  ],
  "Desenhar": [
    "Design",
    "Diseñar",
    "Desenhar"
  ],
  "Adquirir": [
    "Acquire",
    "Adquirir",
    "Adquirir"
  ],
  "Construir": [
    "Build",
    "Construir",
    "Construir"
  ],
  "Transicionar": [
    "Transition",
    "Transicionar",
    "Transitar"
  ],
  "Operar": [
    "Operate",
    "Operar",
    "Operar"
  ],
  "Entregar": [
    "Deliver",
    "Entregar",
    "Entregar"
  ],
  "Suportar": [
    "Support",
    "Dar soporte",
    "Prestar suporte"
  ],
  "Foco no valor": [
    "Focus on value",
    "Céntrate en el valor",
    "Foco no valor"
  ],
  "Tudo o que a central faz deve gerar valor para quem usa o serviço.": [
    "Everything the centre does should create value for service users.",
    "Todo lo que hace la central debe generar valor para quienes usan el servicio.",
    "Tudo o que a central faz deve gerar valor para quem utiliza o serviço."
  ],
  "Comece de onde está": [
    "Start where you are",
    "Empieza donde estás",
    "Comece onde está"
  ],
  "Aproveite o que já funciona antes de criar do zero.": [
    "Use what already works before starting from scratch.",
    "Aprovecha lo que ya funciona antes de empezar desde cero.",
    "Aproveite o que já funciona antes de começar do zero."
  ],
  "Progrida iterativamente com feedback": [
    "Progress iteratively with feedback",
    "Avanza de forma iterativa con feedback",
    "Progrida iterativamente com feedback"
  ],
  "Entregue em pequenos passos e ajuste com o retorno de quem usa.": [
    "Deliver in small steps and adjust based on user feedback.",
    "Entrega en pequeños pasos y ajusta según los comentarios de los usuarios.",
    "Entregue em pequenos passos e ajuste com o feedback dos utilizadores."
  ],
  "Colabore e promova visibilidade": [
    "Collaborate and promote visibility",
    "Colabora y promueve la visibilidad",
    "Colabore e promova a visibilidade"
  ],
  "Trabalho visível, decisões compartilhadas.": [
    "Visible work, shared decisions.",
    "Trabajo visible, decisiones compartidas.",
    "Trabalho visível, decisões partilhadas."
  ],
  "Pense e trabalhe de forma holística": [
    "Think and work holistically",
    "Piensa y trabaja de forma integral",
    "Pense e trabalhe de forma holística"
  ],
  "Serviço, pessoas, processos e tecnologia juntos.": [
    "Service, people, processes and technology together.",
    "Servicio, personas, procesos y tecnología unidos.",
    "Serviço, pessoas, processos e tecnologia em conjunto."
  ],
  "Mantenha simples e prático": [
    "Keep it simple and practical",
    "Mantén la sencillez y el sentido práctico",
    "Mantenha a simplicidade e a eficácia"
  ],
  "Elimine etapas que não geram valor.": [
    "Remove steps that do not create value.",
    "Elimina pasos que no generan valor.",
    "Elimine etapas que não geram valor."
  ],
  "Otimize e automatize": [
    "Optimise and automate",
    "Optimiza y automatiza",
    "Otimize e automatize"
  ],
  "Primeiro otimize, depois automatize o que se repete.": [
    "Optimise first, then automate repetitive work.",
    "Primero optimiza y después automatiza lo repetitivo.",
    "Primeiro otimize, depois automatize o que se repete."
  ],
  "Alto": [
    "High",
    "Alto",
    "Alto"
  ],
  "Médio": [
    "Medium",
    "Medio",
    "Médio"
  ],
  "Baixo": [
    "Low",
    "Bajo",
    "Baixo"
  ],
  "Alta": [
    "High",
    "Alta",
    "Alta"
  ],
  "Média": [
    "Medium",
    "Media",
    "Média"
  ],
  "Baixa": [
    "Low",
    "Baja",
    "Baixa"
  ],
  "P1 · Crítica": [
    "P1 · Critical",
    "P1 · Crítica",
    "P1 · Crítica"
  ],
  "P2 · Alta": [
    "P2 · High",
    "P2 · Alta",
    "P2 · Alta"
  ],
  "P3 · Média": [
    "P3 · Medium",
    "P3 · Media",
    "P3 · Média"
  ],
  "P4 · Baixa": [
    "P4 · Low",
    "P4 · Baja",
    "P4 · Baixa"
  ],
  "Crítica": [
    "Critical",
    "Crítica",
    "Crítica"
  ],
  "Acesso indevido": [
    "Unauthorised access",
    "Acceso no autorizado",
    "Acesso indevido"
  ],
  "Vazamento de dados": [
    "Data leak",
    "Filtración de datos",
    "Fuga de dados"
  ],
  "Negação de serviço (DDoS)": [
    "Denial of service (DDoS)",
    "Denegación de servicio (DDoS)",
    "Negação de serviço (DDoS)"
  ],
  "Vulnerabilidade explorada": [
    "Exploited vulnerability",
    "Vulnerabilidad explotada",
    "Vulnerabilidade explorada"
  ],
  "Ameaça interna": [
    "Insider threat",
    "Amenaza interna",
    "Ameaça interna"
  ],
  "Reconhecimento": [
    "Reconnaissance",
    "Reconocimiento",
    "Reconhecimento"
  ],
  "Desenvolvimento de recursos": [
    "Resource development",
    "Desarrollo de recursos",
    "Desenvolvimento de recursos"
  ],
  "Acesso inicial": [
    "Initial access",
    "Acceso inicial",
    "Acesso inicial"
  ],
  "Execução": [
    "Execution",
    "Ejecución",
    "Execução"
  ],
  "Persistência": [
    "Persistence",
    "Persistencia",
    "Persistência"
  ],
  "Escalonamento de privilégios": [
    "Privilege escalation",
    "Escalada de privilegios",
    "Elevação de privilégios"
  ],
  "Evasão de defesa": [
    "Defence evasion",
    "Evasión de defensas",
    "Evasão de defesas"
  ],
  "Acesso a credenciais": [
    "Credential access",
    "Acceso a credenciales",
    "Acesso a credenciais"
  ],
  "Descoberta": [
    "Discovery",
    "Descubrimiento",
    "Descoberta"
  ],
  "Movimentação lateral": [
    "Lateral movement",
    "Movimiento lateral",
    "Movimentação lateral"
  ],
  "Coleta": [
    "Collection",
    "Recopilación",
    "Recolha"
  ],
  "Comando e controle": [
    "Command and control",
    "Mando y control",
    "Comando e controlo"
  ],
  "Exfiltração": [
    "Exfiltration",
    "Exfiltración",
    "Exfiltração"
  ],
  "Quantos usuários podem ser afetados?": [
    "How many users could be affected?",
    "¿Cuántos usuarios pueden verse afectados?",
    "Quantos utilizadores podem ser afetados?"
  ],
  "Poucos (equipe)": [
    "A few (team)",
    "Pocos (equipo)",
    "Poucos (equipa)"
  ],
  "Uma área": [
    "One area",
    "Un área",
    "Uma área"
  ],
  "Toda a empresa ou clientes": [
    "Whole company or customers",
    "Toda la empresa o clientes",
    "Toda a empresa ou clientes"
  ],
  "Qual a criticidade do serviço afetado?": [
    "How critical is the affected service?",
    "¿Qué criticidad tiene el servicio afectado?",
    "Qual é a criticidade do serviço afetado?"
  ],
  "Alta (serviço essencial)": [
    "High (essential service)",
    "Alta (servicio esencial)",
    "Alta (serviço essencial)"
  ],
  "Já foi feita antes com sucesso?": [
    "Has it been done successfully before?",
    "¿Se ha realizado antes con éxito?",
    "Já foi realizada com sucesso?"
  ],
  "Sim, várias vezes": [
    "Yes, several times",
    "Sí, varias veces",
    "Sim, várias vezes"
  ],
  "Uma vez ou parecida": [
    "Once or similar",
    "Una vez o algo similar",
    "Uma vez ou semelhante"
  ],
  "Nunca": [
    "Never",
    "Nunca",
    "Nunca"
  ],
  "Existe plano de retorno (backout) testado?": [
    "Is there a tested backout plan?",
    "¿Hay un plan de reversión probado?",
    "Existe um plano de retorno testado?"
  ],
  "Sim, testado": [
    "Yes, tested",
    "Sí, probado",
    "Sim, testado"
  ],
  "Sim, não testado": [
    "Yes, untested",
    "Sí, sin probar",
    "Sim, não testado"
  ],
  "Não": [
    "No",
    "No",
    "Não"
  ],
  "Exige indisponibilidade?": [
    "Does it require downtime?",
    "¿Requiere indisponibilidad?",
    "Exige indisponibilidade?"
  ],
  "Sim, curta e fora do horário": [
    "Yes, short and outside working hours",
    "Sí, breve y fuera del horario laboral",
    "Sim, curta e fora do horário"
  ],
  "Sim, no horário de uso": [
    "Yes, during operating hours",
    "Sí, durante el horario de uso",
    "Sim, no horário de utilização"
  ],
  "Padrão (pré-aprovada)": [
    "Standard (pre-approved)",
    "Estándar (preaprobado)",
    "Padrão (pré-aprovada)"
  ],
  "Normal": [
    "Normal",
    "Normal",
    "Normal"
  ],
  "Emergencial": [
    "Emergency",
    "De emergencia",
    "De emergência"
  ],
  "0–2 dias": [
    "0–2 days",
    "0–2 días",
    "0–2 dias"
  ],
  "3–7 dias": [
    "3–7 days",
    "3–7 días",
    "3–7 dias"
  ],
  "8–30 dias": [
    "8–30 days",
    "8–30 días",
    "8–30 dias"
  ],
  "30+ dias": [
    "30+ days",
    "30+ días",
    "30+ dias"
  ],
  "Central de serviço (N1)": [
    "Service desk (L1)",
    "Centro de atención (N1)",
    "Central de serviço (N1)"
  ],
  "Suporte técnico (N2)": [
    "Technical support (L2)",
    "Soporte técnico (N2)",
    "Suporte técnico (N2)"
  ],
  "Infraestrutura": [
    "Infrastructure",
    "Infraestructura",
    "Infraestrutura"
  ],
  "Rede e internet": [
    "Network and internet",
    "Red e internet",
    "Rede e Internet"
  ],
  "Acesso e senha": [
    "Access and password",
    "Acceso y contraseña",
    "Acesso e palavra-passe"
  ],
  "E-mail": [
    "E-mail",
    "Correo electrónico",
    null
  ],
  "E-mail e colaboração": [
    "Email and collaboration",
    "Correo y colaboración",
    "E-mail e colaboração"
  ],
  "Correio, agenda e reuniões on-line.": [
    "Email, calendar and online meetings.",
    "Correo, agenda y reuniones en línea.",
    "Correio, agenda e reuniões em linha."
  ],
  "Acesso e identidade": [
    "Access and identity",
    "Acceso e identidad",
    "Acesso e identidade"
  ],
  "Contas, senhas e permissões.": [
    "Accounts, passwords and permissions.",
    "Cuentas, contraseñas y permisos.",
    "Contas, palavras-passe e permissões."
  ],
  "Estações de trabalho": [
    "Workstations",
    "Estaciones de trabajo",
    "Estações de trabalho"
  ],
  "Notebooks, monitores e softwares.": [
    "Laptops, monitors and software.",
    "Portátiles, monitores y software.",
    "Portáteis, monitores e software."
  ],
  "Relatar um problema de TI": [
    "Report an IT issue",
    "Informar de un problema de TI",
    "Comunicar um problema de TI"
  ],
  "Algo parou de funcionar ou está com erro.": [
    "Something stopped working or has an error.",
    "Algo ha dejado de funcionar o muestra un error.",
    "Algo deixou de funcionar ou apresenta um erro."
  ],
  "Redefinir senha": [
    "Reset password",
    "Restablecer contraseña",
    "Redefinir palavra-passe"
  ],
  "Nova senha para um sistema.": [
    "New password for a system.",
    "Nueva contraseña para un sistema.",
    "Nova palavra-passe para um sistema."
  ],
  "sd: Redefinir a senha e avisar o solicitante": [
    "sd: Reset password and notify requester",
    "sd: Restablecer contraseña y avisar al solicitante",
    "sd: Redefinir a palavra-passe e avisar o requerente"
  ],
  "Novo acesso a sistema": [
    "New system access",
    "Nuevo acceso a un sistema",
    "Novo acesso a sistema"
  ],
  "Permissão para usar um sistema.": [
    "Permission to use a system.",
    "Permiso para usar un sistema.",
    "Permissão para utilizar um sistema."
  ],
  "Novo equipamento": [
    "New equipment",
    "Nuevo equipo",
    "Novo equipamento"
  ],
  "Notebook, monitor ou periférico.": [
    "Laptop, monitor or peripheral.",
    "Portátil, monitor o periférico.",
    "Portátil, monitor ou periférico."
  ],
  "SOC – Cibersegurança": [
    "SOC – Cybersecurity",
    "SOC – Ciberseguridad",
    "SOC — Cibersegurança"
  ],
  "SOC N1 – Monitoramento e triagem": [
    "SOC L1 – Monitoring and triage",
    "SOC N1 – Monitorización y triaje",
    "SOC N1 — Monitorização e triagem"
  ],
  "SOC N2 – Resposta a incidentes": [
    "SOC L2 – Incident response",
    "SOC N2 – Respuesta a incidentes",
    "SOC N2 — Resposta a incidentes"
  ],
  "Vulnerabilidade": [
    "Vulnerability",
    "Vulnerabilidad",
    "Vulnerabilidade"
  ],
  "Monitoramento de segurança (SOC)": [
    "Security monitoring (SOC)",
    "Monitorización de seguridad (SOC)",
    "Monitorização de segurança (SOC)"
  ],
  "Detecção e resposta a incidentes 24×7.": [
    "24×7 incident detection and response.",
    "Detección y respuesta a incidentes 24×7.",
    "Deteção e resposta a incidentes 24×7."
  ],
  "Gestão de vulnerabilidades": [
    "Vulnerability management",
    "Gestión de vulnerabilidades",
    "Gestão de vulnerabilidades"
  ],
  "Varreduras, correções e exceções.": [
    "Scans, fixes and exceptions.",
    "Análisis, correcciones y excepciones.",
    "Análises, correções e exceções."
  ],
  "Reportar e-mail suspeito (phishing)": [
    "Report suspicious email (phishing)",
    "Informar de correo sospechoso (phishing)",
    "Comunicar e-mail suspeito (phishing)"
  ],
  "Recebeu um e-mail estranho? Encaminhe para análise.": [
    "Received a suspicious email? Forward it for analysis.",
    "¿Has recibido un correo sospechoso? Reenvíalo para analizarlo.",
    "Recebeu um e-mail suspeito? Encaminhe-o para análise."
  ],
  "Reportar incidente de segurança": [
    "Report a security incident",
    "Informar de un incidente de seguridad",
    "Comunicar incidente de segurança"
  ],
  "Suspeita de vírus, invasão, vazamento ou acesso indevido.": [
    "Suspected virus, intrusion, data leak or unauthorised access.",
    "Sospecha de virus, intrusión, filtración o acceso no autorizado.",
    "Suspeita de vírus, intrusão, fuga de dados ou acesso indevido."
  ],
  "Solicitar exceção de segurança": [
    "Request a security exception",
    "Solicitar una excepción de seguridad",
    "Pedir exceção de segurança"
  ],
  "Liberação de site, porta ou software bloqueado.": [
    "Unblock a website, port or software.",
    "Desbloqueo de un sitio, puerto o software.",
    "Desbloqueio de site, porta ou software."
  ],
  "Infraestrutura (NOC)": [
    "Infrastructure (NOC)",
    "Infraestructura (NOC)",
    "Infraestrutura (NOC)"
  ],
  "NOC – Monitoramento 24×7": [
    "NOC – 24×7 monitoring",
    "NOC – Monitorización 24×7",
    "NOC — Monitorização 24×7"
  ],
  "Servidores e nuvem": [
    "Servers and cloud",
    "Servidores y nube",
    "Servidores e nuvem"
  ],
  "Redes e telecom": [
    "Networks and telecoms",
    "Redes y telecomunicaciones",
    "Redes e telecomunicações"
  ],
  "Servidores": [
    "Servers",
    "Servidores",
    "Servidores"
  ],
  "Datacenter e servidores": [
    "Data centre and servers",
    "Centro de datos y servidores",
    "Centro de dados e servidores"
  ],
  "Servidores físicos e virtuais, armazenamento.": [
    "Physical and virtual servers, storage.",
    "Servidores físicos y virtuales, almacenamiento.",
    "Servidores físicos e virtuais, armazenamento."
  ],
  "Rede e telecom": [
    "Network and telecoms",
    "Red y telecomunicaciones",
    "Rede e telecomunicações"
  ],
  "LAN, Wi-Fi, links, VPN e firewall.": [
    "LAN, Wi-Fi, links, VPN and firewall.",
    "LAN, wifi, enlaces, VPN y cortafuegos.",
    "LAN, Wi-Fi, ligações, VPN e firewall."
  ],
  "Backup e recuperação": [
    "Backup and recovery",
    "Copias de seguridad y recuperación",
    "Cópias de segurança e recuperação"
  ],
  "Rotinas de backup e restauração.": [
    "Backup and restore routines.",
    "Rutinas de copia de seguridad y restauración.",
    "Rotinas de cópia de segurança e restauro."
  ],
  "Contas, assinaturas e recursos em nuvem.": [
    "Accounts, subscriptions and cloud resources.",
    "Cuentas, suscripciones y recursos en la nube.",
    "Contas, subscrições e recursos na nuvem."
  ],
  "Relatar indisponibilidade de sistema ou rede": [
    "Report a system or network outage",
    "Informar de una caída de sistema o red",
    "Comunicar indisponibilidade de sistema ou rede"
  ],
  "Servidor, link, VPN ou sistema fora do ar.": [
    "Server, link, VPN or system down.",
    "Servidor, enlace, VPN o sistema fuera de servicio.",
    "Servidor, ligação, VPN ou sistema indisponível."
  ],
  "Solicitar servidor ou máquina virtual": [
    "Request a server or virtual machine",
    "Solicitar un servidor o máquina virtual",
    "Pedir servidor ou máquina virtual"
  ],
  "Novo servidor, VM ou ambiente.": [
    "New server, VM or environment.",
    "Nuevo servidor, VM o entorno.",
    "Novo servidor, VM ou ambiente."
  ],
  "Liberar regra de firewall": [
    "Allow a firewall rule",
    "Autorizar regla de cortafuegos",
    "Autorizar regra de firewall"
  ],
  "Abertura de porta ou acesso entre redes.": [
    "Open a port or allow access between networks.",
    "Abrir un puerto o permitir acceso entre redes.",
    "Abrir porta ou permitir acesso entre redes."
  ],
  "Restaurar arquivo ou sistema do backup": [
    "Restore a file or system from backup",
    "Restaurar un archivo o sistema desde una copia",
    "Restaurar ficheiro ou sistema da cópia de segurança"
  ],
  "Recuperar dados de uma data anterior.": [
    "Recover data from an earlier date.",
    "Recuperar datos de una fecha anterior.",
    "Recuperar dados de uma data anterior."
  ],
  "srv: Restaurar e conferir": [
    "srv: Restore and verify",
    "srv: Restaurar y verificar",
    "srv: Restaurar e verificar"
  ],
  "Atendimento de RH": [
    "HR support",
    "Atención de RR. HH.",
    "Atendimento de RH"
  ],
  "Departamento pessoal": [
    "Personnel department",
    "Departamento de personal",
    "Departamento de pessoal"
  ],
  "Folha e benefícios": [
    "Payroll and benefits",
    "Nómina y prestaciones",
    "Processamento salarial e benefícios"
  ],
  "Férias": [
    "Leave",
    "Vacaciones",
    "Férias"
  ],
  "Admissão e desligamento": [
    "Onboarding and offboarding",
    "Altas y bajas",
    "Admissão e cessação"
  ],
  "Documentos": [
    "Documents",
    "Documentos",
    "Documentos"
  ],
  "Holerite, vale, plano de saúde.": [
    "Payslips, allowances and health plans.",
    "Recibos de nómina, ayudas y seguro médico.",
    "Recibo de vencimento, subsídios e seguro de saúde."
  ],
  "Entrada e saída de colaboradores.": [
    "Employee onboarding and offboarding.",
    "Incorporación y salida de empleados.",
    "Entrada e saída de colaboradores."
  ],
  "Dúvida sobre folha ou benefícios": [
    "Payroll or benefits question",
    "Consulta sobre nómina o prestaciones",
    "Dúvida sobre remuneração ou benefícios"
  ],
  "Erro ou dúvida no holerite ou benefício.": [
    "Payslip or benefit error or question.",
    "Error o consulta sobre la nómina o prestación.",
    "Erro ou dúvida no recibo de vencimento ou benefício."
  ],
  "Solicitar férias": [
    "Request leave",
    "Solicitar vacaciones",
    "Pedir férias"
  ],
  "Agendamento de férias.": [
    "Leave scheduling.",
    "Planificación de vacaciones.",
    "Marcação de férias."
  ],
  "dp: Registrar as férias": [
    "dp: Register leave",
    "dp: Registrar las vacaciones",
    "dp: Registar as férias"
  ],
  "Declaração ou documento": [
    "Statement or document",
    "Declaración o documento",
    "Declaração ou documento"
  ],
  "Declaração de vínculo, informe de rendimentos.": [
    "Employment statement or income report.",
    "Certificado laboral o informe de ingresos.",
    "Declaração de vínculo ou rendimentos."
  ],
  "rh1: Emitir e enviar": [
    "rh1: Issue and send",
    "rh1: Emitir y enviar",
    "rh1: Emitir e enviar"
  ],
  "Admissão de colaborador": [
    "Employee onboarding",
    "Incorporación de empleado",
    "Admissão de colaborador"
  ],
  "Preparar a entrada de uma pessoa.": [
    "Prepare a new starter.",
    "Preparar la incorporación de una persona.",
    "Preparar a entrada de uma pessoa."
  ],
  "Manutenção predial": [
    "Building maintenance",
    "Mantenimiento del edificio",
    "Manutenção do edifício"
  ],
  "Serviços gerais": [
    "General services",
    "Servicios generales",
    "Serviços gerais"
  ],
  "Elétrica": [
    "Electrical",
    "Electricidad",
    "Eletricidade"
  ],
  "Hidráulica": [
    "Plumbing",
    "Fontanería",
    "Canalização"
  ],
  "Ar-condicionado": [
    "Air conditioning",
    "Aire acondicionado",
    "Ar condicionado"
  ],
  "Limpeza": [
    "Cleaning",
    "Limpieza",
    "Limpeza"
  ],
  "Mobiliário": [
    "Furniture",
    "Mobiliario",
    "Mobiliário"
  ],
  "Elétrica, hidráulica e climatização.": [
    "Electrical, plumbing and HVAC.",
    "Electricidad, fontanería y climatización.",
    "Eletricidade, canalização e climatização."
  ],
  "Limpeza, copa e mobiliário.": [
    "Cleaning, kitchen and furniture.",
    "Limpieza, cocina y mobiliario.",
    "Limpeza, copa e mobiliário."
  ],
  "Relatar problema no prédio": [
    "Report a building issue",
    "Informar de un problema en el edificio",
    "Comunicar problema no edifício"
  ],
  "Luz, vazamento, ar-condicionado.": [
    "Lighting, leaks, air conditioning.",
    "Luz, fugas, aire acondicionado.",
    "Iluminação, fugas e ar condicionado."
  ],
  "Reservar sala ou espaço": [
    "Book a room or space",
    "Reservar sala o espacio",
    "Reservar sala ou espaço"
  ],
  "Sala de reunião ou auditório.": [
    "Meeting room or auditorium.",
    "Sala de reuniones o auditorio.",
    "Sala de reuniões ou auditório."
  ],
  "serv: Confirmar a reserva": [
    "serv: Confirm booking",
    "serv: Confirmar la reserva",
    "serv: Confirmar a reserva"
  ],
  "Mudança de layout": [
    "Layout change",
    "Cambio de distribución",
    "Alteração de disposição"
  ],
  "Mover estações ou mobiliário.": [
    "Move workstations or furniture.",
    "Mover estaciones de trabajo o mobiliario.",
    "Mover estações de trabalho ou mobiliário."
  ],
  "Financeiro": [
    "Finance",
    "Finanzas",
    null
  ],
  "Contas a pagar": [
    "Accounts payable",
    "Cuentas por pagar",
    "Contas a pagar"
  ],
  "Contas a receber": [
    "Accounts receivable",
    "Cuentas por cobrar",
    "Contas a receber"
  ],
  "Pagamentos": [
    "Payments",
    "Pagos",
    "Pagamentos"
  ],
  "Reembolsos": [
    "Reimbursements",
    "Reembolsos",
    "Reembolsos"
  ],
  "Notas fiscais": [
    "Invoices",
    "Facturas",
    "Faturas"
  ],
  "Cadastro de fornecedor": [
    "Supplier registration",
    "Registro de proveedor",
    "Registo de fornecedor"
  ],
  "Pagamentos e reembolsos.": [
    "Payments and reimbursements.",
    "Pagos y reembolsos.",
    "Pagamentos e reembolsos."
  ],
  "Faturamento e cobrança.": [
    "Invoicing and billing.",
    "Facturación y cobro.",
    "Faturação e cobrança."
  ],
  "Solicitar reembolso": [
    "Request reimbursement",
    "Solicitar reembolso",
    "Pedir reembolso"
  ],
  "Despesas de viagem e outras.": [
    "Travel and other expenses.",
    "Gastos de viaje y otros.",
    "Despesas de deslocação e outras."
  ],
  "Cadastrar fornecedor": [
    "Register supplier",
    "Registrar proveedor",
    "Registar fornecedor"
  ],
  "Novo fornecedor para pagamento.": [
    "New supplier for payment.",
    "Nuevo proveedor para pagos.",
    "Novo fornecedor para pagamento."
  ],
  "cp: Validar documentos": [
    "cp: Validate documents",
    "cp: Validar documentos",
    "cp: Validar documentos"
  ],
  "Problema com pagamento": [
    "Payment issue",
    "Problema con un pago",
    "Problema com pagamento"
  ],
  "Pagamento atrasado ou divergente.": [
    "Late or incorrect payment.",
    "Pago atrasado o incorrecto.",
    "Pagamento atrasado ou incorreto."
  ],
  "Jurídico": [
    "Legal",
    "Jurídico",
    "Jurídico"
  ],
  "Contratos": [
    "Contracts",
    "Contratos",
    "Contratos"
  ],
  "Consultas": [
    "Queries",
    "Consultas",
    "Consultas"
  ],
  "Elaboração e revisão de contratos.": [
    "Contract drafting and review.",
    "Redacción y revisión de contratos.",
    "Elaboração e revisão de contratos."
  ],
  "Revisão de contrato": [
    "Contract review",
    "Revisión de contrato",
    "Revisão de contrato"
  ],
  "Contrato com cliente ou fornecedor.": [
    "Customer or supplier contract.",
    "Contrato con cliente o proveedor.",
    "Contrato com cliente ou fornecedor."
  ],
  "jur: Revisar o contrato": [
    "jur: Review contract",
    "jur: Revisar contrato",
    "jur: Rever o contrato"
  ],
  "Consulta jurídica": [
    "Legal query",
    "Consulta jurídica",
    "Consulta jurídica"
  ],
  "Dúvida jurídica da área de negócio.": [
    "Business legal question.",
    "Consulta jurídica del área de negocio.",
    "Dúvida jurídica da área de negócio."
  ],
  "jur: Responder a consulta": [
    "jur: Answer query",
    "jur: Responder a la consulta",
    "jur: Responder à consulta"
  ],
  "Central do zero": [
    "Start from scratch",
    "Central desde cero",
    "Central de raiz"
  ],
  "Sem áreas nem catálogo: você monta tudo na Administração ou pelo Excel/CSV.": [
    "No areas or catalogue: set up everything in Administration or with Excel/CSV.",
    "Sin áreas ni catálogo: configura todo en Administración o con Excel/CSV.",
    "Sem áreas nem catálogo: configure tudo na Administração ou através de Excel/CSV."
  ],
  "Service desk de TI": [
    "IT service desk",
    "Centro de atención de TI",
    "Central de serviço de TI"
  ],
  "Portal, incidentes, requisições de acesso, senha e equipamentos.": [
    "Portal, incidents and access, password and equipment requests.",
    "Portal, incidentes y solicitudes de acceso, contraseña y equipos.",
    "Portal, incidentes e pedidos de acesso, palavra-passe e equipamentos."
  ],
  "Servidores, redes, backup e nuvem, atendimento 24×7.": [
    "Servers, networks, backup and cloud, 24×7 support.",
    "Servidores, redes, copias de seguridad y nube, atención 24×7.",
    "Servidores, redes, cópias de segurança e nuvem, atendimento 24×7."
  ],
  "Incidentes de segurança, contenção, MITRE ATT&CK e prazos LGPD.": [
    "Security incidents, containment, MITRE ATT&CK and LGPD deadlines.",
    "Incidentes de seguridad, contención, MITRE ATT&CK y plazos LGPD.",
    "Incidentes de segurança, contenção, MITRE ATT&CK e prazos LGPD."
  ],
  "TI, Infraestrutura e SOC": [
    "IT, Infrastructure and SOC",
    "TI, Infraestructura y SOC",
    "TI, Infraestrutura e SOC"
  ],
  "Central completa de tecnologia com segurança integrada.": [
    "Complete technology service centre with integrated security.",
    "Central tecnológica completa con seguridad integrada.",
    "Central tecnológica completa com segurança integrada."
  ],
  "Serviços compartilhados": [
    "Shared services",
    "Servicios compartidos",
    "Serviços partilhados"
  ],
  "RH, Facilities, Financeiro e Jurídico no mesmo portal.": [
    "HR, Facilities, Finance and Legal in one portal.",
    "RR. HH., Facilities, Finanzas y Jurídico en un portal.",
    "RH, Facilities, Finanças e Jurídico no mesmo portal."
  ],
  "Backlog": [
    "Backlog",
    "Backlog",
    null
  ],
  "Cycle time": [
    "Cycle time",
    "Tiempo de ciclo",
    null
  ],
  "Total": [
    "Total",
    "Total",
    null
  ],
  "Story points": [
    "Story points",
    "Story points",
    null
  ],
  "Lead time": [
    "Lead time",
    "Lead time",
    null
  ],
  "Status:": [
    "Status:",
    "Estado:",
    "Estado:"
  ],
  "prazo": [
    "due ",
    "plazo ",
    null
  ],
  "story points": [
    "story points",
    "puntos de historia",
    null
  ],
  "Go-live": [
    "Go-live",
    "Go-live",
    null
  ],
  "· até": [
    "· until",
    "· hasta",
    "· até"
  ],
  "Feedback": [
    "Feedback",
    "Feedback",
    null
  ],
  "Área de atuação": [
    "Area of work",
    "Área de actividad",
    "Área de atividade"
  ],
  "Área de atuação…": [
    "Area of work…",
    "Área de actividad…",
    "Área de atividade…"
  ],
  "workspace": [
    "workspace",
    "espacio de trabajo",
    null
  ],
  "UX": [
    "UX",
    "UX",
    null
  ],
  "UI": [
    "UI",
    "UI",
    null
  ],
  "Designer": [
    "Designer",
    "Diseñador(a)",
    null
  ],
  "Workspace": [
    "Workspace",
    "Workspace",
    null
  ],
  "Template": [
    "Template",
    "Plantilla",
    null
  ],
  "Acesso prorrogado": [
    "Access extended",
    "Acceso ampliado",
    "Acesso prolongado"
  ],
  "Acesso sem prazo concedido": [
    "Unlimited-period access granted",
    "Acceso sin plazo concedido",
    "Acesso sem prazo concedido"
  ],
  "Acesso encerrado": [
    "Access ended",
    "Acceso finalizado",
    "Acesso terminado"
  ],
  "Preferência de renovação salva": [
    "Renewal preference saved",
    "Preferencia de renovación guardada",
    "Preferência de renovação guardada"
  ],
  "Workspaces": [
    "Workspaces",
    "Workspaces",
    null
  ],
  "empresa": [
    "company ",
    "empresa ",
    null
  ],
  "expirado": [
    "expired",
    "expirado",
    null
  ],
  "vence em 7 dias": [
    "expires in 7 days",
    "vence en 7 días",
    "expira em 7 dias"
  ],
  "quadros": [
    "boards",
    "tableros",
    null
  ],
  "planejamentos": [
    "plannings",
    "planificaciones",
    null
  ],
  "Área atualizada": [
    "Area updated",
    "Área actualizada",
    "Área atualizada"
  ],
  "média": [
    "average",
    "media",
    "média"
  ],
  "Colaboração": [
    "Collaboration",
    "Colaboración",
    null
  ],
  "Saúde": [
    "Healthcare",
    "Salud",
    null
  ],
  "Indústria": [
    "Manufacturing",
    "Industria",
    null
  ],
  "Varejo": [
    "Retail",
    "Comercio minorista",
    null
  ],
  "Serviços": [
    "Service",
    "Servicios",
    null
  ],
  "Startup de tecnologia": [
    "Tech startup",
    "Startup tecnológica",
    null
  ],
  "Timer": [
    "Timer",
    "Temporizador",
    null
  ],
  "Ranking": [
    "Ranking",
    "Clasificación",
    null
  ],
  "meta": [
    "target ",
    "meta ",
    null
  ],
  "Frame": [
    "Frame",
    "Frame",
    null
  ],
  "Emoji": [
    "Emoji",
    "Emoji",
    null
  ],
  "Templates:": [
    "Templates:",
    "Plantillas:",
    null
  ],
  "Post-it:": [
    "Post-it:",
    "Post-it:",
    null
  ],
  "Frames:": [
    "Frames:",
    "Frames:",
    null
  ],
  "Templates": [
    "Templates",
    "Plantillas",
    null
  ],
  "Post-its": [
    "Post-its",
    "Post-its",
    null
  ],
  "Frames": [
    "Frames",
    "Frames",
    null
  ],
  "Arquiteto(a)": [
    "Architect",
    "Arquitecto(a)",
    null
  ],
  "Gestor(a) de projeto (GP)": [
    "Project manager (GP)",
    "Gestor(a) de proyecto (PM)",
    null
  ],
  "Analista de processos": [
    "Process analyst",
    "Analista de procesos",
    null
  ],
  "Estratégico": [
    "Strategic",
    "Estratégico",
    null
  ],
  "Tático": [
    "Tactical",
    "Táctico",
    null
  ],
  "Operacional": [
    "Operational",
    "Operativo",
    null
  ],
  "Indicadores": [
    "Indicators",
    "Indicadores",
    null
  ],
  "projetos": [
    "projects",
    "proyectos",
    null
  ],
  "Projeto": [
    "Project",
    "Proyecto",
    null
  ],
  "Grupo gerente": [
    "Manager group",
    "Grupo gestor",
    null
  ],
  "Ilha": [
    "Island",
    "Isla",
    null
  ],
  "Unidade": [
    "Unit",
    "Unidad",
    null
  ],
  "Estado": [
    "Status",
    "Estado",
    null
  ],
  "Avanço": [
    "Progress",
    "Avance",
    null
  ],
  "Início planejado": [
    "Planned start",
    "Inicio planificado",
    null
  ],
  "Fim planejado": [
    "Planned end",
    "Fin planificado",
    null
  ],
  "Início real": [
    "Actual start",
    "Inicio real",
    null
  ],
  "Fim real": [
    "Actual end",
    "Fin real",
    null
  ],
  "Nível": [
    "Level",
    "Nivel",
    null
  ],
  "Abordagem": [
    "Approach",
    "Enfoque",
    null
  ],
  "Encaminhamento": [
    "Next step",
    "Encaminamiento",
    null
  ],
  "Lendo a planilha…": [
    "Reading spreadsheet…",
    "Leyendo hoja de cálculo…",
    "A ler a folha de cálculo…"
  ],
  "Planilha maior que 5 MB. Use o modelo sem dados extras.": [
    "Spreadsheet exceeds 5 MB. Use the template without extra data.",
    "La hoja supera 5 MB. Usa la plantilla sin datos adicionales.",
    "Folha de cálculo superior a 5 MB. Use o modelo sem dados adicionais."
  ],
  "O que vai mudar": [
    "What will change",
    "Qué cambiará",
    "O que vai mudar"
  ],
  "Planilha importada": [
    "Spreadsheet imported",
    "Hoja de cálculo importada",
    "Folha de cálculo importada"
  ],
  "sd: Validar o perfil": [
    "sd: Validate profile",
    "sd: Validar el perfil",
    "sd: Validar o perfil"
  ],
  "n2: Conceder o acesso": [
    "n2: Grant access",
    "n2: Conceder el acceso",
    "n2: Conceder o acesso"
  ],
  "infra: Separar o equipamento": [
    "infra: Prepare equipment",
    "infra: Preparar el equipo",
    "infra: Preparar o equipamento"
  ],
  "rede: Analisar o risco": [
    "rede: Assess risk",
    "rede: Analizar el riesgo",
    "rede: Analisar o risco"
  ],
  "rede: Aplicar a regra": [
    "rede: Apply rule",
    "rede: Aplicar la regla",
    "rede: Aplicar a regra"
  ],
  "serv: Planejar": [
    "serv: Plan",
    "serv: Planificar",
    "serv: Planear"
  ],
  "manut: Executar": [
    "manut: Execute",
    "manut: Ejecutar",
    "manut: Executar"
  ],
  "cp: Conferir comprovantes": [
    "cp: Check receipts",
    "cp: Verificar justificantes",
    "cp: Verificar comprovativos"
  ],
  "cp: Programar pagamento": [
    "cp: Schedule payment",
    "cp: Programar pago",
    "cp: Agendar pagamento"
  ],
  "Comentários": [
    "Comments",
    "Comentarios",
    "Comentários"
  ],
  "Comentário": [
    "Comment",
    "Comentario",
    "Comentário"
  ],
  "Novo incidente": [
    "New incident",
    "Nuevo incidente",
    "Novo incidente"
  ],
  "Nova requisição": [
    "New request",
    "Nueva solicitud",
    "Novo pedido"
  ],
  "Novo problema": [
    "New problem",
    "Nuevo problema",
    "Novo problema"
  ],
  "Nova mudança": [
    "New change",
    "Nuevo cambio",
    "Nova alteração"
  ],
  "Nova melhoria": [
    "New improvement",
    "Nueva mejora",
    "Nova melhoria"
  ],
  "Novo incidente de segurança": [
    "New security incident",
    "Nuevo incidente de seguridad",
    "Novo incidente de segurança"
  ],
  "Chamados": [
    "Tickets",
    "Tickets",
    "Pedidos"
  ],
  "Relatar um problema": [
    "Report a problem",
    "Informar de un problema",
    "Comunicar um problema"
  ],
  "Pessoas": [
    "People",
    "Personas",
    "Pessoas"
  ],
  "Atualizar": [
    "Update",
    "Actualizar",
    "Atualizar"
  ],
  "Sem mensagens": [
    "No messages",
    "Sin mensajes",
    "Sem mensagens"
  ],
  "Concluído": [
    "Completed",
    "Completados",
    "Concluído"
  ],
  "SLA: pausado": [
    "SLA: paused",
    "SLA: pausado",
    "SLA: em pausa"
  ],
  "em risco": [
    "at risk",
    "en riesgo",
    "em risco"
  ],
  "hoje": [
    "today",
    "hoy",
    "hoje"
  ],
  "ontem": [
    "yesterday",
    "ayer",
    "ontem"
  ],
  "Todas as pessoas": [
    "All people",
    "Todas las personas",
    "Todas as pessoas"
  ],
  "Informações": [
    "Information",
    "Información",
    "Informações"
  ],
  "Configurações": [
    "Settings",
    "Configuración",
    "Definições"
  ],
  "Conteúdo do artigo": [
    "Article content",
    "Contenido del artículo",
    "Conteúdo do artigo"
  ],
  "SLA 24×7": [
    "24×7 SLA",
    "SLA 24×7",
    "SLA 24×7"
  ],
  "Admin da empresa": [
    "Company administrator",
    "Administrador de la empresa",
    "Administrador da empresa"
  ],
  "Admin de cobrança": [
    "Billing administrator",
    "Administrador de facturación",
    "Administrador de faturação"
  ],
  "Administradora": [
    "Primary",
    "Principal",
    "Principal"
  ],
  "Filha": [
    "Linked",
    "Asociado",
    "Associado"
  ],
  "Sim": [
    "Yes",
    "Sí",
    "Sim"
  ],
  "soc2: Avaliar o risco": [
    "soc2: Assess risk",
    "soc2: Evaluar el riesgo",
    "soc2: Avaliar o risco"
  ],
  "soc2: Aplicar a exceção": [
    "soc2: Apply exception",
    "soc2: Aplicar la excepción",
    "soc2: Aplicar a exceção"
  ],
  "srv: Provisionar a máquina": [
    "srv: Provision machine",
    "srv: Aprovisionar la máquina",
    "srv: Provisionar a máquina"
  ],
  "noc: Incluir no monitoramento": [
    "noc: Add to monitoring",
    "noc: Incluir en la monitorización",
    "noc: Incluir na monitorização"
  ],
  "rh1: Documentação": [
    "rh1: Documents",
    "rh1: Documentación",
    "rh1: Documentação"
  ],
  "dp: Cadastro na folha": [
    "dp: Payroll registration",
    "dp: Alta en nómina",
    "dp: Registo no processamento salarial"
  ],
  "dias antes": [
    "days before",
    "días antes",
    "dias antes"
  ],
  "CSV fora do modelo: faltam as colunas Prioridade e Resolução. Baixe o modelo CSV de SLAs.": [
    "Invalid CSV format: missing Prioridade and Resolução columns. Download the SLA CSV template.",
    "Formato CSV incorrecto: faltan las columnas Prioridade y Resolução. Descarga la plantilla CSV de SLA.",
    "CSV fora do modelo: faltam as colunas Prioridade e Resolução. Transfira o modelo CSV de SLAs."
  ],
  "Digital Agile Technology. Todos os direitos reservados. Uso exclusivo de clientes do": [
    "Digital Agile Technology. All rights reserved. For the exclusive use of customers of",
    "Digital Agile Technology. Todos los derechos reservados. Uso exclusivo de clientes de",
    "Digital Agile Technology. Todos os direitos reservados. Uso exclusivo de clientes de"
  ],
  "Padrão": [
    "Default",
    "Predeterminado",
    "Predefinição"
  ],
  ": Tipo deve ser Incidente ou SOC.": [
    ": Type must be Incidente or SOC.",
    ": el tipo debe ser Incidente o SOC.",
    ": o tipo deve ser Incidente ou SOC."
  ],
  "Áreas, linha": [
    "Áreas, row",
    "Áreas, fila",
    "Áreas, linha"
  ],
  "” não existe (use TI, Infraestrutura, SOC, RH, Facilities, Financeiro ou Jurídico).": [
    "” does not exist (use TI, Infraestrutura, SOC, RH, Facilities, Financeiro or Jurídico).",
    "» no existe (usa TI, Infraestrutura, SOC, RH, Facilities, Financeiro o Jurídico).",
    "» não existe (use TI, Infraestrutura, SOC, RH, Facilities, Financeiro ou Jurídico)."
  ],
  "Nova área:": [
    "New area:",
    "Nueva área:",
    "Nova área:"
  ],
  ": área “": [
    ": area “",
    ": área «",
    ": área «"
  ],
  "” não encontrada (cadastre na aba Áreas).": [
    "” not found (register it in the Areas tab).",
    "» no encontrada (regístrala en la pestaña Áreas).",
    "» não encontrada (registe-a no separador Áreas)."
  ],
  ": prioridade/severidade inválida.": [
    ": invalid priority/severity.",
    ": prioridad/gravedad no válida.",
    ": prioridade/gravidade inválida."
  ],
  ": prazos precisam ser números maiores que zero.": [
    ": deadlines must be numbers greater than zero.",
    ": los plazos deben ser números mayores que cero.",
    ": os prazos devem ser números superiores a zero."
  ],
  ": 1ª resposta maior que a resolução.": [
    ": first response exceeds resolution.",
    ": la primera respuesta supera la resolución.",
    ": a primeira resposta excede a resolução."
  ],
  ": serviço “": [
    ": service “",
    ": servicio «",
    ": serviço «"
  ],
  "” não está no catálogo.": [
    "” is not in the catalogue.",
    "» no está en el catálogo.",
    "» não está no catálogo."
  ],
  "SLA de incidentes e requisições": [
    "Incident and request SLA",
    "SLA de incidentes y solicitudes",
    "SLA de incidentes e pedidos"
  ],
  "padrão(ões) e": [
    "default(s) and",
    "predeterminados y",
    "predefinições e"
  ],
  "política(s) por área ou serviço": [
    "policies by area or service",
    "políticas por área o servicio",
    "políticas por área ou serviço"
  ],
  "Usuários, linha": [
    "Usuários, row",
    "Usuários, fila",
    "Usuários, linha"
  ],
  ": e-mail inválido.": [
    ": invalid email.",
    ": correo no válido.",
    ": e-mail inválido."
  ],
  "” não existe.": [
    "” does not exist.",
    "» no existe.",
    "» não existe."
  ],
  "usuário(s) cadastrados ou atualizados": [
    "users registered or updated",
    "usuarios registrados o actualizados",
    "utilizadores registados ou atualizados"
  ],
  "Nenhuma aba reconhecida. Use o modelo (abas Áreas, SLA Incidentes, SLA SOC, Calendários, Usuários).": [
    "No recognised sheet. Use the template (Áreas, SLA Incidentes, SLA SOC, Calendários, Usuários sheets).",
    "No se reconoce ninguna hoja. Usa la plantilla (Áreas, SLA Incidentes, SLA SOC, Calendários, Usuários).",
    "Nenhum separador reconhecido. Use o modelo (Áreas, SLA Incidentes, SLA SOC, Calendários, Usuários)."
  ],
  "problema(s) – essas linhas serão ignoradas:": [
    "issue(s) – these rows will be ignored:",
    "problemas: se ignorarán estas filas:",
    "problemas — estas linhas serão ignoradas:"
  ],
  "Parametrização aplicada.": [
    "Configuration applied.",
    "Configuración aplicada.",
    "Parametrização aplicada."
  ],
  "Guia do agente de Monitoramento · CM Collaborator": [
    "Monitoring agent guide · CM Collaborator",
    "Guía del agente de monitorización · CM Collaborator",
    "Guia do agente de monitorização · CM Collaborator"
  ],
  "ITSM · Monitoramento": [
    "ITSM · Monitoring",
    "ITSM · Monitorización",
    "ITSM · Monitorização"
  ],
  "Guia de instalação do agente e das integrações": [
    "Agent and integration installation guide",
    "Guía de instalación del agente y las integraciones",
    "Guia de instalação do agente e das integrações"
  ],
  "Servidores e bancos de dados on-premise, na AWS e na Azure ligados ao CMDB: se algo cair ou passar do limite, a central abre o incidente sozinha, liga o SLA e avisa a equipe.": [
    "On-premises, AWS and Azure servers and databases linked to the CMDB: an outage or exceeded threshold opens an incident, starts the SLA and alerts the team.",
    "Servidores y bases de datos locales, AWS y Azure vinculados a la CMDB: una caída o un umbral superado abre un incidente, inicia el SLA y avisa al equipo.",
    "Servidores e bases de dados locais, AWS e Azure ligados à CMDB: uma falha ou limite ultrapassado abre um incidente, inicia o SLA e avisa a equipa."
  ],
  "Antes de começar": [
    "Before you start",
    "Antes de empezar",
    "Antes de começar"
  ],
  "No ITSM, cadastre o servidor ou banco no": [
    "In ITSM, register the server or database in the",
    "En ITSM, registra el servidor o base de datos en la",
    "No ITSM, registe o servidor ou base de dados na"
  ],
  "e escolha a": [
    "and choose its",
    "y elige la",
    "e escolha a"
  ],
  "criticidade": [
    "criticality",
    "criticidad",
    "criticidade"
  ],
  "(ela define a prioridade do incidente automático: Crítica = P1, Alta = P2, Média = P3, Baixa = P4).": [
    "(sets automatic incident priority: Critical = P1, High = P2, Medium = P3, Low = P4).",
    "(define la prioridad automática: Crítica = P1, Alta = P2, Media = P3, Baja = P4).",
    "(define a prioridade automática: Crítica = P1, Alta = P2, Média = P3, Baixa = P4)."
  ],
  "Abra a aba": [
    "Open the tab",
    "Abre la pestaña",
    "Abra o separador"
  ],
  ", escolha o item do CMDB e o tipo. Ao salvar, a central mostra o comando de instalação com um token único.": [
    ", choose the CMDB item and type. Saving displays the installation command with a unique token.",
    ", elige el elemento de la CMDB y el tipo. Al guardar se muestra el comando de instalación con un token único.",
    ", escolha o item da CMDB e o tipo. Ao guardar, é apresentado o comando de instalação com um token único."
  ],
  "Copie o comando na hora:": [
    "Copy the command immediately:",
    "Copia el comando en ese momento:",
    "Copie o comando de imediato:"
  ],
  "por segurança, o token aparece uma vez só. Se perder, abra o monitor e use": [
    "for security, the token is shown only once. If lost, open the monitor and use",
    "por seguridad, el token solo se muestra una vez. Si lo pierdes, abre el monitor y usa",
    "por segurança, o token só é apresentado uma vez. Se o perder, abra o monitor e use"
  ],
  "O agente só faz conexões de": [
    "The agent only makes",
    "El agente solo establece conexiones de",
    "O agente apenas estabelece ligações de"
  ],
  "saída por HTTPS": [
    "outbound HTTPS connections",
    "salida por HTTPS",
    "saída por HTTPS"
  ],
  "(porta 443) para": [
    "(port 443) to",
    "(puerto 443) a",
    "(porta 443) para"
  ],
  ". Não é preciso abrir portas nem liberar acesso de fora. Nenhuma senha de banco ou credencial de nuvem é enviada à plataforma.": [
    ". No inbound ports or external access are required. No database passwords or cloud credentials are sent to the platform.",
    ". No se requieren puertos de entrada ni acceso externo. No se envían contraseñas de bases de datos ni credenciales de nube a la plataforma.",
    ". Não são necessárias portas de entrada nem acesso externo. Não são enviadas palavras-passe de bases de dados ou credenciais de nuvem à plataforma."
  ],
  "Requisitos:": [
    "Requirements:",
    "Requisitos:",
    "Requisitos:"
  ],
  "e acesso de root. Funciona em servidores físicos, VMs e instâncias EC2.": [
    "and root access. Works on physical servers, VMs and EC2 instances.",
    "y acceso root. Funciona en servidores físicos, VM e instancias EC2.",
    "e acesso root. Funciona em servidores físicos, VMs e instâncias EC2."
  ],
  "Opções (no fim do comando):": [
    "Options (at the end of the command):",
    "Opciones (al final del comando):",
    "Opções (no fim do comando):"
  ],
  "– testa se o banco ou serviço responde na porta (PostgreSQL, MySQL, SQL Server etc.).": [
    "– checks whether the database or service responds on the port (PostgreSQL, MySQL, SQL Server, etc.).",
    "– comprueba si la base de datos o servicio responde en el puerto (PostgreSQL, MySQL, SQL Server, etc.).",
    "— verifica se a base de dados ou serviço responde na porta (PostgreSQL, MySQL, SQL Server, etc.)."
  ],
  "– confere se o serviço do systemd está ativo.": [
    "– checks whether the systemd service is active.",
    "– comprueba si el servicio systemd está activo.",
    "— verifica se o serviço systemd está ativo."
  ],
  "– envio a cada 10 min (mínimo 5).": [
    "– send every 10 min (minimum 5).",
    "– envío cada 10 min (mínimo 5).",
    "— envio a cada 10 min (mínimo 5)."
  ],
  "O que é instalado": [
    "What is installed",
    "Qué se instala",
    "O que é instalado"
  ],
  "(o agente) e": [
    "(the agent) and",
    "(el agente) y",
    "(o agente) e"
  ],
  "(token, só root lê).": [
    "(token, readable only by root).",
    "(token, solo root puede leerlo).",
    "(token, apenas root pode ler)."
  ],
  "Agendamento:": [
    "Schedule:",
    "Programación:",
    "Agendamento:"
  ],
  "do systemd (ou": [
    "in systemd (or",
    "de systemd (o",
    "do systemd (ou"
  ],
  "Testar e remover": [
    "Test and remove",
    "Probar y eliminar",
    "Testar e remover"
  ],
  "Windows Server (2016 ou mais novo)": [
    "Windows Server (2016 or later)",
    "Windows Server (2016 o posterior)",
    "Windows Server (2016 ou posterior)"
  ],
  "Abra o": [
    "Open",
    "Abre",
    "Abra o"
  ],
  "PowerShell como Administrador": [
    "PowerShell as Administrator",
    "PowerShell como administrador",
    "PowerShell como Administrador"
  ],
  "e cole o comando da aba Monitoramento:": [
    "and paste the command from the Monitoring tab:",
    "y pega el comando de la pestaña Monitorización:",
    "e cole o comando do separador Monitorização:"
  ],
  "Opções:": [
    "Options:",
    "Opciones:",
    "Opções:"
  ],
  "Instala em": [
    "Installs in",
    "Se instala en",
    "Instala em"
  ],
  "(acesso só de SYSTEM e Administradores) e cria a tarefa agendada": [
    "(accessible only to SYSTEM and Administrators) and creates the scheduled task",
    "(accesible solo para SYSTEM y administradores) y crea la tarea programada",
    "(acesso apenas a SYSTEM e Administradores) e cria a tarefa agendada"
  ],
  ", que roda como SYSTEM.": [
    ", which runs as SYSTEM.",
    ", que se ejecuta como SYSTEM.",
    ", que é executada como SYSTEM."
  ],
  "AWS – alarmes do CloudWatch (RDS, EC2, ELB…)": [
    "AWS – CloudWatch alarms (RDS, EC2, ELB…)",
    "AWS – alarmas de CloudWatch (RDS, EC2, ELB…)",
    "AWS — alarmes do CloudWatch (RDS, EC2, ELB…)"
  ],
  "No ITSM, crie um monitor do tipo": [
    "In ITSM, create a monitor of type",
    "En ITSM, crea un monitor de tipo",
    "No ITSM, crie um monitor do tipo"
  ],
  "e copie o": [
    "and copy the",
    "y copia el",
    "e copie o"
  ],
  "No console da AWS →": [
    "In the AWS console →",
    "En la consola AWS →",
    "Na consola AWS →"
  ],
  "Tópicos": [
    "Topics",
    "Temas",
    "Tópicos"
  ],
  "→ crie um tópico (ex.:": [
    "→ create a topic (e.g.",
    "→ crea un tema (p. ej.,",
    "→ crie um tópico (p. ex.,"
  ],
  "No tópico →": [
    "In the topic →",
    "En el tema →",
    "No tópico →"
  ],
  "Criar assinatura": [
    "Create subscription",
    "Crear suscripción",
    "Criar subscrição"
  ],
  "→ protocolo": [
    "→ protocol",
    "→ protocolo",
    "→ protocolo"
  ],
  "→ cole o endpoint. A central confirma a assinatura sozinha (aparece \"Assinatura do SNS confirmada\" nos eventos).": [
    "→ paste the endpoint. The centre confirms the subscription automatically (“SNS subscription confirmed” appears in events).",
    "→ pega el endpoint. La central confirma automáticamente la suscripción (aparece «Suscripción SNS confirmada» en los eventos).",
    "→ cole o endpoint. A central confirma a subscrição automaticamente («Subscrição SNS confirmada» aparece nos eventos)."
  ],
  "No": [
    "In",
    "En",
    "No"
  ],
  "Alarmes": [
    "Alarms",
    "Alarmas",
    "Alarmes"
  ],
  ", em cada alarme (ex.: CPU do RDS > 80%, StatusCheckFailed da EC2), escolha o tópico como ação para os estados": [
    ", for each alarm (e.g. RDS CPU > 80%, EC2 StatusCheckFailed), choose the topic as the action for states",
    ", en cada alarma (p. ej., CPU RDS > 80%, EC2 StatusCheckFailed), elige el tema como acción para los estados",
    ", em cada alarme (p. ex., CPU RDS > 80%, EC2 StatusCheckFailed), escolha o tópico como ação para os estados"
  ],
  "Em alarme": [
    "In alarm",
    "En alarma",
    "Em alarme"
  ],
  "e": [
    "and",
    "y",
    "e"
  ],
  "Estado ALARM abre ou atualiza o incidente; OK normaliza e, se configurado, resolve.": [
    "ALARM opens or updates the incident; OK normalises it and, if configured, resolves it.",
    "ALARM abre o actualiza el incidente; OK lo normaliza y, si está configurado, lo resuelve.",
    "ALARM abre ou atualiza o incidente; OK normaliza e, se configurado, resolve."
  ],
  "e copie a": [
    "and copy the",
    "y copia la",
    "e copie a"
  ],
  "URI do webhook": [
    "Webhook URI",
    "URI del webhook",
    "URI do webhook"
  ],
  "No portal da Azure →": [
    "In the Azure portal →",
    "En el portal Azure →",
    "No portal Azure →"
  ],
  "Alertas": [
    "Alerts",
    "Alertas",
    "Alertas"
  ],
  "Grupos de ações": [
    "Action groups",
    "Grupos de acciones",
    "Grupos de ações"
  ],
  "Em": [
    "In",
    "En",
    "Em"
  ],
  "Ações": [
    "Actions",
    "Acciones",
    "Ações"
  ],
  ", escolha": [
    ", choose",
    ", elige",
    ", escolha"
  ],
  ", cole a URI e marque": [
    ", paste the URI and enable",
    ", pega la URI y activa",
    ", cole o URI e ative"
  ],
  "Habilitar o esquema de alerta comum": [
    "Enable common alert schema",
    "Habilitar el esquema de alertas común",
    "Ativar esquema de alertas comum"
  ],
  "Ligue o grupo de ações às regras de alerta (ex.: CPU da VM > 85%, DTU do Azure SQL > 90%).": [
    "Connect the action group to alert rules (e.g. VM CPU > 85%, Azure SQL DTU > 90%).",
    "Conecta el grupo de acciones a las reglas (p. ej., CPU VM > 85%, DTU Azure SQL > 90%).",
    "Ligue o grupo de ações às regras de alerta (p. ex., CPU VM > 85%, DTU Azure SQL > 90%)."
  ],
  "Severidade Sev0/Sev1 = fora do ar; Sev2 a Sev4 = degradado. \"Resolved\" normaliza.": [
    "Severity Sev0/Sev1 = down; Sev2 to Sev4 = degraded. “Resolved” normalises.",
    "Gravedad Sev0/Sev1 = fuera de servicio; Sev2 a Sev4 = degradado. «Resolved» normaliza.",
    "Gravidade Sev0/Sev1 = indisponível; Sev2 a Sev4 = degradado. «Resolved» normaliza."
  ],
  "Sites e APIs (sem instalar nada)": [
    "Websites and APIs (no installation)",
    "Sitios y API (sin instalación)",
    "Sites e APIs (sem instalação)"
  ],
  "Monitor do tipo": [
    "Monitor of type",
    "Monitor de tipo",
    "Monitor do tipo"
  ],
  ": a plataforma testa a URL a cada 10 min ou mais. Erro 5xx ou sem resposta = fora do ar; 4xx, lentidão acima do limite ou certificado SSL inválido = degradado.": [
    ": the platform checks the URL every 10 min or more. 5xx or no response = down; 4xx, excessive latency or an invalid SSL certificate = degraded.",
    ": la plataforma comprueba la URL cada 10 min o más. 5xx o sin respuesta = fuera de servicio; 4xx, latencia excesiva o certificado SSL no válido = degradado.",
    ": a plataforma testa o URL a cada 10 min ou mais. 5xx ou sem resposta = indisponível; 4xx, latência excessiva ou certificado SSL inválido = degradado."
  ],
  "Como o incidente é aberto": [
    "How the incident is opened",
    "Cómo se abre el incidente",
    "Como é aberto o incidente"
  ],
  "O que a central faz": [
    "What the centre does",
    "Qué hace la central",
    "O que faz a central"
  ],
  "Sem batimento por 3 intervalos": [
    "No heartbeat for 3 intervals",
    "Sin señal durante 3 intervalos",
    "Sem sinal durante 3 intervalos"
  ],
  "\"Sem sinal\"; abre o incidente na verificação seguinte.": [
    "“No signal”; opens the incident on the next check.",
    "«Sin señal»; abre el incidente en la siguiente comprobación.",
    "«Sem sinal»; abre o incidente na verificação seguinte."
  ],
  "Fora do ar (HTTP, alarme AWS, Sev0/1 Azure)": [
    "Down (HTTP, AWS alarm, Azure Sev0/1)",
    "Fuera de servicio (HTTP, alarma AWS, Azure Sev0/1)",
    "Indisponível (HTTP, alarme AWS, Azure Sev0/1)"
  ],
  "Abre o incidente no 2º sinal ruim seguido, para não disparar por um \"pisca-pisca\".": [
    "Opens the incident after 2 consecutive bad signals to avoid triggering on brief fluctuations.",
    "Abre el incidente tras 2 señales incorrectas consecutivas para evitar fluctuaciones breves.",
    "Abre o incidente após 2 sinais de falha consecutivos para evitar flutuações breves."
  ],
  "Limite de CPU, memória, disco ou check local": [
    "CPU, memory, disk or local check threshold",
    "Umbral de CPU, memoria, disco o comprobación local",
    "Limite de CPU, memória, disco ou verificação local"
  ],
  "\"Degradado\"; abre o incidente no 3º sinal ruim seguido.": [
    "“Degraded”; opens the incident after 3 consecutive bad signals.",
    "«Degradado»; abre el incidente tras 3 señales incorrectas consecutivas.",
    "«Degradado»; abre o incidente após 3 sinais de falha consecutivos."
  ],
  "Problema continua": [
    "Problem persists",
    "El problema continúa",
    "O problema mantém-se"
  ],
  "Mantém um incidente por monitor e registra as mudanças como comentários.": [
    "Keeps one incident per monitor and records changes as comments.",
    "Mantiene un incidente por monitor y registra los cambios como comentarios.",
    "Mantém um incidente por monitor e regista as alterações como comentários."
  ],
  "Voltou ao normal": [
    "Back to normal",
    "Vuelve a la normalidad",
    "Regressou ao normal"
  ],
  "Comenta e, se o monitor estiver configurado assim, resolve o incidente sozinho.": [
    "Adds a comment and, if configured, resolves the incident automatically.",
    "Añade un comentario y, si está configurado, resuelve el incidente automáticamente.",
    "Adiciona um comentário e, se configurado, resolve o incidente automaticamente."
  ],
  "Mudança aprovada ou agendada, com janela em andamento e o mesmo IC": [
    "Approved or scheduled change with an active window and the same CI",
    "Cambio aprobado o programado con ventana activa y el mismo EC",
    "Alteração aprovada ou agendada, com janela ativa e o mesmo IC"
  ],
  "Não abre incidente (janela de manutenção).": [
    "Does not open an incident (maintenance window).",
    "No abre incidente (ventana de mantenimiento).",
    "Não abre incidente (janela de manutenção)."
  ],
  "O incidente sai com a prioridade da criticidade do IC, o SLA da central e e-mail para o grupo escolhido no monitor (dentro do limite diário de e-mails da central).": [
    "The incident uses the CI's criticality priority and centre SLA, and emails the monitor's selected group (within the centre's daily email limit).",
    "El incidente utiliza la prioridad del EC y el SLA de la central y avisa por correo al grupo elegido (dentro del límite diario de la central).",
    "O incidente usa a prioridade da criticidade do IC e o SLA da central e avisa por e-mail o grupo escolhido (dentro do limite diário da central)."
  ],
  "Limites do piloto": [
    "Pilot limits",
    "Límites del piloto",
    "Limites do piloto"
  ],
  "Até": [
    "Up to",
    "Hasta",
    "Até"
  ],
  "10 monitores por central": [
    "10 monitors per centre",
    "10 monitores por central",
    "10 monitores por central"
  ],
  "(até 5 de HTTP).": [
    "(up to 5 HTTP).",
    "(hasta 5 HTTP).",
    "(até 5 HTTP)."
  ],
  "Agente a cada": [
    "Agent every",
    "Agente cada",
    "Agente a cada"
  ],
  "ou mais; HTTP a cada": [
    "or more; HTTP every",
    "o más; HTTP cada",
    "ou mais; HTTP a cada"
  ],
  "ou mais; no máximo 1 batimento por minuto por monitor.": [
    "or more; at most 1 heartbeat per minute per monitor.",
    "o más; como máximo 1 señal por minuto y monitor.",
    "ou mais; no máximo 1 sinal por minuto e por monitor."
  ],
  "Eventos guardados por 7 dias (últimos 200 por central).": [
    "Events kept for 7 days (last 200 per centre).",
    "Eventos conservados 7 días (últimos 200 por central).",
    "Eventos guardados durante 7 dias (últimos 200 por central)."
  ],
  "© 2026 Digital Agile Technology · CM Collaborator. Uso exclusivo de clientes do CM Collaborator.": [
    "© 2026 Digital Agile Technology · CM Collaborator. For CM Collaborator customers only.",
    "© 2026 Digital Agile Technology · CM Collaborator. Uso exclusivo de clientes de CM Collaborator.",
    "© 2026 Digital Agile Technology · CM Collaborator. Uso exclusivo de clientes do CM Collaborator."
  ],
  "Ativar avisos · CM Collaborator": [
    "Enable notifications · CM Collaborator",
    "Activar avisos · CM Collaborator",
    "Ativar avisos · CM Collaborator"
  ],
  "Ativar avisos de novas inscrições": [
    "Enable new sign-up notifications",
    "Activar avisos de nuevas inscripciones",
    "Ativar avisos de novas inscrições"
  ],
  "Faça isto uma única vez:": [
    "Do this once:",
    "Hazlo una sola vez:",
    "Faça isto uma única vez:"
  ],
  "Clique no botão abaixo.": [
    "Click the button below.",
    "Pulsa el botón de abajo.",
    "Clique no botão abaixo."
  ],
  "Abra o e-mail da": [
    "Open the email from",
    "Abre el correo de",
    "Abra o e-mail da"
  ],
  "que vai chegar e clique em": [
    "that arrives and click",
    "que recibirás y pulsa",
    "que irá receber e clique em"
  ],
  "Pronto: a partir daí recebe um e-mail a cada nova inscrição no beta.": [
    "Done: you will receive an email for every new beta sign-up.",
    "Listo: recibirás un correo por cada nueva inscripción en la beta.",
    "A partir desse momento, recebe um e-mail por cada nova inscrição na versão beta."
  ],
  "Ativar avisos por e-mail": [
    "Enable email notifications",
    "Activar avisos por correo",
    "Ativar avisos por e-mail"
  ],
  "Lista": [
    "List",
    "Lista",
    "Lista"
  ],
  "Incluir exemplos: um artigo de conhecimento e itens de configuração (CMDB)": [
    "Include examples: a knowledge article and configuration items (CMDB)",
    "Incluir ejemplos: un artículo y elementos de configuración (CMDB)",
    "Incluir exemplos: um artigo e itens de configuração (CMDB)"
  ],
  "Abrir problema": [
    "Open problem",
    "Abrir problema",
    "Abrir problema"
  ],
  "Exige aprovação antes do cumprimento": [
    "Approval required before fulfilment",
    "Requiere aprobación antes del cumplimiento",
    "Requer aprovação antes da execução"
  ],
  "Resolver o incidente sozinho quando normalizar": [
    "Resolve incident automatically on recovery",
    "Resolver automáticamente al recuperarse",
    "Resolver automaticamente quando normalizar"
  ],
  "Pausar este monitor": [
    "Pause this monitor",
    "Pausar este monitor",
    "Colocar este monitor em pausa"
  ],
  "Copiar": [
    "Copy",
    "Copiar",
    "Copiar"
  ],
  "remover": [
    "remove",
    "quitar",
    "remover"
  ],
  "Nota interna": [
    "Internal note",
    "Nota interna",
    "Nota interna"
  ],
  "Incidente grave (major incident)": [
    "Major incident",
    "Incidente grave",
    "Incidente grave"
  ],
  "desligar": [
    "disable",
    "desactivar",
    "desativar"
  ],
  "Envolve desenvolvimento (Obter/construir · Construir)": [
    "Involves development (Obtain/build · Build)",
    "Implica desarrollo (Obtener/construir · Construir)",
    "Envolve desenvolvimento (Obter/construir · Construir)"
  ],
  "Envolve compra ou fornecedor (ITIL 5 · Adquirir)": [
    "Involves procurement or a supplier (ITIL 5 · Acquire)",
    "Implica compra o proveedor (ITIL 5 · Adquirir)",
    "Envolve compra ou fornecedor (ITIL 5 · Adquirir)"
  ],
  "Mostrar como marco no roadmap dos planejamentos conectados (quando aprovada)": [
    "Show as a milestone in connected roadmaps (when approved)",
    "Mostrar como hito en los roadmaps conectados (cuando se apruebe)",
    "Mostrar como marco nos roadmaps dos planeamentos ligados (quando aprovada)"
  ],
  "Envolve dados pessoais com risco ou dano relevante aos titulares (LGPD)": [
    "Involves personal data with significant risk or harm to data subjects (LGPD)",
    "Implica datos personales con riesgo o daño relevante a los titulares (LGPD)",
    "Envolve dados pessoais com risco ou dano relevante para os titulares (LGPD)"
  ],
  "Agente de pequeno porte (prazo em dobro)": [
    "Small entity (double deadline)",
    "Entidad pequeña (plazo doble)",
    "Agente de pequena dimensão (prazo em dobro)"
  ],
  "Responder ao remetente com o número do chamado": [
    "Reply to sender with ticket number",
    "Responder al remitente con el número de solicitud",
    "Responder ao remetente com o número do pedido"
  ],
  "Receber e-mails nesta central": [
    "Receive emails in this centre",
    "Recibir correos en esta central",
    "Receber e-mails nesta central"
  ],
  "IA ligada (sugestões de categoria, prioridade, resposta e resumo de incidente grave)": [
    "AI enabled (category, priority, reply and major incident summary suggestions)",
    "IA activada (sugerencias de categoría, prioridad, respuesta y resumen de incidentes graves)",
    "IA ativa (sugestões de categoria, prioridade, resposta e resumo de incidente grave)"
  ],
  "E-mails automáticos pela conta Digital Agile (chamado aberto, atribuído, comentário, resolvido, SLA, aprovação)": [
    "Automatic emails from Digital Agile (opened, assigned, comment, resolved, SLA, approval)",
    "Correos automáticos de Digital Agile (apertura, asignación, comentario, resolución, SLA, aprobación)",
    "E-mails automáticos da conta Digital Agile (abertura, atribuição, comentário, resolução, SLA, aprovação)"
  ],
  "Fechar resolvidos após (dias)": [
    "Close resolved tickets after (days)",
    "Cerrar resueltos después de (días)",
    "Fechar resolvidos após (dias)"
  ],
  "Tendência: nº de incidentes": [
    "Trend: number of incidents",
    "Tendencia: número de incidentes",
    "Tendência: número de incidentes"
  ],
  "em quantos dias": [
    "over how many days",
    "en cuántos días",
    "em quantos dias"
  ],
  "Nome da central": [
    "Service centre name",
    "Nombre de la central",
    "Nome da central"
  ],
  "Nome da área": [
    "Area name",
    "Nombre del área",
    "Nome da área"
  ],
  "OLA de resolução do grupo (horas)": [
    "Group resolution OLA (hours)",
    "OLA de resolución del grupo (horas)",
    "OLA de resolução do grupo (horas)"
  ],
  "sem OLA": [
    "no OLA",
    "sin OLA",
    "sem OLA"
  ],
  "Políticas por área ou serviço (prevalecem sobre a tabela; serviço > área > padrão)": [
    "Policies by area or service (override the table; service > area > default)",
    "Políticas por área o servicio (prevalecen sobre la tabla; servicio > área > predeterminado)",
    "Políticas por área ou serviço (prevalecem sobre a tabela; serviço > área > predefinição)"
  ],
  "Início": [
    "Start",
    "Inicio",
    "Início"
  ],
  "Fim": [
    "End",
    "Fin",
    "Fim"
  ],
  "minutos": [
    "minutes",
    "minutos",
    "minutos"
  ],
  "triagem": [
    "triage",
    "triaje",
    "triagem"
  ],
  "resposta": [
    "response",
    "respuesta",
    "resposta"
  ],
  "Prazo": [
    "Deadline",
    "Plazo",
    "Prazo"
  ],
  "Buscar por chave, título ou solicitante": [
    "Search by key, title or requester",
    "Buscar por clave, título o solicitante",
    "Pesquisar por chave, título ou requerente"
  ],
  ". Antes de gravar, mostramos o que vai mudar. Para carregar só os SLAs, use o modelo CSV.": [
    ". Before saving, we show you what will change. To load only the SLAs, use the CSV template.",
    ". Antes de guardar, te mostramos qué cambiará. Para cargar solo los SLA, utiliza la plantilla CSV.",
    ". Antes de guardar, mostramos o que vai mudar. Para carregar apenas os SLA, utilize o modelo CSV."
  ]
};
  window.CM_PTPT = {
  "Ajustar à tela (F)": "Ajustar ao ecrã (F)",
  "Ajustar à tela (Shift+1)": "Ajustar ao ecrã (Shift+1)",
  "Cadastre os colaboradores": "Registe os colaboradores",
  "Lance exames, treinamentos NR e EPI": "Registe exames, formação NR e EPI",
  "Registre as ocorrências": "Registe as ocorrências",
  "Convoque os vencimentos": "Prepare a convocatória para os vencimentos",
  "Os dados de saúde são sensíveis: registre só o necessário à gestão – sem diagnóstico, CID ou prontuário aqui.": "Os dados de saúde são sensíveis: registe apenas o necessário para a gestão — sem diagnóstico, CID ou processo clínico aqui.",
  "Gerencie saúde, segurança e meio ambiente (SHE) num só lugar, separado da central de TI.": "Faça a gestão de saúde, segurança e ambiente (SHE) num só lugar, separado da central de TI.",
  "1 workspace administradora + até 10 workspaces filhas": "1 espaço de trabalho principal e até 10 associados",
  "1 workspace administradora + 10 workspaces filhas": "1 espaço de trabalho principal e 10 associados",
  "1 workspace administradora customizada da empresa": "1 espaço de trabalho principal personalizado para a empresa",
  "1 workspace administradora customizada + até 50 workspaces por usuário": "1 espaço de trabalho principal personalizado e até 50 por utilizador",
  "Cadastre a pessoa e escolha o que ela recebe. Tudo abaixo do e-mail é opcional.": "Registe a pessoa e escolha os seus acessos. Tudo abaixo do e-mail é opcional.",
  "Sua conta": "A sua conta",
  "Meus quadros": "Os meus quadros",
  "Minhas centrais": "As minhas centrais",
  "Seus quadros": "Os seus quadros",
  "Seu acesso de teste é válido até": "O seu acesso de avaliação é válido até",
  "E-mail do novo administrador": "E-mail do novo administrador",
  "Configurações da empresa": "Definições da empresa",
  "Buscar pessoa ou workspace": "Pesquisar pessoa ou espaço de trabalho",
  "Assentos (pessoas com acesso)": "Lugares (pessoas com acesso)",
  "Registrar": "Registar",
  "Lançar": "Registar",
  "Registre": "Registe",
  "Cadastre": "Registe",
  "Templates e dinâmicas": "Modelos e atividades",
  "Treinamentos NR": "Formação NR",
  "Exame ocupacional (ASO)": "Exame de saúde ocupacional (ASO)",
  "Gerente de Projeto": "Gestor de Projeto",
  "Desenvolvedor / time": "Programador / equipa",
  "Bem-vindo(a) ao CM Collaborator!": "Boas-vindas ao CM Collaborator!",
  "O seu acesso à plataforma está ativo. Você ainda não está em nenhum workspace, empresa ou plano.": "O seu acesso à plataforma está ativo. Ainda não pertence a nenhum espaço de trabalho, empresa ou plano.",
  "Fale com o administrador que convidou você para ser incluído(a) num workspace – ou escolha um modelo acima para criar o seu.": "Contacte o administrador que o convidou para aderir a um espaço de trabalho ou escolha um modelo acima para criar o seu.",
  "Fale com o administrador que convidou você": "Contacte o administrador que o convidou",
  "para ser incluído(a) num workspace, empresa ou plano.": "para aderir a um espaço de trabalho, empresa ou plano.",
  "Cole a lista de funcionários do Excel (nome; matrícula; função; setor; admissão) ou cadastre um a um.": "Cole a lista de colaboradores do Excel (nome; número; função; setor; admissão) ou registe cada pessoa.",
  "Abra a ficha de cada colaborador e registre o último ASO, os cursos de NR e os EPIs entregues. Os vencimentos são calculados sozinhos.": "Abra a ficha de cada colaborador e registe o último ASO, a formação NR e os EPI entregues. Os vencimentos são calculados automaticamente.",
  "Registre o EPI com o CA e o prazo de troca.": "Registe o EPI com o CA e o prazo de substituição.",
  "Escolha exames, treinamentos ou EPI.": "Escolha exames, formação ou EPI.",
  "Comece por um template – PCMSO, Prevenção e CIPA, Emergência e brigada, ou SHE. Ele cria fases, tarefas e indicadores.": "Comece por um modelo — PCMSO, Prevenção e CIPA, Emergência e brigada ou SHE. São criadas fases, tarefas e indicadores.",
  "Todo mês, veja os exames, NRs e EPIs vencidos e dos próximos 30 dias e exporte a lista de convocação.": "Todos os meses, consulte os exames, NR e EPI vencidos ou a vencer nos próximos 30 dias e exporte a lista de convocação.",
  "Em cada ocorrência, registre a causa raiz e o plano de ação. Acompanhe pelo Quadro.": "Em cada ocorrência, registe a causa raiz e o plano de ação. Acompanhe-o no Quadro.",
  ", lançado pela PeopleCert em 2026. As 34 práticas e os princípios orientadores continuam os mesmos; o ITIL 5 troca a cadeia de valor de serviço (6 atividades) pelo ciclo de vida de produtos e serviços (8 atividades), amplia o escopo para produtos digitais e dá peso à experiência e à governança de IA. Cada registro mostra em que etapa está nos dois modelos.": ", lançado pela PeopleCert em 2026. Mantêm-se as 34 práticas e os princípios orientadores; o ITIL 5 substitui a cadeia de valor do serviço (6 atividades) pelo ciclo de vida de produtos e serviços (8 atividades), alarga o âmbito aos produtos digitais e dá relevo à experiência e à governação da IA. Cada registo mostra a sua etapa nos dois modelos.",
  "agora": "agora",
  "1ª resposta": "Primeira resposta",
  "O ITSM precisa do ambiente online.": "O ITSM requer ligação à Internet.",
  "Conectada": "Ligada",
  "· conectada": "· ligada",
  "Solicitar acesso": "Pedir acesso",
  "Modelo:": "Modelo:",
  "ITIL 4 e ITIL 5 (recomendado)": "ITIL 4 e ITIL 5 (recomendado)",
  "ofertas ·": "ofertas ·",
  "grupos": "grupos",
  "Servidor de e-mail": "Servidor de e-mail",
  "Firewall de borda": "Firewall de perímetro",
  "Ver minhas centrais": "Ver as minhas centrais",
  "sistema": "sistema",
  "Portal": "Portal",
  "Artigo de conhecimento": "Artigo de conhecimento",
  "Gerenciamento do conhecimento": "Gestão do conhecimento",
  "Como podemos ajudar?": "Como podemos ajudar?",
  "produto digital": "produto digital",
  "Talvez isto resolva:": "Talvez isto ajude:",
  "O que aconteceu?": "O que aconteceu?",
  "Resumo do pedido": "Resumo do pedido",
  "Quanto isso afeta o trabalho?": "Como afeta o trabalho?",
  "Muitas pessoas ou clientes": "Muitas pessoas ou clientes",
  "Posso esperar": "Posso esperar",
  "Atrapalha, mas consigo trabalhar": "Dificulta o trabalho, mas consigo continuar",
  "Estou parado(a)": "Não consigo trabalhar",
  "Abrir chamado": "Abrir pedido",
  "Artigos que podem resolver:": "Artigos que podem ajudar:",
  "Chamado registrado:": "Pedido registado:",
  "Incidente grave": "Incidente grave",
  "Prior.": "Prior.",
  "Meus grupos": "Os meus grupos",
  "incidente grave em andamento": "incidente grave em curso",
  "incidentes graves em andamento": "incidentes graves em curso",
  "Nada nesta fila.": "Nada nesta fila.",
  "Encerrados": "Fechados",
  "Nenhum registro aqui.": "Não há registos aqui.",
  "Categoria:": "Categoria:",
  "IC:": "IC:",
  "em": "em",
  "Incidentes recorrentes –": "Incidentes recorrentes —",
  "incidentes.": "incidentes.",
  "Conflito de IC": "Conflito de IC",
  "seg": "seg",
  "ter": "ter",
  "qua": "qua",
  "qui": "qui",
  "sex": "sex",
  "dom": "dom",
  "grave": "grave",
  "Raias": "Faixas",
  "em desenho": "em desenho",
  "desativado": "desativado",
  "Suporte:": "Suporte:",
  "Dono:": "Proprietário:",
  "ICs:": "ICs:",
  "Consumidores:": "Consumidores:",
  "workspace(s) conectado(s)": "espaços de trabalho ligados",
  "Produto digital": "Produto digital",
  "Oferta": "Oferta",
  "Ofertas gerais": "Ofertas gerais",
  "Categorias": "Categorias",
  "Em desenho (pipeline)": "Em desenho (pipeline)",
  "Desativado": "Desativado",
  "Incidente (relatar problema)": "Incidente (comunicar problema)",
  "Aprovadores": "Aprovadores",
  "Tarefas de cumprimento": "Tarefas de execução",
  "sd: Configurar e entregar": "sd: Configurar e entregar",
  "Publicado": "Publicado",
  "Arquivado": "Arquivado",
  "Base de conhecimento": "Base de conhecimento",
  "Artigo": "Artigo",
  "sem categoria": "sem categoria",
  "· erro conhecido": "· erro conhecido",
  "resolveram": "resolveram",
  "Resolveu meu problema": "Resolveu o meu problema",
  "Que bom! Nenhum chamado foi aberto.": "Ótimo! Não foi aberto nenhum pedido.",
  "Erro conhecido (problema)": "Erro conhecido (problema)",
  "Publicado (aparece no portal)": "Publicado (visível no portal)",
  "Artigo salvo": "Artigo guardado",
  "Servidor": "Servidor",
  "Banco de dados": "Base de dados",
  "Rede": "Rede",
  "Nuvem": "Nuvem",
  "depende de": "depende de",
  "roda em": "é executado em",
  "Agente (servidor ou VM)": "Agente (servidor ou VM)",
  "Site / API (HTTP)": "Site / API (HTTP)",
  "No ar": "Operacional",
  "Degradado": "Degradado",
  "Fora do ar": "Indisponível",
  "Aguardando 1º sinal": "A aguardar o primeiro sinal",
  "Piloto gratuito:": "Piloto gratuito:",
  "monitores nesta central (": "monitores nesta central (",
  "HTTP) · agente a cada": "HTTP) · agente a cada",
  "min ou mais · HTTP a cada": "min ou mais · HTTP a cada",
  "· IC": "· IC",
  "Ainda sem sinal": "Ainda sem sinal",
  "aberto": "aberto",
  "Eventos recentes": "Eventos recentes",
  "Monitor removido": "Monitor removido",
  "Nenhum evento ainda.": "Ainda não há eventos.",
  "· agente": "· agente",
  "Item do CMDB": "Item da CMDB",
  "Instalar / novo token": "Instalar / novo token",
  "Limite do piloto:": "Limite do piloto:",
  "Monitor salvo": "Monitor guardado",
  "Gerar novo token": "Gerar novo token",
  "Linux (Ubuntu, Debian, RHEL, Amazon Linux) – como root": "Linux (Ubuntu, Debian, RHEL, Amazon Linux) — como root",
  "Windows Server – PowerShell como Administrador": "Windows Server — PowerShell como Administrador",
  "URI do webhook no Action Group (marque “Habilitar o esquema de alerta comum”)": "URI do webhook no Action Group (ative «Esquema de alertas comum»)",
  "Monitor criado": "Monitor criado",
  "Instalar –": "Instalar —",
  "O notificador da plataforma vai testar": "O notificador da plataforma irá testar",
  "a cada": "a cada",
  "Copie agora:": "Copie agora:",
  "Passo a passo completo, requisitos e como remover:": "Passos completos, requisitos e instruções de remoção:",
  "Relacionamento": "Relação",
  "Relacionamentos": "Relações",
  "Registros abertos": "Registos abertos",
  "dependem dele)": "dependem dele)",
  "Criticidade": "Criticidade",
  "Alta (P2)": "Alta (P2)",
  "Baixa (P4)": "Baixa (P4)",
  "Se este item parar, afeta:": "Se este item parar, afeta:",
  "Nenhum item depende dele.": "Nenhum item depende dele.",
  "Registros ligados": "Registos associados",
  "Escolha itens diferentes.": "Escolha itens diferentes.",
  "abertos": "abertos",
  "SLA de 1ª resposta cumprido": "SLA de primeira resposta cumprido",
  "MTTR (incidentes)": "MTTR (incidentes)",
  "respostas": "respostas",
  "Resolvidos pela base": "Resolvidos pela base",
  "desvios do portal": "resoluções pelo portal",
  "Por status": "Por estado",
  "Por prioridade": "Por prioridade",
  "Backlog envelhecido (abertos)": "Backlog antigo (abertos)",
  "Top problemas": "Principais problemas",
  "incidentes": "incidentes",
  "Resolvido em": "Resolvido em",
  "Atendido conforme solicitado": "Executado conforme solicitado",
  "Duplicado": "Duplicado",
  "Registrar erro conhecido": "Registar erro conhecido",
  "Resolver incidentes ligados?": "Resolver incidentes associados?",
  "Resposta do solicitante": "Resposta do requerente",
  "Severidade": "Gravidade",
  "Resultado de SLA": "Resultado de SLA",
  "Indicador do painel": "Indicador do painel",
  "· nota interna": "· nota interna",
  "Resolvido.": "Resolvido.",
  "Como foi o atendimento?": "Como foi o atendimento?",
  "Conversa": "Conversa",
  "Mensagem enviada": "Mensagem enviada",
  "Reaberto pelo solicitante": "Reaberto pelo requerente",
  "Chamado encerrado. Obrigado!": "Pedido fechado. Obrigado!",
  "Chamado reaberto": "Pedido reaberto",
  "(atual)": "(atual)",
  "Solicitante:": "Requerente:",
  "· aberto": "· aberto",
  "IA: sugerir categoria e prioridade": "IA: sugerir categoria e prioridade",
  "Atividade": "Atividade",
  "Responder ao solicitante ou registrar uma nota interna": "Responder ao requerente ou registar uma nota interna",
  "IA: sugerir resposta": "IA: sugerir resposta",
  "Sistema": "Sistema",
  "grupo": "grupo",
  "prioridade": "prioridade",
  "registro criado": "registo criado",
  "escalonamento": "escalonamento",
  "incidente grave": "incidente grave",
  "Escalonar (funcional)": "Escalar (funcional)",
  "Escalonado hierarquicamente": "Escalado para a gestão",
  "Problema:": "Problema:",
  "Ligar a um problema": "Associar a um problema",
  "Controle de problema": "Controlo de problemas",
  "Artigo:": "Artigo:",
  "Publicar erro conhecido na base": "Publicar erro conhecido na base",
  "Incidentes ligados (": "Incidentes associados (",
  "Ligar incidentes": "Associar incidentes",
  "Registrar melhoria": "Registar melhoria",
  "Plano de teste": "Plano de teste",
  "Plano de retorno (backout)": "Plano de retorno (backout)",
  "Bem-sucedida": "Bem-sucedida",
  "Parcial": "Parcial",
  "Falhou (retornada)": "Falhou (revertida)",
  "(vencido)": "(vencido)",
  "dia)": "dia)",
  "SIEM / alerta": "SIEM / alerta",
  "Gateway de e-mail": "Gateway de e-mail",
  "Terceiro / fornecedor": "Terceiro / fornecedor",
  "Indicadores de comprometimento (IoCs)": "Indicadores de comprometimento (IoCs)",
  "Comunicar ANPD e titulares": "Comunicar à ANPD e aos titulares",
  "Complemento": "Complemento",
  "Titulares comunicados": "Titulares informados",
  "aprovou": "aprovou",
  "rejeitou": "rejeitou",
  "pendente": "pendente",
  "Regra:": "Regra:",
  "todos aprovam": "todos têm de aprovar",
  "maioria aprova": "a maioria tem de aprovar",
  "Nenhum aprovador definido.": "Nenhum aprovador definido.",
  "Definir aprovadores": "Definir aprovadores",
  "Aprovar": "Aprovar",
  "Rejeitar": "Rejeitar",
  "Marco no roadmap ·": "Marco no roadmap ·",
  "Erro conhecido:": "Erro conhecido:",
  "Sintoma": "Sintoma",
  "Causa": "Causa",
  "Melhoria –": "Melhoria —",
  "Ligar": "Associar",
  "Escalonamento funcional": "Escalonamento funcional",
  "Escalonar": "Escalar",
  "Funcional:": "Funcional:",
  "Publicar": "Publicar",
  "item removido ou sem acesso": "item removido ou sem acesso",
  "Levar": "Levar",
  "Dentro de (opcional)": "Dentro de (opcional)",
  "O item leva o selo": "O item recebe o selo",
  "Item criado no planejamento": "Item criado no planeamento",
  "Categorias:": "Categorias:",
  "Artigos:": "Artigos:",
  "Chamado:": "Pedido:",
  "Artigos": "Artigos",
  "Aplicar": "Aplicar",
  "Conversa:": "Conversa:",
  "Linha do tempo:": "Linha do tempo:",
  "Triagem (min)": "Triagem (min)",
  "Baixe o nosso modelo, preencha as abas que quiser e importe. Abas lidas:": "Transfira o modelo, preencha os separadores necessários e importe-o. Separadores lidos:",
  "Baixar modelo (Excel)": "Transferir modelo (Excel)",
  "Modelo CSV de SLAs": "Modelo CSV de SLAs",
  "Importar planilha": "Importar folha de cálculo",
  "Modelo": "Modelo",
  "Registros": "Registos",
  "Geral:": "Geral:",
  "Qualquer remetente (fica marcado como externo)": "Qualquer remetente (assinalado como externo)",
  "e-mail(s) processado(s)": "e-mails processados",
  "SLAs do SOC salvos": "SLAs do SOC guardados",
  "registro(s) continuam guardados e passam a aparecer em “Geral”.": "registos são mantidos e passam a aparecer em «Geral».",
  "Lendo a planilha…": "A ler a folha de cálculo…",
  "Planilha maior que 5 MB. Use o modelo sem dados extras.": "Folha de cálculo superior a 5 MB. Use o modelo sem dados adicionais.",
  "O que vai mudar": "O que vai mudar",
  "Planilha importada": "Folha de cálculo importada",
  "dono do workspace": "proprietário do espaço de trabalho",
  "editor do workspace": "editor do espaço de trabalho",
  "leitor do workspace": "leitor do espaço de trabalho",
  "workspace conectado": "espaço de trabalho ligado",
  "convidado na central": "convidado na central",
  "Importar Excel": "Importar Excel",
  "E-mail de entrada": "E-mail de entrada",
  "ITIL 4 e ITIL 5": "ITIL 4 e ITIL 5",
  "Maioria": "Maioria",
  "Basta um": "Basta um",
  "Grupos de suporte": "Grupos de suporte",
  "Agentes do grupo": "Agentes do grupo",
  "1ª resposta (min)": "Primeira resposta (min)",
  "1ª resposta / triagem": "Primeira resposta / triagem",
  "Ou carregue uma planilha simples:": "Ou carregue uma folha de cálculo simples:",
  "Exportar SLAs atuais (CSV)": "Exportar SLAs atuais (CSV)",
  "Autoridade emergencial (ECAB)": "Autoridade de emergência (ECAB)",
  "Workspaces conectados": "Espaços de trabalho ligados",
  "Planejamentos conectados": "Planeamentos ligados",
  "Papel atualizado": "Função atualizada",
  "Sincronizar pessoas dos workspaces conectados": "Sincronizar pessoas dos espaços ligados",
  "Planejamento desconectado": "Planeamento desligado",
  "Workspace conectado": "Espaço de trabalho ligado",
  "Workspace desconectado": "Espaço de trabalho desligado",
  "e o": "e o",
  "ITIL 4 · cadeia de valor": "ITIL 4 · cadeia de valor",
  "ITIL 5 · ciclo de vida": "ITIL 5 · ciclo de vida",
  "Incidente:": "Incidente:",
  "registro de melhorias ligado aos planejamentos conectados.": "registos de melhoria associados aos planeamentos ligados.",
  "Primeiros passos": "Primeiros passos",
  "Poucos (equipe)": "Poucos (equipa)",
  "Toda a empresa ou clientes": "Toda a empresa ou clientes",
  "Uma vez ou parecida": "Uma vez ou semelhante",
  "Nunca": "Nunca",
  "Existe plano de retorno (backout) testado?": "Existe um plano de retorno testado?",
  "Exige indisponibilidade?": "Exige indisponibilidade?",
  "Emergencial": "De emergência",
  "Infraestrutura": "Infraestrutura",
  "Rede e internet": "Rede e Internet",
  "Notebooks, monitores e softwares.": "Portáteis, monitores e software.",
  "Relatar um problema de TI": "Comunicar um problema de TI",
  "Redefinir senha": "Redefinir palavra-passe",
  "sd: Redefinir a senha e avisar o solicitante": "sd: Redefinir a palavra-passe e avisar o requerente",
  "sd: Validar o perfil": "sd: Validar o perfil",
  "n2: Conceder o acesso": "n2: Conceder o acesso",
  "infra: Separar o equipamento": "infra: Preparar o equipamento",
  "SOC N1 – Monitoramento e triagem": "SOC N1 — Monitorização e triagem",
  "SOC N2 – Resposta a incidentes": "SOC N2 — Resposta a incidentes",
  "Vulnerabilidade": "Vulnerabilidade",
  "Reportar e-mail suspeito (phishing)": "Comunicar e-mail suspeito (phishing)",
  "Infraestrutura (NOC)": "Infraestrutura (NOC)",
  "Servidores e nuvem": "Servidores e nuvem",
  "Redes e telecom": "Redes e telecomunicações",
  "Servidores": "Servidores",
  "Datacenter e servidores": "Centro de dados e servidores",
  "Rede e telecom": "Rede e telecomunicações",
  "LAN, Wi-Fi, links, VPN e firewall.": "LAN, Wi-Fi, ligações, VPN e firewall.",
  "Contas, assinaturas e recursos em nuvem.": "Contas, subscrições e recursos na nuvem.",
  "Relatar indisponibilidade de sistema ou rede": "Comunicar indisponibilidade de sistema ou rede",
  "Servidor, link, VPN ou sistema fora do ar.": "Servidor, ligação, VPN ou sistema indisponível.",
  "Liberar regra de firewall": "Autorizar regra de firewall",
  "Abertura de porta ou acesso entre redes.": "Abrir porta ou permitir acesso entre redes.",
  "rede: Analisar o risco": "rede: Analisar o risco",
  "rede: Aplicar a regra": "rede: Aplicar a regra",
  "Restaurar arquivo ou sistema do backup": "Restaurar ficheiro ou sistema da cópia de segurança",
  "Recuperar dados de uma data anterior.": "Recuperar dados de uma data anterior.",
  "srv: Restaurar e conferir": "srv: Restaurar e verificar",
  "Atendimento de RH": "Atendimento de RH",
  "Departamento pessoal": "Departamento de pessoal",
  "Documentos": "Documentos",
  "rh1: Emitir e enviar": "rh1: Emitir e enviar",
  "Preparar a entrada de uma pessoa.": "Preparar a entrada de uma pessoa.",
  "Ar-condicionado": "Ar condicionado",
  "Limpeza": "Limpeza",
  "Luz, vazamento, ar-condicionado.": "Iluminação, fugas e ar condicionado.",
  "serv: Planejar": "serv: Planear",
  "manut: Executar": "manut: Executar",
  "Contas a pagar": "Contas a pagar",
  "Contas a receber": "Contas a receber",
  "Pagamentos": "Pagamentos",
  "Reembolsos": "Reembolsos",
  "Notas fiscais": "Faturas",
  "Cadastro de fornecedor": "Registo de fornecedor",
  "Pagamentos e reembolsos.": "Pagamentos e reembolsos.",
  "Solicitar reembolso": "Pedir reembolso",
  "Despesas de viagem e outras.": "Despesas de deslocação e outras.",
  "cp: Conferir comprovantes": "cp: Verificar comprovativos",
  "cp: Programar pagamento": "cp: Agendar pagamento",
  "Cadastrar fornecedor": "Registar fornecedor",
  "cp: Validar documentos": "cp: Validar documentos",
  "Pagamento atrasado ou divergente.": "Pagamento atrasado ou incorreto.",
  "Contratos": "Contratos",
  "Consultas": "Consultas",
  "jur: Revisar o contrato": "jur: Rever o contrato",
  "jur: Responder a consulta": "jur: Responder à consulta",
  "Central do zero": "Central de raiz",
  "Service desk de TI": "Central de serviço de TI",
  "TI, Infraestrutura e SOC": "TI, Infraestrutura e SOC",
  "Incidentes": "Incidentes",
  "Tarefas": "Tarefas",
  "Problemas": "Problemas",
  "Melhorias": "Melhorias",
  "Solicitante": "Requerente",
  "Descrição": "Descrição",
  "Comentários": "Comentários",
  "Comentário": "Comentário",
  "Histórico": "Histórico",
  "Incidente": "Incidente",
  "Requisição": "Pedido",
  "Mudança": "Alteração",
  "Tarefa": "Tarefa",
  "Problema": "Problema",
  "Melhoria": "Melhoria",
  "Gerenciamento de incidente": "Gestão de incidentes",
  "Gerenciamento de problema": "Gestão de problemas",
  "Quadros": "Quadros",
  "Novo incidente": "Novo incidente",
  "Nova requisição": "Novo pedido",
  "Nova tarefa": "Nova tarefa",
  "Novo problema": "Novo problema",
  "Nova mudança": "Nova alteração",
  "Nova melhoria": "Nova melhoria",
  "Novo incidente de segurança": "Novo incidente de segurança",
  "Chamados": "Pedidos",
  "Meus chamados": "Os meus pedidos",
  "Relatar um problema": "Comunicar um problema",
  "Pessoas": "Pessoas",
  "Nenhuma": "Nenhuma",
  "Nome": "Nome",
  "Título": "Título",
  "Tipo": "Tipo",
  "Grupo": "Grupo",
  "Grupos": "Grupos",
  "Responsável": "Responsável",
  "Status": "Estado",
  "Prioridade": "Prioridade",
  "Impacto": "Impacto",
  "Conhecimento": "Conhecimento",
  "Monitoramento": "Monitorização",
  "Painel": "Painel",
  "Administração": "Administração",
  "Cancelar": "Cancelar",
  "Salvar": "Guardar",
  "Fechar": "Fechar",
  "Adicionar": "Adicionar",
  "Remover": "Remover",
  "Excluir": "Eliminar",
  "Editar": "Editar",
  "Atualizar": "Atualizar",
  "Criar": "Criar",
  "Buscar": "Pesquisar",
  "Enviar": "Enviar",
  "Voltar": "Voltar",
  "Entendi": "Compreendi",
  "Sem responsável": "Sem responsável",
  "Nenhum": "Nenhum",
  "Geral": "Geral",
  "Todos": "Todos",
  "SLA em risco ou violado": "SLA em risco ou violado",
  "Sem mensagens": "Sem mensagens",
  "Aguardando cliente": "A aguardar o cliente",
  "Em atendimento": "Em atendimento",
  "Em cumprimento": "Em execução",
  "Concluída": "Concluída",
  "Concluído": "Concluído",
  "Resolvido": "Resolvido",
  "Fechado": "Fechado",
  "Fechada": "Fechada",
  "Cancelado": "Cancelado",
  "Cancelada": "Cancelada",
  "Rejeitada": "Rejeitada",
  "Erro conhecido": "Erro conhecido",
  "Rascunho": "Rascunho",
  "Aprovada": "Aprovada",
  "Agendada": "Agendada",
  "Implementada": "Implementada",
  "Falhou / retornada": "Falhou / revertida",
  "Revisada": "Revista",
  "Identificada": "Identificada",
  "Avaliada": "Avaliada",
  "Em execução": "Em execução",
  "Descartada": "Descartada",
  "Triagem": "Triagem",
  "Lições aprendidas": "Lições aprendidas",
  "Falso positivo": "Falso positivo",
  "Planejar": "Planear",
  "Melhorar": "Melhorar",
  "Engajar": "Envolver",
  "Obter/construir": "Obter/construir",
  "Entregar e suportar": "Entregar e prestar suporte",
  "Descobrir": "Descobrir",
  "Desenhar": "Desenhar",
  "Adquirir": "Adquirir",
  "Construir": "Construir",
  "Transicionar": "Transitar",
  "Operar": "Operar",
  "Entregar": "Entregar",
  "Suportar": "Prestar suporte",
  "Foco no valor": "Foco no valor",
  "Colabore e promova visibilidade": "Colabore e promova a visibilidade",
  "Otimize e automatize": "Otimize e automatize",
  "Primeiro otimize, depois automatize o que se repete.": "Primeiro otimize, depois automatize o que se repete.",
  "Alto": "Alto",
  "Alta": "Alta",
  "Baixa": "Baixa",
  "P2 · Alta": "P2 · Alta",
  "P4 · Baixa": "P4 · Baixa",
  "Vazamento de dados": "Fuga de dados",
  "Vulnerabilidade explorada": "Vulnerabilidade explorada",
  "Outro": "Outro",
  "Reconhecimento": "Reconhecimento",
  "Desenvolvimento de recursos": "Desenvolvimento de recursos",
  "Execução": "Execução",
  "Descoberta": "Descoberta",
  "Coleta": "Recolha",
  "Comando e controle": "Comando e controlo",
  "SLA: pausado": "SLA: em pausa",
  "pausado": "em pausa",
  "cumprido": "cumprido",
  "violado": "violado",
  "em risco": "em risco",
  "hoje": "hoje",
  "ontem": "ontem",
  "dias": "dias",
  "dia": "dia",
  "Gestor": "Gestor",
  "Agente": "Agente",
  "Ajuda": "Ajuda",
  "Incidentes graves": "Incidentes graves",
  "Todas as pessoas": "Todas as pessoas",
  "Atualizado": "Atualizado",
  "Chave": "Chave",
  "Informações": "Informações",
  "Configurações": "Definições",
  "Conteúdo do artigo": "Conteúdo do artigo",
  "SLA 24×7": "SLA 24×7",
  "Admin da empresa": "Administrador da empresa",
  "Admin de cobrança": "Administrador de faturação",
  "Administradora": "Principal",
  "Filha": "Associado",
  "Sim": "Sim",
  "Não": "Não",
  "Gerenciamento de requisição de serviço": "Gestão de pedidos de serviço",
  "Cumprimento de requisição": "Execução de pedidos",
  "Melhoria contínua": "Melhoria contínua",
  "Incidente de segurança": "Incidente de segurança",
  "Incidentes de segurança (SOC)": "Incidentes de segurança (SOC)",
  "Gerenciamento de segurança da informação": "Gestão da segurança da informação",
  "Aguardando aprovação": "A aguardar aprovação",
  "Em análise": "Em análise",
  "Em avaliação": "Em avaliação",
  "Desenho e transição": "Desenho e transição",
  "Tudo o que a central faz deve gerar valor para quem usa o serviço.": "Tudo o que a central faz deve gerar valor para quem utiliza o serviço.",
  "Comece de onde está": "Comece onde está",
  "Aproveite o que já funciona antes de criar do zero.": "Aproveite o que já funciona antes de começar do zero.",
  "Progrida iterativamente com feedback": "Progrida iterativamente com feedback",
  "Entregue em pequenos passos e ajuste com o retorno de quem usa.": "Entregue em pequenos passos e ajuste com o feedback dos utilizadores.",
  "Trabalho visível, decisões compartilhadas.": "Trabalho visível, decisões partilhadas.",
  "Pense e trabalhe de forma holística": "Pense e trabalhe de forma holística",
  "Serviço, pessoas, processos e tecnologia juntos.": "Serviço, pessoas, processos e tecnologia em conjunto.",
  "Mantenha simples e prático": "Mantenha a simplicidade e a eficácia",
  "Elimine etapas que não geram valor.": "Elimine etapas que não geram valor.",
  "Médio": "Médio",
  "Baixo": "Baixo",
  "Média": "Média",
  "P1 · Crítica": "P1 · Crítica",
  "P3 · Média": "P3 · Média",
  "Crítica": "Crítica",
  "Acesso indevido": "Acesso indevido",
  "Negação de serviço (DDoS)": "Negação de serviço (DDoS)",
  "Ameaça interna": "Ameaça interna",
  "Acesso inicial": "Acesso inicial",
  "Persistência": "Persistência",
  "Escalonamento de privilégios": "Elevação de privilégios",
  "Evasão de defesa": "Evasão de defesas",
  "Acesso a credenciais": "Acesso a credenciais",
  "Movimentação lateral": "Movimentação lateral",
  "Exfiltração": "Exfiltração",
  "Quantos usuários podem ser afetados?": "Quantos utilizadores podem ser afetados?",
  "Uma área": "Uma área",
  "Qual a criticidade do serviço afetado?": "Qual é a criticidade do serviço afetado?",
  "Alta (serviço essencial)": "Alta (serviço essencial)",
  "Já foi feita antes com sucesso?": "Já foi realizada com sucesso?",
  "Sim, várias vezes": "Sim, várias vezes",
  "Sim, testado": "Sim, testado",
  "Sim, não testado": "Sim, não testado",
  "Sim, curta e fora do horário": "Sim, curta e fora do horário",
  "Sim, no horário de uso": "Sim, no horário de utilização",
  "Padrão (pré-aprovada)": "Padrão (pré-aprovada)",
  "Normal": "Normal",
  "0–2 dias": "0–2 dias",
  "3–7 dias": "3–7 dias",
  "8–30 dias": "8–30 dias",
  "30+ dias": "30+ dias",
  "Central de serviço (N1)": "Central de serviço (N1)",
  "Suporte técnico (N2)": "Suporte técnico (N2)",
  "Acesso e senha": "Acesso e palavra-passe",
  "E-mail e colaboração": "E-mail e colaboração",
  "Correio, agenda e reuniões on-line.": "Correio, agenda e reuniões em linha.",
  "Acesso e identidade": "Acesso e identidade",
  "Contas, senhas e permissões.": "Contas, palavras-passe e permissões.",
  "Estações de trabalho": "Estações de trabalho",
  "Algo parou de funcionar ou está com erro.": "Algo deixou de funcionar ou apresenta um erro.",
  "Nova senha para um sistema.": "Nova palavra-passe para um sistema.",
  "Novo acesso a sistema": "Novo acesso a sistema",
  "Permissão para usar um sistema.": "Permissão para utilizar um sistema.",
  "Novo equipamento": "Novo equipamento",
  "Notebook, monitor ou periférico.": "Portátil, monitor ou periférico.",
  "SOC – Cibersegurança": "SOC — Cibersegurança",
  "Monitoramento de segurança (SOC)": "Monitorização de segurança (SOC)",
  "Detecção e resposta a incidentes 24×7.": "Deteção e resposta a incidentes 24×7.",
  "Gestão de vulnerabilidades": "Gestão de vulnerabilidades",
  "Varreduras, correções e exceções.": "Análises, correções e exceções.",
  "Recebeu um e-mail estranho? Encaminhe para análise.": "Recebeu um e-mail suspeito? Encaminhe-o para análise.",
  "Reportar incidente de segurança": "Comunicar incidente de segurança",
  "Suspeita de vírus, invasão, vazamento ou acesso indevido.": "Suspeita de vírus, intrusão, fuga de dados ou acesso indevido.",
  "Solicitar exceção de segurança": "Pedir exceção de segurança",
  "Liberação de site, porta ou software bloqueado.": "Desbloqueio de site, porta ou software.",
  "soc2: Avaliar o risco": "soc2: Avaliar o risco",
  "soc2: Aplicar a exceção": "soc2: Aplicar a exceção",
  "NOC – Monitoramento 24×7": "NOC — Monitorização 24×7",
  "Servidores físicos e virtuais, armazenamento.": "Servidores físicos e virtuais, armazenamento.",
  "Backup e recuperação": "Cópias de segurança e recuperação",
  "Rotinas de backup e restauração.": "Rotinas de cópia de segurança e restauro.",
  "Solicitar servidor ou máquina virtual": "Pedir servidor ou máquina virtual",
  "Novo servidor, VM ou ambiente.": "Novo servidor, VM ou ambiente.",
  "srv: Provisionar a máquina": "srv: Provisionar a máquina",
  "noc: Incluir no monitoramento": "noc: Incluir na monitorização",
  "Folha e benefícios": "Processamento salarial e benefícios",
  "Férias": "Férias",
  "Admissão e desligamento": "Admissão e cessação",
  "Holerite, vale, plano de saúde.": "Recibo de vencimento, subsídios e seguro de saúde.",
  "Entrada e saída de colaboradores.": "Entrada e saída de colaboradores.",
  "Dúvida sobre folha ou benefícios": "Dúvida sobre remuneração ou benefícios",
  "Erro ou dúvida no holerite ou benefício.": "Erro ou dúvida no recibo de vencimento ou benefício.",
  "Solicitar férias": "Pedir férias",
  "Agendamento de férias.": "Marcação de férias.",
  "dp: Registrar as férias": "dp: Registar as férias",
  "Declaração ou documento": "Declaração ou documento",
  "Declaração de vínculo, informe de rendimentos.": "Declaração de vínculo ou rendimentos.",
  "Admissão de colaborador": "Admissão de colaborador",
  "rh1: Documentação": "rh1: Documentação",
  "dp: Cadastro na folha": "dp: Registo no processamento salarial",
  "Manutenção predial": "Manutenção do edifício",
  "Serviços gerais": "Serviços gerais",
  "Elétrica": "Eletricidade",
  "Hidráulica": "Canalização",
  "Mobiliário": "Mobiliário",
  "Elétrica, hidráulica e climatização.": "Eletricidade, canalização e climatização.",
  "Limpeza, copa e mobiliário.": "Limpeza, copa e mobiliário.",
  "Relatar problema no prédio": "Comunicar problema no edifício",
  "Reservar sala ou espaço": "Reservar sala ou espaço",
  "Sala de reunião ou auditório.": "Sala de reuniões ou auditório.",
  "serv: Confirmar a reserva": "serv: Confirmar a reserva",
  "Mudança de layout": "Alteração de disposição",
  "Mover estações ou mobiliário.": "Mover estações de trabalho ou mobiliário.",
  "Faturamento e cobrança.": "Faturação e cobrança.",
  "Novo fornecedor para pagamento.": "Novo fornecedor para pagamento.",
  "Problema com pagamento": "Problema com pagamento",
  "Jurídico": "Jurídico",
  "Elaboração e revisão de contratos.": "Elaboração e revisão de contratos.",
  "Revisão de contrato": "Revisão de contrato",
  "Contrato com cliente ou fornecedor.": "Contrato com cliente ou fornecedor.",
  "Consulta jurídica": "Consulta jurídica",
  "Dúvida jurídica da área de negócio.": "Dúvida jurídica da área de negócio.",
  "Sem áreas nem catálogo: você monta tudo na Administração ou pelo Excel/CSV.": "Sem áreas nem catálogo: configure tudo na Administração ou através de Excel/CSV.",
  "Portal, incidentes, requisições de acesso, senha e equipamentos.": "Portal, incidentes e pedidos de acesso, palavra-passe e equipamentos.",
  "Servidores, redes, backup e nuvem, atendimento 24×7.": "Servidores, redes, cópias de segurança e nuvem, atendimento 24×7.",
  "Incidentes de segurança, contenção, MITRE ATT&CK e prazos LGPD.": "Incidentes de segurança, contenção, MITRE ATT&CK e prazos LGPD.",
  "Central completa de tecnologia com segurança integrada.": "Central tecnológica completa com segurança integrada.",
  "Serviços compartilhados": "Serviços partilhados",
  "RH, Facilities, Financeiro e Jurídico no mesmo portal.": "RH, Facilities, Finanças e Jurídico no mesmo portal.",
  "Área de atuação": "Área de atividade",
  "Área de atuação…": "Área de atividade…",
  "Acesso prorrogado": "Acesso prolongado",
  "Acesso sem prazo concedido": "Acesso sem prazo concedido",
  "Acesso encerrado": "Acesso terminado",
  "Preferência de renovação salva": "Preferência de renovação guardada",
  "vence em 7 dias": "expira em 7 dias",
  "Área atualizada": "Área atualizada",
  "média": "média",
  "· SLA 24×7": "· SLA 24×7",
  "Status:": "Estado:",
  "dias antes": "dias antes",
  "· até": "· até",
  "Requisições": "Pedidos",
  "Mudanças": "Alterações",
  "Habilitação de mudança": "Capacitação de alterações",
  "Novo": "Novo",
  "Nova": "Nova",
  "Contenção": "Contenção",
  "Erradicação": "Erradicação",
  "Recuperação": "Recuperação",
  "há": "há",
  "Confirmar": "Confirmar",
  "Todas as áreas": "Todas as áreas",
  "Cadeia de valor de serviço (ITIL 4)": "Cadeia de valor do serviço (ITIL 4)",
  "Ciclo de vida de produtos e serviços (ITIL 5)": "Ciclo de vida de produtos e serviços (ITIL 5)",
  "Resolução": "Resolução",
  "Gestão de serviços (ITSM) ·": "Gestão de serviços (ITSM) ·",
  "ITSM · ITIL 4 e ITIL 5 · módulo adicional": "ITSM · ITIL 4 e ITIL 5 · módulo adicional",
  "Nova central de serviços": "Nova central de serviços",
  "Central de serviços com ITIL 4 e ITIL 5": "Central de serviços com ITIL 4 e ITIL 5",
  "Portal do solicitante, incidentes, requisições, problemas, mudanças, SLAs, catálogo, base de conhecimento e CMDB, conectados aos seus workspaces e planejamentos.": "Portal do requerente, incidentes, pedidos, problemas, alterações, SLAs, catálogo, base de conhecimento e CMDB, ligados aos seus espaços de trabalho e planeamentos.",
  "Criar a partir de um modelo": "Criar a partir de um modelo",
  "Nenhuma central ainda. Crie a primeira e comece pelo catálogo de serviços de exemplo.": "Ainda não há centrais. Crie a primeira e comece pelo catálogo de exemplo.",
  "Você ainda não participa de nenhuma central de serviços.": "Ainda não pertence a nenhuma central de serviços.",
  "O ITSM é um módulo adicional.": "O ITSM é um módulo adicional.",
  "Ele não está incluído na licença dos seus workspaces. Solicite o acesso e a equipe da Digital Agile Technology entra em contato (há acesso de teste).": "Não está incluído na licença dos seus espaços de trabalho. Peça acesso e a equipa da Digital Agile Technology entrará em contacto (há acesso de avaliação).",
  "Alguns dos seus workspaces não têm o módulo ITSM na licença:": "Alguns dos seus espaços de trabalho não têm licença ITSM:",
  "A central pertence a um workspace (licença do módulo) e pode ser conectada depois a outros workspaces e planejamentos.": "A central pertence a um espaço de trabalho (licença do módulo) e pode ser ligada a outros espaços e planeamentos.",
  "Workspace (dono da licença)": "Espaço de trabalho (titular da licença)",
  "Referência ITIL exibida": "Referência ITIL apresentada",
  "Só ITIL 4": "Apenas ITIL 4",
  "Só ITIL 5": "Apenas ITIL 5",
  "Áreas de atendimento (modelos – dá para mudar depois em Administração)": "Áreas de atendimento (modelos editáveis na Administração)",
  "Criar central": "Criar central",
  "Central de serviços –": "Central de serviços –",
  "Central de serviço": "Central de serviço",
  "Como redefinir sua senha": "Como redefinir a sua palavra-passe",
  "Diretório de usuários (SSO)": "Diretório de utilizadores (SSO)",
  "Rede Wi-Fi do escritório": "Rede Wi-Fi do escritório",
  "Seu acesso a esta central de serviços pode ter terminado, ou a licença do módulo ITSM expirou.": "O seu acesso a esta central ou a licença ITSM podem ter expirado.",
  "Seu e-mail não participa desta central de serviços, ou o acesso terminou.": "O seu e-mail não está registado nesta central ou o acesso expirou.",
  "Central de serviços da sua empresa": "Central de serviços da sua empresa",
  "O seu domínio @": "O seu domínio @",
  "está liberado nesta central. Entre como solicitante para abrir e acompanhar chamados.": "está autorizado nesta central. Entre como requerente para abrir e acompanhar pedidos.",
  "Entrar na central": "Entrar na central",
  "Não foi possível ler a central. A licença do módulo ITSM pode ter expirado ou seu acesso terminou.": "Não foi possível carregar a central. A licença ITSM ou o seu acesso podem ter expirado.",
  "Fechamento automático após": "Fecho automático após",
  "Fila": "Fila",
  "Catálogo": "Catálogo",
  "Filtrar por área": "Filtrar por área",
  "Seções": "Secções",
  "Descreva o que você precisa ou o que aconteceu": "Descreva o que precisa ou o que aconteceu",
  "Catálogo de serviços": "Catálogo de serviços",
  "· exige aprovação": "· requer aprovação",
  "O catálogo ainda está vazio.": "O catálogo ainda está vazio.",
  "Cadastre serviços e ofertas na aba Catálogo.": "Registe serviços e ofertas no separador Catálogo.",
  "Confirme a solução": "Confirme a solução",
  "Aguardando você": "A aguardar a sua resposta",
  "Você ainda não abriu chamados. Escolha um item do catálogo ao lado.": "Ainda não abriu pedidos. Escolha um item do catálogo.",
  "Nenhum artigo encontrado. Escolha “Relatar um problema” ou um item do catálogo.": "Não foram encontrados artigos. Escolha «Comunicar um problema» ou um item do catálogo.",
  "Desde quando, o que você tentou, mensagem de erro…": "Desde quando, o que tentou, mensagem de erro…",
  "Informações que ajudam a atender": "Informações que ajudam a prestar assistência",
  "Não apague o e-mail ou arquivo suspeito e não clique em mais nada. A equipe de segurança vai analisar.": "Não elimine o e-mail ou ficheiro suspeito nem clique em mais nada. A equipa de segurança irá analisar.",
  "Só a mim": "Apenas a mim",
  "Minha equipe ou área": "A minha equipa ou área",
  "Qual a urgência?": "Qual é a urgência?",
  "Serviço ou produto afetado": "Serviço ou produto afetado",
  "Não sei": "Não sei",
  "Atribuídos a mim": "Atribuídos a mim",
  "Aguardando minha aprovação": "A aguardar a minha aprovação",
  "Todos abertos": "Todos abertos",
  "Serviço:": "Serviço:",
  "Identificação por tendência: nenhum grupo com": "Deteção de tendências: nenhum grupo com",
  "ou mais incidentes sem problema ligado nos últimos": "ou mais incidentes sem problema associado nos últimos",
  "dias.": "dias.",
  "Tendência de incidentes recorrentes": "Tendência de incidentes recorrentes",
  "dias, sem problema ligado):": "dias, sem problema associado):",
  "Identificado por tendência:": "Identificado por tendência:",
  "Mês anterior": "Mês anterior",
  "Próximo mês": "Mês seguinte",
  "sáb": "sáb",
  "Sem grupo": "Sem grupo",
  "Opções do quadro": "Opções do quadro",
  "Transição não permitida:": "Transição não permitida:",
  "serviço": "serviço",
  "aprovação": "aprovação",
  "Gerenciamento de catálogo de serviço": "Gestão do catálogo de serviços",
  "Serviços e produtos digitais (ITIL 5) com suas ofertas: o que o solicitante pode pedir ou relatar no portal, com formulário, aprovação, tarefas de cumprimento e grupo de suporte.": "Serviços e produtos digitais (ITIL 5) com as suas ofertas: o que o requerente pode pedir ou comunicar no portal, com formulário, aprovação, tarefas de execução e grupo de suporte.",
  "Nova categoria": "Nova categoria",
  "Grupo de suporte": "Grupo de suporte",
  "Em operação": "Em operação",
  "As ofertas ligadas continuam e passam para “Ofertas gerais”.": "As ofertas associadas são mantidas e passam para «Ofertas gerais».",
  "Oferta do catálogo": "Oferta do catálogo",
  "Requisição de serviço": "Pedido de serviço",
  "Serviço ou produto": "Serviço ou produto",
  "Sem aprovadores, aprova quem for gestor da central.": "Sem aprovadores definidos, um gestor da central pode aprovar.",
  "Campos do formulário": "Campos do formulário",
  "(uma por linha: id-do-grupo: título · grupos:": "(uma por linha: id-do-grupo: título · grupos:",
  "Buscar artigos": "Pesquisar artigos",
  "visualizações ·": "visualizações ·",
  "Nenhum artigo. Publique soluções de contorno e respostas frequentes para o portal sugerir ao abrir chamado.": "Ainda não há artigos. Publique soluções temporárias e respostas frequentes para sugerir ao abrir pedidos.",
  "Não resolveu": "Não resolveu",
  "Editar artigo": "Editar artigo",
  "Novo artigo": "Novo artigo",
  "Conteúdo": "Conteúdo",
  "Serviço/produto": "Serviço/produto",
  "Aplicação": "Aplicação",
  "conecta com": "liga a",
  "Sem sinal": "Sem sinal",
  "CMDB ligado a servidores, bancos e serviços (AWS, Azure e on-premise)": "CMDB ligada a servidores, bases de dados e serviços (AWS, Azure e locais)",
  "Novo monitor": "Novo monitor",
  "min ou mais · e-mails dentro do limite diário da central.": "min ou mais · e-mails dentro do limite diário da central.",
  "Último sinal": "Último sinal",
  "Ligue um item do CMDB a um monitor. Quando ele cair ou passar do limite, a central abre o incidente sozinha, liga o SLA e avisa o grupo responsável.": "Ligue um item de configuração a um monitor. Se falhar ou ultrapassar um limite, a central abre um incidente, inicia o SLA e avisa o grupo responsável.",
  "Guia de instalação do agente e das integrações com AWS e Azure": "Guia de instalação do agente e das integrações com AWS e Azure",
  "Cadastre primeiro o item de configuração no CMDB.": "Registe primeiro o item de configuração na CMDB.",
  "· último sinal": "· último sinal",
  "Grupo que recebe o incidente": "Grupo que recebe o incidente",
  "Central de serviço (padrão)": "Central de serviço (predefinida)",
  "Limites que geram alerta (%)": "Limites que geram alertas (%)",
  "Criar e instalar": "Criar e instalar",
  "monitores por central.": "monitores por central.",
  "monitores HTTP por central.": "monitores HTTP por central.",
  "Informe uma URL que comece com http:// ou https://": "Introduza um URL que comece por http:// ou https://",
  "Excluir monitor": "Eliminar monitor",
  "O monitor para de receber sinais (o agente instalado passa a ser recusado). Os incidentes já abertos continuam na fila.": "O monitor deixa de receber sinais (o agente instalado é recusado). Os incidentes já abertos mantêm-se na fila.",
  "O token atual deixa de valer: o agente ou o webhook já instalado precisa ser atualizado com o novo comando.": "O token atual deixa de ser válido: atualize o agente ou webhook instalado com o novo comando.",
  "Endpoint HTTPS para a assinatura do SNS (o tópico do alarme do CloudWatch)": "Endpoint HTTPS para a subscrição SNS (tópico de alarme do CloudWatch)",
  "min (status, tempo de resposta e certificado SSL). Não precisa instalar nada.": "min (estado, tempo de resposta e certificado SSL). Não requer instalação.",
  "por segurança, o token aparece só desta vez (guardamos apenas o código de verificação). Se perder, gere um novo.": "por segurança, o token só é apresentado uma vez (guardamos apenas o código de verificação). Se o perder, gere outro.",
  "guia de instalação": "guia de instalação",
  "Selecione o texto e copie com Ctrl+C": "Selecione o texto e copie com Ctrl+C",
  "Gerenciamento de configuração de serviço": "Gestão da configuração do serviço",
  "Item de configuração": "Item de configuração",
  "Cadastre os itens de configuração (sistemas, servidores, equipamentos) e ligue-os a incidentes, problemas e mudanças.": "Registe os itens de configuração (sistemas, servidores, equipamentos) e associe-os a incidentes, problemas e alterações.",
  "Novo item de configuração": "Novo item de configuração",
  "Crítica (P1)": "Crítica (P1)",
  "Média (P3)": "Média (P3)",
  "Observações": "Observações",
  "Cadastre pelo menos dois itens de configuração.": "Registe pelo menos dois itens de configuração.",
  "Novo relacionamento": "Nova relação",
  "Relação": "Relação",
  "Sem serviço": "Sem serviço",
  "Chamados no período": "Pedidos no período",
  "SLA de resolução cumprido": "SLA de resolução cumprido",
  "tempo médio de resolução": "tempo médio de resolução",
  "Satisfação (experiência)": "Satisfação (experiência)",
  "Sugestões da IA aceitas": "Sugestões da IA aceites",
  "sugestões": "sugestões",
  "Por serviço": "Por serviço",
  "Nenhum problema com incidentes ligados.": "Não há problemas com incidentes associados.",
  "Aberto em": "Aberto em",
  "SLA resolução": "SLA de resolução",
  "Código de encerramento": "Código de fecho",
  "Resolvido com solução definitiva": "Resolvido com solução definitiva",
  "Resolvido com solução de contorno": "Resolvido com solução temporária",
  "Resolvido pelo próprio solicitante": "Resolvido pelo próprio requerente",
  "Sem reprodução / não confirmado": "Não reproduzido / não confirmado",
  "Solução (o solicitante recebe este texto)": "Solução (o requerente recebe este texto)",
  "ITIL: um erro conhecido é um problema com causa identificada e solução de contorno documentada.": "ITIL: um erro conhecido é um problema com causa identificada e solução temporária documentada.",
  "Solução de contorno": "Solução temporária",
  "Transição não permitida": "Transição não permitida",
  "Faltam aprovações da autoridade de mudança (": "Faltam aprovações da autoridade de alterações (",
  "Defina os aprovadores (CAB) ou peça a um gestor.": "Defina os aprovadores (CAB) ou peça a um gestor.",
  "Defina a janela de implementação antes de agendar.": "Defina a janela de implementação antes de agendar.",
  "Preencha a revisão pós-implementação (PIR) na ficha.": "Preencha a revisão pós-implementação (PIR) na ficha.",
  "Mudança padrão é pré-aprovada: vá direto para Agendada.": "Uma alteração padrão está pré-aprovada: avance para Agendada.",
  "Solução:": "Solução:",
  "Todas as tarefas de cumprimento foram concluídas.": "Todas as tarefas de execução estão concluídas.",
  "incidente(s) ligado(s) a este problema ainda estão abertos. Resolver todos com a solução definitiva?": "incidentes associados a este problema ainda estão abertos. Resolver todos com a solução definitiva?",
  "Resolvido pela solução definitiva do problema": "Resolvido pela solução definitiva do problema",
  "Tipo de mudança": "Tipo de alteração",
  "Urgência": "Urgência",
  "Ideia ou sugestão": "Ideia ou sugestão",
  "Pesquisa de satisfação": "Inquérito de satisfação",
  "Sem mensagens ainda.": "Ainda não há mensagens.",
  "A equipe precisa de uma informação sua. Responda abaixo para o atendimento continuar.": "A equipa precisa de mais informação. Responda abaixo para continuar o atendimento.",
  "Seu pedido está aguardando aprovação.": "O seu pedido aguarda aprovação.",
  "Confirmar solução": "Confirmar solução",
  "Ainda não resolveu": "Ainda não está resolvido",
  "Sua avaliação:": "A sua avaliação:",
  "Item do catálogo": "Item do catálogo",
  "Escreva uma mensagem para a equipe": "Escreva uma mensagem à equipa",
  "Solicitante confirmou a solução": "O requerente confirmou a solução",
  "Conte o que ainda não funciona e clique de novo.": "Descreva o que ainda não funciona e clique novamente.",
  "Obrigado pela avaliação!": "Obrigado pela sua avaliação!",
  "por e-mail": "por e-mail",
  "Impacto × urgência": "Impacto × urgência",
  "Solução": "Solução",
  "responsável": "responsável",
  "vínculo": "ligação",
  "Escalonar (hierárquico)": "Escalar para a gestão",
  "por": "por",
  "Solução de contorno:": "Solução temporária:",
  "Criar problema": "Criar problema",
  "Comunicação do incidente grave": "Comunicação do incidente grave",
  "Atualizações para partes interessadas (mostradas ao solicitante e enviadas por e-mail).": "Atualizações para as partes interessadas (apresentadas ao requerente e enviadas por e-mail).",
  "Nova atualização": "Nova atualização",
  "IA: resumir para comunicação": "IA: resumir para comunicação",
  "Cumprimento da requisição": "Execução do pedido",
  "Sem tarefas. Elas são criadas a partir da oferta quando o cumprimento começa.": "Sem tarefas. São criadas a partir da oferta quando começa a execução.",
  "Identificado por tendência de incidentes.": "Identificado por uma tendência de incidentes.",
  "Mudanças para a solução definitiva": "Alterações para a solução definitiva",
  "Criar mudança": "Criar alteração",
  "Responda a avaliação": "Responda à avaliação",
  "Avaliação de risco": "Avaliação de risco",
  "Plano de implementação": "Plano de implementação",
  "Revisão pós-implementação (PIR)": "Revisão pós-implementação (PIR)",
  "dias)": "dias)",
  "Resposta a incidente de segurança (SOC)": "Resposta a incidentes de segurança (SOC)",
  "Tática (MITRE ATT&CK)": "Tática (MITRE ATT&CK)",
  "Origem da detecção": "Origem da deteção",
  "EDR / antivírus": "EDR / antivírus",
  "Inteligência de ameaças": "Informação sobre ameaças",
  "IPs, domínios, hashes, remetentes…": "IPs, domínios, hashes, remetentes…",
  "Ações de contenção e erradicação": "Ações de contenção e erradicação",
  "Comunicação à ANPD enviada": "Comunicação à ANPD enviada",
  "Complemento enviado à ANPD": "Complemento enviado à ANPD",
  "Resolução CD/ANPD nº 15/2024: 3 dias úteis a partir da ciência (6 para agente de pequeno porte); complemento em até 20 dias úteis. Feriados não são descontados.": "Resolução CD/ANPD n.º 15/2024: 3 dias úteis a partir do conhecimento (6 para agentes de pequena dimensão); complemento em até 20 dias úteis. Os feriados não são descontados.",
  "Criar problema (causa raiz)": "Criar problema (causa raiz)",
  "Registro de melhoria (melhoria contínua)": "Registo de melhoria (melhoria contínua)",
  "Benefício esperado": "Benefício esperado",
  "Mudança padrão: pré-aprovada pelo modelo, não passa pela autoridade de mudança.": "Alteração padrão: pré-aprovada pelo modelo; não requer aprovação da autoridade de alterações.",
  "Autoridade de mudança emergencial": "Autoridade de alterações de emergência",
  "Autoridade de mudança (CAB)": "Autoridade de alterações (CAB)",
  "Aprovação": "Aprovação",
  "basta uma aprovação": "basta uma aprovação",
  "Comentário (opcional)": "Comentário (opcional)",
  "Rejeitado na aprovação": "Rejeitado na aprovação",
  "Ainda não está em nenhum planejamento.": "Ainda não está em nenhum planeamento.",
  "Nenhum planejamento conectado. Um gestor conecta em Configurações.": "Não há planeamentos ligados. Um gestor pode ligá-los nas Definições.",
  "Levar para o planejamento": "Levar para o planeamento",
  "Aberto a partir de": "Aberto a partir de",
  "Solução definitiva –": "Solução definitiva –",
  "Mudança para eliminar a causa do problema": "Alteração para eliminar a causa do problema",
  "O fim da janela não pode ser antes do início.": "O fim da janela não pode ser anterior ao início.",
  "O registro, a conversa e o histórico serão apagados. Prefira encerrar ou cancelar para manter o histórico.": "O registo, a conversa e o histórico serão eliminados. Prefira fechar ou cancelar para manter o histórico.",
  "aberto disponível.": "aberto disponível.",
  "Passa o registro para um grupo com mais conhecimento técnico.": "Transfere o registo para um grupo com mais conhecimento técnico.",
  "Novo grupo": "Novo grupo",
  "Escalonamento funcional para": "Escalonamento funcional para",
  "Escalonado para": "Escalado para",
  "Escalonamento hierárquico": "Escalonamento hierárquico",
  "Avisa a gestão (líder do grupo": "Avisa a gestão (líder do grupo",
  "e gestores da central) para decidir prioridade, recursos ou comunicação.": "e gestores da central) para decidir a prioridade, os recursos ou a comunicação.",
  "gestão": "gestão",
  "Hierárquico:": "Hierárquico:",
  "Escalonamento hierárquico:": "Escalonamento hierárquico:",
  "Gestão avisada": "Gestão avisada",
  "Atualização do incidente grave": "Atualização do incidente grave",
  "Texto para as partes interessadas": "Texto para as partes interessadas",
  "Mostrar também na conversa com o solicitante": "Mostrar também na conversa com o requerente",
  "Atualização:": "Atualização:",
  "· concluído no planejamento": "· concluído no planeamento",
  "Sem acesso aos planejamentos conectados.": "Sem acesso aos planeamentos ligados.",
  "para o planejamento": "para o planeamento",
  "Tipo de item": "Tipo de item",
  "com o status do ITSM e um link de volta para este registro.": "com o estado do ITSM e uma ligação para este registo.",
  "A IA está desligada nesta central (Configurações).": "A IA está desativada nesta central (Definições).",
  "Serviços:": "Serviços:",
  "Sugerido por IA – a decisão é sua e fica registrada.": "Sugerido por IA — a decisão é sua e fica registada.",
  "Por quê": "Porquê",
  "Solução de contorno conhecida:": "Solução temporária conhecida:",
  "A IA não devolveu sugestão.": "A IA não devolveu uma sugestão.",
  "Sugerido por IA – revise antes de enviar": "Sugerido por IA — reveja antes de enviar",
  "A IA não devolveu resumo.": "A IA não devolveu um resumo.",
  "SLAs do SOC – incidentes de segurança": "SLAs do SOC — incidentes de segurança",
  "Por severidade, em minutos. A área SOC usa calendário 24×7 por padrão.": "Por gravidade, em minutos. A área SOC usa um calendário 24×7 por predefinição.",
  "Contenção (min)": "Contenção (min)",
  "Resolução (min)": "Resolução (min)",
  "Salvar SLAs do SOC": "Guardar SLAs do SOC",
  "Carregar parametrização pelo Excel": "Carregar parametrização a partir do Excel",
  "Calendários": "Calendários",
  "Áreas de atendimento": "Áreas de atendimento",
  "Cada área vem de um modelo com grupos, categorias, serviços, ofertas do portal, calendário e SLAs. Depois de criada, tudo pode ser editado no Catálogo, em Grupos e em SLAs.": "Cada área parte de um modelo com grupos, categorias, serviços, ofertas, calendário e SLAs. Após a criação, pode editá-los no Catálogo, em Grupos e em SLAs.",
  "Calendário": "Calendário",
  "E-mail para abrir chamados": "E-mail para abrir pedidos",
  "Horário comercial": "Horário de expediente",
  "Nenhuma área ainda: os registros ficam em “Geral”.": "Ainda não há áreas: os registos ficam em «Geral».",
  "Nome (opcional, ex.: TI – Filial Sul)": "Nome (opcional, p. ex., TI — Delegação Sul)",
  "Adicionar área": "Adicionar área",
  "Domínios da empresa e Office 365": "Domínios da empresa e Office 365",
  "Quem entrar com e-mail de um domínio cadastrado pode se juntar à central como solicitante, sem convite individual. Combine com o login da Microsoft para os usuários do Office 365.": "Quem entrar com um domínio registado pode aderir como requerente sem convite individual. Combine com o início de sessão Microsoft para utilizadores do Office 365.",
  "Adicionar domínio": "Adicionar domínio",
  "Login com Microsoft ativo.": "Início de sessão com Microsoft ativo.",
  "Os usuários do Office 365 entram com “Entrar com Microsoft” e confirmam o e-mail uma única vez.": "Os utilizadores do Office 365 escolhem «Entrar com Microsoft» e confirmam o e-mail uma única vez.",
  "Login com Microsoft (Office 365): aguardando configuração.": "Início de sessão Microsoft (Office 365): a aguardar configuração.",
  "Passos: 1) registrar o aplicativo no Microsoft Entra (portal.azure.com) com a URL de retorno do Firebase; 2) ativar o provedor Microsoft no Firebase Authentication com o ID e o segredo do aplicativo; 3) ligar": "Passos: 1) registar a aplicação no Microsoft Entra (portal.azure.com) com o URL de retorno Firebase; 2) ativar o fornecedor Microsoft no Firebase Authentication com o ID e o segredo; 3) ativar",
  "em config.js (e, se quiser só uma empresa, o tenant em": "em config.js (e, para limitar a uma empresa, o tenant em",
  "Receber chamados por e-mail": "Receber pedidos por e-mail",
  "Cada e-mail novo vira um chamado (na área SOC, incidente de segurança) e recebe uma confirmação com o número. Respostas com [INC-0001] no assunto viram comentários. No Office 365, crie uma regra que redireciona a caixa de suporte (ex.: suporte@empresa.com.br) para o endereço da área.": "Cada novo e-mail cria um pedido (incidente de segurança no SOC) e recebe uma confirmação numerada. Respostas com [INC-0001] no assunto criam comentários. No Office 365, redirecione a caixa de suporte para o endereço da área.",
  "Quem pode abrir chamado por e-mail": "Quem pode abrir pedidos por e-mail",
  "Só pessoas da central": "Apenas membros da central",
  "Pessoas da central e dos domínios cadastrados": "Membros da central e domínios registados",
  "Última leitura da caixa:": "Última leitura da caixa:",
  "ainda não houve (o leitor de e-mails precisa ser ativado no notificador da plataforma)": "ainda não ocorreu (ative o leitor de e-mails no notificador da plataforma)",
  "Área criada com grupos, catálogo e calendário do modelo": "Área criada com os grupos, catálogo e calendário do modelo",
  "Calendário da área atualizado": "Calendário da área atualizado",
  "Remover área": "Remover área",
  "A área sai da lista e das ofertas do portal.": "A área é removida da lista e das ofertas do portal.",
  "Grupos, serviços e categorias da área são mantidos.": "Os grupos, serviços e categorias da área são mantidos.",
  "Domínio inválido": "Domínio inválido",
  "Use o domínio da empresa, não um provedor de e-mail público.": "Use o domínio da empresa, não um fornecedor público de e-mail.",
  "Recebimento por e-mail salvo": "Receção por e-mail guardada",
  "CSV fora do modelo: faltam as colunas Prioridade e Resolução. Baixe o modelo CSV de SLAs.": "CSV fora do modelo: faltam as colunas Prioridade e Resolução. Transfira o modelo CSV de SLAs.",
  "Digital Agile Technology. Todos os direitos reservados. Uso exclusivo de clientes do": "Digital Agile Technology. Todos os direitos reservados. Uso exclusivo de clientes de",
  "Padrão": "Predefinição",
  ": Tipo deve ser Incidente ou SOC.": ": o tipo deve ser Incidente ou SOC.",
  "Áreas, linha": "Áreas, linha",
  "” não existe (use TI, Infraestrutura, SOC, RH, Facilities, Financeiro ou Jurídico).": "» não existe (use TI, Infraestrutura, SOC, RH, Facilities, Financeiro ou Jurídico).",
  "Nova área:": "Nova área:",
  ": área “": ": área «",
  "” não encontrada (cadastre na aba Áreas).": "» não encontrada (registe-a no separador Áreas).",
  ": prioridade/severidade inválida.": ": prioridade/gravidade inválida.",
  ": prazos precisam ser números maiores que zero.": ": os prazos devem ser números superiores a zero.",
  ": 1ª resposta maior que a resolução.": ": a primeira resposta excede a resolução.",
  ": serviço “": ": serviço «",
  "” não está no catálogo.": "» não está no catálogo.",
  "SLA de incidentes e requisições": "SLA de incidentes e pedidos",
  "padrão(ões) e": "predefinições e",
  "política(s) por área ou serviço": "políticas por área ou serviço",
  "Usuários, linha": "Usuários, linha",
  ": e-mail inválido.": ": e-mail inválido.",
  "” não existe.": "» não existe.",
  "usuário(s) cadastrados ou atualizados": "utilizadores registados ou atualizados",
  "Nenhuma aba reconhecida. Use o modelo (abas Áreas, SLA Incidentes, SLA SOC, Calendários, Usuários).": "Nenhum separador reconhecido. Use o modelo (Áreas, SLA Incidentes, SLA SOC, Calendários, Usuários).",
  "problema(s) – essas linhas serão ignoradas:": "problemas — estas linhas serão ignoradas:",
  "Parametrização aplicada.": "Parametrização aplicada.",
  "Só gestores da central alteram as configurações.": "Apenas os gestores da central podem alterar as definições.",
  "Usuários e acesso": "Utilizadores e acesso",
  "SLAs e calendários": "SLAs e calendários",
  "Mudanças (CAB)": "Alterações (CAB)",
  "Conexões": "Ligações",
  "Só ITIL 4 (cadeia de valor de serviço)": "Apenas ITIL 4 (cadeia de valor do serviço)",
  "Só ITIL 5 (ciclo de vida de produtos e serviços)": "Apenas ITIL 5 (ciclo de vida de produtos e serviços)",
  "Regra de aprovação": "Regra de aprovação",
  "Todos os aprovadores": "Todos os aprovadores",
  "Pessoas e papéis": "Pessoas e funções",
  "Agentes atendem e veem tudo; solicitantes só abrem e acompanham os próprios chamados. Membros dos workspaces conectados entram como solicitantes.": "Os agentes atendem e veem tudo; os requerentes só abrem e acompanham os seus próprios pedidos. Os membros dos espaços ligados entram como requerentes.",
  "Usados na atribuição, nas raias do quadro, no escalonamento funcional e nos OLAs (prazos internos por grupo).": "Usados na atribuição, nas faixas do quadro, no escalonamento funcional e nos OLAs (prazos internos por grupo).",
  "Líder": "Líder",
  "Novo grupo (ex.: Redes)": "Novo grupo (p. ex., Redes)",
  "Adicionar grupo": "Adicionar grupo",
  "Prioridade: impacto × urgência": "Prioridade: impacto × urgência",
  "Impacto ↓ / Urgência →": "Impacto ↓ / Urgência →",
  "Salvar matriz": "Guardar matriz",
  "Níveis de serviço (SLA) – incidentes e requisições": "Níveis de serviço (SLA) — incidentes e pedidos",
  "Fuso: Brasília (UTC−3). O relógio pausa em “Aguardando cliente” e “Aguardando aprovação”.": "Fuso: Brasília (UTC−3). O relógio pausa em «A aguardar o cliente» e «A aguardar aprovação».",
  "Salvar SLAs": "Guardar SLAs",
  "Política": "Política",
  "todos os serviços": "todos os serviços",
  "· área": "· área",
  "· contenção": "· contenção",
  "· resolução": "· resolução",
  "Nome (ex.: Ouro)": "Nome (p. ex., Ouro)",
  "Incidente / requisição": "Incidente / pedido",
  "SOC (segurança)": "SOC (segurança)",
  "contenção (SOC)": "contenção (SOC)",
  "resolução": "resolução",
  "Autoridade de mudança": "Autoridade de alterações",
  "CAB (mudanças normais)": "CAB (alterações normais)",
  "Membros dos workspaces conectados podem abrir chamados como solicitantes, e a central aparece como atalho no workspace. Conectar exige ser dono do workspace.": "Os membros dos espaços ligados podem abrir pedidos; a central surge como atalho. A ligação requer ser proprietário do espaço.",
  "Problemas, mudanças e melhorias podem virar itens destes planejamentos; mudanças aprovadas aparecem como marcos no roadmap.": "Problemas, alterações e melhorias podem tornar-se itens de planeamento; alterações aprovadas aparecem como marcos no roadmap.",
  "Excluir central": "Eliminar central",
  "Apaga todos os registros, catálogo, base de conhecimento e CMDB desta central.": "Elimina todos os registos, catálogo, base de conhecimento e CMDB desta central.",
  "Pessoa adicionada. Ela entra pelo link da central com este e-mail.": "Pessoa adicionada. Entra pela ligação da central com este e-mail.",
  "Grupo salvo": "Grupo guardado",
  "Matriz salva": "Matriz guardada",
  "SLAs salvos (valem para os novos chamados e mudanças de prioridade)": "SLAs guardados (aplicam-se a novos pedidos e alterações de prioridade)",
  "A 1ª resposta precisa ser menor que a resolução.": "A primeira resposta deve ser inferior à resolução.",
  "Informe o prazo de contenção da política do SOC.": "Introduza o prazo de contenção da política SOC.",
  "Política adicionada": "Política adicionada",
  "Autoridade de mudança salva": "Autoridade de alterações guardada",
  "workspace da licença": "espaço de trabalho da licença",
  "conectado por outro dono": "ligado por outro proprietário",
  "Nenhum planejamento nos workspaces da central. Crie um em Meus quadros → Novo planejamento (há modelos de Service management).": "Não há planeamentos nos espaços da central. Crie um em Os meus quadros → Novo planeamento (há modelos de gestão de serviços).",
  "Nada para sincronizar": "Nada para sincronizar",
  "Pessoas sincronizadas": "Pessoas sincronizadas",
  "Excluir central de serviços": "Eliminar central de serviços",
  "Digite o nome da central para confirmar:": "Introduza o nome da central para confirmar:",
  "Excluir definitivamente": "Eliminar definitivamente",
  "Como funciona a central de serviços": "Como funciona a central de serviços",
  "O módulo segue o": "O módulo segue o",
  "ITIL (Versão 5)": "ITIL (Versão 5)",
  "Princípios orientadores": "Princípios orientadores",
  "Práticas nesta versão": "Práticas nesta versão",
  "Central de serviço:": "Central de serviço:",
  "portal do solicitante (catálogo, “Meus chamados”) e console do agente (filas, quadros).": "portal do requerente (catálogo, «Os meus pedidos») e consola do agente (filas, quadros).",
  "prioridade por impacto × urgência (P1–P4), grupos, escalonamento funcional e hierárquico, incidente grave com comunicação.": "prioridade por impacto × urgência (P1–P4), grupos, escalonamento funcional e hierárquico e comunicação de incidentes graves.",
  "Requisição de serviço:": "Pedido de serviço:",
  "ofertas do catálogo com formulário, aprovação e tarefas de cumprimento.": "ofertas do catálogo com formulário, aprovação e tarefas de execução.",
  "abertura manual ou por tendência, controle de problema, erro conhecido e solução de contorno.": "abertura manual ou por tendência, controlo de problemas, erros conhecidos e soluções temporárias.",
  "Habilitação de mudança:": "Capacitação de alterações:",
  "padrão, normal e emergencial; avaliação de risco, CAB, calendário e revisão pós-implementação.": "padrão, normal e de emergência; avaliação de risco, CAB, calendário e revisão pós-implementação.",
  "Nível de serviço:": "Nível de serviço:",
  "SLAs de 1ª resposta e resolução, pausa em “Aguardando cliente”, verde/amarelo/vermelho e OLAs por grupo.": "SLAs de primeira resposta e resolução, pausa em «A aguardar o cliente», verde/amarelo/vermelho e OLAs por grupo.",
  "Catálogo, conhecimento e CMDB:": "Catálogo, conhecimento e CMDB:",
  "serviços e produtos digitais, artigos sugeridos ao abrir chamado, itens de configuração e impacto.": "serviços e produtos digitais, artigos sugeridos ao abrir pedidos, itens de configuração e impacto.",
  "Melhoria contínua:": "Melhoria contínua:",
  "Revise o catálogo e os grupos de suporte.": "Reveja o catálogo e os grupos de suporte.",
  "Ajuste matriz de prioridade, SLAs e calendário em Configurações.": "Ajuste a matriz de prioridade, os SLAs e o calendário nas Definições.",
  "Conecte workspaces (solicitantes) e planejamentos (problemas, mudanças e melhorias viram itens).": "Ligue espaços de trabalho (requerentes) e planeamentos (problemas, alterações e melhorias tornam-se itens).",
  "Compartilhe o link da central: quem não é agente vê o portal.": "Partilhe a ligação da central: quem não é agente vê o portal.",
  "Guia do agente de Monitoramento · CM Collaborator": "Guia do agente de monitorização · CM Collaborator",
  "ITSM · Monitoramento": "ITSM · Monitorização",
  "Guia de instalação do agente e das integrações": "Guia de instalação do agente e das integrações",
  "Servidores e bancos de dados on-premise, na AWS e na Azure ligados ao CMDB: se algo cair ou passar do limite, a central abre o incidente sozinha, liga o SLA e avisa a equipe.": "Servidores e bases de dados locais, AWS e Azure ligados à CMDB: uma falha ou limite ultrapassado abre um incidente, inicia o SLA e avisa a equipa.",
  "Antes de começar": "Antes de começar",
  "No ITSM, cadastre o servidor ou banco no": "No ITSM, registe o servidor ou base de dados na",
  "e escolha a": "e escolha a",
  "criticidade": "criticidade",
  "(ela define a prioridade do incidente automático: Crítica = P1, Alta = P2, Média = P3, Baixa = P4).": "(define a prioridade automática: Crítica = P1, Alta = P2, Média = P3, Baixa = P4).",
  "Abra a aba": "Abra o separador",
  ", escolha o item do CMDB e o tipo. Ao salvar, a central mostra o comando de instalação com um token único.": ", escolha o item da CMDB e o tipo. Ao guardar, é apresentado o comando de instalação com um token único.",
  "Copie o comando na hora:": "Copie o comando de imediato:",
  "por segurança, o token aparece uma vez só. Se perder, abra o monitor e use": "por segurança, o token só é apresentado uma vez. Se o perder, abra o monitor e use",
  "O agente só faz conexões de": "O agente apenas estabelece ligações de",
  "saída por HTTPS": "saída por HTTPS",
  "(porta 443) para": "(porta 443) para",
  ". Não é preciso abrir portas nem liberar acesso de fora. Nenhuma senha de banco ou credencial de nuvem é enviada à plataforma.": ". Não são necessárias portas de entrada nem acesso externo. Não são enviadas palavras-passe de bases de dados ou credenciais de nuvem à plataforma.",
  "Requisitos:": "Requisitos:",
  "e acesso de root. Funciona em servidores físicos, VMs e instâncias EC2.": "e acesso root. Funciona em servidores físicos, VMs e instâncias EC2.",
  "Opções (no fim do comando):": "Opções (no fim do comando):",
  "– testa se o banco ou serviço responde na porta (PostgreSQL, MySQL, SQL Server etc.).": "— verifica se a base de dados ou serviço responde na porta (PostgreSQL, MySQL, SQL Server, etc.).",
  "– confere se o serviço do systemd está ativo.": "— verifica se o serviço systemd está ativo.",
  "– envio a cada 10 min (mínimo 5).": "— envio a cada 10 min (mínimo 5).",
  "O que é instalado": "O que é instalado",
  "(o agente) e": "(o agente) e",
  "(token, só root lê).": "(token, apenas root pode ler).",
  "Agendamento:": "Agendamento:",
  "do systemd (ou": "do systemd (ou",
  "Testar e remover": "Testar e remover",
  "Windows Server (2016 ou mais novo)": "Windows Server (2016 ou posterior)",
  "Abra o": "Abra o",
  "PowerShell como Administrador": "PowerShell como Administrador",
  "e cole o comando da aba Monitoramento:": "e cole o comando do separador Monitorização:",
  "Opções:": "Opções:",
  "Instala em": "Instala em",
  "(acesso só de SYSTEM e Administradores) e cria a tarefa agendada": "(acesso apenas a SYSTEM e Administradores) e cria a tarefa agendada",
  ", que roda como SYSTEM.": ", que é executada como SYSTEM.",
  "AWS – alarmes do CloudWatch (RDS, EC2, ELB…)": "AWS — alarmes do CloudWatch (RDS, EC2, ELB…)",
  "No ITSM, crie um monitor do tipo": "No ITSM, crie um monitor do tipo",
  "e copie o": "e copie o",
  "No console da AWS →": "Na consola AWS →",
  "Tópicos": "Tópicos",
  "→ crie um tópico (ex.:": "→ crie um tópico (p. ex.,",
  "No tópico →": "No tópico →",
  "Criar assinatura": "Criar subscrição",
  "→ protocolo": "→ protocolo",
  "→ cole o endpoint. A central confirma a assinatura sozinha (aparece \"Assinatura do SNS confirmada\" nos eventos).": "→ cole o endpoint. A central confirma a subscrição automaticamente («Subscrição SNS confirmada» aparece nos eventos).",
  "No": "No",
  "Alarmes": "Alarmes",
  ", em cada alarme (ex.: CPU do RDS > 80%, StatusCheckFailed da EC2), escolha o tópico como ação para os estados": ", em cada alarme (p. ex., CPU RDS > 80%, EC2 StatusCheckFailed), escolha o tópico como ação para os estados",
  "Em alarme": "Em alarme",
  "e": "e",
  "Estado ALARM abre ou atualiza o incidente; OK normaliza e, se configurado, resolve.": "ALARM abre ou atualiza o incidente; OK normaliza e, se configurado, resolve.",
  "e copie a": "e copie a",
  "URI do webhook": "URI do webhook",
  "No portal da Azure →": "No portal Azure →",
  "Alertas": "Alertas",
  "Grupos de ações": "Grupos de ações",
  "Em": "Em",
  "Ações": "Ações",
  ", escolha": ", escolha",
  ", cole a URI e marque": ", cole o URI e ative",
  "Habilitar o esquema de alerta comum": "Ativar esquema de alertas comum",
  "Ligue o grupo de ações às regras de alerta (ex.: CPU da VM > 85%, DTU do Azure SQL > 90%).": "Ligue o grupo de ações às regras de alerta (p. ex., CPU VM > 85%, DTU Azure SQL > 90%).",
  "Severidade Sev0/Sev1 = fora do ar; Sev2 a Sev4 = degradado. \"Resolved\" normaliza.": "Gravidade Sev0/Sev1 = indisponível; Sev2 a Sev4 = degradado. «Resolved» normaliza.",
  "Sites e APIs (sem instalar nada)": "Sites e APIs (sem instalação)",
  "Monitor do tipo": "Monitor do tipo",
  ": a plataforma testa a URL a cada 10 min ou mais. Erro 5xx ou sem resposta = fora do ar; 4xx, lentidão acima do limite ou certificado SSL inválido = degradado.": ": a plataforma testa o URL a cada 10 min ou mais. 5xx ou sem resposta = indisponível; 4xx, latência excessiva ou certificado SSL inválido = degradado.",
  "Como o incidente é aberto": "Como é aberto o incidente",
  "Situação": "Situação",
  "O que a central faz": "O que faz a central",
  "Sem batimento por 3 intervalos": "Sem sinal durante 3 intervalos",
  "\"Sem sinal\"; abre o incidente na verificação seguinte.": "«Sem sinal»; abre o incidente na verificação seguinte.",
  "Fora do ar (HTTP, alarme AWS, Sev0/1 Azure)": "Indisponível (HTTP, alarme AWS, Azure Sev0/1)",
  "Abre o incidente no 2º sinal ruim seguido, para não disparar por um \"pisca-pisca\".": "Abre o incidente após 2 sinais de falha consecutivos para evitar flutuações breves.",
  "Limite de CPU, memória, disco ou check local": "Limite de CPU, memória, disco ou verificação local",
  "\"Degradado\"; abre o incidente no 3º sinal ruim seguido.": "«Degradado»; abre o incidente após 3 sinais de falha consecutivos.",
  "Problema continua": "O problema mantém-se",
  "Mantém um incidente por monitor e registra as mudanças como comentários.": "Mantém um incidente por monitor e regista as alterações como comentários.",
  "Voltou ao normal": "Regressou ao normal",
  "Comenta e, se o monitor estiver configurado assim, resolve o incidente sozinho.": "Adiciona um comentário e, se configurado, resolve o incidente automaticamente.",
  "Mudança aprovada ou agendada, com janela em andamento e o mesmo IC": "Alteração aprovada ou agendada, com janela ativa e o mesmo IC",
  "Não abre incidente (janela de manutenção).": "Não abre incidente (janela de manutenção).",
  "O incidente sai com a prioridade da criticidade do IC, o SLA da central e e-mail para o grupo escolhido no monitor (dentro do limite diário de e-mails da central).": "O incidente usa a prioridade da criticidade do IC e o SLA da central e avisa por e-mail o grupo escolhido (dentro do limite diário da central).",
  "Limites do piloto": "Limites do piloto",
  "Até": "Até",
  "10 monitores por central": "10 monitores por central",
  "(até 5 de HTTP).": "(até 5 HTTP).",
  "Agente a cada": "Agente a cada",
  "ou mais; HTTP a cada": "ou mais; HTTP a cada",
  "ou mais; no máximo 1 batimento por minuto por monitor.": "ou mais; no máximo 1 sinal por minuto e por monitor.",
  "Eventos guardados por 7 dias (últimos 200 por central).": "Eventos guardados durante 7 dias (últimos 200 por central).",
  "© 2026 Digital Agile Technology · CM Collaborator. Uso exclusivo de clientes do CM Collaborator.": "© 2026 Digital Agile Technology · CM Collaborator. Uso exclusivo de clientes do CM Collaborator.",
  "Ativar avisos · CM Collaborator": "Ativar avisos · CM Collaborator",
  "Ativar avisos de novas inscrições": "Ativar avisos de novas inscrições",
  "Faça isto uma única vez:": "Faça isto uma única vez:",
  "Clique no botão abaixo.": "Clique no botão abaixo.",
  "Abra o e-mail da": "Abra o e-mail da",
  "que vai chegar e clique em": "que irá receber e clique em",
  "Pronto: a partir daí recebe um e-mail a cada nova inscrição no beta.": "A partir desse momento, recebe um e-mail por cada nova inscrição na versão beta.",
  "Ativar avisos por e-mail": "Ativar avisos por e-mail",
  "Lista": "Lista",
  "Incluir exemplos: um artigo de conhecimento e itens de configuração (CMDB)": "Incluir exemplos: um artigo e itens de configuração (CMDB)",
  "Abrir problema": "Abrir problema",
  "Exige aprovação antes do cumprimento": "Requer aprovação antes da execução",
  "Resolver o incidente sozinho quando normalizar": "Resolver automaticamente quando normalizar",
  "Pausar este monitor": "Colocar este monitor em pausa",
  "Copiar": "Copiar",
  "remover": "remover",
  "Nota interna": "Nota interna",
  "Incidente grave (major incident)": "Incidente grave",
  "desligar": "desativar",
  "Envolve desenvolvimento (Obter/construir · Construir)": "Envolve desenvolvimento (Obter/construir · Construir)",
  "Envolve compra ou fornecedor (ITIL 5 · Adquirir)": "Envolve compra ou fornecedor (ITIL 5 · Adquirir)",
  "Mostrar como marco no roadmap dos planejamentos conectados (quando aprovada)": "Mostrar como marco nos roadmaps dos planeamentos ligados (quando aprovada)",
  "Envolve dados pessoais com risco ou dano relevante aos titulares (LGPD)": "Envolve dados pessoais com risco ou dano relevante para os titulares (LGPD)",
  "Agente de pequeno porte (prazo em dobro)": "Agente de pequena dimensão (prazo em dobro)",
  "Responder ao remetente com o número do chamado": "Responder ao remetente com o número do pedido",
  "Receber e-mails nesta central": "Receber e-mails nesta central",
  "IA ligada (sugestões de categoria, prioridade, resposta e resumo de incidente grave)": "IA ativa (sugestões de categoria, prioridade, resposta e resumo de incidente grave)",
  "E-mails automáticos pela conta Digital Agile (chamado aberto, atribuído, comentário, resolvido, SLA, aprovação)": "E-mails automáticos da conta Digital Agile (abertura, atribuição, comentário, resolução, SLA, aprovação)",
  "Fechar resolvidos após (dias)": "Fechar resolvidos após (dias)",
  "Tendência: nº de incidentes": "Tendência: número de incidentes",
  "em quantos dias": "em quantos dias",
  "Nome da central": "Nome da central",
  "Nome da área": "Nome da área",
  "OLA de resolução do grupo (horas)": "OLA de resolução do grupo (horas)",
  "sem OLA": "sem OLA",
  "Políticas por área ou serviço (prevalecem sobre a tabela; serviço > área > padrão)": "Políticas por área ou serviço (prevalecem sobre a tabela; serviço > área > predefinição)",
  "Início": "Início",
  "Fim": "Fim",
  "minutos": "minutos",
  "triagem": "triagem",
  "resposta": "resposta",
  "Prazo": "Prazo",
  "Papel": "Função",
  "Origem": "Origem",
  "Pessoa": "Pessoa",
  "Buscar por chave, título ou solicitante": "Pesquisar por chave, título ou requerente",
  "(você)": "(utilizador atual)",
  "Exporte a lista de convocação": "Exporte a lista de convocatória",
  "Escolha uma empresa para consultar o plano.": "Selecione uma empresa para consultar o plano.",
  "Contexto do workspace": "Contexto do workspace",
  "Este workspace não está disponível no seu acesso de administração.": "Este workspace não está disponível no seu acesso de administração.",
  ". Antes de gravar, mostramos o que vai mudar. Para carregar só os SLAs, use o modelo CSV.": ". Antes de guardar, mostramos o que vai mudar. Para carregar apenas os SLA, utilize o modelo CSV.",
  "O serviço de IA está temporariamente sobrecarregado. Tente novamente daqui a pouco.": "O serviço de IA está temporariamente sobrecarregado. Tente novamente dentro de momentos."
};
  window.MB_ES = Object.assign(window.MB_ES || {}, {
  "For teams that deliver projects and also run the service: the planning shows the centre's incidents, SLA, problems and changes.": "Para equipos que entregan proyectos y también gestionan el servicio: la planificación muestra los incidentes, SLA, problemas y cambios de la central.",
  "Welcome to CM Collaborator!": "¡Te damos la bienvenida a CM Collaborator!",
  "Your access to the platform is active. You are not in a workspace, company or plan yet.": "Tu acceso a la plataforma está activo. Aún no perteneces a ningún espacio de trabajo, empresa o plan.",
  "Contact the administrator who invited you to be added to a workspace – or pick a template above to create your own.": "Contacta con el administrador que te invitó para que te añada a un espacio, o elige una plantilla para crear el tuyo.",
  "Contact the administrator who invited you": "Contacta con el administrador que te invitó",
  "to be added to a workspace, company or plan.": "para que te añada a un espacio de trabajo, empresa o plan.",
  "Watch the presentation": "Ver la presentación",
  "Watch the presentation of": "Ver la presentación de",
  "Project Manager": "Director de proyecto",
  "Product Owner": "Product Owner (PO)",
  "Developer / team": "Desarrollador / equipo",
  "Custom flow": "Flujo personalizado",
  "Your own columns and WIP limits": "Tus columnas y límites de WIP",
  "Column": "Columna",
  "Status / type": "Estado / tipo",
  "New column": "Nueva columna",
  "new · ": "nueva · ",
  "Move down": "Bajar",
  "Add column": "Añadir columna",
  "Access & workspaces": "Accesos y espacios de trabajo",
  "Modules & licences": "Módulos y licencias",
  "Accounts": "Cuentas",
  "Change": "Cambio",
  "All ": "Todos los ",
  " seats of the company are in use.": " puestos de la empresa están en uso.",
  "This company only invites e-mails @": "Esta empresa solo admite invitaciones a correos @",
  "Access granted: ": "Acceso concedido: ",
  "Role changed to ": "Rol cambiado a ",
  "access to ": "acceso a ",
  "period: ": "período: ",
  "To save: ": "Por guardar: ",
  "No changes yet": "Aún no hay cambios",
  "Saved: ": "Guardado: ",
  "Period chosen – tick a module to grant it": "Período elegido: marca un módulo para conceder acceso",
  "Period saved for ": "Período guardado para ",
  "module(s)": "módulos",
  "Invited ": "Invitado en ",
  "Active people per day": "Personas activas por día",
  "today": "hoy",
  "Collaboration (boards)": "Colaboración (tableros)",
  "Usage & adoption": "Uso y adopción",
  "Who is really using the platform, which modules and in which workspaces – to act before a licence is wasted.": "Quién utiliza la plataforma, qué módulos usa y en qué espacios de trabajo, para actuar antes de desaprovechar una licencia.",
  "signed in at least once": "iniciaron sesión al menos una vez",
  "Active in 7 days": "Activos en 7 días",
  "Active in 30 days": "Activos en 30 días",
  "Inactive > 30 days": "Inactivos más de 30 días",
  "Never signed in": "Nunca iniciaron sesión",
  "have access": "tienen acceso",
  "New in 30 days": "Nuevos en 30 días",
  "Active people per day · 30 days": "Personas activas por día · 30 días",
  "Adoption by module · 30 days": "Adopción por módulo · 30 días",
  "% of the people active in 30 days.": "% de las personas activas en 30 días.",
  "By workspace": "Por espacio de trabajo",
  "Active 30 d": "Activos 30 d",
  "Adoption": "Adopción",
  "Last activity": "Última actividad",
  "Inactive or never signed in": "Inactivos o sin inicio de sesión",
  "Last access": "Último acceso",
  "never": "nunca",
  "Everyone with access used the platform in the last 30 days.": "Todas las personas con acceso usaron la plataforma en los últimos 30 días.",
  "Usage is recorded from today on (one mark per person, day and module). Days before that only show the last sign-in.": "El uso se registra desde hoy (una marca por persona, día y módulo). Para los días anteriores solo se muestra el último acceso.",
  "Every administrative change – who did it, what, for whom and when. Kept for governance and can be exported.": "Cada cambio administrativo: quién lo hizo, qué cambió, para quién y cuándo. Se conserva para la gobernanza y se puede exportar.",
  "Search action, person, workspace…": "Buscar acción, persona o espacio de trabajo…",
  "Last 7 days": "Últimos 7 días",
  "Last 30 days": "Últimos 30 días",
  "Last 90 days": "Últimos 90 días",
  "Who": "Quién",
  "For": "Para",
  "field(s)": "campos",
  "Showing 400 – export the CSV for all.": "Se muestran 400; exporta el CSV para ver todos.",
  "Nothing matches the filters.": "No hay resultados para estos filtros.",
  "The audit trail starts with the next administrative change.": "El registro de auditoría comienza con el próximo cambio administrativo.",
  "Company admin": "Administrador de la empresa",
  "Billing admin": "Administrador de facturación",
  "Company name": "Nombre de la empresa",
  "Change plan": "Cambiar de plan",
  "Seats (people with access)": "Puestos (personas con acceso)",
  "Company admins": "Administradores de la empresa",
  "All seats are in use. To invite more people, add seats or upgrade the plan.": "Todos los puestos están en uso. Para invitar a más personas, añade puestos o mejora el plan.",
  "Owner: everything, including other owners. Company admin: people, workspaces and settings. Billing admin: sees plan and seats.": "Propietario: acceso completo, incluidos otros propietarios. Administrador de la empresa: personas, espacios de trabajo y configuración. Administrador de facturación: consulta el plan y los puestos.",
  "E-mail of the new admin": "Correo del nuevo administrador",
  "Add admin": "Añadir administrador",
  "Company workspaces": "Espacios de trabajo de la empresa",
  "The administrative workspace and its child workspaces. People invited in any of them use the company's seats.": "El espacio de trabajo principal y los asociados. Las personas invitadas a cualquiera de ellos utilizan puestos de la empresa.",
  "Administrative": "Principal",
  "Child": "Asociado",
  "New child workspace (e.g. Marketing, PMO, IT)": "Nuevo espacio asociado (p. ej., Marketing, PMO, TI)",
  "Add my workspace to the company": "Añadir mi espacio de trabajo a la empresa",
  "Company settings": "Configuración de la empresa",
  "Company e-mail domain": "Dominio de correo de la empresa",
  "Only invite people with the company domain (guests need an admin)": "Invitar solo a personas del dominio de la empresa (los externos requieren un administrador)",
  "Who can create workspaces": "Quién puede crear espacios de trabajo",
  "Company admins only": "Solo los administradores de la empresa",
  "Any member": "Cualquier miembro",
  "Save settings": "Guardar configuración",
  "Company audit trail": "Auditoría de la empresa",
  "The last administrative changes in this company.": "Los últimos cambios administrativos de esta empresa.",
  "No changes recorded yet.": "Aún no hay cambios registrados.",
  "Companies & plans": "Empresas y planes",
  "Each company has an administrative workspace, child workspaces, its own admins and a number of seats. Company admins manage their people in Administration.": "Cada empresa tiene un espacio principal, espacios asociados, administradores propios y un número de puestos. Los administradores de la empresa gestionan a sus personas en Administración.",
  "Admins": "Administradores",
  "No company yet. Create the first one below.": "Aún no hay empresas. Crea la primera a continuación.",
  "New company": "Nueva empresa",
  "Owner's e-mail (company admin)": "Correo del propietario (administrador de la empresa)",
  "domain (optional)": "dominio (opcional)",
  "Administrative workspace: create a new one": "Espacio principal: crear uno nuevo",
  "Create company": "Crear empresa",
  "What the company admins see:": "Qué ven los administradores de la empresa:",
  "Company plan changed to ": "Plan de la empresa cambiado a ",
  "Seats changed to ": "Puestos cambiados a ",
  "Fill in the name and a valid e-mail": "Introduce el nombre y un correo válido",
  "Company created: ": "Empresa creada: ",
  "Company renamed": "Nombre de la empresa actualizado",
  "Admin role changed": "Rol de administrador actualizado",
  "Remove ": "Quitar a ",
  " as company admin?": " como administrador de la empresa?",
  "Company admin removed": "Administrador de la empresa eliminado",
  "The ": "El plan ",
  " plan includes ": " incluye ",
  " company admin.": " administrador de la empresa.",
  "Company admin added: ": "Administrador de la empresa añadido: ",
  " plan allows ": " permite ",
  "Workspace created: ": "Espacio de trabajo creado: ",
  "Workspace added to the company": "Espacio de trabajo añadido a la empresa",
  "Company settings saved": "Configuración de la empresa guardada",
  "New person": "Nueva persona",
  "Register the person and choose what they get. Everything below the e-mail is optional.": "Registra a la persona y elige sus accesos. Todo lo que aparece debajo del correo es opcional.",
  "Note for the invitation (optional)": "Nota para la invitación (opcional)",
  "e.g. Presentation of the Health module – AstraZeneca": "p. ej., Presentación del módulo Salud",
  "optional": "opcional",
  "— no workspace for now —": "— sin espacio de trabajo por ahora —",
  "— keep Free —": "— mantener Free —",
  "— no company —": "— sin empresa —",
  "Member (uses a seat in the company workspace above)": "Miembro (ocupa un puesto en el espacio de la empresa indicado arriba)",
  "E-mail the invitation now (from the platform account, with the link and how to sign in)": "Enviar ahora la invitación por correo (desde la cuenta de la plataforma, con el enlace y las instrucciones de acceso)",
  "Nothing is saved until you click Save.": "No se guarda nada hasta que pulses Guardar.",
  "workspace ": "espacio de trabajo ",
  "plan ": "plan ",
  "company ": "empresa ",
  "Person registered: ": "Persona registrada: ",
  "Saved – invitation not sent": "Guardado: invitación no enviada",
  "Saved and invitation e-mailed to ": "Guardado e invitación enviada a ",
  "Saved, but the e-mail could not be sent: ": "Guardado, pero no se pudo enviar el correo: ",
  "Invitation e-mailed on ": "Invitación enviada el ",
  "Invitation not sent yet": "Invitación aún no enviada",
  "Resend invitation": "Reenviar invitación",
  "Send invitation": "Enviar invitación",
  "— choose a workspace —": "— elige un espacio de trabajo —",
  "Tick the modules, choose the period and click Save. Company packages are set in Modules & packages.": "Marca los módulos, elige el período y pulsa Guardar. Los paquetes de empresa se configuran en Módulos y paquetes.",
  "Governance": "Gobernanza",
  "Commercial": "Comercial",
  "Find a person or workspace": "Buscar persona o espacio de trabajo",
  "Invitation e-mailed to ": "Invitación enviada a ",
  "Invitation e-mailed: ": "Invitación enviada: ",
  "when": "cuándo",
  "who": "quién",
  "action": "acción",
  "area": "área",
  "for": "para",
  "fields": "campos",
  "name": "nombre",
  "first access": "primer acceso",
  "last access": "último acceso",
  "active days (30 d)": "días activos (30 d)",
  "last use: ": "último uso: ",
  " (off)": " (desactivado)",
  "Plan removed (back to Free)": "Plan eliminado (vuelve a Free)",
  "Beta sign-up deleted": "Inscripción en la beta eliminada",
  "Daily AI limit reached for your plan.": "Se ha alcanzado el límite diario de IA de tu plan.",
  "Turn the selected notes into planning items": "Convertir las notas seleccionadas en elementos de planificación",
  "Turn the selected notes into ITSM records": "Convertir las notas seleccionadas en registros ITSM",
  "Collaboration → Planning is off in this workspace's connections": "Colaboración → Planificación está desactivado en las conexiones de este espacio",
  "Collaboration → ITSM is off in this workspace's connections": "Colaboración → ITSM está desactivado en las conexiones de este espacio",
  "ITSM record ": "Registro ITSM ",
  "removed": "eliminado",
  "Created from the collaboration board ": "Creado desde el tablero de colaboración ",
  "Improvement": "Mejora",
  "Problem": "Problema",
  "Workspace connections": "Conexiones del espacio de trabajo",
  "Decide how this workspace's collaboration boards connect to Planning and ITSM. Notes, steps of a flow or ideas of a brainstorm become planning items or service records, and the board shows their status.": "Define cómo se conectan los tableros de este espacio con Planificación e ITSM. Las notas, las etapas de un flujo o las ideas se convierten en elementos de planificación o registros de servicio; el tablero muestra su estado.",
  "Collaboration → Planning": "Colaboración → Planificación",
  "Default planning": "Planificación predeterminada",
  "Default type": "Tipo predeterminado",
  "Collaboration → ITSM": "Colaboración → ITSM",
  "Default ITSM centre": "Central ITSM predeterminada",
  "Default record": "Registro predeterminado",
  "This workspace has no ITSM centre yet (ITSM module).": "Este espacio aún no tiene una central ITSM (módulo ITSM).",
  "Planning ↔ ITSM is set in each planning: ⋯ → Planning settings → Projects + Service.": "Planificación ↔ ITSM se configura en cada planificación: ⋯ → Configuración de la planificación → Proyectos + Servicio.",
  "Connections saved": "Conexiones guardadas",
  "Select notes or shapes with text (not yet linked)": "Selecciona notas o formas con texto que aún no estén vinculadas",
  "No ITSM centre in this workspace": "No hay central ITSM en este espacio",
  "No planning in this workspace yet": "Aún no hay planificación en este espacio",
  "Send to ITSM": "Enviar a ITSM",
  "Send to planning": "Enviar a planificación",
  "ITSM centre": "Central ITSM",
  "Create as": "Crear como",
  "Create and link": "Crear y vincular",
  "created and linked": "creados y vinculados",
  "Create an ITSM record from this step": "Crear un registro ITSM desde este paso",
  "Create record and link": "Crear registro y vincular",
  " in ITSM": " en ITSM",
  "No access to this ITSM centre": "Sin acceso a esta central ITSM",
  "Watch the presentation of ": "Ver la presentación de ",
  "Templates & dynamics": "Plantillas y actividades",
  "suggest dynamics": "sugerir actividades",
  "Plannings": "Planificaciones",
  "Area of work": "Área de actividad",
  "Area of work…": "Área de actividad…",
  "Add at least one column.": "Añade al menos una columna.",
  "Columns and WIP": "Columnas y WIP",
  "Flow · lead time and cycle time (without impediments)": "Flujo · tiempo de entrega y de ciclo (sin impedimentos)",
  "started → done (downstream)": "iniciado → completado (entrega)",
  "% done (items)": "Elementos completados (%)",
  "Cycle time (avg)": "Tiempo de ciclo medio",
  "Throughput · 30 days": "Entregas · 30 días",
  "Work in progress": "Trabajo en curso (WIP)",
  "Blocked now": "Bloqueados ahora",
  "Done / planned until today": "Completado / planificado hasta hoy",
  "Budget used": "Presupuesto utilizado",
  "Big numbers of the report": "Indicadores principales del informe",
  "Untick what your team does not use. It applies to everyone in this planning.": "Desmarca lo que tu equipo no utilice. Se aplica a todos en esta planificación.",
  "Sprint report": "Informe del sprint",
  "Goal: ": "Objetivo: ",
  "Not finished": "Sin terminar",
  "in the sprint": "en el sprint",
  "Carried over / still open": "Pendiente / pasa al siguiente sprint",
  "Scope": "Alcance",
  "cumulative flow": "flujo acumulado",
  "No items in the filter.": "No hay elementos para este filtro.",
  "Parallel bands = stable flow; a widening blue band = work piling up in progress.": "Bandas paralelas: flujo estable. Una banda azul que se ensancha indica acumulación de trabajo en curso.",
  "Created": "Creados",
  "Cycle time": "Tiempo de ciclo",
  "Delivered / month": "Entregas / mes",
  "Sprints closed": "Sprints completados",
  "Velocity (SP/sprint)": "Velocidad (SP/sprint)",
  "Create sprints in the Backlog to see the sprint reports.": "Crea sprints en el backlog para ver sus informes.",
  "Dates": "Fechas",
  "Working days": "Días laborables",
  "SP not set (items)": "Sin SP (elementos)",
  "Items per sprint": "Elementos por sprint",
  "done · planned until today ": "completado · planificado hasta hoy ",
  "items overdue": "elementos vencidos",
  "blocked now": "bloqueados ahora",
  "Drill-down": "Desglose",
  "No sub-levels here – see the items in Detail.": "No hay subniveles aquí; consulta los elementos en Detalle.",
  "No epics with items yet.": "Aún no hay épicas con elementos.",
  "late": "atrasado",
  "No open milestones.": "No hay hitos pendientes.",
  "blocked": "bloqueado",
  "No blocked or overdue items.": "No hay elementos bloqueados ni vencidos.",
  "Phases": "Fases",
  "Epics / features": "Épicas / funcionalidades",
  "delivered and remaining": "entregado y restante",
  "Initiatives": "Iniciativas",
  "No initiatives yet – create them above the epics (OKR → initiative → epic).": "Aún no hay iniciativas; créalas por encima de las épicas (OKR → iniciativa → épica).",
  "Days in progress": "Días en curso",
  "Nothing in progress.": "No hay nada en curso.",
  "By initiative / epic / phase": "Por iniciativa / épica / fase",
  "Epic / phase": "Épica / fase",
  "Showing 500 – export the CSV for all.": "Se muestran 500; exporta el CSV para ver todos.",
  "Initiative / epic": "Iniciativa / épica",
  "Executive view · health, initiatives, epics and risks": "Vista ejecutiva · estado, iniciativas, épicas y riesgos",
  "What was delivered, by epic, initiative and year": "Entregas por épica, iniciativa y año",
  "Sprint history, velocity, burndown and burnup": "Historial de sprints, velocidad, burndown y burnup",
  "CFD, throughput, lead time and cycle time": "CFD, entregas, tiempo de entrega y de ciclo",
  "Items with the columns you choose": "Elementos con las columnas que elijas",
  "story points": "puntos de historia",
  "measured in items": "medido en elementos",
  "click a slice, bar or row to filter": "haz clic en un sector, barra o fila para filtrar",
  "Report": "Informe",
  "Page": "Página",
  "Filters": "Filtros",
  "Generated": "Generado el",
  "Indicator": "Indicador",
  "Off track": "Fuera del plan",
  "On track": "Según lo previsto",
  "Nothing to report.": "No hay datos para el informe.",
  "Print / save PDF": "Imprimir / guardar PDF",
  "Risks and impediments": "Riesgos e impedimentos",
  "blocked: ": "bloqueado: ",
  "overdue since ": "vencido desde ",
  "Next steps (14 days)": "Próximos pasos (14 días)",
  "generated from the planning": "generado desde la planificación",
  "Allow pop-ups to open the one page.": "Permite ventanas emergentes para abrir el resumen de una página.",
  "Automatic": "Automático",
  "on": "activado",
  "off": "desactivado",
  "On": "Activado",
  "Planning settings": "Configuración de la planificación",
  "the reports follow these choices.": "los informes utilizan estas opciones.",
  "Story points (Scrum estimation)": "Puntos de historia (estimación Scrum)",
  "Roadmap and Waterfall measure in items, % done and lead/cycle time. Turn on for a Roadmap + Scrum (hybrid) planning.": "Roadmap y cascada miden elementos, porcentaje completado y tiempo de entrega/ciclo. Actívalo para una planificación híbrida Roadmap + Scrum.",
  "Off hides the Budget tab and the costs in the reports.": "Al desactivarlo se ocultan la pestaña Presupuesto y los costes de los informes.",
  "Link an ITSM centre of this workspace: the Service tab shows incidents, SLA, problems and changes, and brings them into the planning.": "Vincula una central ITSM de este espacio: la pestaña Servicio muestra incidentes, SLA, problemas y cambios y los conecta con la planificación.",
  "This workspace has no ITSM centre yet – create one in Modules → ITSM (ITSM licence).": "Este espacio aún no tiene central ITSM; créala en Módulos → ITSM (licencia ITSM).",
  "Project Manager, Scrum Master and PO start and edit sprints and choose the sprint length; developers work on the items but do not change sprints.": "El director de proyecto, el Scrum Master y el PO inician y editan sprints y eligen su duración; los desarrolladores trabajan en los elementos sin modificar los sprints.",
  "Projects + Service: the team delivers this planning and also runs the service. Problems, changes and improvements can become planning items.": "Proyectos + Servicio: el equipo ejecuta esta planificación y gestiona el servicio. Los problemas, los cambios y las mejoras pueden convertirse en elementos de planificación.",
  "You don't have access to this ITSM centre (ITSM licence and centre membership are needed).": "No tienes acceso a esta central ITSM (necesitas licencia ITSM y ser miembro de la central).",
  "d": "d",
  "Only the owner, Project Manager, Scrum Master or PO start and edit sprints": "Solo el propietario, el director de proyecto, el Scrum Master o el PO pueden iniciar y editar sprints",
  "set the end date": "define la fecha de finalización",
  "The end must be after the start": "La finalización debe ser posterior al inicio",
  "Only the owner, Project Manager, Scrum Master or PO complete sprints": "Solo el propietario, el director de proyecto, el Scrum Master o el PO pueden completar sprints",
  "Planning settings (story points, budget, indicators)": "Configuración de la planificación (puntos de historia, presupuesto e indicadores)",
  "Initiative → epic → story → task, linked by the Parent column; the OKR column links to a key result.": "Iniciativa → épica → historia → tarea, vinculadas mediante la columna Superior; la columna OKR vincula un resultado clave.",
  "Columns found: ": "Columnas encontradas: ",
  "more": "más",
  "Parent (ID or title)": "Superior (ID o título)",
  "Assignee (e-mail)": "Responsable (correo)",
  "Grow digital sales": "Aumentar las ventas digitales",
  "Online checkout": "Pago en línea",
  "As a customer I want to pay by card": "Como cliente quiero pagar con tarjeta",
  "Acceptance criteria: …": "Criterios de aceptación: …",
  "Configure the payment gateway": "Configurar la pasarela de pago",
  "planning-template": "plantilla-planificacion",
  "List the places/sectors of the company and the man-hours worked per month. They feed the forms and the FR/SR rates.": "Enumera los lugares/sectores y las horas-persona trabajadas por mes. Alimentan los formularios y los índices de frecuencia y gravedad.",
  "Click here – this is where the module is prepared.": "Haz clic aquí para preparar el módulo.",
  "Places / sectors": "Lugares / sectores",
  "Type one per line: e.g. Production line 2, Maintenance, Warehouse.": "Introduce uno por línea: p. ej., Producción 2, Mantenimiento, Almacén.",
  "Man-hours per month": "Horas-persona por mes",
  "Fill in the hours worked each month (from HR/payroll). The panel calculates FR and SR with them.": "Introduce las horas trabajadas cada mes (de RR. HH./nóminas). El panel calcula con ellas los índices de frecuencia y gravedad.",
  "Click Save. Step 1 is done.": "Pulsa Guardar para completar el paso 1.",
  "Paste the employee list from Excel (name; registration; job; sector; admission) or register one by one.": "Pega la lista desde Excel (nombre; matrícula; puesto; sector; fecha de incorporación) o registra a cada persona.",
  "Paste the list": "Pegar la lista",
  "Copy the columns from Excel and paste here – the system updates by registration number.": "Copia las columnas de Excel y pégalas aquí; el sistema actualiza los datos por matrícula.",
  "Open each employee's file and record the last ASO, the NR courses and the PPE delivered. The due dates are calculated automatically.": "Abre la ficha de cada persona y registra el último ASO, los cursos NR y los EPI entregados. Los vencimientos se calculan automáticamente.",
  "Open an employee": "Abrir una ficha",
  "Click on the name to open the file.": "Haz clic en el nombre para abrir la ficha.",
  "Occupational exam (ASO)": "Examen de salud laboral (ASO)",
  "Choose the type, date and result. Tick S-2220 when sent to eSocial.": "Elige el tipo, la fecha y el resultado. Marca S-2220 cuando se envíe a eSocial.",
  "NR training": "Formación NR",
  "Pick the NR – the refresher period is filled in (e.g. NR-35 every 24 months).": "Elige la NR; el período de renovación se completa automáticamente (p. ej., NR-35 cada 24 meses).",
  "Record the PPE with its CA and the replacement period.": "Registra el EPI con su CA y el plazo de sustitución.",
  "Start with a template – PCMSO, Prevention and CIPA, Emergency and fire brigade, or SHE. It creates phases, tasks and indicators.": "Empieza con una plantilla: PCMSO, Prevención y CIPA, Emergencia y brigada o SHE. Crea fases, tareas e indicadores.",
  "Choose a template": "Elegir una plantilla",
  "Recommended start: Occupational health programme (PCMSO) or Prevention and CIPA. Click to create.": "Empieza con el programa de salud laboral (PCMSO) o Prevención y CIPA. Haz clic para crear.",
  "Accidents, near misses, unsafe acts, exams, PPE requests and inspections – everything goes through Register.": "Accidentes, cuasiaccidentes, actos inseguros, exámenes, solicitudes de EPI e inspecciones: todo se introduce mediante Registrar.",
  "Click here and choose what happened. For an accident, fill in the CAT – the legal deadline is the next working day.": "Haz clic y elige qué ocurrió. Para un accidente, completa la CAT; el plazo legal indicado es el siguiente día laborable.",
  "In each occurrence, record the root cause and an action plan. Follow it on the Board.": "En cada incidencia registra la causa raíz y un plan de acción. Sigue su evolución en el Tablero.",
  "Open an occurrence": "Abrir una incidencia",
  "Fill in the root cause and add actions with owner and deadline. 'Take to a planning' sends the action to the annual plan.": "Introduce la causa raíz y añade acciones con responsable y plazo. «Llevar a una planificación» envía la acción al plan anual.",
  "Drag the cards between the stages: Registered → Investigation → Action plan → Execution → Done.": "Arrastra las tarjetas entre etapas: Registrada → Investigación → Plan de acción → Ejecución → Completada.",
  "Every month, check the overdue and next-30-day exams, NR and PPE and export the call list.": "Revisa cada mes los exámenes, NR y EPI vencidos o que vencen en 30 días y exporta la lista de convocatoria.",
  "Filter": "Filtrar",
  "Choose exams, training or PPE.": "Elige exámenes, formación o EPI.",
  "Call list": "Lista de convocatoria",
  "Export the CSV and send it to the leaders/clinic.": "Exporta el CSV y envíalo a los responsables o a la clínica.",
  "Days without accidents, FR/SR, CAT, overdue items and the KPIs of the plannings – the monthly SST meeting starts here.": "Días sin accidentes, índices de frecuencia y gravedad, CAT, vencimientos e indicadores de planificación: empieza aquí la reunión mensual de SST.",
  "The red tiles need attention today.": "Los bloques rojos requieren atención hoy.",
  "Click here to see the KPIs created in the plannings.": "Haz clic para ver los indicadores creados en las planificaciones.",
  "You": "Tú",
  "(you)": "(tú)",
  "Export the call list": "Exportar la lista de convocatoria",
  "Choose a company to review its plan.": "Selecciona una empresa para consultar su plan.",
  "Workspace context": "Contexto del espacio de trabajo",
  "This workspace is not available in your administration access.": "Este espacio de trabajo no está disponible en tu acceso de administración.",
  "Customer journey": "Recorrido del cliente",
  "Sprint planning": "Planificación del sprint",
  "System demo": "Demostración del sistema",
  "Personal": "Personal",
  "no owner": "sin propietario",
  "workspace": "espacio de trabajo",
  "workspaces": "espacios de trabajo",
  "Welcome": "Bienvenida",
  "Prospecting": "Prospección",
  "Prospecting e-mail sent": "E-mail de prospección enviado",
  "The AI service is temporarily overloaded. Please try again in a moment.": "El servicio de IA está temporalmente sobrecargado. Vuelve a intentarlo en unos instantes.",
  "Access removed: ": "Acceso eliminado: ",
  "All areas": "Todas las áreas",
  "All companies": "Todas las empresas",
  "All company workspaces": "Todos los workspaces de la empresa",
  "All workspaces in this area": "Todos los workspaces de esta área",
  "Area (optional)": "Área (opcional)",
  "Area removed": "Área eliminada",
  "Area set: ": "Área definida: ",
  "Company people": "Personas de la empresa",
  "Company role": "Rol en la empresa",
  "Created by": "Creado por",
  "Delete workspace?": "¿Eliminar el workspace?",
  "E-mail of the person": "E-mail de la persona",
  "E-mail the invitation": "Enviar la invitación por e-mail",
  "Expired on ": "Venció el ",
  "General (no area)": "General (sin área)",
  "Global (no company)": "Global (sin empresa)",
  "Group by area": "Agrupar por área",
  "Member": "Miembro",
  "Move to": "Mover a",
  "Move to…": "Mover a…",
  "New name of the workspace": "Nuevo nombre del workspace",
  "New workspace (e.g. Marketing, PMO, IT)": "Nuevo workspace (p. ej. Marketing, PMO, TI)",
  "No workspaces here.": "No hay workspaces aquí.",
  "No workspaces in this filter.": "No hay workspaces en este filtro.",
  "People invited in any of them use the company's seats. Areas are optional sub-groups.": "Quien sea invitado a cualquiera de ellos usa los puestos de la empresa. Las áreas son subgrupos opcionales.",
  "Remove access": "Quitar acceso",
  "Remove access?": "¿Quitar el acceso?",
  "The workspace is empty.": "El workspace está vacío.",
  "This permanently deletes:": "Esto elimina definitivamente:",
  "Tick a box to give access to that workspace, untick to remove it. Company admins manage everything in the company.": "Marca la casilla para dar acceso a ese workspace y desmárcala para quitarlo. Los administradores de la empresa gestionan todo en la empresa.",
  "Tip: give workspaces an area (e.g. Mentoring, Prospecting) to group and filter them.": "Consejo: asigna un área a los workspaces (p. ej. Mentoring, Prospección) para agruparlos y filtrarlos.",
  "Until ": "Hasta ",
  "Workspace deleted: ": "Workspace eliminado: ",
  "Workspace moved to ": "Workspace movido a ",
  "Workspace renamed: ": "Workspace renombrado: ",
  "Workspaces of people testing on their own, grouped by who created them. Use “Move to…” to put one in a company.": "Workspaces de quienes prueban por su cuenta, agrupados por quién los creó. Usa “Mover a…” para ponerlo en una empresa.",
  "access.": "el acceso.",
  "loses access to ": "pierde el acceso a ",
  "people lose": "personas pierden",
  "person loses": "persona pierde",
  "Access to workspaces": "Acceso a los workspaces",
  "Add person": "Añadir persona",
  "Add to company": "Añadir a la empresa",
  "Administrative workspace": "Workspace administrador",
  "All in this filter": "Todos de este filtro",
  "All plans": "Todos los planes",
  "Area name (empty = General)": "Nombre del área (vacío = General)",
  "Audit": "Auditoría",
  "Boards, plannings & details": "Tableros, planificaciones y detalles",
  "Bring one of your workspaces:": "Traer uno de tus workspaces:",
  "Choose at least one workspace": "Elige al menos un workspace",
  "Click to rename": "Haz clic para renombrar",
  "Create a new one": "Crear uno nuevo",
  "Destination": "Destino",
  "Details": "Detalles",
  "Domain (optional)": "Dominio (opcional)",
  "Double-click to rename": "Doble clic para renombrar",
  "General": "General",
  "Give access to": "Dar acceso a",
  "Move": "Mover",
  "Move to company": "Mover a la empresa",
  "Move to company…": "Mover a la empresa…",
  "No one matches the filter.": "Nadie coincide con el filtro.",
  "No workspace in this filter": "Ningún workspace en este filtro",
  "No workspaces here yet.": "Todavía no hay workspaces aquí.",
  "Nothing matches the filter.": "Nada coincide con el filtro.",
  "Nothing matches the search.": "Nada coincide con la búsqueda.",
  "Nothing to change": "Nada que cambiar",
  "Open a company to manage its workspaces, people and admins.": "Abre una empresa para gestionar sus workspaces, personas y administradores.",
  "Open in My boards": "Abrir en Mis tableros",
  "People & access": "Personas y accesos",
  "Search company or workspace": "Buscar empresa o workspace",
  "Search people": "Buscar personas",
  "Search workspaces": "Buscar workspaces",
  "Set area": "Definir área",
  "Workspaces without a company": "Workspaces sin empresa",
  "areas": "áreas",
  "e.g. Marketing, PMO, IT": "p. ej. Marketing, PMO, TI",
  "people testing on their own": "quienes prueban por su cuenta",
  "Add workspaces to the area first": "Primero añade workspaces al área",
  "Area created: ": "Área creada: ",
  "Area deleted: ": "Área eliminada: ",
  "Area name": "Nombre del área",
  "Area order saved": "Orden de las áreas guardado",
  "Area renamed: ": "Área renombrada: ",
  "Check the e-mails: ": "Revisa los e-mails: ",
  "Collapse": "Contraer",
  "Create area": "Crear área",
  "Delete area": "Eliminar área",
  "Delete area?": "¿Eliminar el área?",
  "E-mails (one or more, separated by comma)": "E-mails (uno o más, separados por coma)",
  "Give access to the area": "Dar acceso al área",
  "Give access to the area…": "Dar acceso al área…",
  "Move to area": "Mover al área",
  "New area": "Nueva área",
  "New area name (optional)": "Nombre de la nueva área (opcional)",
  "New workspace in this area": "Nuevo workspace en esta área",
  "No workspace in this area yet.": "Todavía no hay workspaces en esta área.",
  "Open Global": "Abrir Global",
  "Open company": "Abrir empresa",
  "Rename area": "Renombrar área",
  "Show areas and workspaces": "Mostrar áreas y workspaces",
  "Show workspaces": "Mostrar workspaces",
  "The area is empty.": "El área está vacía.",
  "The person gets access to all workspaces of this area": "La persona recibe acceso a todos los workspaces de esta área",
  "This area already exists": "Esta área ya existe",
  "Whole area": "Área completa",
  "e.g. Mentoring, IT tests, Sales": "p. ej. Mentoring, Pruebas de TI, Comercial",
  "to “General”. Nothing is deleted from them.": "a “General”. No se elimina nada de ellos.",
  "workspace goes": "workspace pasa",
  "workspaces go": "workspaces pasan",
  "…or create a new area": "…o crea una nueva área",
  "End your session": "Cerrar la sesión",
  "Started": "Iniciados",
  "Active in the month": "Activos en el mes",
  "Cancelled ": "Cancelados",
  "completed": "completados",
  "cancelled": "cancelados",
  "Backlog, not started": "Backlog, no iniciado",
  "No dates in GLPI": "Sin fechas en GLPI",
  "Active": "Activo",
  "Not active": "Sin actividad",
  "due ": "plazo ",
  "Results by month · ": "Resultados mes a mes · ",
  "Projects closed in each month. Click a month to filter.": "Proyectos cerrados en cada mes. Haz clic en un mes para filtrar.",
  "closed projects have no actual end date in GLPI: they count in the totals above, not in a month.": "proyectos cerrados o cancelados no tienen fecha real de fin en GLPI: cuentan en los totales de arriba, pero no en un mes.",
  "Projects from January to December ": "Proyectos de enero a diciembre de ",
  "Click a project to open it. ✓ completed · × cancelled · ◆ planned due date.": "Haz clic en el proyecto para abrir el detalle. ✓ completado · × cancelado · ◆ plazo planificado.",
  "Strategic results ": "Resultados estratégicos de ",
  "Closed in": "Cerrado en",
  "Customer owner": "Responsable del cliente",
  "Results ": "Resultados de ",
  "Projects closed by month": "Proyectos cerrados por mes",
  "Strategic projects · ": "Proyectos estratégicos · ",
  "Results year (optional): open projects plus those closed in the year, with the January to December view": "Año de los resultados (opcional): proyectos abiertos y los cerrados en el año, con la vista de enero a diciembre",
  "Completed": "Completados",
  " (continued)": " (continuación)",
  "January to December ": "Enero a diciembre de ",
  "✓ completed · × cancelled · ◆ planned due date · colour = current situation": "✓ completado · × cancelado · ◆ plazo planificado · color = situación actual",
  "Project name": "Nombre del proyecto",
  "ID (if not in the name)": "ID (si no está en el nombre)",
  "Last update": "Última actualización",
  "Important": "Importante",
  "Urgent": "Urgente",
  "(not imported)": "(no importar)",
  "File": "Archivo",
  "Columns": "Columnas",
  "Status and islands": "Estados e islas",
  "Review": "Revisión",
  "Choose the file. You will review the columns, the statuses and the result before importing; nothing is saved until you confirm.": "Elige el archivo. Revisarás las columnas, los estados y el resultado antes de importar; no se guarda nada hasta que confirmes.",
  "Confirm import": "Confirmar importación",
  "Used in more than one field: ": "Usada en más de un campo: ",
  "Check which column of the file fills each field. The examples come from your file.": "Comprueba qué columna del archivo rellena cada campo. Los ejemplos vienen de tu archivo.",
  "Field": "Campo",
  "Column in the file": "Columna del archivo",
  "Examples": "Ejemplos",
  "Columns that will not be imported: ": "Columnas que no se importarán: ",
  "Choose how each status of the file appears in the portfolio.": "Elige cómo aparece cada estado del archivo en el portafolio.",
  "Status in the file": "Estado en el archivo",
  "Appears as": "Aparece como",
  "(empty)": "(vacío)",
  "Choose…": "Elige…",
  "Do not import": "No importar",
  "Islands": "Islas",
  "change status": "cambian de estado",
  "closed in other years (left out)": "cerrados en otros años (fuera)",
  "Repeated IDs in the file (fix the file or the ID column): ": "ID repetidos en el archivo (corrige el archivo o la columna de ID): ",
  "dates were not recognised and will be empty": "fechas no reconocidas quedarán vacías",
  "projects without an island": "proyectos sin isla",
  "How the projects will look": "Cómo quedarán los proyectos",
  "The file has no rows.": "El archivo no tiene filas.",
  "Projects": "Proyectos",
  "columns": "columnas",
  "New portfolio": "Nuevo portafolio",
  "It starts blank, in this same workspace. Then import the file and compare it with the others.": "Empieza en blanco, en este mismo espacio de trabajo. Después, importa el archivo y compáralo con los demás.",
  "Portfolio name": "Nombre del portafolio",
  "This portfolio": "Este portafolio",
  "Compare portfolios": "Comparar portafolios",
  "not in this one": "no está en este",
  " is still blank.": " todavía está en blanco.",
  "Difference": "Diferencia",
  "Projects that differ": "Proyectos con diferencia",
  "Compare": "Comparar",
  "Open health centre": "Abrir central de Salud",
  "Nothing in this module yet.": "Todavía no hay nada en este módulo.",
  "Also here:": "También aquí:",
  "This company has no spaces yet.": "Esta empresa todavía no tiene espacios.",
  "Shared with me": "Compartidos conmigo",
  "Companies": "Empresas",
  "Nothing found.": "No se encontró nada.",
  "Show spaces without items in this module": "Mostrar espacios sin elementos en este módulo",
  "New space": "Nuevo espacio",
  "A space (workspace) holds the boards, plannings and other modules of a team.": "Un espacio (workspace) reúne los tableros, planificaciones y demás módulos de un equipo.",
  "No company (personal)": "Sin empresa (personal)",
  "Create space": "Crear espacio",
  "The company plan allows ": "El plan de la empresa permite ",
  "Space created": "Espacio creado",
  "Search by name": "Buscar por nombre",
  "Back to the plannings": "Volver a las planificaciones",
  "Billing": "Facturación",
  "Reader": "Lector",
  "Give me access": "Darme acceso",
  "person with access": "persona con acceso",
  "people with access": "personas con acceso",
  "Open module": "Abrir módulo",
  "Access is by space: whoever is in a space opens every item in it.": "El acceso es por espacio: quien está en un espacio abre todos sus elementos.",
  "company": "empresa",
  "space": "espacio",
  "spaces": "espacios",
  "Spaces": "Espacios",
  "You do not have access to this company.": "No tienes acceso a esta empresa.",
  "Overview of ": "Visión general de ",
  "Companies:": "Empresas:",
  "person": "usuario",
  " (main entity)": " (entidad principal)",
  " imported before": " importados antes",
  "(not informed)": "(no informado)",
  "All categories": "Todas las categorías",
  "All open": "Todos los abiertos",
  "All units": "Todas las unidades",
  "By category": "Por categoría",
  "By location": "Por ubicación",
  "By priority": "Por prioridad",
  "By support group": "Por grupo técnico",
  "By unit": "Por unidad",
  "Choose how each status of the file appears.": "Elija cómo aparece cada estado del archivo.",
  "Click a category to see its subcategories.": "Haga clic en una categoría para ver sus subcategorías.",
  "Click a unit to see its locations.": "Haga clic en una unidad para ver sus ubicaciones.",
  "Closing date": "Fecha de cierre",
  "Could not load the Excel reader.": "No se pudo cargar el lector de Excel.",
  "File (.xlsx or .csv)": "Archivo (.xlsx o .csv)",
  "Group / technician": "Grupo / técnico",
  "Hours to resolve": "Horas hasta resolver",
  "Import GLPI tickets": "Importar tickets de GLPI",
  "In service": "En atención",
  "Incidents": "Incidentes",
  "Loading the tickets…": "Cargando los tickets…",
  "Location": "Ubicación",
  "Median time": "Tiempo mediano",
  "Median time to resolve": "Tiempo mediano de solución",
  "Most recent": "Más recientes",
  "No tickets yet. Import the GLPI ticket export (.xlsx or .csv) to see the support results of the year.": "Aún no hay tickets. Importe la exportación de tickets de GLPI (.xlsx o .csv) para ver los resultados del soporte del año.",
  "Number": "Número",
  "Number, title, location or category": "Número, título, ubicación o categoría",
  "Only tickets opened in the year are counted; those still open from earlier years are not in the file.": "Solo cuentan los tickets abiertos en el año; los que venían abiertos de años anteriores no se incluyen.",
  "Open at month end": "Abiertos al final del mes",
  "Open for over 30 days": "Abiertos desde hace más de 30 días",
  "Open the longest": "Abiertos desde hace más tiempo",
  "Open tickets": "Ver tickets",
  "Opened": "Abiertos",
  "Opened and resolved by month": "Abiertos y resueltos por mes",
  "Opened by opening date, resolved by solution date. Click a month to filter.": "Abiertos por fecha de apertura, resueltos por fecha de solución. Haga clic en un mes para filtrar.",
  "Opened in": "Abierto en",
  "Opening date": "Fecha de apertura",
  "Over 30 days": "Más de 30 días",
  "Pending": "Pendiente",
  "Privacy: the requester is not imported; e-mails and CPF numbers in titles are hidden. If titles name patients, choose “not imported” in Title.": "Privacidad: el solicitante no se importa; los correos y los CPF en los títulos se ocultan. Si los títulos citan pacientes, elija “no importar” en Título.",
  "Requests": "Solicitudes",
  "Resolved": "Resueltos",
  "Resolved within 24 h": "Resueltos en hasta 24 h",
  "Slowest to resolve": "Los que más tardaron en resolverse",
  "Solution date": "Fecha de solución",
  "Solved": "Solucionado",
  "Support group": "Grupo técnico",
  "Support results · ": "Resultados Soporte · ",
  "Technician": "Técnico",
  "The owner of the workspace imports them.": "Los importa el propietario del espacio de trabajo.",
  "Ticket number": "Número del ticket",
  "Tickets only": "Solo los tickets",
  "Time": "Tiempo",
  "Title shown on the page and in the PDF": "Título que aparece en la página y en el PDF",
  "Unit (entity)": "Unidad (entidad)",
  "Unit / location": "Unidad / ubicación",
  "Within 24 h": "En hasta 24 h",
  "Year (opening date)": "Año (fecha de apertura)",
  "largest": "mayores",
  "lines without number, date or status (ignored)": "líneas sin número, fecha o estado (ignoradas)",
  "of other years (left out)": "de otros años (fuera)",
  "of the resolved ones": "de los resueltos",
  "opened": "abiertos",
  "resolved": "resueltos",
  "repeated numbers (only the first is kept)": "números repetidos (queda solo el primero)",
  "replace the ": "reemplazan los ",
  "rows": "filas",
  "ticket(s) split by a line break in the title were joined again.": "ticket(s) partido(s) en dos líneas por el título se recompusieron.",
  "tickets imported": "tickets importados",
  "tickets of ": "tickets de ",
  "with a solution before the opening (counted as zero time)": "con solución antes de la apertura (tiempo contado como cero)",
  "New": "Nuevo",
  "others": "otros",
  "Tickets": "Tickets",
  "Sort": "Ordenar",
  "resolved in ": "resuelto en ",
  "open for ": "abierto desde hace ",
  "Load projects and tickets": "Cargar proyectos y tickets",
  "No projects yet. Load the two GLPI files, projects and tickets, to build the complete view. You can also load only one of them.": "Aún no hay proyectos. Cargue los dos archivos de GLPI, proyectos y tickets, para montar la visión completa. También puede cargar solo uno.",
  "Loaded now: ": "Cargados ahora: ",
  "Nothing loaded yet": "Nada cargado todavía",
  "Choose one or both GLPI files (.xlsx or .csv). You review each one before anything is saved.": "Elija uno o los dos archivos de GLPI (.xlsx o .csv). Revisa cada uno antes de guardar.",
  "Projects file": "Archivo de proyectos",
  "Tickets file": "Archivo de tickets",
  "The owner of the workspace loads the tickets.": "Los tickets los carga el propietario del espacio de trabajo.",
  "This is the tickets file. Choose the projects file here.": "Este es el archivo de tickets. Elija aquí el de proyectos.",
  "Tickets still open": "Tickets abiertos",
  "Tickets resolved": "Tickets resueltos",
  "Open the ticket list": "Ver la lista de tickets",
  "Tickets opened and resolved by month": "Tickets abiertos y resueltos por mes",
  "Click a unit to see its results.": "Haga clic en la unidad para ver sus resultados.",
  "The results are in the Portfolio. To see the list and open each ticket, import the ticket file.": "Los resultados están en el Portafolio. Para ver la lista y filtrar cada ticket, importe el archivo de tickets.",
  "Project results ": "Resultados de Proyectos ",
  "Support results ": "Resultados de Soporte ",
  "Previous page": "Página anterior",
  "Next page": "Página siguiente",
  "Page ": "Página ",
  "Pages": "Páginas",
  " of ": " de ",
  "Creation date": "Fecha de creación",
  "Results year (optional): projects created in the year, with the January to December view": "Año de los resultados (opcional): proyectos creados en el año, con la vista de enero a diciembre"
});
  const own = function (o,k) { return Object.prototype.hasOwnProperty.call(o,k); };
  function text(s) {
    if (!s || typeof s !== "string") return s;
    const k=s.trim(), entry=own(C,k) ? C[k] : null;
    if (!entry) return s;
    const l=window.MB_VARIANT || "pt";
    const v=l==="en" ? entry[0] : l==="es" ? entry[1] : l==="pt-pt" ? (entry[2] || (window.MBptpt ? window.MBptpt(k) : k)) : (k === "Responda a avaliação" ? "Responda à avaliação" : k);
    return s.slice(0,s.indexOf(k)) + v + s.slice(s.indexOf(k)+k.length);
  }
  function attr(s) { return s.replace(/((?:title|aria-label|placeholder|data-ph|data-l)=)(["'])([^"']*)(\2)/g,function(all,pre,q,value){const translated=text(value);return translated===value?all:pre+q+translated.replace(/&/g,"&amp;").replace(q==='"'?/"/g:/'/g,q==='"'?"&quot;":"&#39;")+q;}); }
  function literal(s) {
    if (typeof s !== "string") return s;
    if (!/[<>]/.test(s)) return text(s);
    let protectedDepth=0;
    return s.split(/(<[^>]*>|<[^>]*$)/g).map(function(x){
      if(x[0]==="<"){
        if(/^<\/(?:code|pre|script|style)\b/i.test(x))protectedDepth=Math.max(0,protectedDepth-1);
        else if(/^<(?:code|pre|script|style)\b/i.test(x))protectedDepth++;
        return protectedDepth?x:attr(x);
      }
      if(protectedDepth)return x;
      return x[0]===">"?">"+text(x.slice(1)):text(x);
    }).join("");
  }
  window.CMUI = Object.freeze({text:text,literal:literal});
})();
