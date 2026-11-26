import { BUSINESS } from '../data/business';

export interface QuoteInput {
  readonly servico: string;
  readonly nome: string;
  readonly local: string;
}

export interface QuoteValidation {
  readonly ok: boolean;
  readonly error?: string;
  readonly url?: string;
}

const DEFAULT_MESSAGE = 'Olá! Vim pelo site do Empório Verde e gostaria de atendimento.';

function sanitizeField(raw: string, maxLen: number): string {
  return raw.replace(/[<>`]/g, '').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function buildWhatsAppUrl(message?: string): string {
  const clean = sanitizeField(message || DEFAULT_MESSAGE, 450) || DEFAULT_MESSAGE;
  return `https://wa.me/${BUSINESS.whatsappDigits}?text=${encodeURIComponent(clean)}`;
}

export function buildQuoteMessage(input: QuoteInput): QuoteValidation {
  const servico = sanitizeField(input.servico, 80);
  const nome = sanitizeField(input.nome, 80);
  const local = sanitizeField(input.local, 80);

  if (!servico) {
    return { ok: false, error: 'Selecione o tipo de atendimento que você procura.' };
  }
  if (nome.length < 2) {
    return { ok: false, error: 'Informe seu nome para continuarmos no WhatsApp.' };
  }

  const locationPart = local ? ` em ${local}` : '';
  const msg = `Olá, equipe do Empório Verde! Meu nome é ${nome}${locationPart}. Gostaria de conversar sobre ${servico}.`;
  return { ok: true, url: buildWhatsAppUrl(msg) };
}
