import { redirect } from "next/navigation";

/**
 * /switch was the interim application hub. The GateOne landing screen at "/"
 * replaces it; this redirect keeps any existing bookmark working.
 */
export default function SwitchPage() {
  redirect("/");
}
