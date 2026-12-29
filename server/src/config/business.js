// Fictional demo business. Every name, price, hour and policy below is
// invented sample data for demonstration only — it is labelled as such in
// the UI, the API and the README, and must never be presented as a real
// clinic or real medical advice.
export const business = {
  name: "Northbeam Dental Studio",
  fictional: true,
  demoNotice:
    "Northbeam Dental Studio is a fictional business created for this demo. All services, prices and policies are sample data.",
  tagline: "Gentle, modern dentistry — answers in seconds, humans when you need them.",
  hours: "Mon–Fri 9:00–18:00, Sat 10:00–14:00, Sun closed (sample hours)",
  location: "12 Sample Street, Demo District (fictional address)",
  phone: "+1 (555) 010-2030 (fictional)",
  email: "hello@example.com (fictional)",
  services: [
    { id: "svc-cleaning", name: "Check-up & Cleaning", price: "from $79 (sample)", duration: "45 min", summary: "Examination, scale and polish, and a personalised care plan." },
    { id: "svc-whitening", name: "Teeth Whitening", price: "from $249 (sample)", duration: "60 min", summary: "In-studio whitening with a shade assessment before and after." },
    { id: "svc-implants", name: "Dental Implants", price: "from $1,499 (sample)", duration: "consultation first", summary: "Single-tooth implants with a staged treatment plan and written quote." },
    { id: "svc-aligners", name: "Clear Aligners", price: "from $1,999 (sample)", duration: "consultation first", summary: "Discreet orthodontics with a digital smile preview." },
    { id: "svc-kids", name: "Kids' Dentistry", price: "from $49 (sample)", duration: "30 min", summary: "Friendly first visits, fluoride and fissure sealants for children." },
    { id: "svc-emergency", name: "Emergency Care", price: "from $99 (sample)", duration: "same-day where possible", summary: "Tooth pain, broken teeth and lost fillings assessed the same day." },
  ],
  suggestedQuestions: [
    "What are your opening hours?",
    "How much is a check-up and cleaning?",
    "Do you offer payment plans?",
    "I have tooth pain — can I be seen today?",
    "Do you treat children?",
    "What is your cancellation policy?",
  ],
};
