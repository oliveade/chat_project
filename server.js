const { createServer } = require("http");
const next = require("next");
const { Server } = require("socket.io");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => handle(req, res));
  const io = new Server(httpServer, { cors: { origin: "*" } });

  io.on("connection", (socket) => {
    console.log("Utilisateur connecté :", socket.id);

    socket.on("send_message", async (msg) => {
      const message = await prisma.message.create({
        data: {
          content: msg.content,
          userId: msg.userId,
        },
        include: { user: true },
      });
      io.emit("receive_message", {
        content: message.content,
        userId: message.userId,
        name: message.user.name,
      });
    });

    socket.on("disconnect", () => {
      console.log("Utilisateur déconnecté :", socket.id);
    });
  });

  const PORT = 3000;
  httpServer.listen(PORT, () =>
    console.log(`serveur lancé sur http://localhost:${PORT}`)
  );
});
