/**
 * Shared API surface. Re-exports the existing mock API layer (src/lib/api.ts)
 * so both the iPad app and the mobile app hit the exact same "backend" (a
 * localStorage-persisted visitor list today; swap src/lib/api.ts for real
 * fetch calls later and both apps upgrade together).
 */
export { api as sharedApi } from "@/lib/api";
