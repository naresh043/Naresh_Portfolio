import { toast } from "sonner";

export async function copyToClipboard(value, label = "Text") {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copied to clipboard`);
    return true;
  } catch {
    toast.error(`Could not copy ${label.toLowerCase()}`);
    return false;
  }
}
