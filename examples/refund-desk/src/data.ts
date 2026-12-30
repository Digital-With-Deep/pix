// Sample store data. Every person, order and amount is made up.

export type Problem = "charged_twice" | "broken" | "late" | "never_arrived" | "changed_mind";

export interface RefundRequest {
  order: string;
  customer: string;
  problem: Problem;
  /** What the customer wrote. */
  says: string;
  amount: number;
}

/** What the store's own systems know about an order. */
export interface Records {
  /** Payment references on the order. Two means that the customer was charged twice. */
  payments: string[];
  courier: "delivered" | "late" | "lost";
  deliveredDaysAgo?: number;
  /** The courier's photo of the parcel at the door. */
  doorPhoto?: string;
  /** The customer sent a photo of the damage. */
  damagePhoto?: boolean;
  /** The parcel is back in the warehouse. */
  returned?: boolean;
  refundedOn?: string;
  /** Refunds this customer had in the last 60 days. */
  earlierRefunds: number;
}

export const REQUESTS: RefundRequest[] = [
  { order: "88201", customer: "Maya Chen", problem: "broken", says: "The mug came in three pieces.", amount: 24 },
  { order: "88204", customer: "Luis Ortega", problem: "charged_twice", says: "You took the money twice.", amount: 18.5 },
  { order: "88210", customer: "Tom Becker", problem: "never_arrived", says: "It never arrived.", amount: 142 },
  { order: "88207", customer: "Priya Nair", problem: "late", says: "It came nine days late.", amount: 9 },
  { order: "88213", customer: "Ana Duarte", problem: "charged_twice", says: "I see this charge two times.", amount: 184 },
  { order: "88215", customer: "Sam Whitley", problem: "changed_mind", says: "Wrong size, I sent it back.", amount: 39 },
  { order: "88228", customer: "Grace Obi", problem: "never_arrived", says: "Still nothing after three weeks.", amount: 33 },
  { order: "88216", customer: "Jo Park", problem: "changed_mind", says: "I don't use it. Can I return it?", amount: 45 },
  { order: "88222", customer: "Elise Moreau", problem: "broken", says: "The lamp arrived cracked.", amount: 86 },
  { order: "88219", customer: "Ravi Mehta", problem: "late", says: "I paid for next day delivery.", amount: 12 },
  { order: "88225", customer: "Ken Sato", problem: "changed_mind", says: "Where is my refund?", amount: 27 },
  { order: "88230", customer: "Omar Haddad", problem: "broken", says: "The jug leaks. Photo attached.", amount: 55 },
];

export const RECORDS: Record<string, Records> = {
  "88201": { payments: ["pay_5501"], courier: "delivered", deliveredDaysAgo: 2, damagePhoto: true, earlierRefunds: 0 },
  "88204": { payments: ["pay_5507", "pay_5508"], courier: "delivered", deliveredDaysAgo: 4, earlierRefunds: 0 },
  "88207": { payments: ["pay_5512"], courier: "late", deliveredDaysAgo: 1, earlierRefunds: 0 },
  "88210": { payments: ["pay_5519"], courier: "delivered", deliveredDaysAgo: 9, doorPhoto: "Dec 21, 2:14 PM", earlierRefunds: 0 },
  "88213": { payments: ["pay_5521", "pay_5522"], courier: "delivered", deliveredDaysAgo: 3, earlierRefunds: 0 },
  "88215": { payments: ["pay_5524"], courier: "delivered", deliveredDaysAgo: 12, returned: true, earlierRefunds: 1 },
  "88216": { payments: ["pay_5430"], courier: "delivered", deliveredDaysAgo: 47, earlierRefunds: 0 },
  "88219": { payments: ["pay_5531"], courier: "late", deliveredDaysAgo: 2, earlierRefunds: 0 },
  "88222": { payments: ["pay_5533"], courier: "delivered", deliveredDaysAgo: 5, earlierRefunds: 3 },
  "88225": { payments: ["pay_5490"], courier: "delivered", deliveredDaysAgo: 20, returned: true, refundedOn: "Dec 22", earlierRefunds: 1 },
  "88228": { payments: ["pay_5476"], courier: "lost", earlierRefunds: 0 },
  "88230": { payments: ["pay_5540"], courier: "delivered", deliveredDaysAgo: 3, damagePhoto: true, earlierRefunds: 0 },
};
