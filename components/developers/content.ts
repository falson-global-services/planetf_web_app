/**
 * What the reseller API really accepts and answers. Checked against the backend (routes/reseller.php and its
 * controllers): when something changes there, change it here too.
 */
export const BASE = "https://planetf.com.ng/api/reseller";

export type Body = Record<string, string | number>;
export type Field = { name: string; text: string; optional?: boolean };
export type Example = { title: string; path: string; body: Body; answer: object };
export type Service = {
  id: string;
  title: string;
  intro: string;
  steps: string[];
  fields: Field[];
  examples: Example[];
  notes?: string[];
};

const NETWORKS = "The network: m for MTN, a for Airtel, g for Glo, 9 for 9mobile (T2).";
const PAID = (amount: number, commission: number, more: object = {}) => ({
  success: 1,
  message: "Transaction Successful instantly",
  ref: "R17984530071482",
  debitAmount: amount,
  discountAmount: commission,
  ...more,
});

export const SELL: Service[] = [
  {
    id: "airtime",
    title: "Airtime",
    intro: "Top up any MTN, Airtel, Glo or 9mobile number.",
    steps: ["Ask your customer for the phone number, the network and the amount.", "Send the order to /pay.", "Read the message in the answer: delivered now, or pending."],
    fields: [
      { name: "service", text: "airtime" },
      { name: "coded", text: NETWORKS },
      { name: "phone", text: "The number to top up, 11 digits. One number in each order." },
      { name: "amount", text: "From ₦100 to ₦5,000, in numbers only." },
    ],
    examples: [{ title: "Buy airtime", path: "/pay", body: { service: "airtime", coded: "m", phone: "08030000000", amount: 500 }, answer: PAID(500, 10) }],
    notes: ["To see which networks are open and your commission, send service: airtime to /list."],
  },
  {
    id: "data",
    title: "Data",
    intro: "Sell data plans at your reseller price.",
    steps: ["Get the plans for a network from /list.", "Show them to your customer with your own selling price.", "Send the coded of the chosen plan to /pay. The price comes from us, so you don't send an amount."],
    fields: [
      { name: "service", text: "data" },
      { name: "coded", text: "In /list: m, a, g, 9, or all for every network. In /pay: the coded of the plan." },
      { name: "phone", text: "In /pay: the number to receive the data." },
    ],
    examples: [
      {
        title: "Get the plans",
        path: "/list",
        body: { service: "data", coded: "m" },
        answer: { success: 1, message: "Fetched successfully", data: [{ name: "MTN 1GB 30 days", coded: "mtn_1gb_30", price: "500", network: "MTN", product_code: "mtn-sme", status: 1 }] },
      },
      { title: "Buy a plan", path: "/pay", body: { service: "data", coded: "mtn_1gb_30", phone: "08030000000" }, answer: PAID(500, 0) },
    ],
    notes: ["Plans and prices change. Refresh your list at least once a day."],
  },
  {
    id: "fibrex",
    title: "MTN FibreX",
    intro: "Renew home internet. It works like data, with a check of the account first.",
    steps: ["Check the FibreX number with /validate and show the name to your customer.", "Get the plans from /list with coded: all, and keep the ones with product_code mtn-fibre.", "Send the coded of the plan to /pay as a data order."],
    fields: [
      { name: "service", text: "mtn-fibre in /validate, data in /pay." },
      { name: "coded", text: "mtn-fibre in /validate, the coded of the plan in /pay." },
      { name: "phone", text: "The FibreX account number." },
    ],
    examples: [
      {
        title: "Check the account",
        path: "/validate",
        body: { service: "mtn-fibre", coded: "mtn-fibre", phone: "2010000000" },
        answer: { success: 1, message: "Validated successfully", data: "ADA OBI", others: { customerName: "ADA OBI", customerAddress: "Ikeja, Lagos" } },
      },
    ],
  },
  {
    id: "tv",
    title: "TV",
    intro: "Renew DStv, GOtv and StarTimes.",
    steps: ["Get the packages from /list.", "Check the smartcard with /validate and show the name to your customer.", "Send the code of the package to /pay. The price comes from us."],
    fields: [
      { name: "service", text: "tv" },
      { name: "coded", text: "In /validate: the type of the package, such as dstv, gotv or startimes. In /pay: the code of the package." },
      { name: "phone", text: "The smartcard or IUC number, not a phone number." },
    ],
    examples: [
      {
        title: "Get the packages",
        path: "/list",
        body: { service: "tv" },
        answer: { success: 1, message: "Fetched successfully", data: [{ type: "dstv", name: "DStv Padi", code: "dstv-padi", amount: "4400.00", status: 1 }] },
      },
      { title: "Check the smartcard", path: "/validate", body: { service: "tv", coded: "dstv", phone: "1045000000" }, answer: { success: 1, message: "Validated successfully", data: "ADA OBI", details: { customerName: "ADA OBI" } } },
      { title: "Renew the package", path: "/pay", body: { service: "tv", coded: "dstv-padi", phone: "1045000000" }, answer: PAID(4400, 44) },
    ],
  },
  {
    id: "electricity",
    title: "Electricity",
    intro: "Sell prepaid tokens and pay postpaid bills.",
    steps: ["Get the electricity companies from /list.", "Check the meter with /validate and show the name to your customer.", "Send the order to /pay.", "For a prepaid meter, give your customer the token from the answer."],
    fields: [
      { name: "service", text: "electricity" },
      { name: "coded", text: "The code of the company, exactly as /list gives it." },
      { name: "phone", text: "The meter number, not a phone number." },
      { name: "type", text: "PREPAID or POSTPAID." },
      { name: "amount", text: "In /pay: ₦600 or more, in numbers only." },
    ],
    examples: [
      {
        title: "Get the companies",
        path: "/list",
        body: { service: "electricity" },
        answer: { success: 1, message: "Fetched successfully", data: [{ name: "IKEDC", code: "ikeja-electric", discount: "0.5%", status: 1 }] },
      },
      {
        title: "Check the meter",
        path: "/validate",
        body: { service: "electricity", coded: "ikeja-electric", phone: "45030000000", type: "PREPAID" },
        answer: { success: 1, message: "Validated successfully", data: "ADA OBI", others: { customerName: "ADA OBI", customerAddress: "Ikeja, Lagos" } },
      },
      {
        title: "Buy electricity",
        path: "/pay",
        body: { service: "electricity", coded: "ikeja-electric", phone: "45030000000", type: "PREPAID", amount: 2000 },
        answer: PAID(2000, 10, { token: "Token : 42160000781206610000" }),
      },
    ],
    notes: ["If the order is pending, the token comes later: in your webhook, or in your transactions."],
  },
  {
    id: "betting",
    title: "Betting",
    intro: "Fund a customer's betting account.",
    steps: ["Check the betting account with /validate and show the name to your customer.", "Send the order to /pay.", "Tell your customer it is pending. Our team completes betting orders, so they are not instant."],
    fields: [
      { name: "service", text: "betting" },
      { name: "coded", text: "The betting company, such as bet9ja. Ask us for the codes of the others." },
      { name: "phone", text: "The betting account number (user ID)." },
      { name: "amount", text: "In /pay: from ₦100 to ₦20,000." },
    ],
    examples: [
      {
        title: "Fund an account",
        path: "/pay",
        body: { service: "betting", coded: "bet9ja", phone: "1234567", amount: 1000 },
        answer: { ...PAID(1000, 0), message: "Transaction is pending" },
      },
    ],
  },
  {
    id: "airtime-to-cash",
    title: "Airtime to cash",
    intro: "Turn a customer's extra MTN or Airtel airtime into money, in your wallet or in a bank account.",
    steps: [
      "Send the request to /pay with your own ref.",
      "The answer gives a phone number. Your customer sends the airtime to it, the exact amount, from the same number you sent us.",
      "When we have received the airtime, we pay the wallet or the bank account.",
    ],
    fields: [
      { name: "service", text: "airtime2wallet, or airtime2bank." },
      { name: "coded", text: "m for MTN, a for Airtel." },
      { name: "phone", text: "The number that sends the airtime." },
      { name: "amount", text: "The airtime the customer will send." },
      { name: "ref", text: "Your own reference. Use a new one for each request." },
      { name: "receiver", text: "For airtime2bank: bank." },
      { name: "accountnumber, bankname, accountname", text: "For airtime2bank: where the money goes." },
      { name: "webhook_url", text: "Your address for the final result. We send ref, network, amount, phoneno and status to it.", optional: true },
    ],
    examples: [
      {
        title: "To your wallet",
        path: "/pay",
        body: { service: "airtime2wallet", coded: "m", phone: "08030000000", amount: 1000, ref: "SHOP-1001" },
        answer: { success: 1, message: "Transfer #1000 to 08160000000 and get your value instantly. Reference: SHOP-1001. …", data: { number: "08160000000", ref: "SHOP-1001" } },
      },
      {
        title: "To a bank account",
        path: "/pay",
        body: { service: "airtime2bank", coded: "m", phone: "08030000000", amount: 1000, ref: "SHOP-1002", receiver: "bank", accountnumber: "0123456789", bankname: "GTBank", accountname: "Ada Obi" },
        answer: { success: 1, message: "Transfer #1000 to 08160000000 and get your value instantly. Reference: SHOP-1002. …", data: { number: "08160000000", ref: "SHOP-1002" } },
      },
    ],
    notes: ["The number can change. Always show the one from the latest answer, and never save it.", "This answer only opens the request. It does not mean the airtime was received or paid for."],
  },
];

export const PINS: Service[] = [
  {
    id: "exam-pins",
    title: "Exam pins",
    intro: "Sell WAEC and NECO result checker pins.",
    steps: ["Get the exams and prices from /list.", "Send the order to /pay.", "The order starts as pending. The pins are added to it when they are ready: read them in your webhook or in your transactions."],
    fields: [
      { name: "service", text: "exam-pin" },
      { name: "coded", text: "WAEC or NECO." },
      { name: "quantity", text: "How many pins, from 1 to 50." },
    ],
    examples: [
      { title: "Get the prices", path: "/list", body: { service: "exam-pin" }, answer: { success: 1, message: "Fetched successfully", data: [{ coded: "WAEC", price: 1900 }] } },
      { title: "Buy pins", path: "/pay", body: { service: "exam-pin", coded: "WAEC", quantity: 1 }, answer: { ...PAID(1900, 0), message: "Transaction is pending" } },
    ],
  },
  {
    id: "jamb",
    title: "JAMB pins",
    intro: "Sell UTME and Direct Entry pins.",
    steps: ["Get the types and prices from /list.", "Check the profile code with /validate and show the name to your customer.", "Send the order to /pay, and give your customer the pin from the answer."],
    fields: [
      { name: "service", text: "jamb" },
      { name: "coded", text: "The type, exactly as /list gives it, such as utme." },
      { name: "phone", text: "The JAMB profile code, not a phone number." },
    ],
    examples: [
      { title: "Get the types", path: "/list", body: { service: "jamb" }, answer: { success: 1, message: "Fetched successfully", data: [{ coded: "utme", name: "UTME", price: 4700 }] } },
      { title: "Check the profile", path: "/validate", body: { service: "jamb", coded: "utme", phone: "0123456789" }, answer: { success: 1, message: "Validated successfully", data: "ADA OBI" } },
      { title: "Buy a pin", path: "/pay", body: { service: "jamb", coded: "utme", phone: "0123456789" }, answer: PAID(4700, 0, { token: "Pin : 3675000003050" }) },
    ],
  },
  {
    id: "recharge-cards",
    title: "Recharge card e-pins",
    intro: "Get airtime pins to print and sell, at the price of your recharge card plan.",
    steps: ["Get your prices from /list.", "Send the order to /pay.", "Print the pins from the answer, and keep a copy. They can be used by anyone who sees them."],
    fields: [
      { name: "service", text: "recharge-card" },
      { name: "coded", text: "MTN, GLO, AIRTEL or 9MOBILE." },
      { name: "amount", text: "The value of each card: 100, 200 or 500." },
      { name: "quantity", text: "How many cards, from 1 to 100." },
    ],
    examples: [
      { title: "Get your prices", path: "/list", body: { service: "recharge-card" }, answer: { success: 1, message: "Fetched successfully", data: [{ coded: "MTN", values: [100, 200, 500], price_per_100: 98 }] } },
      {
        title: "Buy cards",
        path: "/pay",
        body: { service: "recharge-card", coded: "MTN", amount: 100, quantity: 1 },
        answer: PAID(98, 0, { pins: [{ pin: "7938000000", serial: "0891000000", amount: "100", expiry: "21/09/2035", network: "MTN" }] }),
      },
    ],
  },
];

export const MORE: Service[] = [
  {
    id: "esim",
    title: "Global eSIM",
    intro: "Sell mobile data for other countries. Your customer installs it from a code, without a new SIM card.",
    steps: [
      "Get the countries from /list, then the plans of a country.",
      "Ask your customer to check that their phone can use an eSIM.",
      "Send the order to /pay with the price you saw. If the price has changed, we don't charge you.",
      "Ask /me for the eSIM with its esim_id, and show your customer the QR code, or the Apple link on an iPhone.",
    ],
    fields: [
      { name: "service", text: "esim. To add data to one: esim-topup." },
      { name: "kind", text: "In /list: country, global, lifetime_365d or voice_sms." },
      { name: "country", text: "In /list: two letters, such as GB or US." },
      { name: "coded", text: "In /pay: the code of the plan." },
      { name: "amount", text: "In /pay: the price from /list." },
      { name: "ref", text: "In /pay: your own reference, 8 to 20 digits. The same one is never charged twice." },
      { name: "id", text: "The esim_id. For /me, and for esim-topup." },
    ],
    examples: [
      {
        title: "Get the plans",
        path: "/list",
        body: { service: "esim", kind: "country", country: "GB" },
        answer: { success: 1, message: "Fetched successfully", data: [{ code: "GB_1GB_7D", name: "United Kingdom 1GB", country: "GB", label: "1GB", days: 7, price: 4850, topup: true }] },
      },
      {
        title: "Buy an eSIM",
        path: "/pay",
        body: { service: "esim", coded: "GB_1GB_7D", amount: 4850, ref: "1766900000001" },
        answer: { message: "Transaction Successful instantly", success: 1, ref: "ES7-1766900000001", debitAmount: 4850, discountAmount: 0, esim_id: 31 },
      },
      {
        title: "Show it to your customer",
        path: "/me",
        body: { service: "esim", id: 31 },
        answer: { success: 1, message: "Fetched successfully", data: { id: 31, status: "ready", total_mb: 1024, left_mb: 1024, install: { code: "LPA:1$…", apple: "https://esimsetup.apple.com/…", qr: "data:image/svg+xml;base64,…" } } },
      },
    ],
    notes: [
      "status is preparing, ready, active, ended, refund_asked or refunded. While it is preparing, ask again every 20 seconds.",
      "To add data, send service: esim-topup with the id to /list, then to /pay with coded, amount and a new ref.",
      "For all your eSIMs, send service: esims to /me. To ask for a refund of one that was never installed, send service: esim-refund with the id.",
    ],
  },
  {
    id: "virtual-numbers",
    title: "Virtual numbers",
    intro: "Get a foreign phone number that receives one code by SMS, for apps such as WhatsApp or Telegram.",
    steps: [
      "Get the apps and prices for a country from /list.",
      "Send the order to /pay with the price you saw.",
      "Ask /me for the number with its number_id, and show the phone number to your customer.",
      "Ask again every 5 seconds until the status is received. The code is in the answer.",
    ],
    fields: [
      { name: "service", text: "virtual-number" },
      { name: "kind", text: "standard for any country, or real for a real SIM number in the United States." },
      { name: "country", text: "Two letters, such as US, GB or CA." },
      { name: "coded", text: "In /pay: the code of the app, from /list." },
      { name: "amount", text: "In /pay: the price from /list." },
      { name: "ref", text: "In /pay: your own reference, 8 to 20 digits. The same one is never charged twice." },
      { name: "id", text: "In /me: the number_id." },
    ],
    examples: [
      {
        title: "Get the apps",
        path: "/list",
        body: { service: "virtual-number", kind: "standard", country: "US" },
        answer: { success: 1, message: "Fetched successfully", data: [{ code: "whatsapp", name: "WhatsApp", price: 2800 }] },
      },
      {
        title: "Get a number",
        path: "/pay",
        body: { service: "virtual-number", kind: "standard", country: "US", coded: "whatsapp", amount: 2800, ref: "1766900000002" },
        answer: { success: 1, message: "Transaction is pending", ref: "VN7-1766900000002", debitAmount: 2800, discountAmount: 0, number_id: 12 },
      },
      {
        title: "Read the code",
        path: "/me",
        body: { service: "virtual-number", id: 12 },
        answer: { success: 1, message: "Fetched successfully", data: { id: 12, service: "WhatsApp", country: "US", phone: "+12025550198", status: "received", code: "482913", message: "Your code is 482913" } },
      },
    ],
    notes: [
      "status is preparing, waiting, received, checking or refunded. If no code comes in about 15 minutes, the money goes back to your wallet.",
      "To stop waiting, send service: virtual-number-cancel with the id to /me.",
      "Your PlanetF account must be verified, and there is a limit of numbers a day. Numbers for banks and payment apps are not sold.",
    ],
  },
  {
    id: "gifts",
    title: "Gift vouchers",
    intro: "Create a gift of airtime, data, TV or electricity. You get a link, and the person opens it to receive the gift.",
    steps: ["Get the plans and codes from /list.", "Send the order to /pay with your transaction PIN.", "Send the link from the answer to the person."],
    fields: [
      { name: "service", text: "gift" },
      { name: "gift", text: "airtime, data, tv or electricity." },
      { name: "recipient", text: "The phone number, smartcard or meter that receives it." },
      { name: "coded", text: "For data, tv and electricity: the coded from /list." },
      { name: "amount", text: "For airtime and electricity." },
      { name: "type", text: "For electricity: prepaid or postpaid.", optional: true },
      { name: "recipient_name, sender_name, message", text: "What the person reads on the gift.", optional: true },
      { name: "pin", text: "Your PlanetF transaction PIN. Keep it as safe as your key." },
    ],
    examples: [
      {
        title: "Create a gift",
        path: "/pay",
        body: { service: "gift", gift: "airtime", recipient: "08030000000", amount: 1000, recipient_name: "Ada", message: "Happy birthday", pin: "YOUR_PIN" },
        answer: { success: 1, message: "Gift created", debitAmount: 1000, data: { code: "PF-7K2M-9QXD", link: "https://planetf.com.ng/r/…", status: "active", expires_at: "2027-01-28T10:15:02+01:00" } },
      },
    ],
    notes: ["The link is worth the money. Show it only to the person who gets the gift.", "If nobody opens the gift before it expires, the money goes back to your wallet."],
  },
  {
    id: "bulk-sms",
    title: "Bulk SMS",
    intro: "Send one message to up to 100 numbers.",
    steps: ["Get the price for each number from /list.", "Send the message to /pay."],
    fields: [
      { name: "service", text: "bulk-sms" },
      { name: "type", text: "normal, or dnd to reach numbers that block adverts." },
      { name: "sender", text: "The name people see: 3 to 11 letters or numbers." },
      { name: "message", text: "Up to 160 characters." },
      { name: "recipients", text: "The numbers, with a comma between them." },
    ],
    examples: [
      {
        title: "Send a message",
        path: "/pay",
        body: { service: "bulk-sms", type: "normal", sender: "AdaShop", message: "We are open today until 6pm.", recipients: "08030000000,08050000000" },
        answer: PAID(10, 0, { sent_to: 2 }),
      },
    ],
    notes: ["A number that is in the list twice is paid for once."],
  },
];

export const COLLECT: Service[] = [
  {
    id: "virtual-account",
    title: "Virtual accounts",
    intro: "Give each customer a bank account number. What they pay in lands in your PlanetF wallet, less the fee.",
    steps: ["Create the account once for each customer, and save the number.", "Show the number to your customer.", "When they pay, we credit your wallet and send a notice to your webhook_url."],
    fields: [
      { name: "account_name", text: "Your customer's name, 5 letters or more." },
      { name: "business_short_name", text: "Your business name." },
      { name: "email", text: "Your customer's email." },
      { name: "phone", text: "Your customer's phone, 11 digits starting with 0." },
      { name: "uniqueid", text: "Your own ID for this customer. It can be used once." },
      { name: "webhook_url", text: "Where we send the payment notice." },
    ],
    examples: [
      {
        title: "Create an account",
        path: "/virtual-account",
        body: { account_name: "Ada Obi", business_short_name: "Ada Shop", email: "ada@example.com", phone: "08030000000", uniqueid: "CUST-1001", webhook_url: "https://yourapp.com/planetf/paid" },
        answer: { success: 1, message: "Virtual bank account created successfully", data: { account_reference: "CUST-1001", account_name: "ADA SHOP/ADA OBI", account_number: "9900000000", bank_name: "Wema Bank" } },
      },
    ],
    notes: ["The notice has account_number, account_reference, amount, fees, narration, ref, from_account_name, from_account_number and paid_at.", "It is not signed. Before you give value, find its ref in your own transactions with /me."],
  },
  {
    id: "payment-link",
    title: "Payment links",
    intro: "Create a page where your customer pays by card or transfer. The money lands in your PlanetF wallet, less the fee.",
    steps: ["Create a link for the amount.", "Send your customer to it.", "After payment they return to your callback_url, and we send the payment notice to the same address."],
    fields: [
      { name: "email", text: "Your customer's email." },
      { name: "amount", text: "The amount in naira." },
      { name: "reference", text: "Your own reference, 5 letters or more. The same reference gives the same link again." },
      { name: "callback_url", text: "The page your customer returns to." },
    ],
    examples: [
      {
        title: "Create a link",
        path: "/payment-link",
        body: { email: "ada@example.com", amount: 5000, reference: "ORDER-1001", callback_url: "https://yourapp.com/thanks" },
        answer: { success: 1, message: "Payment link generated", data: { link: "https://checkout.paystack.com/…", reference: "ORDER-1001" } },
      },
    ],
    notes: ["Anyone can open your callback_url. Before you give value, find the reference in your own transactions with /me."],
  },
];

export const ACCOUNT: Service[] = [
  {
    id: "account",
    title: "Balance and history",
    intro: "Follow your wallet, your orders and your sales.",
    steps: ["Check your balance before a busy day, so orders don't stop.", "Read your transactions when you are not sure about an order.", "Use /usage for totals and a day-by-day list."],
    fields: [
      { name: "service", text: "In /me: balance, transactions or withdrawals." },
      { name: "days", text: "In /usage: how many days back, from 1 to 90.", optional: true },
    ],
    examples: [
      { title: "Your balance", path: "/me", body: { service: "balance" }, answer: { success: 1, message: "Fetched successfully", data: { wallet: "146075" } } },
      {
        title: "Your transactions",
        path: "/me",
        body: { service: "transactions" },
        answer: { success: 1, message: "Transactions Fetched successfully", data: [{ ref: "R17984530071482", name: "MTNairtime", description: "Resell MTNairtime of 500 on 08030000000", amount: "500", status: "delivered" }] },
      },
      {
        title: "Your sales",
        path: "/usage",
        body: { days: 30 },
        answer: { success: 1, data: { days: 30, orders: 420, delivered: 411, failed: 6, success_rate: 97.9, sales: 210500, commission: 3150, level: 1, daily: [{ day: "2026-12-01", orders: 14, sales: 7200 }] } },
      },
    ],
  },
  {
    id: "commission",
    title: "Withdraw commission",
    intro: "Airtime, TV and electricity can earn commission. It is kept apart from your wallet, and you can withdraw it to your bank.",
    steps: ["Send the bank details and the amount to /me.", "We take the amount and a withdrawal fee from your commission.", "We check each request before we pay it."],
    fields: [
      { name: "service", text: "withdraw_commission" },
      { name: "wallet", text: "commission" },
      { name: "amount", text: "The amount to receive." },
      { name: "account_number, bank, bank_code", text: "Your bank account, the bank's name and its code." },
    ],
    examples: [
      {
        title: "Ask for a withdrawal",
        path: "/me",
        body: { service: "withdraw_commission", wallet: "commission", amount: 2000, account_number: "0123456789", bank: "GTBank", bank_code: "058" },
        answer: { success: 1, message: "Withdrawal logged successfully", ref: "RW17984530071482" },
      },
    ],
  },
];

export const WEBHOOK: Example = {
  title: "Set your address",
  path: "/webhook",
  body: { url: "https://yourapp.com/planetf/webhook" },
  answer: { success: 1, message: "Webhook saved. Keep the secret safe: it is shown only now.", url: "https://yourapp.com/planetf/webhook", secret: "…" },
};

export const ERRORS: [string, string][] = [
  ["Invalid API key. Kindly contact support", "The key is wrong, or an old one. Copy it again from your PlanetF account."],
  ["Insufficient balance to handle request", "Add money to your PlanetF wallet, then send the order again."],
  ["Invalid coded supplied", "Take the code again from /list. Plans can change."],
  ["… currently unavailable", "This network or plan is closed for now. Offer another one."],
  ["… is not available right now", "The whole service is closed. You have not been charged. Try again later."],
  ["Your account needs to be verified", "For some services, verify your BVN or NIN in your PlanetF account first. The answer has kyc_required: 1."],
  ["The price of this … is now …", "The price changed after you read it. You have not been charged. Take the new price from /list."],
  ["Unable to validate number", "Ask your customer to check the meter, smartcard or account number."],
];

export const SIGNATURE = {
  PHP: `$body = file_get_contents('php://input');
$sent = $_SERVER['HTTP_X_PLANETF_SIGNATURE'] ?? '';
$good = hash_hmac('sha256', $body, getenv('PLANETF_WEBHOOK_SECRET'));

if (!hash_equals($good, $sent)) {
    http_response_code(401);
    exit;
}

$order = json_decode($body, true);
http_response_code(200);`,
  "Node.js": `import crypto from "node:crypto";

// rawBody is the request exactly as it arrived, before JSON.parse
function isFromPlanetF(rawBody, signature = "") {
  const good = crypto
    .createHmac("sha256", process.env.PLANETF_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  return (
    signature.length === good.length &&
    crypto.timingSafeEqual(Buffer.from(good), Buffer.from(signature))
  );
}`,
  Python: `import hashlib, hmac, os

def is_from_planetf(raw_body: bytes, signature: str) -> bool:
    secret = os.environ["PLANETF_WEBHOOK_SECRET"].encode()
    good = hmac.new(secret, raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(good, signature or "")`,
};
