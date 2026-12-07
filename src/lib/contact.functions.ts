import { contactSchema } from "./contact-schema";
import { pb } from "./pb";

export type ContactSubmitInput = {
  id?: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  website?: string;
};

/** Submit a public contact form enquiry directly to PocketBase `inquiries`. */
export async function submitContactEnquiry(input: ContactSubmitInput | { data: ContactSubmitInput }) {
  const raw = "data" in input ? input.data : input;
  const data = contactSchema.parse({
    id: raw.id || crypto.randomUUID(),
    name: raw.name,
    email: raw.email,
    phone: raw.phone ?? "",
    message: raw.message,
    website: raw.website ?? "",
  });

  const record = await pb.collection("inquiries").create({
    kind: "contact",
    status: "new",
    name: data.name,
    email: data.email.toLowerCase(),
    phone: data.phone,
    delivery_location: "",
    message: data.message,
    website: data.website,
  });
  return { id: record.id };
}
