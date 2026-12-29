import { createApiServer } from "./server.js";

const port = Number(process.env.PORT ?? 4100);
const server = createApiServer();

server.listen(port, () => {
  console.log(`Diagram Design API listening on http://localhost:${port}`);
});
