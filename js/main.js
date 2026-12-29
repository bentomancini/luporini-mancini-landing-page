/**
 * Luporini & Mancini Advogados Associados
 * Interatividade, animações e lógica da landing page
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 1. NAVBAR SCROLL & ACTIVE LINK SPY
  // ==========================================================================
  const header = document.getElementById('site-header');
  const navMenu = document.getElementById('nav-menu');
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    // Adiciona classe de sombra e compressão ao rolar
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Scrollspy: destaca link correspondente à seção visível
    const scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  });

  // Toggle do menu mobile
  const setMobileMenuOpen = (isOpen) => {
    if (!menuToggle || !navMenu) return;

    navMenu.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Fechar Menu' : 'Abrir Menu');
    menuToggle.innerHTML = isOpen
      ? '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'
      : '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';

    // Impede que a página role por trás do menu aberto
    document.body.style.overflow = isOpen ? 'hidden' : '';

    // O menu fechado fica invisível: devolve o foco do teclado ao botão que o abriu
    if (!isOpen && navMenu.contains(document.activeElement) && menuToggle.offsetParent) {
      menuToggle.focus({ preventScroll: true });
    }
  };

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      setMobileMenuOpen(!navMenu.classList.contains('open'));
    });

    // Fechar menu mobile ao clicar em um link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        setMobileMenuOpen(false);
      });
    });

    const closeMenuIfOpen = () => {
      if (navMenu.classList.contains('open')) setMobileMenuOpen(false);
    };

    // Fechar ao tocar fora do cabeçalho (pointerdown também funciona no Safari do iPhone)
    document.addEventListener('pointerdown', (e) => {
      if (!header.contains(e.target)) closeMenuIfOpen();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenuIfOpen();
    });

    // Fechar quando a tela passa a comportar o menu completo (mesma largura do CSS)
    window.matchMedia('(max-width: 1140px)').addListener((e) => {
      if (!e.matches) closeMenuIfOpen();
    });
  }

  // ==========================================================================
  // 2. FAQ ACCORDION
  // ==========================================================================
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    questionBtn.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');

      // Fecha todos os outros itens para um efeito acordeão limpo
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('active');
        otherItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });

      // Se não estava aberto, abre o clicado
      if (!isOpen) {
        item.classList.add('active');
        questionBtn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ==========================================================================
  // 3. MODAL DE AGENDAMENTO
  // ==========================================================================
  const openWhatsApp = (message) => {
    const whatsappUrl = `https://wa.me/5519999789664?text=${encodeURIComponent(message)}`;
    window.location.assign(whatsappUrl);
  };

  const bookingModal = document.getElementById('booking-modal');
  const openModalBtn = document.getElementById('open-modal-nav-btn');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const modalForm = document.getElementById('modal-form');

  const closeModal = () => {
    bookingModal.classList.remove('open');
    bookingModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setBackgroundInert(false);
    if (bookingOpener) bookingOpener.focus({ preventScroll: true });
  };

  const openModalMobileBtn = document.getElementById('open-modal-mobile-btn');

  if (openModalBtn) {
    openModalBtn.addEventListener('click', () => {
      setMobileMenuOpen(false);
      setBookingContext(null);
      openBookingModal(openModalBtn);
    });
  }

  if (openModalMobileBtn) {
    openModalMobileBtn.addEventListener('click', () => {
      setMobileMenuOpen(false);
      setBookingContext(null);
      openBookingModal(menuToggle);
    });
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeModal);
  }

  // Fechar modal ao clicar fora do conteúdo
  if (bookingModal) {
    bookingModal.addEventListener('click', (e) => {
      if (e.target === bookingModal) {
        closeModal();
      }
    });
  }

  // Com o modal aberto: ESC fecha e Tab circula só entre os campos dele
  document.addEventListener('keydown', (e) => {
    if (!bookingModal.classList.contains('open')) return;

    if (e.key === 'Escape') {
      closeModal();
    } else if (e.key === 'Tab') {
      const fields = bookingModal.querySelectorAll('button, input, select');
      const first = fields[0];
      const last = fields[fields.length - 1];
      const current = document.activeElement;
      const isInside = Array.from(fields).includes(current);

      if (e.shiftKey ? (current === first || !isInside) : current === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    }
  });

  // Regras que o navegador não verifica sozinho: texto só com espaços e telefone sem DDD
  const isBlank = (value) => value !== '' && value.trim() === '';

  const isPhone = (value) => {
    const digits = value.replace(/\D/g, '');
    return /^[\d\s()+.\-]+$/.test(value.trim()) && digits.length >= 10 && digits.length <= 15;
  };

  const setupValidation = (form) => {
    const fields = form.querySelectorAll('input, textarea');

    const validate = (field) => {
      let error = '';
      if (isBlank(field.value)) {
        error = 'Preencha este campo.';
      } else if (field.type === 'tel' && field.value && !isPhone(field.value)) {
        error = 'Informe o telefone com DDD, por exemplo (19) 99999-9999.';
      }
      field.setCustomValidity(error);
    };

    fields.forEach(field => {
      field.addEventListener('input', () => validate(field));
      field.addEventListener('change', () => validate(field));
    });

    // Confere de novo no envio, para campos preenchidos sem digitação
    return () => {
      fields.forEach(validate);
      return form.reportValidity();
    };
  };

  // Mantém o que foi digitado até a aba ser fechada: no iPhone e no iPad, a página pode
  // recarregar com os campos vazios quando a pessoa volta do WhatsApp
  const setupDraft = (form) => {
    const key = `rascunho-${form.id}`;
    const fields = form.querySelectorAll('input, select, textarea');

    try {
      const draft = JSON.parse(sessionStorage.getItem(key)) || {};
      fields.forEach(field => {
        if (draft[field.id]) field.value = draft[field.id];
      });
    } catch (error) {
      // Armazenamento bloqueado pelo navegador: o formulário funciona sem rascunho
    }

    const save = () => {
      const draft = {};
      fields.forEach(field => { draft[field.id] = field.value; });
      try {
        sessionStorage.setItem(key, JSON.stringify(draft));
      } catch (error) {
        // Idem
      }
    };

    form.addEventListener('input', save);
    form.addEventListener('change', save);
  };

  // Envio do formulário do modal
  if (modalForm) {
    setupDraft(modalForm);
    const isModalFormValid = setupValidation(modalForm);
    const formatoSelect = document.getElementById('modal-formato');
    const submitBtn = modalForm.querySelector('button[type="submit"]');
    const channelHint = document.getElementById('modal-channel-hint');

    const updateBookingChannel = () => {
      const isEmail = formatoSelect.value === 'E-mail';
      submitBtn.textContent = isEmail ? 'Continuar por E-mail' : 'Continuar no WhatsApp';
      channelHint.textContent = isEmail
        ? 'Preencha seus dados. Ao continuar, seu aplicativo de e-mail será aberto com o destinatário, o assunto e a mensagem preenchidos. Confira os dados e clique em Enviar para concluir a solicitação.'
        : 'Preencha seus dados e escolha o formato de atendimento. Ao continuar, confira a mensagem e toque em Enviar no WhatsApp da advocacia.';
    };

    formatoSelect.addEventListener('change', updateBookingChannel);
    updateBookingChannel();

    modalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!isModalFormValid()) return;

      const nome = document.getElementById('modal-nome').value.trim();
      const telefone = document.getElementById('modal-tel').value.trim();
      const formato = formatoSelect.value;

      const lines = [
        'Olá! Gostaria de agendar uma consulta com a Luporini & Mancini.',
        '',
        `Nome: ${nome}`,
        `Telefone / WhatsApp: ${telefone}`,
        `Formato de atendimento: ${formato}`
      ];

      if (bookingContext) {
        lines.push(
          `Área de interesse: ${bookingContext.area}`,
          `Objetivo: ${bookingContext.objetivo}`
        );
      }

      const message = lines.join('\n');

      if (formato === 'E-mail') {
        const subject = 'Agendamento de consulta - Luporini & Mancini';
        const body = message.replace(/\n/g, '\r\n');
        const emailUrl = `mailto:contatoluporiniemancini@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.assign(emailUrl);
      } else {
        openWhatsApp(message);
      }
    });
  }

  // ==========================================================================
  // 4. FORMULÁRIO DE CONTATO PRINCIPAL
  // ==========================================================================
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    setupDraft(contactForm);
    const isContactFormValid = setupValidation(contactForm);

    // "Solicitar Consulta" de cada área já deixa a área selecionada no formulário
    const areaSelect = document.getElementById('area');
    document.querySelectorAll('.practice-link[data-area]').forEach(link => {
      link.addEventListener('click', () => {
        areaSelect.value = link.dataset.area;
        areaSelect.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!isContactFormValid()) return;

      const nome = document.getElementById('nome').value.trim();
      const telefone = document.getElementById('telefone').value.trim();
      const email = document.getElementById('email').value.trim();
      const area = document.getElementById('area').value;
      const mensagem = document.getElementById('mensagem').value.trim();

      const message = [
        'Olá! Gostaria de solicitar uma consulta com a Luporini & Mancini.',
        '',
        `Nome: ${nome}`,
        `Telefone / WhatsApp: ${telefone}`,
        `E-mail: ${email}`,
        `Área de interesse: ${area}`,
        '',
        'Resumo do cenário ou dúvida:',
        mensagem
      ].join('\n');

      openWhatsApp(message);
    });
  }

  // ==========================================================================
  // 5. DIAGNÓSTICO PELO TECLADO
  // ==========================================================================
  // Mesmo comportamento de um grupo de botões de opção: setas trocam, espaço ou Enter marcam
  document.querySelectorAll('.options-grid').forEach((group, index) => {
    const category = index === 0 ? 'perfil' : 'objetivo';
    const cards = Array.from(group.querySelectorAll('.option-card'));

    group.addEventListener('keydown', (e) => {
      const current = cards.indexOf(document.activeElement);
      if (current === -1) return;

      let next = current;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        next = (current + 1) % cards.length;
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        next = (current - 1 + cards.length) % cards.length;
      } else if (e.key !== ' ' && e.key !== 'Enter') {
        return;
      }

      e.preventDefault();
      selectOption(cards[next], category);
      cards[next].focus();
    });
  });
});

// ==========================================================================
// 6. ABERTURA DO MODAL (USADA PELO MENU E PELO DIAGNÓSTICO)
// ==========================================================================
// Botão que recebe o foco de volta quando o modal fecha
let bookingOpener = null;

// Deixa o resto da página fora do alcance do teclado e do leitor de tela
function setBackgroundInert(isInert) {
  document.querySelectorAll('body > :not(#booking-modal):not(script)').forEach(element => {
    element.inert = isInert;
  });
}

function openBookingModal(opener) {
  const bookingModal = document.getElementById('booking-modal');
  bookingOpener = opener;
  bookingModal.classList.add('open');
  bookingModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  setBackgroundInert(true);

  // Foco na janela, e não no primeiro campo, para o teclado do celular não abrir sozinho
  const dialog = document.getElementById('booking-dialog');
  dialog.scrollTop = 0;
  dialog.focus({ preventScroll: true });
}

// ==========================================================================
// 7. WIDGET DE DIAGNÓSTICO JURÍDICO INTERATIVO (GLOBAL FUNCTIONS)
// ==========================================================================
let assessmentState = {
  perfil: 'civil',
  objetivo: 'iniciar_acao'
};

// Assunto levado do diagnóstico para o modal de agendamento
let bookingContext = null;

function setBookingContext(context) {
  const contextElement = document.getElementById('modal-context');
  bookingContext = context;
  contextElement.hidden = !context;
  contextElement.textContent = context ? `Assunto: ${context.area} | ${context.objetivo}` : '';
}

// Orientação conforme o objetivo escolhido na etapa 2
function getObjectiveGuidance({ perfil, objetivo }) {
  if (objetivo === 'defesa_processo') {
    return 'Como já existe um processo em andamento, o prazo de resposta é o ponto mais urgente: separe a citação ou intimação recebida e entre em contato o quanto antes.';
  }
  if (objetivo === 'analise_preventiva') {
    return 'Como o seu objetivo é preventivo, tenha em mãos o contrato ou os documentos que deseja revisar, para que os riscos sejam avaliados antes de qualquer decisão.';
  }
  if (objetivo === 'calculo_revisao') {
    return perfil === 'previdenciario'
      ? 'Para o cálculo ou a revisão, separe o extrato CNIS, disponível no Meu INSS, e a carta de concessão, caso já receba o benefício.'
      : 'Para o cálculo ou a revisão, separe os comprovantes dos valores envolvidos. Se o assunto for um benefício do INSS, informe isso no primeiro contato.';
  }
  return 'Para ajuizar uma ação ou fazer um pedido, o primeiro passo é reunir seus documentos pessoais e as provas do caso, para que os sócios avaliem a viabilidade e os prazos.';
}

function selectOption(element, category) {
  const parent = element.parentElement;
  parent.querySelectorAll('.option-card').forEach(card => {
    const isSelected = card === element;
    card.classList.toggle('selected', isSelected);
    card.setAttribute('aria-checked', String(isSelected));
    card.tabIndex = isSelected ? 0 : -1;
  });
  assessmentState[category] = element.getAttribute('data-value');
}

function goToStep(stepNumber) {
  // Atualiza indicadores de etapas
  for (let i = 1; i <= 3; i++) {
    const indicator = document.getElementById(`step-ind-${i}`);
    const pane = document.getElementById(`pane-${i}`);

    if (i <= stepNumber) {
      indicator.classList.add('active');
    } else {
      indicator.classList.remove('active');
    }

    if (i === stepNumber) {
      pane.classList.add('active');
      indicator.setAttribute('aria-current', 'step');
    } else {
      pane.classList.remove('active');
      indicator.removeAttribute('aria-current');
    }
  }

  // Se chegou na etapa 3, calcula o parecer personalizado
  if (stepNumber === 3) {
    const resultElement = document.getElementById('assessment-result-text');
    let recommendation = '';

    if (assessmentState.perfil === 'civil') {
      recommendation = 'Para demandas de Direito Civil, nossos sócios Dr. Luís Antônio Luporini Júnior, Dra. Bruna Cristina Prudencio Luporini e Dra. Anna Clara Mancini Silva oferecem assessoria em contratos, responsabilidade civil e defesa de direitos.';
    } else if (assessmentState.perfil === 'trabalhista') {
      recommendation = 'Para questões de Direito Trabalhista, nossos sócios Dr. Luís Antônio Luporini Júnior e Dra. Anna Clara Mancini Silva oferecem assessoria na defesa de direitos, análise de relações de trabalho e negociação de acordos.';
    } else if (assessmentState.perfil === 'imobiliario') {
      recommendation = 'Para o Direito Imobiliário, nossa sócia-fundadora Dra. Bruna Cristina Prudencio Luporini oferece assessoria em compra e venda de imóveis, locações, usucapião, regularização patrimonial e elaboração de contratos seguros.';
    } else if (assessmentState.perfil === 'previdenciario') {
      recommendation = 'Para o Direito Previdenciário, nossos sócios Dr. Luís Antônio Luporini Júnior e Dra. Anna Clara Mancini Silva realizam planejamento previdenciário e análise do CNIS para concessão e revisão de benefícios junto ao INSS e à Justiça.';
    } else {
      recommendation = 'Com base no seu perfil, recomendamos uma consulta direta com um dos nossos sócios para traçar uma estratégia sob medida para seu objetivo.';
    }

    resultElement.textContent = `${recommendation} ${getObjectiveGuidance(assessmentState)}`;
  }

  // Em telas pequenas, volta ao início da caixa se ele tiver ficado acima da área visível
  const assessmentBox = document.querySelector('.assessment-box');
  const headerBottom = document.getElementById('site-header').getBoundingClientRect().bottom;
  if (assessmentBox.getBoundingClientRect().top < headerBottom) {
    assessmentBox.scrollIntoView();
  }

  // O botão tocado some com a etapa anterior: leva o foco para o título da nova etapa
  document.getElementById(`pane-${stepNumber}-title`).focus({ preventScroll: true });
}

function restartAssessment() {
  ['perfil', 'objetivo'].forEach((category, index) => {
    selectOption(document.querySelector(`#pane-${index + 1} .option-card`), category);
  });
  goToStep(1);
}

function openModalWithDiagnosis() {
  setBookingContext({
    area: document.querySelector('#pane-1 .option-card.selected h4').textContent,
    objetivo: document.querySelector('#pane-2 .option-card.selected h4').textContent
  });
  openBookingModal(document.getElementById('btn-conectar-diagnostico'));
}
