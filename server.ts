import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { Server } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = 3000;
// when using middleware `hostname` and `port` must be provided below
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(httpServer, {
    // Options
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
  });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
    
    // Example: Forwarding events or joining rooms can be handled here
    // or we can expose 'io' to global scope to be used by API routes
    // For now, let's keep it simple.
  });
  
  // Make io accessible globally for API routes/Server Actions if needed
  // Note: relying on globalThis in dev is common for db, maybe for io too.
  (global as any).io = io;

  httpServer.listen(port, () => {
    console.log(
      `> Ready on http://${hostname}:${port}`
    );
  });
});
