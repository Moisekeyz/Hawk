import app from "./src/app";
import { createServer } from "http";
import { initializeSocket } from "./src/utils/socket";
import { prisma } from "./src/lib/prisma";

const PORT = process.env.PORT || 3000;

const httpServer = createServer(app);

initializeSocket(httpServer);

prisma
  .$connect()
  .then(() => {
    httpServer.listen(PORT, () => {
      console.log(`Hawk API running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to connect to database:", error);
    process.exit(1);
  });
