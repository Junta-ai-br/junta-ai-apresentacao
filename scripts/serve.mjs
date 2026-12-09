import { startServer } from "./browser-support.mjs";
const { url } = await startServer(Number(process.env.PORT || 4173));
console.log(`Acadêmico: ${url}/\nInvestor: ${url}/investor/`);
