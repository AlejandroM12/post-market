export type BusinessSettings = {
  businessName: string;
  businessTagline: string;
  taxId: string;
  address: string;
  phone: string;
  ticketFooter: string;
};

export type BusinessTicketInfo = {
  name: string;
  tagline?: string;
  taxId?: string;
  address?: string;
  phone?: string;
  footer: string;
};
