import type { InvitationConfig } from '../types/invitation';
import { IVORY_GOLD } from './themePresets';

export const seedInvitation: InvitationConfig = {
  event: {
    kicker: 'Tengo el honor de invitarte a',
    monogram: 'V',
    honoreeName: 'Valentina',
    motive: 'Mis 30 años',
    eventType: 'cumpleanos',
    dateTime: '2027-04-17T19:00:00',
    endDateTime: '2027-04-17T23:30:00',
    coverMessage: 'Quiero celebrar esta noche tan especial junto a ti.',
    closingMessage: 'Una noche de baile, recuerdos y la mejor compañía. Te espero para celebrar mis 30 años.',
    coverPhotos: [],
    dedication: { kicker: 'Para ti', label: 'Invitado especial' },
  },
  theme: {
    preset: 'ivory-gold',
    tokens: { ...IVORY_GOLD },
    template: 'clasica',
    typography: 'clasica',
    paperTexture: 'ninguna',
    envelope: 'con-sobre',
  },
  family: {
    parents: [
      { role: 'Padre', name: 'Eduardo Rivera' },
      { role: 'Madre', name: 'Patricia Solano' },
    ],
    padrinos: [{ role: 'Padrinos', name: 'Familia Castillo Mendoza' }],
  },
  venues: [
    {
      kind: 'ceremonia',
      label: 'La ceremonia',
      name: 'Parroquia de San Jacinto',
      address: 'Plaza San Jacinto 18-bis, San Ángel, CDMX',
      time: '17:00 hrs',
      mapQuery: 'Parroquia de San Jacinto, San Ángel, CDMX',
    },
    {
      kind: 'recepcion',
      label: 'La recepción',
      name: 'Antigua Hacienda de Tlalpan',
      address: 'Calz. de Tlalpan 4619, Tlalpan, CDMX',
      time: '19:00 hrs',
      mapQuery: 'Antigua Hacienda de Tlalpan, Ciudad de México',
    },
  ],
  itinerary: [
    { time: '18:00', title: 'Misa de acción de gracias', icon: '⛪' },
    { time: '19:30', title: 'Recepción', detail: 'Cóctel y fotos', icon: '🎉' },
    { time: '21:00', title: 'Vals', detail: 'Baile sorpresa', icon: '🕺' },
    { time: '23:00', title: 'Pista libre', detail: 'A bailar toda la noche', icon: '💃' },
  ],
  dressCode: {
    text: 'Formal · Cocktail',
    note: 'Damas en largo, caballeros en traje. Te sugerimos evitar el blanco.',
    palette: ['#2B2118', '#8C6A3F', '#C9A961', '#FBF6EC'],
  },
  gallery: [
    { src: '/gallery/gallery-1.svg', alt: 'Recuerdo 1' },
    { src: '/gallery/gallery-2.svg', alt: 'Recuerdo 2' },
    { src: '/gallery/gallery-3.svg', alt: 'Recuerdo 3' },
    { src: '/gallery/gallery-4.svg', alt: 'Recuerdo 4' },
  ],
  rsvp: {
    message: 'Tu compañía es el mejor regalo. Si podrás acompañarme, avísame antes del',
    deadlineText: '15 de marzo de 2027',
    note: 'Puedes escribirme al 55 5555 5555.',
  },
  gifts: {
    table: {
      storeName: 'Liverpool',
      url: 'https://mesaderegalos.liverpool.com.mx/milistaderegalos/87654321',
      note: 'Código de evento: 87654321',
    },
    bank: {
      intro: 'Si prefieres hacer una transferencia:',
      rows: [
        { label: 'Banco', value: 'Banco de Ejemplo' },
        { label: 'Beneficiario', value: 'Valentina Rivera' },
        { label: 'CLABE', value: '0000 0000 0000 0000 00' },
        { label: 'Alias', value: 'valentina.treinta' },
      ],
    },
  },
  album: {
    url: 'https://photos.google.com/share/ejemplo-album-compartido',
    caption: 'Comparte tus fotos de la noche',
  },
  accessPass: {
    title: 'Invitación oficial',
    subtitle: 'Muéstralo al llegar',
    code: 'DEMO0001',
  },
  music: {
    audioUrl: '/audio/music.wav',
    title: 'Música de fondo',
    autoplayOnContinue: true,
  },
};
