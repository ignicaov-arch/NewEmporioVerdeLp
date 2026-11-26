import { describe, expect, it } from 'vitest';
import { BUSINESS } from '../src/data/business';
import { buildQuoteMessage, buildWhatsAppUrl } from '../src/domain/whatsapp';

describe('WhatsApp URL & Quote Builder', () => {
  it('gera URL oficial do Emporio Verde com texto codificado e sanitizado', () => {
    const url = buildWhatsAppUrl('  Quero <script>alert(1)</script> orçamento de vasos  ');
    expect(url.startsWith(`https://wa.me/${BUSINESS.whatsappDigits}?text=`)).toBe(true);
    expect(url).not.toContain('%3Cscript%3E');
    expect(url).toContain('or%C3%A7amento');
  });

  it('usa mensagem padrao quando entrada vazia', () => {
    const url = buildWhatsAppUrl('   ');
    expect(url).toContain('Vim%20pelo%20site%20do%20Emp%C3%B3rio%20Verde');
  });

  it('valida campos obrigatorios do formulario de orcamento', () => {
    const noService = buildQuoteMessage({ servico: '', nome: 'Maria', local: 'Centro' });
    expect(noService.ok).toBe(false);
    expect(noService.error).toContain('Selecione');

    const shortName = buildQuoteMessage({ servico: 'vasos', nome: 'A', local: 'Centro' });
    expect(shortName.ok).toBe(false);
    expect(shortName.error).toContain('Informe seu nome');
  });

  it('monta link completo com servico, nome e localidade', () => {
    const valid = buildQuoteMessage({
      servico: 'um projeto de paisagismo residencial',
      nome: 'Mariana Alves',
      local: 'Santa Eugênia II'
    });
    expect(valid.ok).toBe(true);
    expect(valid.url).toContain('Mariana%20Alves');
    expect(valid.url).toContain('Santa%20Eug%C3%AAnia%20II');
  });
});
