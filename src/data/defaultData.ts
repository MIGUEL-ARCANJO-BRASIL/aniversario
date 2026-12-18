import type { AppData } from '../types';

/**
 * Dados iniciais de demonstração.
 * Tudo aqui pode ser editado diretamente pela "Área dos Anfitriões" no site
 * (ou alterado neste arquivo antes de publicar).
 *
 * PINs padrão dos anfitriões (altere no painel quando quiser):
 * - Ana Cláudia: 1234
 * - Miguel: 5678
 */
export const DEFAULT_APP_DATA: AppData = {
  event: {
    title: 'Celebrando em Dose Dupla',
    subtitle: 'Duas histórias, um mesmo brinde e a alegria de reunir quem a gente ama.',
    dateTimeIso: '2026-12-23T19:30',
    venueName: 'Espaço da Igreja',
    address: 'Av. Camapuã, 2665 - Cidade de Deus, Manaus - AM, 69097-720',
    reference: 'Em frente ao Terminal 4',
    googleMapsUrl: 'https://maps.app.goo.gl/gUDZN37KTCJgcVvd8',
    wazeUrl: '',
    dressCode: 'À vontade',
  },
  celebrants: {
    tia: {
      id: 'tia',
      tabLabel: 'Ana Cláudia',
      displayName: 'Ana Cláudia',
      roleTag: 'Espaço da Claúdia',
      greetingTitle: 'Que alegria ter você comigo!',
      message:
        'Com muita alegria, quero convidar você para celebrar mais um ano de vida. Venha compartilhar comigo esse momento especial, brindar à vida e guardar boas recordações. Sua presença será o melhor presente — estou te esperando!',
      photoUrl: '/images/tia-placeholder.jpg',
      pix: {
        key: 'ana.claudia.aniversario@email.com',
        keyType: 'E-mail (exemplo)',
        holderName: 'Ana Cláudia',
        bank: 'Banco exemplo',
        message: 'Se preferir contribuir com uma cota via Pix, fique à vontade.',
      },
      hostPin: '1234',
      gifts: [
        {
          id: 'tia-gift-1',
          name: 'Perfume',
          description: 'Uma fragrância especial de sua preferência.',
        },
        {
          id: 'tia-gift-2',
          name: 'Calçado (Tamanho 37)',
          description: 'Sandália, rasteirinha ou sapato confortável — numeração 37.',
        },
        {
          id: 'tia-gift-3',
          name: 'Blusa (Tamanho G)',
          description: 'Modelo casual ou elegante — tamanho G.',
        },
        {
          id: 'tia-gift-4',
          name: 'Semijoias',
          description: 'Brincos, colar ou pulseira delicada.',
        },
        {
          id: 'tia-gift-5',
          name: 'Kit de Beleza',
          description: 'Cuidados com a pele, maquiagem ou hidratantes.',
        },
      ],
      rsvps: [
        {
          id: 'tia-rsvp-1',
          name: 'Fernanda Lima',
          phone: '11999990001',
          companions: 1,
          note: 'Ansiosa para comemorar com você!',
          confirmedAt: '2026-12-16T15:15:00.000Z',
        },
        {
          id: 'tia-rsvp-2',
          name: 'Carlos & Beatriz Souza',
          phone: '11999990002',
          companions: 1,
          confirmedAt: '2026-12-17T11:40:00.000Z',
        },
      ],
    },
    miguel: {
      id: 'miguel',
      tabLabel: 'Miguel',
      displayName: 'Miguel Arcanjo',
      roleTag: 'Espaço do Miguel',
      greetingTitle: 'Bora comemorar junto!',
      message:
        'Dividir essa comemoração com a minha tia torna tudo ainda mais especial. Obrigado por fazer parte desse ano e por tirar um tempinho para celebrar com a gente. Confirma sua presença aqui embaixo para garantir seu lugar — vai ser bom demais te ver!',
      photoUrl: '/images/miguel-placeholder.jpg',
      pix: {
        key: 'miguel.aniversario@email.com',
        keyType: 'E-mail (exemplo)',
        holderName: 'Miguel Arcanjo',
        bank: 'Banco exemplo',
        message: 'Se preferir contribuir com uma cota via Pix, fique à vontade.',
      },
      hostPin: '5678',
      gifts: [
        {
          id: 'miguel-gift-1',
          name: 'Moedor de Café Manual',
          description: 'Para melhorar o café coado do dia a dia com moagem na hora.',
          priceRange: 'R$ 130 – R$ 220',
          storeUrl: 'https://www.google.com/search?q=moedor+de+cafe+manual+inox',
        },
        {
          id: 'miguel-gift-2',
          name: 'Livro: Design do Dia a Dia',
          description: 'Edição em português (Don Norman) — ótimo para leitura no fim de semana.',
          priceRange: 'R$ 60 – R$ 95',
          storeUrl: 'https://www.google.com/search?q=livro+o+design+do+dia+a+dia+don+norman',
        },
        {
          id: 'miguel-gift-3',
          name: 'Caneca Térmica Minimalista',
          description: 'Cor azul-marinho, grafite ou preta, 350ml a 473ml.',
          priceRange: 'R$ 95 – R$ 170',
          storeUrl: 'https://www.google.com/search?q=caneca+termica+minimalista+azul+preta',
        },
        {
          id: 'miguel-gift-4',
          name: 'Vinho Tinto Seco (Escolha Livre)',
          description: 'Qualquer rótulo que você curta — Malbec, Cabernet ou Carménère.',
          priceRange: 'R$ 70 – R$ 150',
          storeUrl: 'https://www.google.com/search?q=vinho+tinto+seco+malbec+reserva',
        },
      ],
      rsvps: [
        {
          id: 'miguel-rsvp-1',
          name: 'Rafael Mendes',
          phone: '11988880001',
          companions: 0,
          note: 'Tô dentro, conta comigo!',
          confirmedAt: '2026-12-17T19:05:00.000Z',
        },
        {
          id: 'miguel-rsvp-2',
          name: 'Juliana Rocha',
          phone: '11988880002',
          companions: 1,
          confirmedAt: '2026-12-18T10:12:00.000Z',
        },
      ],
    },
  },
  updatedAt: '2026-12-18T12:00:00.000Z',
};
