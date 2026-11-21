"use server";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[\d\s()-]{7,20}$/;

const field = (data, key) => String(data.get(key) ?? "").trim();

// Shared by the puppy page enquiry form and the contact letter.
// Returns { ok, message?, errors? } which both forms render from.
export async function sendEnquiry(_prev, data) {
  // bots fill the hidden "website" field, people don't
  if (field(data, "website")) return { ok: true };

  const entry = {
    name: field(data, "name"),
    phone: field(data, "phone"),
    email: field(data, "email"),
    area: field(data, "area"),
    puppyId: field(data, "puppyId"),
    message: field(data, "message"),
  };

  const errors = {};
  if (entry.name.length < 2) errors.name = "Please tell us your name.";
  else if (entry.name.length > 80) errors.name = "That name is a little long.";
  if (!PHONE.test(entry.phone)) errors.phone = "Please add a phone or WhatsApp number with country code.";
  if (entry.email && !EMAIL.test(entry.email)) errors.email = "That email doesn't look right.";
  if (entry.area.length > 80) errors.area = "Please keep the area short.";
  if (entry.message.length > 2000) errors.message = "Please keep the message under 2000 characters.";

  if (Object.keys(errors).length) {
    return { ok: false, message: "A couple of details need another look.", errors };
  }

  // TODO: hook up to email / CRM once the backend is decided
  console.info("New enquiry", entry);

  return { ok: true };
}
