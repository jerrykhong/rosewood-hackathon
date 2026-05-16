import { resetState } from "@/lib/server/store";

const state = resetState();

console.log(`Seeded ${state.guests.length} guests.`);
console.log(`Hero guest: ${state.heroGuestId}`);
