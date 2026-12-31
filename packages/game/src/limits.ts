/** Apart from the protocol, so that browsers do not load the rules of every game with these. */

export const NAME_MAX_LENGTH = 16;
export const ROOM_CODE_LENGTH = 5;
/** No I, L, O, 0 or 1: codes are read aloud and typed by hand. */
export const ROOM_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
/** Seconds per turn; 0 switches the timer off. */
export const TURN_SECONDS = [30, 60, 90, 120, 0] as const;
export const DEFAULT_TURN_SECONDS = 60;
