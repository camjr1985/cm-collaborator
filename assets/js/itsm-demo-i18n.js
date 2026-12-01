/* Demo content of the ITSM centres – English and Spanish versions.
 * Applies ONLY to the demonstration workspaces listed in DEMO_WS, by exact match of the seeded Portuguese text.
 * Customer data is never translated (see Translate-CM-Collaborator/README.md). PT-PT shows the original text.
 * API: window.CMDemoI18n.text(str, wsId) → translated string or the original; .isDemo(wsId). */
(function () {
  "use strict";
  const DEMO_WS = { "demo-areas": 1, "demo-fintech-verdepay": 1, "demo-saude-ocupacional": 1, "demo-she": 1 };
  // "PT text": ["English", "Español"]
  const D = {
    /* workspaces */
    "Demonstração – todas as áreas": ["Demo – all areas", "Demostración – todas las áreas"],
    "Empresa modelo · VerdePay (fintech fictícia)": ["Model company · VerdePay (fictional fintech)", "Empresa modelo · VerdePay (fintech ficticia)"],
    "Demonstração – Saúde ocupacional": ["Demo – Occupational health", "Demostración – Salud laboral"],
    "Demonstração – SHE (segurança, saúde e meio ambiente)": ["Demo – SHE (safety, health and environment)", "Demostración – SSMA (seguridad, salud y medio ambiente)"],
    /* centre titles */
    "Educação · Secretaria acadêmica": ["Education · Registrar's office", "Educación · Secretaría académica"],
    "Facilities · Manutenção predial": ["Facilities · Building maintenance", "Instalaciones · Mantenimiento del edificio"],
    "Financeiro · Centro de serviços compartilhados": ["Finance · Shared services centre", "Finanzas · Centro de servicios compartidos"],
    "Jurídico · Contratos e compliance": ["Legal · Contracts and compliance", "Jurídico · Contratos y cumplimiento"],
    "Logística · Torre de controle": ["Logistics · Control tower", "Logística · Torre de control"],
    "Bancos e pagamentos · Operações": ["Banking and payments · Operations", "Banca y pagos · Operaciones"],
    "Setor público · Atendimento ao cidadão": ["Public sector · Citizen services", "Sector público · Atención al ciudadano"],
    "RH · Central de pessoas": ["HR · People service centre", "RR. HH. · Centro de atención a personas"],
    "Saúde · Central administrativa do hospital": ["Healthcare · Hospital administration centre", "Salud · Centro administrativo del hospital"],
    "Telecom · NOC e suporte ao cliente": ["Telecom · NOC and customer support", "Telecom · NOC y atención al cliente"],
    "TI corporativa · Central de serviços": ["Corporate IT · Service desk", "TI corporativa · Centro de servicios"],
    "Varejo · Suporte às lojas": ["Retail · Store support", "Retail · Soporte a tiendas"],
    "VerdePay · Central de operações (infraestrutura, aplicação e cibersegurança)": ["VerdePay · Operations centre (infrastructure, applications and cybersecurity)", "VerdePay · Centro de operaciones (infraestructura, aplicaciones y ciberseguridad)"],
    "Service desk de TI": ["IT service desk", "Service desk de TI"],
    "TI, Infraestrutura e SOC": ["IT, Infrastructure and SOC", "TI, Infraestructura y SOC"],
    /* boards and generic */
    "Incidentes": ["Incidents", "Incidentes"], "Requisições": ["Requests", "Solicitudes"], "Mudanças": ["Changes", "Cambios"], "Problemas": ["Problems", "Problemas"], "SOC": ["SOC", "SOC"],
    "Geral": ["General", "General"],
    "Registro de exemplo para testes.": ["Sample record for testing.", "Registro de ejemplo para pruebas."],
    "Artigo de exemplo da base de conhecimento.\n\n1. Verifique se o problema já está registrado.\n2. Use o portal para abrir uma solicitação.\n3. Acompanhe o andamento em “Meus chamados”.": [
      "Sample knowledge base article.\n\n1. Check whether the issue has already been logged.\n2. Use the portal to open a request.\n3. Follow progress in “My tickets”.",
      "Artículo de ejemplo de la base de conocimiento.\n\n1. Comprueba si el problema ya está registrado.\n2. Usa el portal para abrir una solicitud.\n3. Sigue el avance en «Mis tickets»."],

    /* Education */
    "Secretaria": ["Registrar's office", "Secretaría"], "Plataforma EAD": ["E-learning platform", "Plataforma de e-learning"], "Laboratórios": ["Laboratories", "Laboratorios"],
    "Matrícula": ["Enrolment", "Matrícula"], "Matrícula e rematrícula.": ["Enrolment and re-enrolment.", "Matrícula y renovación de matrícula."],
    "Documentos acadêmicos": ["Academic documents", "Documentos académicos"], "Histórico, declarações e diplomas.": ["Transcripts, certificates and diplomas.", "Expedientes, certificados y títulos."],
    "Ambiente virtual de aprendizagem.": ["Virtual learning environment.", "Entorno virtual de aprendizaje."], "Reservas e equipamentos.": ["Bookings and equipment.", "Reservas y equipos."],
    "Solicitar declaração de matrícula": ["Request proof of enrolment", "Solicitar certificado de matrícula"], "Solicitar histórico escolar": ["Request academic transcript", "Solicitar expediente académico"], "Problema na plataforma EAD": ["Problem with the e-learning platform", "Problema en la plataforma de e-learning"],
    "Provas on-line não carregam": ["Online exams do not load", "Los exámenes en línea no cargan"], "Declaração de matrícula para estágio": ["Proof of enrolment for an internship", "Certificado de matrícula para prácticas"],
    "Histórico escolar para transferência": ["Academic transcript for a transfer", "Expediente académico para traslado"], "Reserva do laboratório de química": ["Chemistry lab booking", "Reserva del laboratorio de química"],
    "Lentidão da plataforma em semana de provas": ["Platform slowness during exam week", "Lentitud de la plataforma en semana de exámenes"],
    "Perguntas frequentes – Matrícula": ["FAQ – Enrolment", "Preguntas frecuentes – Matrícula"], "Matrícula – sistema": ["Enrolment – system", "Matrícula – sistema"], "Documentos acadêmicos – sistema": ["Academic documents – system", "Documentos académicos – sistema"],

    /* Facilities */
    "Manutenção": ["Maintenance", "Mantenimiento"], "Limpeza": ["Cleaning", "Limpieza"], "Segurança": ["Security", "Seguridad"],
    "Manutenção predial": ["Building maintenance", "Mantenimiento del edificio"], "Elétrica, hidráulica e ar-condicionado.": ["Electrical, plumbing and air conditioning.", "Electricidad, fontanería y aire acondicionado."],
    "Rotinas e chamados.": ["Routines and tickets.", "Rutinas y tickets."], "Segurança patrimonial": ["Site security", "Seguridad patrimonial"], "Portaria e acessos.": ["Reception and access control.", "Recepción y control de accesos."],
    "Salas e reservas": ["Rooms and bookings", "Salas y reservas"], "Reservas de salas e auditório.": ["Room and auditorium bookings.", "Reservas de salas y auditorio."],
    "Ar-condicionado com defeito": ["Faulty air conditioning", "Aire acondicionado averiado"], "Reservar auditório": ["Book the auditorium", "Reservar el auditorio"], "Cadastrar visitante": ["Register a visitor", "Registrar un visitante"],
    "Ar-condicionado parado no 5º andar": ["Air conditioning down on the 5th floor", "Aire acondicionado parado en la 5.ª planta"], "Vazamento no banheiro do térreo": ["Leak in the ground-floor toilet", "Fuga en el baño de la planta baja"],
    "Reserva do auditório para evento": ["Auditorium booking for an event", "Reserva del auditorio para un evento"], "Cadastro de visitantes da auditoria": ["Registering the audit visitors", "Registro de los visitantes de la auditoría"],
    "Troca do quadro elétrico": ["Electrical panel replacement", "Sustitución del cuadro eléctrico"],
    "Perguntas frequentes – Manutenção predial": ["FAQ – Building maintenance", "Preguntas frecuentes – Mantenimiento del edificio"], "Manutenção predial – sistema": ["Building maintenance – system", "Mantenimiento del edificio – sistema"], "Limpeza – sistema": ["Cleaning – system", "Limpieza – sistema"],

    /* Finance */
    "Contas a pagar": ["Accounts payable", "Cuentas por pagar"], "Contas a receber": ["Accounts receivable", "Cuentas por cobrar"], "Fiscal": ["Tax", "Fiscal"],
    "Pagamento de fornecedores.": ["Supplier payments.", "Pago a proveedores."], "Reembolso de despesas": ["Expense reimbursement", "Reembolso de gastos"], "Viagens e despesas.": ["Travel and expenses.", "Viajes y gastos."],
    "Notas fiscais": ["Invoices", "Facturas"], "Emissão e escrituração.": ["Issuing and bookkeeping.", "Emisión y contabilización."], "Cadastro de fornecedores": ["Supplier registration", "Alta de proveedores"], "Inclusão e alteração.": ["New suppliers and changes.", "Altas y modificaciones."],
    "Pedir reembolso": ["Request a reimbursement", "Pedir un reembolso"], "Cadastrar fornecedor": ["Register a supplier", "Dar de alta un proveedor"], "Pagamento em atraso": ["Late payment", "Pago atrasado"],
    "Reembolso de viagem a São Paulo": ["Reimbursement for a trip to São Paulo", "Reembolso de un viaje a São Paulo"], "Pagamento de fornecedor crítico em atraso": ["Late payment to a critical supplier", "Pago atrasado a un proveedor crítico"],
    "Cadastro de novo fornecedor de TI": ["Registering a new IT supplier", "Alta de un nuevo proveedor de TI"], "Notas fiscais com retenção incorreta": ["Invoices with incorrect tax withholding", "Facturas con retención incorrecta"],
    "Perguntas frequentes – Contas a pagar": ["FAQ – Accounts payable", "Preguntas frecuentes – Cuentas por pagar"], "Contas a pagar – sistema": ["Accounts payable – system", "Cuentas por pagar – sistema"], "Reembolso de despesas – sistema": ["Expense reimbursement – system", "Reembolso de gastos – sistema"],

    /* Legal */
    "Contratos": ["Contracts", "Contratos"], "Consultivo": ["Advisory", "Consultivo"], "Privacidade (LGPD)": ["Privacy (LGPD)", "Privacidad (LGPD)"],
    "Elaboração e revisão.": ["Drafting and review.", "Redacción y revisión."], "Consultas jurídicas": ["Legal queries", "Consultas jurídicas"], "Pareceres e orientações.": ["Legal opinions and guidance.", "Dictámenes y orientación."],
    "Direitos dos titulares e incidentes.": ["Data subject rights and incidents.", "Derechos de los titulares e incidentes."],
    "Revisar contrato": ["Review a contract", "Revisar un contrato"], "Consulta jurídica": ["Legal query", "Consulta jurídica"], "Pedido de titular (LGPD)": ["Data subject request (LGPD)", "Solicitud del titular (LGPD)"],
    "Revisão de contrato com cliente estratégico": ["Contract review with a strategic client", "Revisión de contrato con un cliente estratégico"], "Pedido de exclusão de dados (titular)": ["Data deletion request (data subject)", "Solicitud de supresión de datos (titular)"],
    "Possível vazamento de planilha com dados pessoais": ["Possible leak of a spreadsheet with personal data", "Posible filtración de una hoja de cálculo con datos personales"], "Parecer sobre home office internacional": ["Opinion on working remotely from abroad", "Dictamen sobre teletrabajo internacional"],
    "Perguntas frequentes – Contratos": ["FAQ – Contracts", "Preguntas frecuentes – Contratos"], "Contratos – sistema": ["Contracts – system", "Contratos – sistema"], "Consultas jurídicas – sistema": ["Legal queries – system", "Consultas jurídicas – sistema"],

    /* Logistics */
    "Transporte": ["Transport", "Transporte"], "Armazém": ["Warehouse", "Almacén"], "Atendimento": ["Customer service", "Atención"],
    "Coletas e entregas.": ["Pick-ups and deliveries.", "Recogidas y entregas."], "Recebimento e expedição.": ["Receiving and dispatch.", "Recepción y expedición."], "Rastreamento": ["Tracking", "Seguimiento"], "Status das entregas.": ["Delivery status.", "Estado de las entregas."],
    "Entrega atrasada": ["Late delivery", "Entrega atrasada"], "Agendar recebimento": ["Schedule a delivery slot", "Programar una recepción"],
    "Carga parada na rodovia – pedido 4521": ["Load stuck on the motorway – order 4521", "Carga detenida en la autopista – pedido 4521"], "Agendar recebimento de 3 carretas": ["Schedule receipt of 3 trucks", "Programar la recepción de 3 camiones"],
    "Rastreamento sem atualização desde ontem": ["Tracking not updated since yesterday", "Seguimiento sin actualizar desde ayer"], "Roteirização com janela de entrega": ["Route planning with delivery windows", "Planificación de rutas con ventanas de entrega"],
    "Perguntas frequentes – Transporte": ["FAQ – Transport", "Preguntas frecuentes – Transporte"], "Transporte – sistema": ["Transport – system", "Transporte – sistema"], "Armazém – sistema": ["Warehouse – system", "Almacén – sistema"],

    /* Payments */
    "Operações Pix": ["Pix operations", "Operaciones Pix"], "Cartões": ["Cards", "Tarjetas"], "Antifraude": ["Anti-fraud", "Antifraude"],
    "Pix": ["Pix", "Pix"], "Pagamentos instantâneos.": ["Instant payments.", "Pagos instantáneos."], "Autorizações e chargebacks.": ["Authorisations and chargebacks.", "Autorizaciones y contracargos."],
    "Conciliação": ["Reconciliation", "Conciliación"], "Conciliação diária.": ["Daily reconciliation.", "Conciliación diaria."], "Regras e alertas.": ["Rules and alerts.", "Reglas y alertas."],
    "Pix não creditado": ["Pix not credited", "Pix no acreditado"], "Contestação de compra": ["Purchase dispute", "Reclamación de compra"], "Ajustar regra antifraude": ["Adjust an anti-fraud rule", "Ajustar una regla antifraude"],
    "Pix com atraso de liquidação": ["Pix settlement delay", "Pix con retraso en la liquidación"], "Contestação de compra não reconhecida": ["Dispute of an unrecognised purchase", "Reclamación de una compra no reconocida"],
    "Diferença na conciliação de ontem": ["Discrepancy in yesterday's reconciliation", "Diferencia en la conciliación de ayer"], "Falsos positivos no antifraude": ["Anti-fraud false positives", "Falsos positivos en el antifraude"],
    "Janela de manutenção do autorizador": ["Authoriser maintenance window", "Ventana de mantenimiento del autorizador"],
    "Perguntas frequentes – Pix": ["FAQ – Pix", "Preguntas frecuentes – Pix"], "Pix – sistema": ["Pix – system", "Pix – sistema"], "Cartões – sistema": ["Cards – system", "Tarjetas – sistema"],

    /* Public sector */
    "Obras e serviços urbanos": ["Public works and urban services", "Obras y servicios urbanos"], "Ouvidoria": ["Ombudsman", "Defensoría del ciudadano"],
    "Tributos (IPTU)": ["Property tax (IPTU)", "Impuestos (IPTU)"], "Segunda via e parcelamento.": ["Bill copies and instalment plans.", "Duplicados y fraccionamiento."],
    "Iluminação pública": ["Street lighting", "Alumbrado público"], "Lâmpadas apagadas.": ["Street lights out.", "Farolas apagadas."], "Coleta de lixo": ["Waste collection", "Recogida de basura"], "Coleta e entulho.": ["Collection and rubble.", "Recogida y escombros."],
    "Reclamações e sugestões.": ["Complaints and suggestions.", "Quejas y sugerencias."],
    "Segunda via do IPTU": ["Copy of the property tax bill", "Duplicado del recibo del IPTU"], "Poste apagado": ["Street light out", "Farola apagada"], "Coleta de entulho": ["Rubble collection", "Recogida de escombros"],
    "Rua inteira sem iluminação – Bairro Centro": ["Whole street without lighting – Centro district", "Calle entera sin alumbrado – barrio Centro"], "Coleta de entulho – Rua das Flores": ["Rubble collection – Rua das Flores", "Recogida de escombros – Rua das Flores"],
    "Parcelamento do IPTU": ["Property tax instalment plan", "Fraccionamiento del IPTU"], "Agendamento on-line da coleta": ["Online booking of collections", "Cita en línea para la recogida"],
    "Perguntas frequentes – Tributos (IPTU)": ["FAQ – Property tax (IPTU)", "Preguntas frecuentes – Impuestos (IPTU)"], "Tributos (IPTU) – sistema": ["Property tax (IPTU) – system", "Impuestos (IPTU) – sistema"], "Iluminação pública – sistema": ["Street lighting – system", "Alumbrado público – sistema"],

    /* HR */
    "Atendimento RH": ["HR helpdesk", "Atención de RR. HH."], "Folha de pagamento": ["Payroll", "Nómina"], "Benefícios": ["Benefits", "Beneficios"],
    "Holerites e descontos.": ["Payslips and deductions.", "Nóminas y descuentos."], "Plano de saúde, VR e VA.": ["Health plan and meal/food allowances.", "Seguro médico y vales de comida."],
    "Admissão e desligamento": ["Onboarding and offboarding", "Altas y bajas"], "Documentação e acessos.": ["Paperwork and access.", "Documentación y accesos."], "Férias": ["Holidays", "Vacaciones"], "Programação e pagamento.": ["Scheduling and payment.", "Programación y pago."],
    "Dúvida sobre o holerite": ["Question about my payslip", "Duda sobre la nómina"], "Incluir dependente no plano de saúde": ["Add a dependant to the health plan", "Añadir un dependiente al seguro médico"], "Programar férias": ["Schedule holidays", "Programar vacaciones"],
    "Dúvida sobre desconto no holerite": ["Question about a payslip deduction", "Duda sobre un descuento en la nómina"], "Holerites de novembro não liberados": ["November payslips not released", "Nóminas de noviembre no publicadas"],
    "Admissão – 5 analistas em janeiro": ["Onboarding – 5 analysts in January", "Alta – 5 analistas en enero"], "Portal de autoatendimento de férias": ["Holiday self-service portal", "Portal de autoservicio de vacaciones"],
    "Perguntas frequentes – Folha de pagamento": ["FAQ – Payroll", "Preguntas frecuentes – Nómina"], "Folha de pagamento – sistema": ["Payroll – system", "Nómina – sistema"], "Benefícios – sistema": ["Benefits – system", "Beneficios – sistema"],

    /* Healthcare */
    "Recepção e agendamento": ["Reception and scheduling", "Recepción y citas"], "Engenharia clínica": ["Clinical engineering", "Ingeniería clínica"], "Faturamento": ["Billing", "Facturación"],
    "Agendamento e recepção": ["Scheduling and reception", "Citas y recepción"], "Marcação de consultas e exames.": ["Booking appointments and tests.", "Reserva de consultas y pruebas."],
    "Acesso ao prontuário eletrônico": ["Access to electronic health records", "Acceso a la historia clínica electrónica"], "Perfis de acesso ao sistema clínico.": ["Access profiles for the clinical system.", "Perfiles de acceso al sistema clínico."],
    "Manutenção de equipamentos": ["Equipment maintenance", "Mantenimiento de equipos"], "Equipamentos médicos e predial.": ["Medical equipment and building.", "Equipos médicos y edificio."],
    "Faturamento de convênios": ["Health insurer billing", "Facturación a aseguradoras"], "Guias, glosas e cobranças.": ["Claims, denials and collections.", "Autorizaciones, glosas y cobros."],
    "Solicitar acesso ao prontuário": ["Request access to health records", "Solicitar acceso a la historia clínica"], "Manutenção de equipamento": ["Equipment maintenance", "Mantenimiento de equipo"], "Problema no agendamento": ["Scheduling problem", "Problema con las citas"],
    "Sistema de agendamento indisponível no ambulatório": ["Scheduling system down in the outpatient clinic", "Sistema de citas no disponible en consultas externas"], "Acesso ao prontuário para nova médica residente": ["Health-record access for a new resident doctor", "Acceso a la historia clínica para una nueva médica residente"],
    "Manutenção da autoclave do centro cirúrgico": ["Operating theatre autoclave maintenance", "Mantenimiento del autoclave del quirófano"], "Guias de convênio rejeitadas em lote": ["Batch of insurer claims rejected", "Lote de autorizaciones de aseguradora rechazadas"],
    "Glosas recorrentes por código de procedimento": ["Recurring claim denials by procedure code", "Glosas recurrentes por código de procedimiento"], "Atualização do sistema de faturamento": ["Billing system upgrade", "Actualización del sistema de facturación"],
    "Perguntas frequentes – Agendamento e recepção": ["FAQ – Scheduling and reception", "Preguntas frecuentes – Citas y recepción"], "Agendamento e recepção – sistema": ["Scheduling and reception – system", "Citas y recepción – sistema"], "Acesso ao prontuário eletrônico – sistema": ["Electronic health records – system", "Historia clínica electrónica – sistema"],

    /* Telecom */
    "Suporte N1": ["Level 1 support", "Soporte N1"], "NOC": ["NOC", "NOC"], "Campo": ["Field team", "Campo"],
    "Internet fibra": ["Fibre broadband", "Internet de fibra"], "Banda larga residencial.": ["Home broadband.", "Banda ancha residencial."], "Telefonia móvel": ["Mobile", "Telefonía móvil"], "Planos e chips.": ["Plans and SIM cards.", "Planes y tarjetas SIM."],
    "Instalação": ["Installation", "Instalación"], "Agenda de técnicos.": ["Technician scheduling.", "Agenda de técnicos."],
    "Internet lenta ou caindo": ["Internet slow or dropping", "Internet lenta o con cortes"], "Agendar instalação": ["Book an installation", "Programar una instalación"], "Portabilidade": ["Number porting", "Portabilidad"],
    "Rompimento de fibra – região Norte": ["Fibre cut – North region", "Corte de fibra – región Norte"], "Cliente sem sinal após troca de chip": ["Customer has no signal after a SIM swap", "Cliente sin señal tras cambiar la SIM"],
    "Instalação em condomínio novo": ["Installation in a new residential complex", "Instalación en un residencial nuevo"], "Quedas por superaquecimento de OLT": ["Outages caused by OLT overheating", "Caídas por sobrecalentamiento de la OLT"], "Upgrade de firmware das OLTs": ["OLT firmware upgrade", "Actualización del firmware de las OLT"],
    "Perguntas frequentes – Internet fibra": ["FAQ – Fibre broadband", "Preguntas frecuentes – Internet de fibra"], "Internet fibra – sistema": ["Fibre broadband – system", "Internet de fibra – sistema"], "Telefonia móvel – sistema": ["Mobile – system", "Telefonía móvil – sistema"],

    /* Corporate IT */
    "Central de serviço (N1)": ["Service desk (level 1)", "Centro de servicios (N1)"], "Suporte técnico (N2)": ["Technical support (level 2)", "Soporte técnico (N2)"], "Infraestrutura": ["Infrastructure", "Infraestructura"],
    "E-mail e colaboração": ["E-mail and collaboration", "Correo y colaboración"], "Correio, agenda e reuniões on-line.": ["Mail, calendar and online meetings.", "Correo, agenda y reuniones en línea."],
    "Acesso e identidade": ["Access and identity", "Acceso e identidad"], "Contas, senhas e permissões.": ["Accounts, passwords and permissions.", "Cuentas, contraseñas y permisos."],
    "Estações de trabalho": ["Workstations", "Puestos de trabajo"], "Notebooks, monitores e periféricos.": ["Laptops, monitors and peripherals.", "Portátiles, monitores y periféricos."], "ERP": ["ERP", "ERP"], "Sistema de gestão da empresa.": ["Company management system.", "Sistema de gestión de la empresa."],
    "Redefinir senha": ["Reset password", "Restablecer contraseña"], "Novo acesso a sistema": ["New system access", "Nuevo acceso a un sistema"], "Novo equipamento": ["New equipment", "Nuevo equipo"], "Relatar um problema": ["Report a problem", "Informar de un problema"],
    "E-mail fora do ar para a filial Recife": ["E-mail down for the Recife branch", "Correo caído en la sucursal de Recife"], "Notebook não liga após atualização": ["Laptop will not start after an update", "El portátil no arranca tras una actualización"],
    "Acesso ao ERP – módulo financeiro": ["ERP access – finance module", "Acceso al ERP – módulo financiero"], "Redefinir senha da VPN": ["Reset VPN password", "Restablecer la contraseña de la VPN"], "Lentidão no ERP no fechamento": ["ERP slowness at month-end close", "Lentitud del ERP en el cierre"],
    "Quedas recorrentes do e-mail": ["Recurring e-mail outages", "Caídas recurrentes del correo"], "Atualizar o servidor de e-mail": ["Upgrade the e-mail server", "Actualizar el servidor de correo"], "Autoatendimento de senha": ["Password self-service", "Autoservicio de contraseñas"],
    "Perguntas frequentes – E-mail e colaboração": ["FAQ – E-mail and collaboration", "Preguntas frecuentes – Correo y colaboración"], "E-mail e colaboração – sistema": ["E-mail and collaboration – system", "Correo y colaboración – sistema"], "Acesso e identidade – sistema": ["Access and identity – system", "Acceso e identidad – sistema"],

    /* Retail */
    "Suporte às lojas": ["Store support", "Soporte a tiendas"], "E-commerce": ["E-commerce", "Comercio electrónico"], "Logística": ["Logistics", "Logística"],
    "PDV e caixa": ["POS and tills", "TPV y cajas"], "Frente de caixa e TEF.": ["Checkout and card payments (EFT).", "Línea de cajas y pagos con tarjeta (TEF)."], "Estoque e reposição": ["Stock and replenishment", "Inventario y reposición"], "Pedidos e transferências.": ["Orders and transfers.", "Pedidos y traspasos."],
    "Loja on-line.": ["Online store.", "Tienda en línea."], "Promoções e preços": ["Promotions and pricing", "Promociones y precios"], "Cadastro de ofertas.": ["Setting up offers.", "Alta de ofertas."],
    "Caixa travado": ["Till frozen", "Caja bloqueada"], "Pedido de reposição urgente": ["Urgent replenishment order", "Pedido de reposición urgente"], "Cadastrar promoção": ["Set up a promotion", "Dar de alta una promoción"],
    "TEF fora do ar na loja 12": ["Card payments (EFT) down in store 12", "Pagos con tarjeta (TEF) caídos en la tienda 12"], "Preço divergente na gôndola": ["Shelf price does not match", "Precio distinto en el lineal"],
    "Reposição de estoque – Black Friday": ["Stock replenishment – Black Friday", "Reposición de inventario – Black Friday"], "Cadastro da promoção de verão": ["Setting up the summer promotion", "Alta de la promoción de verano"],
    "Quedas de TEF às sextas-feiras": ["Card payment (EFT) outages on Fridays", "Caídas de TEF los viernes"], "Nova versão do PDV em 40 lojas": ["New POS version in 40 stores", "Nueva versión del TPV en 40 tiendas"],
    "Perguntas frequentes – PDV e caixa": ["FAQ – POS and tills", "Preguntas frecuentes – TPV y cajas"], "PDV e caixa – sistema": ["POS and tills – system", "TPV y cajas – sistema"], "Estoque e reposição – sistema": ["Stock and replenishment – system", "Inventario y reposición – sistema"],

    /* VerdePay */
    "Infraestrutura e Cloud (SRE)": ["Infrastructure and cloud (SRE)", "Infraestructura y nube (SRE)"], "Sustentação de aplicação": ["Application support", "Soporte de aplicaciones"], "SOC – Cibersegurança": ["SOC – Cybersecurity", "SOC – Ciberseguridad"], "Central de atendimento (N1)": ["Customer service desk (level 1)", "Centro de atención (N1)"],
    "App VerdePay (iOS, Android e web)": ["VerdePay app (iOS, Android and web)", "App VerdePay (iOS, Android y web)"], "Aplicativo do cliente.": ["Customer app.", "App del cliente."],
    "Pix: envio e recebimento": ["Pix: sending and receiving", "Pix: envío y recepción"], "Cobrança (boleto, Pix QR e link)": ["Collections (boleto, Pix QR and payment link)", "Cobros (boleto, Pix QR y enlace de pago)"], "Recebimentos dos clientes da VerdePay.": ["Payments received by VerdePay customers.", "Cobros de los clientes de VerdePay."],
    "Cartão de débito virtual": ["Virtual debit card", "Tarjeta de débito virtual"], "Emissão, autorização e carteira digital.": ["Issuing, authorisation and digital wallet.", "Emisión, autorización y billetera digital."],
    "Plataforma em nuvem": ["Cloud platform", "Plataforma en la nube"], "Kubernetes, bancos de dados, filas e rede.": ["Kubernetes, databases, queues and network.", "Kubernetes, bases de datos, colas y red."],
    "Identidade e acesso": ["Identity and access", "Identidad y acceso"], "Login, biometria, MFA e sessões.": ["Sign-in, biometrics, MFA and sessions.", "Inicio de sesión, biometría, MFA y sesiones."],
    "Segurança e antifraude": ["Security and anti-fraud", "Seguridad y antifraude"], "SOC, SIEM, WAF e regras antifraude.": ["SOC, SIEM, WAF and anti-fraud rules.", "SOC, SIEM, WAF y reglas antifraude."],
    "Relatar falha no app": ["Report an app failure", "Informar de un fallo en la app"], "Pix não creditado ou com atraso": ["Pix not credited or delayed", "Pix no acreditado o con retraso"], "Suspeita de fraude, golpe ou ataque": ["Suspected fraud, scam or attack", "Sospecha de fraude, estafa o ataque"],
    "Acesso a logs ou ambientes": ["Access to logs or environments", "Acceso a logs o entornos"], "Novo ambiente para parceiro": ["New environment for a partner", "Nuevo entorno para un socio"], "Operação do produto": ["Product operations", "Operación del producto"],
    "[Infra] Latência alta no banco de dados do Pix": ["[Infra] High latency on the Pix database", "[Infra] Latencia alta en la base de datos de Pix"],
    "O p95 do Pix subiu de 400 ms para 3,2 s às 9h de segunda-feira. Alerta automático do monitoramento. Mitigado com o aumento do pool de conexões; a causa raiz está no PRB-0001.": ["Pix p95 rose from 400 ms to 3.2 s at 9 am on Monday. Automatic monitoring alert. Mitigated by enlarging the connection pool; the root cause is tracked in PRB-0001.", "El p95 de Pix subió de 400 ms a 3,2 s a las 9 h del lunes. Alerta automática de la monitorización. Mitigado ampliando el pool de conexiones; la causa raíz está en PRB-0001."],
    "[Infra] Nó do cluster Kubernetes indisponível em uma zona": ["[Infra] Kubernetes cluster node unavailable in one zone", "[Infra] Nodo del clúster Kubernetes no disponible en una zona"],
    "Um nó ficou indisponível e os pods foram remanejados automaticamente. Sem impacto para os clientes.": ["A node became unavailable and the pods were rescheduled automatically. No customer impact.", "Un nodo quedó no disponible y los pods se reubicaron automáticamente. Sin impacto para los clientes."],
    "[Infra] Certificado TLS da API de cobrança vence em 5 dias": ["[Infra] Collections API TLS certificate expires in 5 days", "[Infra] El certificado TLS de la API de cobros vence en 5 días"],
    "Alerta preventivo do monitoramento. A renovação está na mudança CHG-0002.": ["Preventive monitoring alert. Renewal is covered by change CHG-0002.", "Alerta preventiva de la monitorización. La renovación está en el cambio CHG-0002."],
    "[Infra] Fila de Pix recebido com atraso de processamento": ["[Infra] Incoming Pix queue processing delay", "[Infra] Cola de Pix recibidos con retraso de procesamiento"],
    "Atraso médio de 40 s na notificação de Pix recebido. Consumidores escalados; em acompanhamento.": ["Average 40 s delay in incoming Pix notifications. Consumers scaled out; being monitored.", "Retraso medio de 40 s en la notificación de Pix recibidos. Consumidores escalados; en seguimiento."],
    "[App] Falha no login com biometria no iOS 18.2": ["[App] Biometric sign-in failure on iOS 18.2", "[App] Fallo del inicio de sesión biométrico en iOS 18.2"],
    "Clientes de iPhone não conseguem entrar com Face ID depois de atualizar o sistema. Contorno: entrar com a senha.": ["iPhone customers cannot sign in with Face ID after updating iOS. Workaround: sign in with the password.", "Los clientes de iPhone no pueden entrar con Face ID tras actualizar iOS. Solución temporal: entrar con la contraseña."],
    "[App] Pix QR dinâmico não é gerado para alguns clientes": ["[App] Dynamic Pix QR is not generated for some customers", "[App] El Pix QR dinámico no se genera para algunos clientes"],
    "Erro ao gerar o QR de cobranças com vencimento no fim de semana. Aguardando exemplos do cliente.": ["Error generating the QR for charges due at the weekend. Waiting for examples from the customer.", "Error al generar el QR de cobros con vencimiento en fin de semana. A la espera de ejemplos del cliente."],
    "[App] Extrato não carrega em contas com muitos lançamentos": ["[App] Statement does not load for accounts with many transactions", "[App] El extracto no carga en cuentas con muchos movimientos"],
    "Tempo esgotado em contas com mais de 5 mil lançamentos. A correção está no planejamento, na Sprint 14.": ["Timeout for accounts with more than 5,000 transactions. The fix is in the planning, Sprint 14.", "Tiempo agotado en cuentas con más de 5.000 movimientos. La corrección está en la planificación, Sprint 14."],
    "[App] Push de compra no cartão chega com atraso": ["[App] Card purchase push notifications arrive late", "[App] La notificación push de compra con tarjeta llega con retraso"],
    "Notificações com até 10 minutos de atraso. Corrigido na Sprint 13.": ["Notifications up to 10 minutes late. Fixed in Sprint 13.", "Notificaciones con hasta 10 minutos de retraso. Corregido en el Sprint 13."],
    "[App] Erro intermitente ao gerar boletos em lote": ["[App] Intermittent error generating boletos in bulk", "[App] Error intermitente al generar boletos en lote"],
    "Lotes com mais de 200 boletos falhavam. Corrigido na Sprint 11, durante o hypercare.": ["Batches of more than 200 boletos failed. Fixed in Sprint 11, during hypercare.", "Los lotes de más de 200 boletos fallaban. Corregido en el Sprint 11, durante el hypercare."],
    "[Cyber] Credential stuffing na API de login (12 mil tentativas)": ["[Cyber] Credential stuffing on the login API (12,000 attempts)", "[Cyber] Credential stuffing en la API de inicio de sesión (12.000 intentos)"],
    "Pico de tentativas de login vindas de 300 IPs. O WAF bloqueou e nenhuma conta foi comprometida. Ver PRB-0003.": ["Spike in login attempts from 300 IPs. The WAF blocked them and no account was compromised. See PRB-0003.", "Pico de intentos de inicio de sesión desde 300 IP. El WAF los bloqueó y ninguna cuenta se vio comprometida. Ver PRB-0003."],
    "[Cyber] Campanha de phishing usando a marca VerdePay": ["[Cyber] Phishing campaign using the VerdePay brand", "[Cyber] Campaña de phishing que usa la marca VerdePay"],
    "SMS falsos pedem atualização de cadastro. Pedido de derrubada do domínio feito e alerta publicado no app.": ["Fake text messages ask customers to update their details. Domain takedown requested and an alert published in the app.", "SMS falsos piden actualizar los datos. Se solicitó el cierre del dominio y se publicó una alerta en la app."],
    "[Cyber] Vulnerabilidade crítica em biblioteca de log do back-end": ["[Cyber] Critical vulnerability in a back-end logging library", "[Cyber] Vulnerabilidad crítica en una biblioteca de logs del back-end"],
    "Vulnerabilidade crítica (CVE) publicada hoje. Inventário concluído; a correção está na mudança CHG-0004.": ["Critical vulnerability (CVE) published today. Inventory complete; the fix is in change CHG-0004.", "Vulnerabilidad crítica (CVE) publicada hoy. Inventario completado; la corrección está en el cambio CHG-0004."],
    "[Cyber] Acesso administrativo fora do horário no console de nuvem": ["[Cyber] Out-of-hours admin access to the cloud console", "[Cyber] Acceso administrativo fuera de horario a la consola de la nube"],
    "Alerta do SIEM: login de administrador às 3h. Em verificação com o dono da conta.": ["SIEM alert: administrator sign-in at 3 am. Being checked with the account owner.", "Alerta del SIEM: inicio de sesión de administrador a las 3 h. En verificación con el titular de la cuenta."],
    "Picos de latência no banco do Pix às segundas, 9h": ["Pix database latency spikes on Mondays at 9 am", "Picos de latencia en la base de datos de Pix los lunes a las 9 h"],
    "Causa raiz: as consultas da conciliação concorrem com o Pix. Erro conhecido; a solução definitiva é a réplica de leitura (CHG-0001), planejada na Sprint 15.": ["Root cause: reconciliation queries compete with Pix. Known error; the permanent fix is the read replica (CHG-0001), planned for Sprint 15.", "Causa raíz: las consultas de conciliación compiten con Pix. Error conocido; la solución definitiva es la réplica de lectura (CHG-0001), planificada para el Sprint 15."],
    "Falhas recorrentes na biometria após atualizações do iOS": ["Recurring biometric failures after iOS updates", "Fallos recurrentes de biometría tras actualizaciones de iOS"],
    "Três incidentes em dois meses. Em análise com o fornecedor do SDK de biometria.": ["Three incidents in two months. Under analysis with the biometrics SDK vendor.", "Tres incidentes en dos meses. En análisis con el proveedor del SDK de biometría."],
    "Tentativas recorrentes de credential stuffing": ["Recurring credential stuffing attempts", "Intentos recurrentes de credential stuffing"],
    "Ataques semanais. Ações: limitação de taxa, MFA por aplicativo (no backlog do planejamento) e bloqueio por reputação de IP.": ["Weekly attacks. Actions: rate limiting, app-based MFA (in the planning backlog) and IP reputation blocking.", "Ataques semanales. Acciones: limitación de tasa, MFA por aplicación (en el backlog de la planificación) y bloqueo por reputación de IP."],
    "Réplica de leitura do banco do Pix e conciliação separada": ["Read replica for the Pix database and separate reconciliation", "Réplica de lectura de la base de datos de Pix y conciliación separada"],
    "Mudança normal. Janela: sábado, das 2h às 4h. Plano de retorno: voltar a conciliação para o banco primário.": ["Normal change. Window: Saturday, 2 am to 4 am. Back-out plan: move reconciliation back to the primary database.", "Cambio normal. Ventana: sábado, de 2 h a 4 h. Plan de vuelta atrás: devolver la conciliación a la base de datos principal."],
    "Renovação automática de certificados TLS": ["Automatic TLS certificate renewal", "Renovación automática de certificados TLS"],
    "Mudança padrão: renovação automática 30 dias antes do vencimento.": ["Standard change: automatic renewal 30 days before expiry.", "Cambio estándar: renovación automática 30 días antes del vencimiento."],
    "WAF com limitação de taxa no login": ["WAF rate limiting on sign-in", "WAF con limitación de tasa en el inicio de sesión"],
    "Mudança emergencial aplicada após o ataque de credential stuffing.": ["Emergency change applied after the credential stuffing attack.", "Cambio de emergencia aplicado tras el ataque de credential stuffing."],
    "Atualizar a biblioteca de log vulnerável em todos os serviços": ["Update the vulnerable logging library in all services", "Actualizar la biblioteca de logs vulnerable en todos los servicios"],
    "Mudança emergencial em avaliação pelo comitê de mudanças (CAB): 14 serviços afetados.": ["Emergency change under review by the change advisory board (CAB): 14 services affected.", "Cambio de emergencia en evaluación por el comité de cambios (CAB): 14 servicios afectados."],
    "Acesso de leitura aos logs de produção para a equipe de cobrança": ["Read access to production logs for the collections team", "Acceso de lectura a los logs de producción para el equipo de cobros"],
    "Acesso temporário por 30 dias para investigar o incidente do Pix QR.": ["Temporary 30-day access to investigate the Pix QR incident.", "Acceso temporal de 30 días para investigar el incidente del Pix QR."],
    "Novo ambiente de homologação para o parceiro de cartão": ["New staging environment for the card partner", "Nuevo entorno de preproducción para el socio de tarjetas"],
    "Ambiente isolado para os testes de tokenização da carteira digital.": ["Isolated environment for digital wallet tokenisation tests.", "Entorno aislado para las pruebas de tokenización de la billetera digital."],
    "Resposta automática a incidentes de fraude (SOAR)": ["Automated response to fraud incidents (SOAR)", "Respuesta automática a incidentes de fraude (SOAR)"],
    "Automatizar o bloqueio preventivo e a comunicação com o cliente nos alertas de fraude.": ["Automate preventive blocking and customer communication on fraud alerts.", "Automatizar el bloqueo preventivo y la comunicación con el cliente en las alertas de fraude."],
    "Runbook: latência alta no banco do Pix": ["Runbook: high latency on the Pix database", "Runbook: latencia alta en la base de datos de Pix"],
    "1. Confirme o alerta no painel do Pix (p95 acima de 1 s).\n2. Verifique as conexões ativas e as consultas lentas no banco.\n3. Se a conciliação estiver rodando, pause o job.\n4. Escale para o SRE de plantão se não normalizar em 15 minutos (P1).\n5. Registre a linha do tempo no incidente.": [
      "1. Confirm the alert on the Pix dashboard (p95 above 1 s).\n2. Check active connections and slow queries on the database.\n3. If reconciliation is running, pause the job.\n4. Escalate to the on-call SRE if it does not recover within 15 minutes (P1).\n5. Record the timeline in the incident.",
      "1. Confirma la alerta en el panel de Pix (p95 superior a 1 s).\n2. Revisa las conexiones activas y las consultas lentas en la base de datos.\n3. Si la conciliación está en marcha, pausa el job.\n4. Escala al SRE de guardia si no se normaliza en 15 minutos (P1).\n5. Registra la cronología en el incidente."],
    "Runbook: credential stuffing no login": ["Runbook: credential stuffing on sign-in", "Runbook: credential stuffing en el inicio de sesión"],
    "1. Confirme o pico no SIEM (tentativas por IP e por conta).\n2. Ative a regra de limitação de taxa no WAF.\n3. Bloqueie as faixas de IP com má reputação.\n4. Force a troca de senha das contas com login suspeito bem-sucedido.\n5. Acione o SOC e abra um problema se o ataque se repetir.": [
      "1. Confirm the spike in the SIEM (attempts per IP and per account).\n2. Turn on the WAF rate-limiting rule.\n3. Block IP ranges with a poor reputation.\n4. Force a password change on accounts with a suspicious successful sign-in.\n5. Call the SOC and open a problem if the attack repeats.",
      "1. Confirma el pico en el SIEM (intentos por IP y por cuenta).\n2. Activa la regla de limitación de tasa en el WAF.\n3. Bloquea los rangos de IP con mala reputación.\n4. Fuerza el cambio de contraseña en las cuentas con un inicio de sesión sospechoso que tuvo éxito.\n5. Avisa al SOC y abre un problema si el ataque se repite."],
    "Como o cliente contesta um Pix (MED)": ["How a customer disputes a Pix (MED)", "Cómo reclama un cliente un Pix (MED)"],
    "1. No app: Extrato → Pix → Contestar.\n2. O pedido é enviado ao banco recebedor em até 24 horas.\n3. O prazo de análise é de até 7 dias.\n4. O cliente acompanha em “Meus chamados”.": [
      "1. In the app: Statement → Pix → Dispute.\n2. The request is sent to the receiving bank within 24 hours.\n3. The review takes up to 7 days.\n4. The customer follows progress in “My tickets”.",
      "1. En la app: Extracto → Pix → Reclamar.\n2. La solicitud se envía al banco receptor en un plazo de 24 horas.\n3. El análisis tarda hasta 7 días.\n4. El cliente sigue el avance en «Mis tickets»."],
    "Phishing com a marca VerdePay: o que fazer": ["Phishing using the VerdePay brand: what to do", "Phishing con la marca VerdePay: qué hacer"],
    "1. Registre o incidente com as imagens e os links recebidos.\n2. O SOC pede a derrubada do domínio.\n3. Publique o alerta no app e nas redes sociais.\n4. Lembre aos clientes: a VerdePay nunca pede senha nem código por SMS ou e-mail.": [
      "1. Log the incident with the images and links received.\n2. The SOC requests the domain takedown.\n3. Publish the alert in the app and on social media.\n4. Remind customers: VerdePay never asks for passwords or codes by text message or e-mail.",
      "1. Registra el incidente con las imágenes y los enlaces recibidos.\n2. El SOC solicita el cierre del dominio.\n3. Publica la alerta en la app y en las redes sociales.\n4. Recuerda a los clientes: VerdePay nunca pide contraseñas ni códigos por SMS o correo."],
    "App VerdePay (iOS e Android)": ["VerdePay app (iOS and Android)", "App VerdePay (iOS y Android)"], "Provedor de identidade (login e biometria)": ["Identity provider (sign-in and biometrics)", "Proveedor de identidad (inicio de sesión y biometría)"],
    "API Gateway": ["API gateway", "API Gateway"], "Serviço de Pix": ["Pix service", "Servicio de Pix"], "Serviço de cobrança": ["Collections service", "Servicio de cobros"], "Banco de dados do Pix (PostgreSQL)": ["Pix database (PostgreSQL)", "Base de datos de Pix (PostgreSQL)"],
    "Fila de mensagens (Kafka)": ["Message queue (Kafka)", "Cola de mensajes (Kafka)"], "Cluster Kubernetes de produção": ["Production Kubernetes cluster", "Clúster Kubernetes de producción"], "WAF e CDN": ["WAF and CDN", "WAF y CDN"], "SIEM do SOC": ["SOC SIEM", "SIEM del SOC"],

    /* Service desk de TI / TI, Infraestrutura e SOC (template centres) */
    "Departamento pessoal": ["Personnel administration", "Administración de personal"], "NOC – Monitoramento 24×7": ["NOC – 24×7 monitoring", "NOC – Monitorización 24×7"], "Redes e telecom": ["Networks and telecom", "Redes y telecomunicaciones"],
    "Atendimento de RH": ["HR helpdesk", "Atención de RR. HH."], "Servidores e nuvem": ["Servers and cloud", "Servidores y nube"], "CSIRT / Forense": ["CSIRT / Forensics", "CSIRT / Forense"],
    "SOC N1 – Monitoramento e triagem": ["SOC level 1 – Monitoring and triage", "SOC N1 – Monitorización y triaje"], "SOC N2 – Resposta a incidentes": ["SOC level 2 – Incident response", "SOC N2 – Respuesta a incidentes"],
    "Pagamentos e reembolsos.": ["Payments and reimbursements.", "Pagos y reembolsos."], "Faturamento e cobrança.": ["Invoicing and collections.", "Facturación y cobro."],
    "Datacenter e servidores": ["Data centre and servers", "Centro de datos y servidores"], "Servidores físicos e virtuais, armazenamento.": ["Physical and virtual servers, storage.", "Servidores físicos y virtuales, almacenamiento."],
    "Rede e telecom": ["Network and telecom", "Red y telecomunicaciones"], "LAN, Wi-Fi, links, VPN e firewall.": ["LAN, Wi-Fi, links, VPN and firewall.", "LAN, wifi, enlaces, VPN y cortafuegos."],
    "Backup e recuperação": ["Backup and recovery", "Copia de seguridad y recuperación"], "Rotinas de backup e restauração.": ["Backup and restore routines.", "Rutinas de copia de seguridad y restauración."],
    "Nuvem": ["Cloud", "Nube"], "Contas, assinaturas e recursos em nuvem.": ["Cloud accounts, subscriptions and resources.", "Cuentas, suscripciones y recursos en la nube."],
    "Folha e benefícios": ["Payroll and benefits", "Nómina y beneficios"], "Holerite, vale, plano de saúde.": ["Payslip, allowances, health plan.", "Nómina, vales y seguro médico."], "Entrada e saída de colaboradores.": ["Employees joining and leaving.", "Entrada y salida de empleados."],
    "Notebooks, monitores e softwares.": ["Laptops, monitors and software.", "Portátiles, monitores y software."],
    "Solicitar reembolso": ["Request a reimbursement", "Solicitar un reembolso"], "Despesas de viagem e outras.": ["Travel and other expenses.", "Gastos de viaje y otros."], "Novo fornecedor para pagamento.": ["New supplier to be paid.", "Nuevo proveedor para pagos."],
    "Problema com pagamento": ["Payment problem", "Problema con un pago"], "Pagamento atrasado ou divergente.": ["Late or incorrect payment.", "Pago atrasado o con diferencias."],
    "Relatar indisponibilidade de sistema ou rede": ["Report a system or network outage", "Informar de una caída de sistema o red"], "Servidor, link, VPN ou sistema fora do ar.": ["Server, link, VPN or system down.", "Servidor, enlace, VPN o sistema caído."],
    "Solicitar servidor ou máquina virtual": ["Request a server or virtual machine", "Solicitar un servidor o una máquina virtual"], "Novo servidor, VM ou ambiente.": ["New server, VM or environment.", "Nuevo servidor, VM o entorno."],
    "Liberar regra de firewall": ["Open a firewall rule", "Abrir una regla de cortafuegos"], "Abertura de porta ou acesso entre redes.": ["Opening a port or access between networks.", "Apertura de un puerto o acceso entre redes."],
    "Restaurar arquivo ou sistema do backup": ["Restore a file or system from backup", "Restaurar un archivo o sistema desde la copia de seguridad"], "Recuperar dados de uma data anterior.": ["Recover data from an earlier date.", "Recuperar datos de una fecha anterior."],
    "Dúvida sobre folha ou benefícios": ["Question about payroll or benefits", "Duda sobre nómina o beneficios"], "Erro ou dúvida no holerite ou benefício.": ["Error or question about a payslip or benefit.", "Error o duda en la nómina o un beneficio."],
    "Solicitar férias": ["Request holidays", "Solicitar vacaciones"], "Agendamento de férias.": ["Holiday scheduling.", "Programación de vacaciones."], "Declaração ou documento": ["Letter or document", "Certificado o documento"],
    "Declaração de vínculo, informe de rendimentos.": ["Employment letter, income statement.", "Certificado de empresa, certificado de retenciones."], "Admissão de colaborador": ["Employee onboarding", "Alta de un empleado"], "Preparar a entrada de uma pessoa.": ["Prepare for a new joiner.", "Preparar la incorporación de una persona."],
    "Relatar um problema de TI": ["Report an IT problem", "Informar de un problema de TI"], "Algo parou de funcionar ou está com erro.": ["Something stopped working or shows an error.", "Algo dejó de funcionar o da error."],
    "Nova senha para um sistema.": ["New password for a system.", "Nueva contraseña para un sistema."], "Permissão para usar um sistema.": ["Permission to use a system.", "Permiso para usar un sistema."], "Notebook, monitor ou periférico.": ["Laptop, monitor or peripheral.", "Portátil, monitor o periférico."],
    "Monitoramento de segurança (SOC)": ["Security monitoring (SOC)", "Monitorización de seguridad (SOC)"], "Detecção e resposta a incidentes 24×7.": ["24×7 incident detection and response.", "Detección y respuesta a incidentes 24×7."],
    "Gestão de vulnerabilidades": ["Vulnerability management", "Gestión de vulnerabilidades"], "Varreduras, correções e exceções.": ["Scans, fixes and exceptions.", "Escaneos, correcciones y excepciones."],
    "Reportar e-mail suspeito (phishing)": ["Report a suspicious e-mail (phishing)", "Informar de un correo sospechoso (phishing)"], "Recebeu um e-mail estranho? Encaminhe para análise.": ["Got a strange e-mail? Forward it for analysis.", "¿Recibiste un correo extraño? Reenvíalo para su análisis."],
    "Reportar incidente de segurança": ["Report a security incident", "Informar de un incidente de seguridad"], "Suspeita de vírus, invasão, vazamento ou acesso indevido.": ["Suspected virus, intrusion, leak or unauthorised access.", "Sospecha de virus, intrusión, filtración o acceso indebido."],
    "Solicitar exceção de segurança": ["Request a security exception", "Solicitar una excepción de seguridad"], "Liberação de site, porta ou software bloqueado.": ["Unblocking a site, port or software.", "Desbloqueo de un sitio, puerto o software."],
    "Pagamentos": ["Payments", "Pagos"], "Reembolsos": ["Reimbursements", "Reembolsos"], "Cadastro de fornecedor": ["Supplier registration", "Alta de proveedor"], "Servidores": ["Servers", "Servidores"], "Rede": ["Network", "Red"],
    "Datacenter": ["Data centre", "Centro de datos"], "Backup": ["Backup", "Copia de seguridad"], "Banco de dados": ["Database", "Base de datos"], "Documentos": ["Documents", "Documentos"], "Hardware": ["Hardware", "Hardware"], "Software": ["Software", "Software"],
    "Rede e internet": ["Network and internet", "Red e internet"], "Acesso e senha": ["Access and password", "Acceso y contraseña"], "E-mail": ["E-mail", "Correo"], "Phishing": ["Phishing", "Phishing"], "Malware": ["Malware", "Malware"],
    "Acesso indevido": ["Unauthorised access", "Acceso indebido"], "Vazamento de dados": ["Data leak", "Filtración de datos"], "Vulnerabilidade": ["Vulnerability", "Vulnerabilidad"],
    "Como redefinir sua senha": ["How to reset your password", "Cómo restablecer tu contraseña"],
    "1. Acesse o portal de senhas.\n2. Informe o seu e-mail corporativo.\n3. Siga o link recebido e crie uma senha com 12 caracteres ou mais.\n\nSe não receber o e-mail em 5 minutos, abra uma requisição “Redefinir senha”.": [
      "1. Open the password portal.\n2. Enter your work e-mail.\n3. Follow the link you receive and create a password of 12 characters or more.\n\nIf the e-mail does not arrive within 5 minutes, open a “Reset password” request.",
      "1. Abre el portal de contraseñas.\n2. Indica tu correo corporativo.\n3. Sigue el enlace recibido y crea una contraseña de 12 caracteres o más.\n\nSi no recibes el correo en 5 minutos, abre una solicitud «Restablecer contraseña»."],
    "Servidor de e-mail": ["E-mail server", "Servidor de correo"], "Diretório de usuários (SSO)": ["User directory (SSO)", "Directorio de usuarios (SSO)"], "Rede Wi-Fi do escritório": ["Office Wi-Fi network", "Red wifi de la oficina"], "Firewall de borda": ["Edge firewall", "Cortafuegos perimetral"]
  };
  function lang() { const l = String(window.MB_VARIANT || window.MB_LANG || "pt").toLowerCase(); return l === "en" ? 0 : l === "es" ? 1 : -1; }
  function isDemo(ws) { return !!DEMO_WS[String(ws || "")]; }
  function text(s, ws) {
    if (s == null || !isDemo(ws)) return s;
    const i = lang(); if (i < 0) return s;
    const v = D[String(s)]; return v ? v[i] : s;
  }
  /* Overlay for the in-memory data of a demo centre: translated copies for display; the stored data is never changed. */
  function localizeData(d, ws) {
    if (!d || !isDemo(ws) || lang() < 0) return d;
    const T = function (o, f) { if (o && typeof o[f] === "string") o[f] = text(o[f], ws); };
    const st = d.settings || {};
    Object.keys(st.groups || {}).forEach(function (k) { T(st.groups[k], "name"); });
    Object.keys(st.areas || {}).forEach(function (k) { T(st.areas[k], "name"); });
    const cat = d.catalog || {};
    ["services", "offerings", "categories"].forEach(function (g) { Object.keys(cat[g] || {}).forEach(function (k) { T(cat[g][k], "name"); T(cat[g][k], "desc"); }); });
    Object.keys(d.records || {}).forEach(function (k) { T(d.records[k], "title"); T(d.records[k], "desc"); });
    Object.keys(d.kb || {}).forEach(function (k) { T(d.kb[k], "title"); T(d.kb[k], "body"); });
    Object.keys((d.cmdb && d.cmdb.cis) || {}).forEach(function (k) { T(d.cmdb.cis[k], "name"); });
    return d;
  }
  window.CMDemoI18n = { text: text, isDemo: isDemo, localizeData: localizeData, size: Object.keys(D).length };
})();
