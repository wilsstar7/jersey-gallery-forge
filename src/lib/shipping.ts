export type CourierRate = { id: string; courier: string; service: string; eta: string; cost: number };

export const COURIER_RATES: CourierRate[] = [
  { id: "jne-reg", courier: "JNE", service: "REG", eta: "2-3 hari", cost: 22000 },
  { id: "jne-yes", courier: "JNE", service: "YES", eta: "1 hari", cost: 38000 },
  { id: "jnt-reg", courier: "J&T", service: "EZ", eta: "2-3 hari", cost: 21000 },
  { id: "sicepat-reg", courier: "SiCepat", service: "REG", eta: "2-4 hari", cost: 20000 },
  { id: "sicepat-best", courier: "SiCepat", service: "BEST", eta: "1-2 hari", cost: 32000 },
  { id: "pos-reg", courier: "POS Indonesia", service: "Reguler", eta: "3-5 hari", cost: 18000 },
  { id: "anteraja-reg", courier: "AnterAja", service: "Regular", eta: "2-3 hari", cost: 21000 },
  { id: "ninja-std", courier: "Ninja Xpress", service: "Standard", eta: "2-4 hari", cost: 20000 },
  { id: "instant", courier: "Instant Courier", service: "Same Day", eta: "Hari ini", cost: 55000 },
];
