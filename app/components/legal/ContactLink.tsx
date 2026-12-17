import { CONTACT_EMAIL } from "@/lib/legal";

export default function ContactLink() {
  return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
}
