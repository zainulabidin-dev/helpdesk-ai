// Seeded knowledge base for the fictional demo business. Sample data only.
const faq = (id, category, question, answer, keywords) => ({ id, category, question, answer, keywords, active: true, createdAt: "2026-12-29T09:00:00.000Z", updatedAt: "2026-12-29T09:00:00.000Z" });

export const seedFaqs = [
  faq("faq-hours", "Visiting", "What are your opening hours?", "Our sample hours are Monday to Friday 9:00–18:00 and Saturday 10:00–14:00. We are closed on Sundays. (Fictional demo hours.)", ["hours", "open", "opening", "close", "closing", "saturday", "sunday", "when"]),
  faq("faq-location", "Visiting", "Where are you located and is there parking?", "You will find us at 12 Sample Street, Demo District (fictional address), with free on-site parking and a bus stop two minutes away.", ["location", "address", "parking", "directions", "find", "park"]),
  faq("faq-cleaning-price", "Pricing", "How much is a check-up and cleaning?", "A check-up and cleaning starts from $79 in this sample price list, including examination, scale and polish. Your dentist confirms the exact fee before treatment. (Sample price.)", ["cleaning", "checkup", "check-up", "price", "cost", "hygienist", "polish"]),
  faq("faq-whitening", "Treatments", "How much does teeth whitening cost and how long does it take?", "In-studio whitening starts from $249 (sample price) and takes about 60 minutes, including a shade assessment before and after.", ["whitening", "white", "bleaching", "brighten", "stains"]),
  faq("faq-implants", "Treatments", "Do you offer dental implants?", "Yes — single-tooth implants start from $1,499 in this sample list. Treatment begins with a consultation, a staged plan and a written quote before anything is agreed.", ["implant", "implants", "missing", "tooth", "replacement"]),
  faq("faq-aligners", "Treatments", "Do you offer clear aligners or braces?", "We offer clear aligners from $1,999 (sample price), starting with a consultation and a digital smile preview so you can see the expected result first.", ["aligners", "braces", "invisalign", "straighten", "orthodontics", "crooked"]),
  faq("faq-emergency", "Emergency", "I have tooth pain — can I be seen today?", "We keep same-day emergency slots where possible for tooth pain, broken teeth and lost fillings, from $99 (sample price). If you have swelling, fever or trouble breathing, seek urgent medical care first.", ["pain", "emergency", "toothache", "broken", "urgent", "today", "ache", "swelling"]),
  faq("faq-kids", "Treatments", "Do you treat children?", "Yes — kids' dentistry starts from $49 (sample price) for a friendly 30-minute visit, with fluoride and fissure sealants where suitable. Parents are welcome in the room.", ["children", "kids", "child", "family", "fluoride"]),
  faq("faq-insurance", "Pricing", "Do you accept insurance?", "In this demo scenario we accept most major dental insurance plans and provide itemised receipts for reimbursement. Please confirm your cover with your insurer before treatment.", ["insurance", "cover", "claim", "reimbursement", "plan"]),
  faq("faq-payment-plans", "Pricing", "Do you offer payment plans?", "Yes — in this sample policy, treatment over $500 can be split into monthly instalments at no extra cost, agreed in writing before treatment starts.", ["payment", "plans", "instalments", "installments", "monthly", "finance", "pay"]),
  faq("faq-cancellation", "Visiting", "What is your cancellation policy?", "Please give at least 24 hours' notice to cancel or reschedule. In this sample policy, late cancellations may incur a $30 fee.", ["cancellation", "cancel", "reschedule", "appointment", "late", "notice"]),
  faq("faq-first-visit", "Visiting", "What happens at a first visit?", "Your first visit includes a full examination, any necessary X-rays, a cleaning where suitable, and a written treatment plan with sample prices explained before you decide anything.", ["first", "visit", "new", "patient", "examination", "xray", "x-ray"]),
  faq("faq-booking", "Visiting", "How do I book an appointment?", "Leave your name, email and a short message in the lead form on this page and the (fictional) front desk will reply with available times, or ask for a human handoff and we will take it from there.", ["book", "booking", "appointment", "schedule", "reserve"]),
];

export const seedConversations = [
  {
    id: "conv-seed-1", title: "Whitening price question", status: "open",
    createdAt: "2026-12-28T10:15:00.000Z", updatedAt: "2026-12-28T10:16:00.000Z",
    messages: [
      { id: "msg-seed-1", role: "user", text: "How much does teeth whitening cost?", at: "2026-12-28T10:15:00.000Z" },
      { id: "msg-seed-2", role: "assistant", text: "In-studio whitening starts from $249 (sample price) and takes about 60 minutes, including a shade assessment before and after.", at: "2026-12-28T10:16:00.000Z", mode: "demo-fallback", topic: "Treatments", answered: true, matchedFaqId: "faq-whitening" },
    ],
  },
];

export const seedLeads = [
  { id: "lead-seed-1", name: "Sample Visitor", email: "visitor@example.com", phone: "", message: "Interested in clear aligners (sample lead).", status: "new", createdAt: "2026-12-28T11:00:00.000Z" },
];
export const seedHandoffs = [];
