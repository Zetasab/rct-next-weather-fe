import { OWNER } from "@/lib/legal";

export default function ContactLink() {
  return <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>;
}
