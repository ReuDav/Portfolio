/**
 * A szerveroldali végpontok a `process.env`-ből olvassák a konfigurációt
 * (dev szerver és Vercel Node futtatókörnyezet is). A projektben nincs
 * `@types/node`, ezért itt deklaráljuk a szükséges minimumot.
 */
declare const process: {
	env: Record<string, string | undefined>;
};
