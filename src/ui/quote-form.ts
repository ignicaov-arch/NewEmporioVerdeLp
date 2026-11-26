import { buildQuoteMessage } from '../domain/whatsapp';

export function initQuoteForm(): void {
  const form = document.getElementById('consulta') as HTMLFormElement | null;
  const feedback = document.getElementById('consulta-feedback');
  if (!form) return;

  form.addEventListener('submit', (event: SubmitEvent) => {
    event.preventDefault();
    const servicoEl = form.elements.namedItem('servico') as HTMLSelectElement | null;
    const nomeEl = form.elements.namedItem('nome') as HTMLInputElement | null;
    const localEl = form.elements.namedItem('local') as HTMLInputElement | null;

    const result = buildQuoteMessage({
      servico: servicoEl?.value || '',
      nome: nomeEl?.value || '',
      local: localEl?.value || ''
    });

    if (!result.ok || !result.url) {
      if (feedback) {
        feedback.textContent = result.error || 'Confira os campos antes de enviar.';
        feedback.dataset.state = 'error';
      }
      return;
    }

    if (feedback) {
      feedback.textContent = 'Mensagem preparada. Abrindo o WhatsApp oficial do Empório Verde.';
      feedback.dataset.state = 'success';
    }
    window.open(result.url, '_blank', 'noopener,noreferrer');
  });
}
